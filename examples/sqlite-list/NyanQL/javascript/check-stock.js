/* Accept only the three values consumed by update-stock.sql. */
(function () {
  "use strict";
  var values = nyanAllParams;
  var valid = Number.isSafeInteger(values.id) && values.id > 0 &&
    Number.isSafeInteger(values.stock) && values.stock >= 0 &&
    Number.isSafeInteger(values.previous) && values.previous >= 0;
  return JSON.stringify(valid ? {success: true, status: 200} :
    {success: false, status: 400, error: {message: "在庫数は0以上の整数で指定してください。"}});
}());
