import {formHTML, newControl, newForm} from "../../app/web/form-source.mjs";

const form = {...newForm("Form1"), title: "品目の在庫を変更", height: 455};
const table = {
  ...newControl("table", 18, 18, []), width: 510, height: 170, source: "sqlite", rowKey: "id",
  columns: [
    {key: "id", label: "品目ID", width: 80},
    {key: "name", label: "品目名", width: 145},
    {key: "stock", label: "在庫", width: 70}
  ]
};
const controls = [
  table,
  {...newControl("label", 20, 212, []), name: "NameLabel", text: "品目名", labelFor: "ItemName"},
  {...newControl("input", 138, 208, []), name: "ItemName", width: 250, readOnly: true},
  {...newControl("label", 20, 255, []), name: "StockLabel", text: "在庫数", labelFor: "Stock"},
  {...newControl("input", 138, 251, []), name: "Stock", width: 115, enabled: false},
  {...newControl("button", 268, 251, []), name: "SaveStock", text: "保存", enabled: false},
  {...newControl("label", 20, 301, []), name: "SaveResult", text: "一覧から品目を選んでください。", width: 530, height: 75}
];
const handlers = [
  {target: table.name, event: "RowSelect", body: `const stock = document.getElementById("Stock");
const save = document.getElementById("SaveStock");
if (save.dataset.saving) return;
document.getElementById("ItemName").value = value.row.name;
stock.value = value.row.stock;
stock.dataset.id = String(value.key);
stock.dataset.previous = String(value.row.stock);
stock.disabled = false;
save.disabled = false;
target.caption.querySelector("output").textContent = JSON.stringify({key: value.key, row: value.row});
document.getElementById("SaveResult").textContent = "在庫数を入力して保存してください。";`},
  {target: "SaveStock", event: "Click", body: `const stock = document.getElementById("Stock");
const status = document.getElementById("SaveResult");
const table = document.getElementById("Table1");
const id = Number(stock.dataset.id);
const previous = Number(stock.dataset.previous);
const next = Number(stock.value.trim());
if (!Number.isSafeInteger(id) || !Number.isSafeInteger(previous)) {
  status.textContent = "先に品目を選んでください。";
  return;
}
if (!/^\\d+$/.test(stock.value.trim()) || !Number.isSafeInteger(next)) {
  status.textContent = "在庫数を0以上の整数で入力してください。";
  stock.focus();
  return;
}
const reload = table.caption.querySelector("button");
stock.disabled = true;
target.disabled = true;
target.dataset.saving = "1";
reload.disabled = true;
status.textContent = "保存中…";
void (async () => {
  try {
    const response = await fetch("/sqlite-stock", {
      method: "POST",
      headers: {"Content-Type": "application/json", "X-Nyanrad-Stock": "1"},
      body: JSON.stringify({id, stock: next, previous})
    });
    const result = await response.json();
    if (!response.ok || result.success !== true) throw new Error(result.error || "保存を確認できませんでした。");
    reload.disabled = false;
    reload.click();
    status.textContent = result.row.name + "の在庫を " + result.row.stock + " に保存しました。";
  } catch (error) {
    status.textContent = error.message;
    stock.disabled = false;
    target.disabled = false;
  } finally {
    delete target.dataset.saving;
    if (stock.dataset.id) reload.disabled = false;
  }
})();`},
  {target: form.name, event: "Load", body: `const stock = document.getElementById("Stock");
const save = document.getElementById("SaveStock");
stock.inputMode = "numeric";
document.getElementById("SaveResult").setAttribute("role", "status");
const table = document.getElementById("Table1");
table.caption.querySelector("button").addEventListener("click", () => {
  document.getElementById("ItemName").value = "";
  stock.value = "";
  delete stock.dataset.id;
  delete stock.dataset.previous;
  stock.disabled = true;
  save.disabled = true;
});`}
];
process.stdout.write(formHTML(form, controls, false, handlers));
