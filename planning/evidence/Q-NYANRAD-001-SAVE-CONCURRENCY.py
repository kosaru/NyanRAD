from pathlib import Path
import json
import os
import socket
import subprocess
import sys
import tempfile
from threading import Thread
import time
from urllib.request import Request, urlopen


with tempfile.TemporaryDirectory(prefix="nyanrad-save-proof-") as temp:
    root = Path(temp).resolve()
    project = root / "Form1.events.js"
    project.write_text("function Load() { return 'original'; }\n")
    confirmation = root / "checked"
    editor_finished = root / "editor-finished"
    editor = root / "editor-copy.js"
    edit_text = "function Load() { return 'external change'; }\n"

    with socket.socket() as choice:
        choice.bind(("127.0.0.1", 0))
        port = choice.getsockname()[1]

    (root / "config.json").write_text(json.dumps({"listenIP": "127.0.0.1", "port": port}))
    (root / "api.json").write_text(json.dumps({"save": {"script": "./save.js"}}))
    (root / "save.js").write_text("""
var file = "Form1.events.js";
var checked = nyanGetFile(file);
if (checked !== "function Load() { return 'original'; }\\n") throw new Error("unexpected baseline");
nyanSaveFile("checked", "ready");
var signal = nyanHostExec("i=0; while [ ! -f " +
    %s + " ] && [ \\"$i\\" -lt 100 ]; do /bin/sleep 0.03; i=$((i+1)); done; [ -f " + %s + " ]");
if (!signal.success) throw new Error("fixture external editor did not run");
nyanSaveFile(file, "function Load() { return 'RAD edit'; }\\n");
({status: 200, body: {checked: checked}});
""" % (json.dumps(str(editor_finished)), json.dumps(str(editor_finished))))

    def external_editor():
        for _ in range(150):
            if confirmation.exists():
                editor.write_text(edit_text)
                os.replace(editor, project)
                assert project.read_text() == edit_text
                editor_finished.write_text("done")
                return
            time.sleep(.025)

    log = root / "server.log"
    with log.open("w") as output:
        proc = subprocess.Popen([
            str(Path(sys.argv[1]).resolve(strict=True)),
            "--config", str(root / "config.json"), "--api", str(root / "api.json"),
        ], cwd=root, stdout=output, stderr=output)
        thread = Thread(target=external_editor)
        try:
            for _ in range(100):
                assert proc.poll() is None, log.read_text()
                try:
                    with socket.create_connection(("127.0.0.1", port), timeout=.05):
                        break
                except OSError:
                    time.sleep(.025)
            else:
                raise AssertionError(log.read_text())
            thread.start()
            request = Request(f"http://127.0.0.1:{port}/save", data=b"{}", headers={"Content-Type": "application/json"})
            with urlopen(request, timeout=5) as response:
                assert response.status == 200
                assert "'original'" in json.load(response)["checked"]
            assert editor_finished.exists()
            assert project.read_text() == "function Load() { return 'RAD edit'; }\n"
            print("After NyanPUI checked the fixture, another process replaced the file. NyanPUI reported success and replaced the external version.")
        finally:
            if thread.is_alive():
                thread.join(timeout=4)
            proc.terminate()
            proc.wait(timeout=5)
