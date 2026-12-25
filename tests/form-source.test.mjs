import assert from "node:assert/strict";
import {test} from "node:test";
import {formHTML, newControl, tools, validate} from "../app/web/form-source.mjs";

test("all palette controls produce native HTML in a fixed-position NyanPUI form", () => {
  const controls = Object.keys(tools).map((kind, index) => newControl(kind, index, 12, []));
  const source = formHTML("Form1", controls);
  for (const tag of ["main", "label", "input", "textarea", "button", "select", "table"]) {
    assert.match(source, new RegExp("<" + tag + "\\b"));
  }
  assert.match(source, /position:absolute;left:3px;top:12px/);
  assert.doesNotMatch(source, /<script|NyanRAD/);
});

test("property validation preserves the requested CSS units and rejects duplicate names", () => {
  const control = newControl("button", 5, 12, []);
  assert.equal(validate(control, [], "Form1"), "");
  assert.ok(validate({...control, x: -1}, [], "Form1"));
  assert.ok(validate({...control, height: .5}, [], "Form1"));
  assert.ok(validate({...control, name: "１件"}, [], "Form1"));
  assert.ok(validate(control, [control], "Form1"));
  assert.ok(validate({...control, name: "Form1"}, [], "Form1"));
});

test("captions are text and visibility and enabled state map to HTML attributes", () => {
  const control = newControl("button", 5, 12, []);
  const source = formHTML("Form1", [{...control, text: '<img src=x onerror="alert(1)">', visible: false, enabled: false}]);
  assert.match(source, / hidden type="button" disabled/);
  assert.match(source, /&lt;img/);
  assert.doesNotMatch(source, /<img/);
});

test("kind-specific properties produce native attributes and preserve option and column order", () => {
  const select = {...newControl("select", 10, 10, []), selectedIndex: 1,
    options: [{label: "東京", value: "tokyo"}, {label: "大阪", value: 'osaka"&'}]};
  const table = {...newControl("table", 20, 50, []),
    columns: [{key: "amount", label: "金額", width: 82}, {key: "name", label: "氏名", width: 120}]};
  const checked = {...newControl("checkbox", 15, 100, []), checked: true};
  const label = {...newControl("label", 15, 130, []), labelFor: checked.name};
  const source = formHTML("Form1", [select, table, checked, label]);
  assert.match(source, /<option value="tokyo">東京<\/option><option value="osaka&quot;&amp;" selected>大阪<\/option>/);
  assert.match(source, /<col style="width:82px"><col style="width:120px">/);
  assert.match(source, /data-field="amount">金額<\/th><th scope="col" data-field="name">氏名/);
  assert.match(source, /<input id="Check1" type="checkbox" checked>/);
  assert.match(source, / for="Check1">/);
  assert.ok(validate({...table, columns: [table.columns[0], table.columns[0]]}, [], "Form1"));
});
