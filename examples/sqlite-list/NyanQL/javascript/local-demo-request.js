/* The local demo's database is reachable only from NyanPUI or Nyan8 on this Mac. */
(function () {
  "use strict";
  var local = nyanRequest.remoteIP === "127.0.0.1" || nyanRequest.remoteIP === "::1";
  return JSON.stringify(local ? {success: true, status: 200} :
    {success: false, status: 403, error: {message: "品目管理の試用DBは同じMacから接続してください。"}});
}());
