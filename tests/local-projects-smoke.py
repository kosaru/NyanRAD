from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import Request, urlopen
import argparse
import base64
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
parser.add_argument('--nyan8', type=Path)
parser.add_argument('--duckdb', type=Path, metavar='CLI')
options = parser.parse_args()
if (options.nyan8 or options.duckdb) and not options.nyanql:
    parser.error('--nyan8 and --duckdb require --nyanql')
duckdb = options.duckdb.resolve(strict=True) if options.duckdb else None
db_name = 'DuckDB' if duckdb else 'SQLite'
route = 'via Nyan8' if options.nyan8 else 'direct'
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
    return request_with_status(req)

def request_with_status(req, timeout=3):
    try:
        with urlopen(req, timeout=timeout) as response:
            return response.status, response.read()
    except HTTPError as error:
        return error.code, error.read()

with tempfile.TemporaryDirectory(prefix='nyanrad-r002-live-') as system:
    system=Path(system)
    shutil.copytree(source/'app',system/'app',ignore=shutil.ignore_patterns('local-settings.json','item-demo.local.json'))
    shutil.copytree(source/'src',system/'src')
    shutil.copytree(source/'examples/sqlite-list',system/'examples/sqlite-list',
                    ignore=shutil.ignore_patterns('*.local.json','items.sqlite','items.duckdb*','Form1.html'))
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
    with socket.socket() as listener:
        listener.bind(('127.0.0.1', 0))
        stock_port = listener.getsockname()[1]
    stock_origin = f'http://127.0.0.1:{stock_port}'
    database_key = db_name.lower()
    route_key = 'nyan8' if options.nyan8 else 'direct'
    demo_request = {'action': 'start', 'database': database_key, 'route': route_key}
    demo_settings = app/'item-demo.local.json'

    def resolve_demo(payload=demo_request, *, browser_origin=origin, same_origin=True):
        code, body = request_with_status(Request(origin+'/item-demo', data=json.dumps(payload).encode(),
                                                 headers={'Content-Type': 'application/json', 'Origin': browser_origin,
                                                          'Sec-Fetch-Site': 'same-origin' if same_origin else 'cross-site',
                                                          'X-Nyanrad-Item-Demo': '1'}), timeout=40)
        return code, json.loads(body)

    @contextlib.contextmanager
    def managed_demo():
        if not options.nyanql:
            yield '', None
            return
        # Copy the saved source into the host fixture, not the separate HTTP
        # fixture where Safari may inject a script for its browser test.
        shutil.copy(source/'examples/sqlite-list/NyanPUI/html/forms/Form1.html',
                    system/'examples/sqlite-list/NyanPUI/html/forms/Form1.html')
        state = system.resolve()/'managed item demo'
        state.mkdir(mode=0o700)
        db = state/('items.duckdb' if duckdb else 'items.sqlite')
        sql = source/'examples/sqlite-list/NyanQL/sql'
        if duckdb:
            subprocess.run([str(duckdb), '-bail', str(db)],
                           input=(sql/'demo-setup.duckdb.sql').read_bytes(), check=True)
        else:
            with contextlib.closing(sqlite3.connect(db)) as connection, connection:
                connection.executescript((sql/'demo-setup.sql').read_text())
        with contextlib.ExitStack() as reserved:
            ports = {}
            for product in ('NyanQL', 'Nyan8', 'sqlite-direct', 'sqlite-nyan8', 'duckdb-direct', 'duckdb-nyan8'):
                listener = reserved.enter_context(socket.socket())
                listener.bind(('127.0.0.1', 0))
                ports[product] = listener.getsockname()[1]
        web_port = ports[database_key + '-' + route_key]
        preview = f'http://127.0.0.1:{web_port}'
        cfg = {'directory': str(state), 'ports': {
            'NyanQL': ports['NyanQL'], 'Nyan8': ports['Nyan8'],
            'NyanPUI': {db: {route: ports[db + '-' + route] for route in ('direct', 'nyan8')}
                        for db in ('sqlite', 'duckdb')},
        }, 'executables': {
            'NyanPUI': str(binary), 'NyanQL': str(options.nyanql.resolve(strict=True)),
            'Nyan8': str(options.nyan8.resolve(strict=True)) if options.nyan8 else '/unused/Nyan8',
        }}
        demo_settings.write_text(json.dumps(cfg))
        def status():
            return resolve_demo({'action': 'status'})[1]

        def stop():
            active = status()
            if active.get('runId'):
                code, result = resolve_demo({'action': 'stop', 'runId': active['runId']})
                assert code == 200 and result['state'] == 'stopped', result

        def listening():
            return {product for product, service_port in [('NyanQL', ports['NyanQL']), ('Nyan8', ports['Nyan8']), ('NyanPUI', web_port)]
                    if subprocess.run(['/usr/sbin/lsof', '-nP', f'-iTCP:{service_port}', '-sTCP:LISTEN'],
                                      capture_output=True).returncode == 0}

        try:
            assert status()['state'] == 'stopped', status()
            assert not listening()
            code, result = resolve_demo()
            if code != 200:
                for log in sorted(state.glob('*/*/service.log')):
                    print(log.parent.name, log.read_text(errors='replace')[-2500:])
            assert code == 200 and result['url'] == preview+'/Form1', result
            assert listening() == ({'NyanQL','Nyan8','NyanPUI'} if options.nyan8 else {'NyanQL','NyanPUI'})
            assert status()['runId'] == result['runId']
            duplicate = resolve_demo(dict(demo_request, route='direct' if options.nyan8 else 'nyan8'))
            assert duplicate[0] == 409 and duplicate[1]['runId'] == result['runId']
            assert resolve_demo({'action': 'stop', 'runId': 'X' * 24})[0] == 409
            with urlopen(preview+'/sqlite-items', timeout=2) as response:
                assert [row['id'] for row in json.load(response)['rows']] == [101, 204, 317]
            stop()
            assert not listening()
            with socket.socket() as foreign:
                foreign.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
                foreign.bind(('127.0.0.1', web_port))
                foreign.listen()
                code, result = resolve_demo()
                assert code == 409 and 'NyanPUI' in result['message'], result
                assert resolve_demo({'action': 'stop', 'runId': 'X' * 24})[0] == 200
                assert listening() == {'NyanPUI'}
            broken = dict(cfg, executables=dict(cfg['executables'], NyanPUI='/usr/bin/false'))
            demo_settings.write_text(json.dumps(broken))
            code, result = resolve_demo()
            assert code == 503 and result['state'] == 'stopped' and 'NyanPUI' in result['message'], result
            assert not listening()
            demo_settings.write_text(json.dumps(cfg))
            print(f'NyanRAD lifecycle ({db_name}, {route}): cold start, duplicate, stop, foreign listener and rollback passed.')
            yield preview, db
            assert not listening()
        finally:
            demo_settings.write_text(json.dumps(cfg))
            stop()

    @contextlib.contextmanager
    def demo_service(executable, config, directory, log_path, check):
        with log_path.open('w+') as log:
            process = subprocess.Popen([str(executable), '--config', str(config), '--api', str(directory/'api.json')],
                                       cwd=directory, stdout=log, stderr=log)
            try:
                for _ in range(100):
                    if process.poll() is not None:
                        raise AssertionError(log_path.read_text())
                    try:
                        check()
                        break
                    except OSError:
                        time.sleep(.03)
                else:
                    raise AssertionError(f'{executable.name} not ready: {log_path.read_text()}')
                yield
            finally:
                process.terminate()
                process.wait(timeout=5)

    def wait_for_port(port):
        with socket.create_connection(('127.0.0.1', port), timeout=.1):
            pass

    def wait_for_form():
        with urlopen(stock_origin + '/sqlite-items', timeout=.2):
            pass

    @contextlib.contextmanager
    def item_servers():
        if not options.nyanql:
            yield None
            return
        nyanql = options.nyanql.resolve(strict=True)
        example = system/'examples/sqlite-list/NyanQL'
        cfg_name = 'config.duckdb.example.json' if duckdb else 'config.example.json'
        cfg = json.loads((example/cfg_name).read_text())
        db = example/('items.duckdb' if duckdb else 'items.sqlite')
        if duckdb:
            subprocess.run([str(duckdb), '-bail', str(db)],
                           input=(example/'sql/demo-setup.duckdb.sql').read_bytes(), check=True)
        else:
            with contextlib.closing(sqlite3.connect(db)) as connection, connection:
                connection.executescript((example/'sql/demo-setup.sql').read_text())
        with socket.socket() as listener:
            listener.bind(('127.0.0.1', 0))
            ql_port = listener.getsockname()[1]
        cfg['Port'] = ql_port
        cfg['BasicAuth']['Password'] = secrets.token_hex(24)
        config = example/'config.local.json'
        config.write_text(json.dumps(cfg))
        settings = app/'sqlite-list.local.json'
        link = {'port':ql_port,'username':cfg['BasicAuth']['Username'],'password':cfg['BasicAuth']['Password']}
        settings.write_text(json.dumps(link))
        pui = example.parent/'NyanPUI'
        pui_link = link
        with contextlib.ExitStack() as stack:
            database_service = stack.enter_context(contextlib.ExitStack())

            def start_nyanql():
                database_service.enter_context(demo_service(nyanql, config, example, system/'nyanql.log',
                                                            lambda: wait_for_port(ql_port)))

            def db_rows(query):
                if not duckdb:
                    with contextlib.closing(sqlite3.connect(db)) as connection:
                        connection.row_factory = sqlite3.Row
                        return [dict(row) for row in connection.execute(query)]
                # DuckDB holds an exclusive file lock while NyanQL has it open.
                database_service.close()
                try:
                    result = subprocess.check_output([str(duckdb), '-readonly', '-bail', '-json', str(db), '-c', query],
                                                     text=True)
                    return json.loads(result)
                finally:
                    start_nyanql()

            start_nyanql()
            if options.nyan8:
                nyan8 = options.nyan8.resolve(strict=True)
                relay = example.parent/'Nyan8'
                with socket.socket() as listener:
                    listener.bind(('127.0.0.1', 0))
                    relay_port = listener.getsockname()[1]
                pui_link = {'port': relay_port, 'username': 'sqlite-nyanpui', 'password': secrets.token_hex(24)}
                credentials = f"{pui_link['username']}:{pui_link['password']}"
                authorization = 'Basic ' + base64.b64encode(credentials.encode()).decode()
                relay_settings = relay/'nyanql-link.local.json'
                relay_settings.write_text(json.dumps(dict(link, nyanpuiAuthorization=authorization)))
                relay_config = relay/'config.local.json'
                relay_config.write_text(json.dumps(dict(json.loads((relay/'config.example.json').read_text()),
                                                       Port=relay_port)))
                stack.enter_context(demo_service(nyan8, relay_config, relay, system/'nyan8.log',
                                                 lambda: wait_for_port(relay_port)))
                relay_origin = f'http://127.0.0.1:{relay_port}'

                # The actual Nyan8 process protects the four routes independently of NyanPUI.
                for endpoint in ('items', 'stock', 'create-item', 'delete-item'):
                    status, body = request_with_status(Request(relay_origin + '/' + endpoint))
                    assert status == 401, (endpoint, status, body)
                no_json = Request(relay_origin + '/stock', headers={'Authorization': authorization})
                assert request_with_status(no_json)[0] == 415

            pui_settings = pui/'sqlite-list.local.json'
            pui_settings.write_text(json.dumps(dict(pui_link, writeOrigin=stock_origin)))
            form_path = pui/'html/forms/Form1.html'
            form_path.parent.mkdir(parents=True, exist_ok=True)
            stock_html = (source/'examples/sqlite-list/NyanPUI/html/forms/Form1.html').read_text()
            if options.safari:
                check = (source/'tests/stock-safari.js').read_text()
                stock_html = stock_html.replace('</body>', '<script type="module">' + check + '</script></body>')
            form_path.write_text(stock_html)
            pui_config = pui/'config.json'
            web = json.loads(pui_config.read_text())
            web['port'] = stock_port
            pui_config.write_text(json.dumps(web))
            stack.enter_context(demo_service(binary, pui_config, pui, system/'stock-pui.log', wait_for_form))
            if options.nyan8:
                saved = pui_settings.read_text()
                try:
                    pui_settings.write_text(json.dumps(dict(json.loads(saved), password='invalid')))
                    assert request_with_status(Request(stock_origin + '/sqlite-items'))[0] == 502
                finally:
                    pui_settings.write_text(saved)
                saved = relay_settings.read_text()
                try:
                    relay_settings.write_text(json.dumps(dict(json.loads(saved), password='invalid')))
                    assert request_with_status(Request(stock_origin + '/sqlite-items'))[0] == 502
                    req = Request(stock_origin + '/sqlite-item',
                                  data=json.dumps({'action': 'create', 'name': 'Bad upstream', 'warehouse': '試用', 'stock': 1}).encode(),
                                  headers={'Content-Type': 'application/json', 'Origin': stock_origin,
                                           'Sec-Fetch-Site': 'same-origin', 'X-Nyanrad-Stock': '1'})
                    assert request_with_status(req)[0] == 502
                    assert db_rows('SELECT COUNT(*) AS n FROM items') == [{'n': 3}]
                finally:
                    relay_settings.write_text(saved)
                print(f'Nyan8: both hop credentials enforced, non-JSON write refused, {db_name} unchanged after upstream failure.')
            yield db_rows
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
    with item_servers() as db_rows, server():
        assert resolve_demo()[0] == 503
        assert request('/item-demo')[0] == 403
        assert request('/assets/item-demo.local.json')[0] == 404
        assert resolve_demo(browser_origin='https://example.invalid')[0] == 403
        assert resolve_demo(same_origin=False)[0] == 403
        assert resolve_demo(dict(demo_request, database='127.0.0.1'))[0] == 400
        assert resolve_demo(dict(demo_request, route=['direct']))[0] == 400
        with managed_demo() as (managed_origin, managed_db):
            if options.chrome and managed_origin:
                subprocess.run(['node', str(source/'tests/item-demo-browser.cjs'), options.playwright_module,
                                origin, managed_origin, database_key, route_key], check=True)
                if duckdb:
                    rows = json.loads(subprocess.check_output(
                        [str(duckdb), '-readonly', '-json', str(managed_db), '-c', 'SELECT * FROM items ORDER BY id']))
                else:
                    with contextlib.closing(sqlite3.connect(managed_db)) as connection:
                        connection.row_factory = sqlite3.Row
                        rows = [dict(row) for row in connection.execute('SELECT * FROM items ORDER BY id')]
                assert len(rows) == 4 and rows[-1]['name'] == '起動確認' and rows[-1]['stock'] == 9
                assert not any(row['name'] == '削除確認' for row in rows)
                print(f'Chrome {db_name} ({route}): browser lifecycle and persisted CRUD passed.')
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
            if not duckdb:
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
            assert json.loads(sqlite_body)['rows'] == db_rows('SELECT * FROM items ORDER BY id')
            print(f'{db_name} HTTP: live NyanQL SELECT, independent database read, and incorrect credentials passed.')
            def stock_request(data, origin_header=stock_origin, endpoint='/sqlite-stock'):
                req = Request(stock_origin+endpoint, data=json.dumps(data).encode(),
                              headers={'Content-Type':'application/json', 'Origin':origin_header,
                                       'Sec-Fetch-Site':'same-origin', 'X-Nyanrad-Stock':'1'})
                status, body = request_with_status(req)
                return status, json.loads(body)
            values = {'id':204, 'stock':42, 'previous':18}
            assert stock_request(values, 'https://example.invalid')[0] == 403
            assert stock_request(dict(values, stock=-1))[0] == 400
            assert stock_request(dict(values, stock=1.5))[0] == 400
            code, response = stock_request(values)
            assert code == 200 and response['row']['stock'] == 42, (code, response)
            assert stock_request(dict(values, stock=43))[0] == 409
            assert db_rows('SELECT stock FROM items WHERE id=204') == [{'stock': 42}]
            assert stock_request({'id':204,'stock':18,'previous':42})[0] == 200
            assert stock_request(dict(values,id=99999))[0] == 409
            assert db_rows('SELECT stock FROM items WHERE id=204') == [{'stock': 18}]
            print(f'{db_name} HTTP: stock update, persisted value, stale form, missing item, and invalid input passed.')
            def item_request(data, origin_header=stock_origin):
                return stock_request(data, origin_header, '/sqlite-item')
            new_item = {'action':'create','name':"担当者の 'メモ'",'warehouse':'札幌','stock':0}
            assert item_request(new_item, 'https://example.invalid')[0] == 403
            assert item_request(dict(new_item, name=' '))[0] == 400
            assert item_request(dict(new_item, stock=-1))[0] == 400
            code, response = item_request(new_item)
            assert code == 201, (code,response)
            saved_item = response['row']
            saved_id = saved_item['id']
            assert type(saved_id) is int and saved_id > 317
            assert db_rows(f'SELECT * FROM items WHERE id={saved_id}') == [saved_item]
            delete = dict(saved_item, action='delete')
            assert item_request(dict(delete, stock=9))[0] == 409
            assert item_request(delete, 'https://example.invalid')[0] == 403
            assert item_request(delete)[0] == 200
            assert item_request(delete)[0] == 409
            assert db_rows(f'SELECT 1 FROM items WHERE id={saved_id}') == []
            limit = 9007199254740991
            code, response = item_request(dict(new_item, stock=limit))
            assert code == 201 and response['row']['id'] > saved_id, (code,response)
            assert response['row']['stock'] == limit
            assert item_request(dict(response['row'], action='delete'))[0] == 200
            assert item_request(dict(new_item, stock=limit + 1))[0] == 400
            print(f'{db_name} HTTP ({route}): registration, persistence, guarded deletion, ID allocation and stock range passed.')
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
                            origin, str(app/'web'), stock_origin if options.nyanql else '',
                            str(db_path) if options.nyanql and not duckdb else ''],
                           input=token, text=True, check=True)
            if duckdb:
                assert db_rows('SELECT name, stock, warehouse FROM items ORDER BY id') == [
                    {'name': 'ノート', 'stock': 36, 'warehouse': '東京'},
                    {'name': 'ボールペン', 'stock': 18, 'warehouse': '大阪'},
                    {'name': 'ファイル', 'stock': 7, 'warehouse': '名古屋'},
                    {'name': 'Chrome試用品', 'stock': 9, 'warehouse': '札幌'},
                ]
                print(f'Chrome DuckDB ({route}): registered and updated row persisted; deleted row absent.')
        if options.safari:
            marker = 'Safari-' + secrets.token_hex(6)
            query = urlencode({'token': token, 'marker': marker, 'sqlite': bool(options.nyanql),
                               'stockOrigin': stock_origin if options.nyanql else ''})
            subprocess.run(['/usr/bin/open', '-a', 'Safari', origin + '/#' + query], check=True, capture_output=True)
            complete = workspace / (marker + '-complete') / 'NyanQL/config.json'
            for _ in range(400):
                if complete.is_file():
                    break
                failures = list(workspace.glob(marker + '-failed-*'))
                if failures:
                    raise AssertionError(failures[0].name)
                time.sleep(.05)
            else:
                raise AssertionError('Safari did not report that the UI scenario completed')
            assert (workspace / marker / 'NyanPUI/html/forms/Form1.html').is_file()
            if options.nyanql:
                assert db_rows('SELECT stock FROM items WHERE id=204') == [{'stock': 29}]
                assert db_rows("SELECT id FROM items WHERE name = 'Safari試用品'") == []
                print(f'Safari {db_name} ({route}): CRUD and independent database check passed.')
            print('Safari: placement, control and form properties, event editing, HTML generation, create and reopen passed.')
        print('Loopback HTTP: authorised create and reopen, source preservation, occupied target, workspace bounds, missing token and foreign Origin passed.')
    with server(globally=True):
        code,body=create('Wildcard')
        assert code==503,(code,body)
        assert not (workspace/'Wildcard').exists()
        assert open_project("Form '日本'")[0] == 503
        assert request('/sqlite-items')[0] == 503
        assert resolve_demo()[0] == 403
        print('Wildcard HTTP: authorised write refused, filesystem unchanged.')
