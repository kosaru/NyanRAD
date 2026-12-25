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
