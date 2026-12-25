import assert from "node:assert/strict";
import {test} from "node:test";
import {formHTML, newControl, tools, validate} from "../app/web/form-source.mjs";
import {eventProblem, eventsFor} from "../app/web/form-events.mjs";
import {parseRows} from "../app/web/table-rows.mjs";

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

test("event syntax is checked without executing the body and load follows event bindings", () => {
  const code = 'throw new Error("only at runtime");';
  assert.equal(eventProblem(code), "");
  assert.ok(eventProblem("const ="));
  assert.ok(eventProblem('target.textContent = "</script>";'));
  assert.deepEqual(eventsFor("input"), ["Change", "Input", "Focus", "Blur"]);
  const source = formHTML({name:"Form1", title:"受け付け & 入力", width: 500, height: 325, background:"#133456"},
    [newControl("button", 20, 25, [])], false, [
      {target:"Form1", event:"Load", body:"target.dataset.ready = 'yes';"},
      {target:"Button1", event:"Click", body:code}
    ]);
  assert.match(source, /<title>受け付け &amp; 入力<\/title>/);
  assert.match(source, /width: 500px; height: 325px; overflow: hidden; background-color: #133456/);
  assert.ok(source.indexOf('data-event="Click"') < source.indexOf('data-event="Load"'));
  assert.ok(source.includes(code));
});

test("row data must be records and is embedded as data in ordinary HTML", () => {
  assert.throws(() => parseRows("[null]"), /配列/);
  assert.throws(() => parseRows('{"id":1}'), /配列/);
  const rows = parseRows('[{"id":42,"column1":"<img>", "extra":{"active":true}}]');
  const table = {...newControl("table", 5, 15, []), rowKey:"id", rows};
  const source = formHTML("Form1", [table], false,
    [{target:"Table1", event:"RowSelect", body:"target.dataset.key = String(value.key);"}]);
  assert.match(source, /data-row-key="id"/);
  assert.match(source, /&lt;img&gt;/);
  assert.doesNotMatch(source, /<img>|<script[^>]+src=/);
  assert.match(source, /target.addEventListener\("rowselect"/);
});

test("SQLite-backed tables fetch their rows through NyanPUI without bundled rows or credentials", () => {
  const table = {...newControl("table", 5, 15, []), source:"sqlite", rowKey:"id",
    rows:[{id:42,column1:"manual fixture"}]};
  const source = formHTML("Form1", [table]);
  assert.match(source, /data-source="sqlite" data-row-key="id"/);
  assert.match(source, /fetch\("\/sqlite-items"/);
  assert.doesNotMatch(source, /manual fixture|Authorization|data-rows=/);
});
