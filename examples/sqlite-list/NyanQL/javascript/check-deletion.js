(function () {
  "use strict";
  var values = nyanAllParams;
  var valid = Number.isSafeInteger(values.id) && values.id > 0 &&
    Number.isSafeInteger(values.stock) && values.stock >= 0 &&
    typeof values.name === "string" && typeof values.warehouse === "string";
  return JSON.stringify(valid ? {success: true, status: 200} :
    {success: false, status: 400, error: {message: "削除する品目を一覧から選んでください。"}});
}());
