(function () {
  "use strict";
  if (nyanRequest.remoteIP !== "127.0.0.1" && nyanRequest.remoteIP !== "::1") {
    return JSON.stringify({success: false, status: 403, error: {message: "品目管理の試用DBは同じMacから接続してください。"}});
  }
  var values = nyanAllParams;
  var valid = Number.isSafeInteger(values.id) && values.id > 0 &&
    Number.isSafeInteger(values.stock) && values.stock >= 0 &&
    typeof values.name === "string" && typeof values.warehouse === "string";
  return JSON.stringify(valid ? {success: true, status: 200} :
    {success: false, status: 400, error: {message: "削除する品目を一覧から選んでください。"}});
}());
