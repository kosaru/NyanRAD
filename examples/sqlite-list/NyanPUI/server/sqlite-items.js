/* INT-NYANRAD-003-EDIT / ERROR. Fixed, read-only NyanQL API. */
(function () {
  "use strict";

  function respond(status, body) {
    return {status: status, contentType: "application/json", headers: {"Cache-Control": "no-store"}, body: body};
  }

  try {
    var config = JSON.parse(nyanGetFile("sqlite-list.local.json"));
    if (!config || !/^[1-9][0-9]{0,4}$/.test(config.port) || Number(config.port) > 65535 ||
        typeof config.username !== "string" || !config.username ||
        typeof config.password !== "string" || !config.password) {
      return respond(503, {success: false, error: "SQLiteの試用接続が設定されていません。"});
    }
    var result = JSON.parse(nyanGetAPI("http://127.0.0.1:" + config.port + "/items", config.username, config.password));
    if (!result || result.success !== true || !Array.isArray(result.result)) {
      return respond(502, {success: false, error: "NyanQLからSQLiteの一覧を取得できませんでした。"});
    }
    return respond(200, {success: true, rows: result.result});
  } catch (error) {
    return respond(503, {success: false, error: "NyanQLとの接続またはSQLiteの設定を確認してください。"});
  }
}());
