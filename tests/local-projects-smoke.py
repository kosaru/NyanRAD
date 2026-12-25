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
import subprocess
import tempfile
import time
parser = argparse.ArgumentParser()
parser.add_argument('nyanpui', type=Path)
parser.add_argument('--chrome', action='store_true')
parser.add_argument('--safari', action='store_true')
parser.add_argument('--playwright-module', default='playwright-core')
options = parser.parse_args()
binary = options.nyanpui.resolve(strict=True)
origin='http://127.0.0.1:8090'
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
    def server(*,globally=False):
        cfg=json.loads((app/'config.json').read_text())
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
    with server():
        assert request('/assets/project.js')[0]==200
        assert request('/local-settings.json')[0]==404
        code,body=create('無許可',key=None)
        assert code==403,(code,body)
        assert create('外部',browser_origin='https://example.invalid')[0]==403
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
        if options.chrome:
            subprocess.run(['node', str(source/'tests/project-browser.cjs'), str(workspace), options.playwright_module],
                           input=token, text=True, check=True)
        if options.safari:
            marker = 'Safari-' + secrets.token_hex(6)
            query = urlencode({'token': token, 'marker': marker})
            subprocess.run(['/usr/bin/open', '-g', '-a', 'Safari', origin + '/#' + query], check=True, capture_output=True)
            complete = workspace / (marker + '-complete') / 'NyanQL/config.json'
            for _ in range(250):
                if complete.is_file():
                    break
                time.sleep(.05)
            else:
                raise AssertionError('Safari did not report that the UI scenario completed')
            assert (workspace / marker / 'NyanPUI/html/forms/Form1.html').is_file()
            print('Safari: project write, empty designer, occupied location, and cancel passed.')
        print('Loopback HTTP: authorised create, both configurations, occupied target, workspace bounds, missing token and foreign Origin passed.')
    with server(globally=True):
        code,body=create('Wildcard')
        assert code==503,(code,body)
        assert not (workspace/'Wildcard').exists()
        print('Wildcard HTTP: authorised write refused, filesystem unchanged.')
