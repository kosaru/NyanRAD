/* INT-NYANRAD-001-OPEN. Source files stay on disk in their existing format. */
(function (root) {
  "use strict";

  function settings(text, file) {
    try {
      var value = JSON.parse(text);
      if (value && typeof value === "object" && !Array.isArray(value)) return value;
    } catch (error) {
      // Report the relative path without including the setting's contents.
    }
    throw new Error(file + " のJSON設定を読み取れません。");
  }

  function read(path, projectFiles) {
    var files = [];
    var forms = [];
    var name;
    var found = false;

    ["NyanPUI", "NyanQL", "Nyan8"].forEach(function (product) {
      var configPath = product + "/config.json";
      var apiPath = product + "/api.json";
      var config = projectFiles.file(configPath);
      var api = projectFiles.file(apiPath);
      if (config === null && api === null) return;
      found = true;
      if (config === null || api === null) {
        throw new Error((config === null ? configPath : apiPath) + " が見つかりません。");
      }
      var configValue = settings(config, configPath);
      var apiValue = settings(api, apiPath);
      if (!name && typeof configValue.name === "string") name = configValue.name;
      files.push({path: configPath, source: config}, {path: apiPath, source: api});

      var sources = projectFiles.sources(product);
      if (product === "NyanPUI") {
        var seen = Object.create(null);
        Object.keys(apiValue).forEach(function (key) {
          var route = apiValue[key];
          var relative = route && route.html;
          if (typeof relative !== "string") return;
          var match = /^\.\/html\/forms\/([^/\r\n\u0000]+)\.html$/.exec(relative);
          if (!match || seen[relative]) return;
          var formPath = product + "/" + relative.slice(2);
          if (sources.indexOf(formPath) === -1) throw new Error(formPath + " が見つかりません。");
          seen[relative] = true;
          forms.push({name: match[1], path: formPath});
        });
      }
      sources.forEach(function (file) {
        var source = projectFiles.file(file);
        if (source === null) throw new Error(file + " が見つかりません。");
        files.push({path: file, source: source});
      });
    });
    if (!found) throw new Error("このフォルダのプロジェクト構成を読み取れません。");

    return {status: "opened", path: path, name: name || path.slice(path.lastIndexOf("/") + 1),
      files: files, forms: forms};
  }

  var api = {read: read};
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.NyanRADProjectOpen = api;
}(this));
