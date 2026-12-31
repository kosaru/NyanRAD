/* IFDAM-NYANRAD-004. Manage one saved item demo with macOS launchd. */
(function () {
  "use strict";

  function respond(status, body) {
    return {status: status, contentType: "application/json", headers: {"Cache-Control": "no-store"}, body: body};
  }

  function quote(value) {
    return "'" + String(value).replace(/'/g, "'\\''") + "'";
  }

  function absolutePath(value) {
    return typeof value === "string" && /^\/[^\x00-\x1f]+$/.test(value) &&
      value.slice(1).split("/").every(function (part) { return part && part !== "." && part !== ".."; });
  }

  function xml(value) {
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function settings(origin) {
    var config = JSON.parse(nyanGetFile("item-demo.local.json"));
    if (!config || !absolutePath(config.directory) || !config.executables || !config.ports) throw new Error();
    var web = config.ports.NyanPUI;
    if (!web || !web.sqlite || !web.duckdb || !products.every(function (product) {
      return absolutePath(config.executables[product]);
    })) throw new Error();
    var ports = [config.ports.NyanQL, config.ports.Nyan8, web.sqlite.direct, web.sqlite.nyan8,
      web.duckdb.direct, web.duckdb.nyan8];
    if (new Set(ports).size !== ports.length || !ports.every(function (port) {
      return Number.isInteger(port) && port >= 1024 && port <= 65535 && origin !== "http://127.0.0.1:" + port;
    })) throw new Error();
    return config;
  }

  function put(file, value) {
    return "printf '%s\\n' " + quote(value) + " > \"$run/" + file + "\" || exit 74\n";
  }

  function plist(label, executable, directory, api, config) {
    return '<?xml version="1.0" encoding="UTF-8"?>' +
      '<plist version="1.0"><dict><key>Label</key><string>' + xml(label) + '</string>' +
      '<key>ProgramArguments</key><array>' + [executable, "--config", config, "--api", api].map(function (arg) {
        return "<string>" + xml(arg) + "</string>";
      }).join("") + '</array><key>RunAtLoad</key><true/>' +
      '<key>StandardOutPath</key><string>' + xml(directory + "/service.log") + '</string>' +
      '<key>StandardErrorPath</key><string>' + xml(directory + "/service.log") + '</string></dict></plist>';
  }

  // Copy only the ordinary files required by the demo. Each runtime resolves its
  // relative files against its own API directory.
  var products = ["NyanQL", "Nyan8", "NyanPUI"];
  var sources = {
    NyanQL: ["api.json", "javascript/check-stock.js", "javascript/check-item.js", "javascript/check-deletion.js",
      "javascript/local-demo-request.js", "sql/items.sql", "sql/update-stock.sql", "sql/create-item.sql", "sql/delete-item.sql"],
    Nyan8: ["api.json", "javascript/items-api.js"],
    NyanPUI: ["api.json", "html/forms/Form1.html", "server/sqlite-items.js", "server/sqlite-stock.js", "server/sqlite-item.js"]
  };
  var labels = {NyanQL: "ql", Nyan8: "relay", NyanPUI: "web"};

  function prepare(config, id, database, route, webPort) {
    var prepareFiles = "";
    var root = config.directory + "/" + id;
    var ports = config.ports;
    var password = nyanRandomBase64URL(32);
    var link = {port: ports.NyanQL, username: "nyanrad-demo", password: password};
    var db = database === "sqlite" ? "items.sqlite" : "items.duckdb";
    var ql = {Port: ports.NyanQL, DBType: database,
      DBName: config.directory + "/" + db + (database === "sqlite" ? "?_busy_timeout=5000" : ""),
      BasicAuth: {Username: link.username, Password: link.password},
      MaxOpenConnections: 1, MaxIdleConnections: 1,
      sqlResultLimits: {maxRows: 100, maxBytes: 262144}, log: {EnableLogging: false}};
    var apiOrigin = "http://127.0.0.1:" + webPort;
    var copying = route === "nyan8" ? products : ["NyanQL", "NyanPUI"];

    copying.forEach(function (product) {
      var dirname = root + "/" + product;
      var label = "app.nyanrad.item-demo." + id + "." + labels[product];
      prepareFiles += '/bin/mkdir -p "$run/' + product + '" || exit 74\n';
      sources[product].forEach(function (file) {
        var contents = nyanGetFile("../examples/sqlite-list/" + product + "/" + file);
        if (typeof contents !== "string" || !contents) throw new Error();
        var destination = product + "/" + file;
        prepareFiles += '/bin/mkdir -p "$run/' + destination.slice(0, destination.lastIndexOf("/")) + '" || exit 74\n';
        prepareFiles += put(destination, contents);
      });
      prepareFiles += put(labels[product] + ".plist", plist(label, config.executables[product], dirname,
        dirname + "/api.json", dirname + "/config.json"));
    });

    prepareFiles += put("NyanQL/config.json", JSON.stringify(ql));
    if (route === "nyan8") {
      // The relay compares the Basic header with the encoded form of this
      // fixed username and a random ASCII password.
      var relaySecret = nyanRandomBase64URL(32);
      prepareFiles += put("Nyan8/config.json", JSON.stringify({Port: ports.Nyan8, bindAddress: "127.0.0.1",
        receiveLimits: {httpBodyBytes: "16KB"}, log: {EnableLogging: false}}));
      prepareFiles += "relay_auth=$(printf '%s' " + quote("nyanrad:" + relaySecret) +
        " | /usr/bin/base64) || exit 74\n";
      prepareFiles += "printf '%s%s%s\\n' " +
        quote(JSON.stringify(link).slice(0, -1) + ',"nyanpuiAuthorization":"Basic ') +
        ' "$relay_auth" ' + quote('"}') + ' > "$run/Nyan8/nyanql-link.local.json" || exit 74\n';
      link = {port: ports.Nyan8, username: "nyanrad", password: relaySecret};
    }
    prepareFiles += put("NyanPUI/config.json", JSON.stringify({port: webPort, listenIP: "127.0.0.1",
      log: {EnableLogging: false}}));
    link.writeOrigin = apiOrigin;
    prepareFiles += put("NyanPUI/sqlite-list.local.json", JSON.stringify(link));
    return prepareFiles;
  }

  var headers = nyanGetRequestHeaders();
  var origin = headers.Origin || "";
  if (!/^http:\/\/127\.0\.0\.1:[1-9][0-9]{0,4}$/.test(origin) ||
      headers["Sec-Fetch-Site"] !== "same-origin" || headers["X-Nyanrad-Item-Demo"] !== "1" ||
      (headers["Content-Type"] || "").split(";")[0] !== "application/json") {
    return respond(403, {message: "このMacのNyanRAD画面から操作してください。"});
  }

  var input = nyanAllParams;
  var action = input.action;
  var database = action === "start" ? input.database : "";
  var route = action === "start" ? input.route : "";
  if ((action !== "status" && action !== "start" && action !== "stop") ||
      (action === "start" && ((database !== "sqlite" && database !== "duckdb") || (route !== "direct" && route !== "nyan8"))) ||
      (action === "stop" && (typeof input.runId !== "string" || !/^[A-Za-z0-9_-]{24}$/.test(input.runId)))) {
    return respond(400, {message: "実行する構成を確認してください。"});
  }

  try {
    if (!NyanRADLocalProjects.listeningOnlyOnLoopback(origin)) {
      return respond(403, {message: "NyanRADのローカル待ち受け設定を確認してください。"});
    }
    var config = settings(origin);
    var startId = action === "start" ? nyanRandomBase64URL(18) : "";
    var webPort = action === "start" ? config.ports.NyanPUI[database][route] : 0;
    var plan = action === "start" ? prepare(config, startId, database, route, webPort) : "";
    var portArguments = [config.ports.NyanQL, config.ports.Nyan8, webPort].join(" ");
    var script = nyanGetFile("server/item-demo-launch.txt");
    if (typeof script !== "string" || !script.includes("# START CONFIGURATION")) throw new Error();
    // Operator-owned configuration and validated options are passed as arguments.
    // The lifecycle shell text is internal to the NyanRAD host, never to the app.
    var command = "/bin/sh -c " + quote(script.replace("# START CONFIGURATION", function () { return plan; })) +
      " nyanrad " + [config.directory, action, database, route, startId, action === "stop" ? input.runId : "",
        config.executables.NyanQL, config.executables.Nyan8, config.executables.NyanPUI].map(quote).join(" ") + " " + portArguments;
    var result = nyanHostExec(command);
    if (!result.success) throw new Error();
    var reply = JSON.parse(result.stdout);
    if (reply.state === "running") reply.url = "http://127.0.0.1:" + reply.port + "/Form1";
    return respond(reply.code, reply);
  } catch (error) {
    return respond(503, {message: "品目管理のローカル設定や試用ファイルを確認してください。"});
  }
}());
