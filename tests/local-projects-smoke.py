from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import Request, urlopen
import argparse
import concurrent.futures
import contextlib
import json
import secrets
import shutil
import socket
import sqlite3
import subprocess
import tempfile
import time
parser = argparse.ArgumentParser()
parser.add_argument('nyanpui', type=Path)
parser.add_argument('--chrome', action='store_true')
parser.add_argument('--safari', action='store_true')
parser.add_argument('--playwright-module', default='playwright-core')
parser.add_argument('--nyanql', type=Path)
options = parser.parse_args()
binary = options.nyanpui.resolve(strict=True)
with socket.socket() as listener:
    listener.bind(('127.0.0.1', 0))
    port = listener.getsockname()[1]
origin=f'http://127.0.0.1:{port}'
source = Path(__file__).resolve().parents[1]
def request(path, payload=None, *, token=None, browser_origin=origin):
    headers={}
    if payload is not None:
        headers['Content-Type']='application/json'
        if browser_origin is not None: headers['Origin']=browser_origin
        if token: headers['X-Nyanrad-Token']=token
    req=Request(origin+path,None if payload is None else json.dumps(payload).encode(),headers=headers)
    try:
        with urlopen(req,timeout=3) as r: return r.status,r.read()
    except HTTPError as e: return e.code,e.read()

with tempfile.TemporaryDirectory(prefix='nyanrad-r002-live-') as system:
    system=Path(system)
    shutil.copytree(source/'app',system/'app',ignore=shutil.ignore_patterns('local-settings.json'))
    shutil.copytree(source/'src',system/'src')
    shutil.copytree(source/'examples/sqlite-list',system/'examples/sqlite-list',
                    ignore=shutil.ignore_patterns('*.local.json','items.sqlite','Form1.html'))
    app=system/'app'
    if options.safari:
        index=app/'web/index.html'
        index.write_text(index.read_text().replace('</head>', '<script defer src="/assets/project-safari.js"></script></head>'))
        shutil.copy(source/'tests/project-safari.js', app/'web/project-safari.js')
    workspace=system/'workspace'
    workspace.mkdir(mode=0o700)
    token=secrets.token_hex(32)
    path=app/'local-settings.json'
    path.write_text(json.dumps({'workspace':str(workspace.resolve()),'token':token}));path.chmod(0o600)
    @contextlib.contextmanager
    def sqlite_server():
        if not options.nyanql:
            yield
            return
        nyanql = options.nyanql.resolve(strict=True)
        example = system/'examples/sqlite-list/NyanQL'
        db = example/'items.sqlite'
        with contextlib.closing(sqlite3.connect(db)) as connection, connection:
            connection.executescript((example/'sql/demo-setup.sql').read_text())
        with socket.socket() as listener:
            listener.bind(('127.0.0.1', 0))
            sqlite_port = listener.getsockname()[1]
        cfg = json.loads((example/'config.example.json').read_text())
        cfg['Port'] = sqlite_port
        cfg['BasicAuth']['Password'] = secrets.token_hex(24)
        config = example/'config.local.json'
        config.write_text(json.dumps(cfg))
        settings = app/'sqlite-list.local.json'
        settings.write_text(json.dumps({'port':sqlite_port,
            'username':cfg['BasicAuth']['Username'],'password':cfg['BasicAuth']['Password']}))
        with (system/'nyanql.log').open('w+') as log:
            process = subprocess.Popen([str(nyanql),'--config',str(config),'--api',str(example/'api.json')],
                                       cwd=example, stdout=log,stderr=log)
            try:
                for _ in range(100):
                    if process.poll() is not None: raise AssertionError((system/'nyanql.log').read_text())
                    try:
                        with socket.create_connection(('127.0.0.1',sqlite_port),timeout=.1):
                            break
                    except OSError: time.sleep(.03)
                else: raise AssertionError('NyanQL not ready')
                yield
            finally:
                process.terminate(); process.wait(timeout=5)
    @contextlib.contextmanager
    def server(*,globally=False):
        cfg=json.loads((app/'config.json').read_text())
        cfg['port'] = port
        if globally: del cfg['listenIP']
        config=app/'test-config.json'
        config.write_text(json.dumps(cfg))
        with (system/'nyan.log').open('w+') as log:
            process=subprocess.Popen([str(binary),'--config',str(config),'--api',str(app/'api.json')],stdout=log,stderr=log)
            try:
                for _ in range(100):
                    if process.poll() is not None: raise AssertionError((system/'nyan.log').read_text())
                    try:
                        status,html=request('/')
                        assert status==200 and '新規プロジェクト' in html.decode('utf-8')
                        break
                    except OSError: time.sleep(.03)
                else: raise AssertionError('server not ready')
                yield
            finally:
                process.terminate(); process.wait(timeout=5)
    def create(name, *, location='', configuration='with-form', key=token, browser_origin=origin):
        return request('/create-project',{'name':name,'location':location,'configuration':configuration},token=key,browser_origin=browser_origin)
    with sqlite_server(), server():
        assert request('/assets/project.js')[0]==200
        assert request('/assets/sqlite-list.local.json')[0]==404
        sqlite_code, sqlite_body = request('/sqlite-items')
        if options.nyanql:
            assert sqlite_code == 200, sqlite_body
            assert [row['id'] for row in json.loads(sqlite_body)['rows']] == [101,204,317]
            settings_path = app/'sqlite-list.local.json'
            saved = settings_path.read_text()
            wrong_password = dict(json.loads(saved), password='invalid')
            settings_path.write_text(json.dumps(wrong_password))
            try:
                assert request('/sqlite-items')[0] == 502
            finally:
                settings_path.write_text(saved)
            db_path = system/'examples/sqlite-list/NyanQL/items.sqlite'
            with contextlib.closing(sqlite3.connect(db_path)) as connection:
                with connection:
                    rows = connection.execute('SELECT * FROM items').fetchall()
                    connection.execute('DELETE FROM items')
                try:
                    code, response = request('/sqlite-items')
                    assert code == 200 and json.loads(response)['rows'] == [], (code, response)
                finally:
                    with connection:
                        connection.executemany('INSERT INTO items VALUES (?,?,?,?)', rows)
            print('SQLite HTTP: live NyanQL SELECT, incorrect credentials and empty result passed.')
        else:
            assert sqlite_code == 503, sqlite_body
        assert request('/local-settings.json')[0]==404
        code,body=create('無許可',key=None)
        assert code==403,(code,body)
        assert create('外部',browser_origin='https://example.invalid')[0]==403
        other_port = 8091 if port != 8091 else 8092
        assert create('他のローカル画面',browser_origin=f'http://127.0.0.1:{other_port}')[0]==503
        code,body=create('Form',location='../outside')
        assert code==400,(code,body)
        assert not (workspace/'無許可').exists() and not (workspace/'外部').exists()
        code,body=create("Form '日本'")
        assert code==201,(code,body)
        assert json.loads(body)['form']=='Form1'
        assert (workspace/"Form '日本'"/'NyanPUI/html/forms/Form1.html').is_file()
        occupied=workspace/'Occupied';occupied.mkdir();(occupied/'.keep').write_text('keep')
        assert create('Occupied')[0]==409
        assert list(occupied.iterdir())==[occupied/'.keep'] and (occupied/'.keep').read_text()=='keep'
        empty=workspace/'Empty';empty.mkdir()
        code,body=create('Empty',configuration='without-form')
        assert code==201,(code,body)
        assert json.loads(body)['view']=='project' and (empty/'NyanQL/config.json').is_file()
        link=workspace/'Linked';link.symlink_to(system,target_is_directory=True)
        assert create('Blocked',location='Linked')[0]==422
        assert not (system/'Blocked').exists()
        workspace.chmod(0o755)
        try:
            assert create('Public workspace')[0]==422
            assert not (workspace/'Public workspace').exists()
        finally:
            workspace.chmod(0o700)
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
            jobs = [pool.submit(create, 'Concurrent', configuration=value) for value in ('with-form','without-form')]
            results = [job.result() for job in jobs]
            assert sorted(result[0] for result in results) == [201,409], results
        assert len(list((workspace/'Concurrent').iterdir())) == 1
        assert not list(workspace.glob('.nyanrad-stage.*'))
        def open_project(location, *, key=token, browser_origin=origin):
            return request('/open-project', {'location': location}, token=key, browser_origin=browser_origin)
        name = "Form '日本'"
        form_file = workspace / name / 'NyanPUI/html/forms/Form1.html'
        edited = form_file.read_text().replace('</html>', '<script>window.projectCode = true;</script>\n</html>')
        form_file.write_text(edited)
        events_path = workspace / name / 'NyanPUI/html/forms/Form1.events.js'
        events_path.write_text('function Load() { return "手書きの処理"; }\n')
        original = {file: (file.stat().st_mtime_ns, file.read_bytes())
                    for file in (workspace / name).rglob('*') if file.is_file()}
        code, body = open_project(name)
        assert code == 200, (code, body)
        result = json.loads(body)
        assert result['name'] == name and result['forms'] == [{'name': 'Form1', 'path': 'NyanPUI/html/forms/Form1.html'}]
        sources = {entry['path']: entry['source'] for entry in result['files']}
        assert sources['NyanPUI/html/forms/Form1.html'] == edited
        assert sources['NyanPUI/html/forms/Form1.events.js'] == events_path.read_text()
        assert {file: (file.stat().st_mtime_ns, file.read_bytes())
                for file in (workspace / name).rglob('*') if file.is_file()} == original
        assert open_project(name, key=None)[0] == 403
        assert open_project(name, browser_origin='https://example.invalid')[0] == 403
        assert open_project('../outside')[0] == 400
        assert open_project('Linked')[0] == 422
        assert open_project('Occupied')[0] == 422
        alias = form_file.parent / 'alias.js'
        alias.symlink_to(system / 'app/local-settings.json')
        try:
            code, body = open_project(name)
            assert code == 422 and token.encode() not in body
        finally:
            alias.unlink()
        code, body = open_project('Empty')
        assert code == 200 and json.loads(body)['forms'] == [], (code, body)
        broken = workspace / 'Broken/NyanPUI'
        broken.mkdir(parents=True)
        config = broken / 'config.json'
        config.write_text('{}')
        code, body = open_project('Broken')
        assert code == 422 and 'api.json' in json.loads(body)['message']
        (broken / 'api.json').write_text('{')
        code, body = open_project('Broken')
        assert code == 422 and 'JSON' in json.loads(body)['message']
        assert (broken / 'api.json').read_text() == '{'
        (broken / 'api.json').write_text('{"Form1":{"html":"./html/forms/Form1.html"}}')
        code, body = open_project('Broken')
        assert code == 422 and 'Form1.html' in json.loads(body)['message']
        if options.chrome:
            subprocess.run(['node', str(source/'tests/project-browser.cjs'), str(workspace), options.playwright_module,
                            origin, str(app/'web'), 'sqlite' if options.nyanql else ''],
                           input=token, text=True, check=True)
        if options.safari:
            marker = 'Safari-' + secrets.token_hex(6)
            query = urlencode({'token': token, 'marker': marker, 'sqlite': bool(options.nyanql)})
            subprocess.run(['/usr/bin/open', '-g', '-a', 'Safari', origin + '/#' + query], check=True, capture_output=True)
            complete = workspace / (marker + '-complete') / 'NyanQL/config.json'
            for _ in range(250):
                if complete.is_file():
                    break
                time.sleep(.05)
            else:
                raise AssertionError('Safari did not report that the UI scenario completed')
            assert (workspace / marker / 'NyanPUI/html/forms/Form1.html').is_file()
            print('Safari: placement, control and form properties, event editing, HTML generation, create and reopen passed.')
        print('Loopback HTTP: authorised create and reopen, source preservation, occupied target, workspace bounds, missing token and foreign Origin passed.')
    with server(globally=True):
        code,body=create('Wildcard')
        assert code==503,(code,body)
        assert not (workspace/'Wildcard').exists()
        assert open_project("Form '日本'")[0] == 503
        assert request('/sqlite-items')[0] == 503
        print('Wildcard HTTP: authorised write refused, filesystem unchanged.')
