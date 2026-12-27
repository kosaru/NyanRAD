/* INT-NYANRAD-003-EDIT / ERROR. Relay the four demo operations through Nyan8. */
(function () {
  "use strict";

  function failure(status, message) {
    return {success: false, status: status, error: {message: message}};
  }

  try {
    var config = JSON.parse(nyanGetFile("nyanql-link.local.json"));
    if (!config || typeof config.nyanpuiAuthorization !== "string" ||
        !/^Basic [A-Za-z0-9+/]+={0,2}$/.test(config.nyanpuiAuthorization) ||
        !/^[1-9][0-9]{0,4}$/.test(config.port) || Number(config.port) > 65535 ||
        typeof config.username !== "string" || !config.username ||
        typeof config.password !== "string" || !config.password) {
      return failure(503, "Nyan8のローカル接続設定を確認してください。");
    }

    var headers = nyanGetRequestHeaders();
    if (headers.Authorization !== config.nyanpuiAuthorization) {
      return failure(401, "品目管理用のNyan8接続に認証が必要です。");
    }

    var input = nyanAllParams;
    var fields = {
      "items": [],
      "stock": ["id", "stock", "previous"],
      "create-item": ["name", "warehouse", "stock"],
      "delete-item": ["id", "name", "warehouse", "stock"]
    };
    if (!Object.prototype.hasOwnProperty.call(fields, input.api)) {
      return failure(404, "品目管理の操作が見つかりません。");
    }

    var url = "http://127.0.0.1:" + config.port + "/" + input.api;
    var raw;
    if (input.api === "items") {
      raw = nyanGetAPI(url, config.username, config.password);
    } else {
      if ((headers["Content-Type"] || "").split(";")[0] !== "application/json") {
        return failure(415, "品目を変更する場合はJSONを送信してください。");
      }
      var payload = {};
      fields[input.api].forEach(function (field) {
        payload[field] = input[field];
      });
      raw = nyanJsonAPI(url, JSON.stringify(payload), config.username, config.password);
    }

    var result = JSON.parse(raw);
    if (result && result.success === true && result.status === 200 && Array.isArray(result.result)) {
      return {success: true, status: 200, result: result.result};
    }
    return failure(502, "NyanQLからSQLiteの処理結果を確認できませんでした。");
  } catch (error) {
    return failure(503, "NyanQLへの接続とSQLiteの設定を確認してください。");
  }
}());
