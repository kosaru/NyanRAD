(function () {
  "use strict";
  if (nyanRequest.remoteIP !== "127.0.0.1" && nyanRequest.remoteIP !== "::1") {
    return JSON.stringify({success: false, status: 403, error: {message: "品目管理の試用DBは同じMacから接続してください。"}});
  }
  var values = nyanAllParams;
  function text(value) {
    return typeof value === "string" && value.trim().length > 0 && value.length <= 100 && !/[\x00-\x1f]/.test(value);
  }
  var valid = text(values.name) && text(values.warehouse) && Number.isSafeInteger(values.stock) && values.stock >= 0;
  return JSON.stringify(valid ? {success: true, status: 200} :
    {success: false, status: 400, error: {message: "品目名・倉庫と在庫数を確認してください。"}});
}());
