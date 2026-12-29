/* INT-NYANRAD-003-EDIT / ERROR. Resolve a configured local item demo. */
(function () {
  "use strict";

  function respond(status, body) {
    return {status: status, contentType: "application/json", headers: {"Cache-Control": "no-store"}, body: body};
  }

  var headers = nyanGetRequestHeaders();
  var origin = headers.Origin || "";
  if (!/^http:\/\/127\.0\.0\.1:[1-9][0-9]{0,4}$/.test(origin) ||
      headers["Sec-Fetch-Site"] !== "same-origin" || headers["X-Nyanrad-Item-Demo"] !== "1" ||
      (headers["Content-Type"] || "").split(";")[0] !== "application/json") {
    return respond(403, {message: "このMacのNyanRAD画面から実行してください。"});
  }

  var database = nyanAllParams.database;
  var route = nyanAllParams.route;
  if ((database !== "sqlite" && database !== "duckdb") || (route !== "direct" && route !== "nyan8")) {
    return respond(400, {message: "データベースと接続経路を選んでください。"});
  }

  var port;
  try {
    if (!NyanRADLocalProjects.listeningOnlyOnLoopback(origin)) {
      return respond(403, {message: "NyanRADのローカル待ち受け設定を確認してください。"});
    }

    var previews = JSON.parse(nyanGetFile("item-demo.local.json"));
    port = previews && previews[database] && previews[database][route];
    if (!Number.isInteger(port) || port < 1 || port > 65535 || origin === "http://127.0.0.1:" + port) {
      return respond(503, {message: "選んだ品目管理の接続先が設定されていません。"});
    }
  } catch (error) {
    return respond(503, {message: "品目管理のローカル接続設定を確認してください。"});
  }

  var preview = "http://127.0.0.1:" + port;
  try {
    // The command line contains only fixed arguments and the validated local port.
    // curl uses a bounded direct GET and does not follow redirects.
    var check = nyanHostExec("/usr/bin/curl -q --silent --fail --max-time 2 --noproxy '*' --max-filesize 524288 " +
      preview + "/sqlite-items");
    if (check.success) {
      var data = JSON.parse(check.stdout);
      if (data && data.success === true && Array.isArray(data.rows)) {
        return respond(200, {url: preview + "/Form1"});
      }
    }
  } catch (error) {
    // Invalid JSON or a failed command has the same visible result as an unavailable route.
  }
  return respond(503, {message: "選んだ品目管理に接続できません。試用環境の起動を確認してから、もう一度「実行」を押してください。"});
}());
