/* INT-NYANRAD-003-EDIT / ERROR. Update one item in the dedicated demo database. */
(function () {
  "use strict";

  function respond(status, body) {
    return {status: status, contentType: "application/json", headers: {"Cache-Control": "no-store"}, body: body};
  }

  function validStock(value) {
    return Number.isSafeInteger(value) && value >= 0;
  }

  try {
    var config = JSON.parse(nyanGetFile("sqlite-list.local.json"));
    if (!config || !/^http:\/\/127\.0\.0\.1:[1-9][0-9]{0,4}$/.test(config.writeOrigin || "") ||
        !/^[1-9][0-9]{0,4}$/.test(config.port) || Number(config.port) > 65535 ||
        typeof config.username !== "string" || !config.username ||
        typeof config.password !== "string" || !config.password) {
      return respond(503, {success: false, error: "在庫を更新するためのローカル設定を確認してください。"});
    }
    var headers = nyanGetRequestHeaders();
    if (headers.Origin !== config.writeOrigin || headers["Sec-Fetch-Site"] !== "same-origin" ||
        headers["X-Nyanrad-Stock"] !== "1" || (headers["Content-Type"] || "").split(";")[0] !== "application/json") {
      return respond(403, {success: false, error: "このフォームを開いた画面から保存してください。"});
    }
    var input = nyanAllParams;
    if (!Number.isSafeInteger(input.id) || input.id <= 0 || !validStock(input.stock) || !validStock(input.previous)) {
      return respond(400, {success: false, error: "品目を選び、在庫数を0以上の整数で入力してください。"});
    }
    var payload = JSON.stringify({id: input.id, stock: input.stock, previous: input.previous});
    var result = JSON.parse(nyanJsonAPI("http://127.0.0.1:" + config.port + "/stock", payload, config.username, config.password));
    if (!result || result.success !== true || !Array.isArray(result.result)) {
      return respond(502, {success: false, error: "NyanQLから保存結果を確認できませんでした。"});
    }
    if (result.result.length === 0) {
      return respond(409, {success: false, error: "在庫が変更されたか、品目が見つかりません。一覧を再読込してください。"});
    }
    var row = result.result[0];
    if (result.result.length !== 1 || row.id !== input.id || row.stock !== input.stock) {
      return respond(502, {success: false, error: "NyanQLから保存結果を確認できませんでした。"});
    }
    return respond(200, {success: true, row: row});
  } catch (error) {
    return respond(503, {success: false, error: "NyanQLとの接続またはSQLiteの設定を確認してください。"});
  }
}());
