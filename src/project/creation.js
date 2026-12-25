/* INT-NYANRAD-001-CREATE, EXISTS, EMPTYDIR, CREATEFAIL, CREATEWITHFORM */
(function (root) {
  "use strict";

  function json(value) {
    return JSON.stringify(value, null, 2) + "\n";
  }

  function plan(name, configuration) {
    var settings = {name: name, port: 8009, log: {EnableLogging: false, Level: "info"}};
    var withForm = configuration === "with-form";
    var layout = withForm ? [
      {path: "NyanPUI/config.json", text: json(settings)},
      {path: "NyanPUI/api.json", text: json({
        html: {html: "./html/forms/Form1.html"},
        Form1: {html: "./html/forms/Form1.html"}
      })},
      {path: "NyanPUI/html/forms/Form1.html", text: [
        '<!doctype html>', '<html lang="ja">', '<meta charset="utf-8">',
        '<title>Form1</title>', '<main id="Form1" aria-label="Form1"></main>', '</html>', ''
      ].join("\n")}
    ] : [
      {path: "NyanQL/config.json", text: json({
        name: name, Port: 8008, DBType: "sqlite", DBName: "project.db"
      })},
      {path: "NyanQL/api.json", text: json({})}
    ];
    return {files: layout, form: withForm ? "Form1" : null};
  }

  function validate(input) {
    if (!input || typeof input.name !== "string" || !input.name.trim() ||
        input.name === "." || input.name === ".." ||
        /[\/\r\n\u0000]/.test(input.name)) {
      return "プロジェクト名を確認してください。";
    }
    if (input.configuration !== "with-form" && input.configuration !== "without-form") {
      return "プロジェクトの構成を選んでください。";
    }
    return null;
  }

  function create(input, destination) {
    var invalid = validate(input);
    if (invalid) return {status: "invalid", message: invalid, createdFiles: []};

    var output = plan(input.name, input.configuration);
    var files = [];
    var path = null;
    try {
      var target = destination.prepare(input.name);
      if (target.status === "occupied") {
        return {status: "occupied", path: target.path, createdFiles: files,
          choices: ["choose-another-location", "cancel"]};
      }
      path = target.path;
      for (var index = 0; index < output.files.length; index += 1) {
        var file = output.files[index];
        destination.writeNew(file.path, file.text);
        files.push(file.path);
      }
    } catch (error) {
      return {status: "failed", path: path, createdFiles: files,
        message: error && error.message ? error.message : "作成できませんでした。"};
    }

    return {status: "created", path: path, name: input.name, createdFiles: files,
      view: output.form ? "designer" : "project", form: output.form};
  }

  var api = {create: create, plan: plan};
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.NyanRADProjectCreation = api;
}(this));
