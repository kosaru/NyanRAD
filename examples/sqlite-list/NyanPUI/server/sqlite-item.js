/* INT-NYANRAD-003-EDIT / ERROR. Register or delete one item in the demo database. */
(function () {
  "use strict";

  function respond(status, body) {
    return {status: status, contentType: "application/json", headers: {"Cache-Control": "no-store"}, body: body};
  }

  function validText(value) {
    return typeof value === "string" && value.trim() && value.length <= 100 && !/[\x00-\x1f]/.test(value);
  }

  try {
    var cfg = JSON.parse(nyanGetFile("sqlite-list.local.json"));
    if (!cfg || !/^http:\/\/127\.0\.0\.1:[1-9][0-9]{0,4}$/.test(cfg.writeOrigin || "") ||
        !/^[1-9][0-9]{0,4}$/.test(cfg.port) || Number(cfg.port) > 65535 ||
        typeof cfg.username !== "string" || !cfg.username || typeof cfg.password !== "string" || !cfg.password) {
      return respond(503, {success: false, error: "品目を変更するためのローカル設定を確認してください。"});
    }
    var headers = nyanGetRequestHeaders();
    if (headers.Origin !== cfg.writeOrigin || headers["Sec-Fetch-Site"] !== "same-origin" ||
        headers["X-Nyanrad-Stock"] !== "1" || (headers["Content-Type"] || "").split(";")[0] !== "application/json") {
      return respond(403, {success: false, error: "このフォームを開いた画面から操作してください。"});
    }

    var input = nyanAllParams;
    var deleting = input.action === "delete";
    if ((!deleting && input.action !== "create") || !validText(input.name) || !validText(input.warehouse) ||
        !Number.isSafeInteger(input.stock) || input.stock < 0 ||
        (deleting && (!Number.isSafeInteger(input.id) || input.id <= 0))) {
      return respond(400, {success: false, error: "品目名・倉庫（各100文字以内）と、0以上の整数の在庫数を確認してください。"});
    }

    var data = {name: input.name, warehouse: input.warehouse, stock: input.stock};
    if (deleting) data.id = input.id;
    else {
      data.name = data.name.trim();
      data.warehouse = data.warehouse.trim();
    }
    var endpoint = deleting ? "/delete-item" : "/create-item";
    var result = JSON.parse(nyanJsonAPI("http://127.0.0.1:" + cfg.port + endpoint, JSON.stringify(data), cfg.username, cfg.password));
    if (result && result.success === true && Array.isArray(result.result)) {
      if (deleting && result.result.length === 0) {
        return respond(409, {success: false, error: "品目が変更されたか、すでに削除されています。一覧を再読込してください。"});
      }
      var row = result.result[0];
      if (result.result.length === 1 && row && Number.isSafeInteger(row.id) && row.id > 0 &&
          (!deleting || row.id === data.id) && row.name === data.name && row.warehouse === data.warehouse && row.stock === data.stock) {
        return respond(deleting ? 200 : 201, {success: true, row: row});
      }
    }
    return respond(502, {success: false, error: "NyanQLから処理結果を確認できませんでした。一覧を再読込してください。"});
  } catch (error) {
    return respond(503, {success: false, error: "NyanQLとの接続またはSQLiteの設定を確認してください。"});
  }
}());
