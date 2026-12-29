/* Served only by the test fixture. The token arrives in the URL fragment. */
"use strict";

window.addEventListener("DOMContentLoaded", async () => {
  const params = new URLSearchParams(location.hash.slice(1));
  const token = params.get("token");
  const marker = params.get("marker");
  history.replaceState(null, "", "/");
  const form = document.querySelector("#new-project");
  const status = document.querySelector("#result");
  let phase = "designer";
  window.addEventListener("unhandledrejection", ({reason}) => {
    const detail = (phase + " " + String(reason)).replace(/[^A-Za-z0-9 -]/g, "").slice(0, 100);
    void fetch("/create-project", {
      method: "POST",
      headers: {"Content-Type": "application/json", "X-Nyanrad-Token": token},
      body: JSON.stringify({name: marker + "-failed-" + detail, location: "", configuration: "without-form"})
    });
  }, {once:true});

  async function waitUntil(predicate) {
    for (let i = 0; i < 120; i += 1) {
      if (predicate()) return;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    throw new Error("UI test timed out");
  }

  if (!token || !marker) return;
  const palette = document.querySelector('#palette');
  const canvas = document.querySelector('#form-canvas');
  palette.querySelector('[data-kind="button"]').click();
  const rect = canvas.getBoundingClientRect();
  canvas.dispatchEvent(new MouseEvent('click', {clientX: rect.left + 110, clientY: rect.top + 90, bubbles: true}));
  const caption = document.querySelector('#control-properties [name="text"]');
  caption.value = 'Safariで確認';
  caption.dispatchEvent(new Event('change', {bubbles: true}));
  document.querySelector('#designer-file').click();
  const title = document.querySelector('#form-properties [name="title"]');
  title.value = 'Safariフォーム';
  title.dispatchEvent(new Event('change', {bubbles: true}));
  canvas.querySelector('[aria-label="ボタン Button1"]').dispatchEvent(new MouseEvent('dblclick', {bubbles: true}));
  const eventBody = document.querySelector('#event-body');
  eventBody.value = 'target.textContent = "実行済み";';
  eventBody.dispatchEvent(new Event('input', {bubbles: true}));
  document.querySelector('#tab-design').click();
  palette.querySelector('[data-kind="select"]').click();
  canvas.dispatchEvent(new MouseEvent('click', {clientX: rect.left + 80, clientY: rect.top + 150, bubbles: true}));
  document.querySelector('[data-add="options"]').click();
  const option = document.querySelector('#option-rows [data-index="1"] input[data-field="label"]');
  option.value = '大阪';
  option.dispatchEvent(new Event('change', {bubbles: true}));
  const initial = document.querySelector('#option-properties select');
  initial.value = '1';
  initial.dispatchEvent(new Event('change', {bubbles: true}));
  palette.querySelector('[data-kind="table"]').click();
  canvas.dispatchEvent(new MouseEvent('click', {clientX: rect.left + 80, clientY: rect.top + 205, bubbles: true}));
  const rowKey = document.querySelector('#control-properties [name="rowKey"]');
  rowKey.value = 'column1';
  rowKey.dispatchEvent(new Event('change', {bubbles: true}));
  document.querySelector('#add-sample-rows').click();
  canvas.querySelector('[aria-label="一覧表 Table1"]').dispatchEvent(new MouseEvent('dblclick', {bubbles: true}));
  if (document.querySelector('#event-name').value !== 'RowSelect') throw new Error("RowSelect is unavailable");
  eventBody.value = 'target.dataset.chosen = JSON.stringify(value);';
  eventBody.dispatchEvent(new Event('input', {bubbles: true}));
  document.querySelector('#tab-html').click();
  const html = document.querySelector('#generated-html').value;
  if (!html.includes('>Safariで確認</button>') || !html.includes('<option value="2" selected>大阪</option>') ||
      !html.includes('<title>Safariフォーム</title>') || !html.includes('data-target="Button1" data-event="Click"') ||
      !html.includes('target.textContent = "実行済み";') || !html.includes('data-event="RowSelect"')) {
    throw new Error('Designer property edit did not update ordinary form source');
  }
  const runtime = document.createElement("iframe");
  runtime.hidden = true;
  runtime.srcdoc = html;
  document.body.append(runtime);
  const row = () => runtime.contentDocument?.querySelector('#Table1 button[aria-label="2行目を選択"]');
  await waitUntil(row);
  row().click();
  const selection = JSON.parse(runtime.contentDocument.querySelector("#Table1").dataset.chosen);
  if (selection.key !== 2 || selection.row.column1 !== 2 || selection.keyMode !== "field") {
    throw new Error("Wrong row selection data in Safari");
  }
  if (params.get("sqlite") === "True") {
    document.querySelector('#tab-design').click();
    const source = document.querySelector('#control-properties [name="source"]');
    source.value = 'sqlite';
    source.dispatchEvent(new Event('change', {bubbles: true}));
    document.querySelector('#use-sqlite-items').click();
    document.querySelector('#tab-html').click();
    runtime.srcdoc = document.querySelector('#generated-html').value;
    await waitUntil(() => row() && runtime.contentDocument.querySelector('tbody').textContent.includes('ボールペン'));
    row().click();
    const sqlite = JSON.parse(runtime.contentDocument.querySelector("#Table1").dataset.chosen);
    if (sqlite.key !== 204 || sqlite.row.name !== "ボールペン" || sqlite.row.warehouse !== "大阪") {
      throw new Error("Wrong SQLite row in Safari");
    }
  }
  runtime.remove();
  if (params.get("stockOrigin")) {
    phase = "item-demo-selector";
    document.querySelector("#show-item-demo").click();
    const picker = document.querySelector("#item-demo-selection");
    if (picker.elements.database.value !== "sqlite" || picker.elements.route.value !== "direct") {
      throw new Error("Wrong demo defaults");
    }
    picker.elements.database.value = params.get("database");
    picker.elements.route.value = params.get("route");
    picker.requestSubmit();
    const demo = document.querySelector("#open-item-demo");
    await waitUntil(() => !demo.hidden);
    const expected = params.get("stockOrigin") + "/Form1";
    if (demo.href !== expected || demo.target !== "_blank") throw new Error("Wrong demo target");
    document.querySelector("#close-item-demo").click();
    phase = "stock-form";
    const stockForm = document.createElement("iframe");
    stockForm.hidden = true;
    let stockResult;
    const receiveStockResult = (event) => {
      if (event.source === stockForm.contentWindow && event.origin === params.get("stockOrigin")) {
        stockResult = event.data;
      }
    };
    window.addEventListener("message", receiveStockResult);
    stockForm.src = expected + "?check=safari";
    document.body.append(stockForm);
    await waitUntil(() => stockResult);
    window.removeEventListener("message", receiveStockResult);
    stockForm.remove();
    if (stockResult !== "stock-saved") throw new Error(stockResult);
  }
  phase = "create-and-open";
  const confirm = window.confirm;
  window.confirm = () => true;
  document.querySelector("#toggle-project").click();
  form.elements.name.value = marker;
  form.elements.token.value = token;
  form.requestSubmit();
  await waitUntil(() => status.textContent === "プロジェクトを作成しました。");
  window.confirm = confirm;
  if (document.querySelector("#designer").hidden || document.querySelector("#form-name").textContent !== "Form1") {
    throw new Error("The designer did not show the empty form");
  }
  form.requestSubmit();
  await waitUntil(() => !document.querySelector("#collision").hidden);
  document.querySelector("#choose-location").click();
  if (document.activeElement !== form.elements.location) throw new Error("Wrong focus");
  document.querySelector("#cancel").click();
  if (status.textContent !== "新規作成を中止しました。") throw new Error("Cancel not shown");
  const open = document.querySelector("#open-project");
  open.elements.location.value = marker;
  open.requestSubmit();
  await waitUntil(() => document.querySelector("#open-result").textContent === "プロジェクトを開きました。");
  if (document.querySelector("#designer").hidden ||
      !document.querySelector("#source-text").textContent.includes('id="Form1"')) {
    throw new Error("Opening did not show the original form source");
  }
  const done = await fetch("/create-project", {
    method: "POST",
    headers: {"Content-Type": "application/json", "X-Nyanrad-Token": token},
    body: JSON.stringify({name: marker + "-complete", location: "", configuration: "without-form"})
  });
  if (done.status !== 201) throw new Error("Completion marker failed");
  form.elements.token.value = "";
});
