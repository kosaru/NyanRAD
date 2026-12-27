import {formHTML, newControl, newForm} from "../../app/web/form-source.mjs";

const form = {...newForm("Form1"), title: "品目と在庫の管理", height: 530};
const table = {
  ...newControl("table", 18, 18, []), width: 565, height: 200, source: "sqlite", rowKey: "id",
  columns: [
    {key: "id", label: "品目ID", width: 80},
    {key: "name", label: "品目名", width: 170},
    {key: "stock", label: "在庫", width: 72},
    {key: "warehouse", label: "倉庫", width: 100}
  ]
};

const controls = [
  table,
  {...newControl("button", 20, 232, []), name: "NewItem", text: "新しい品目", width: 120},
  {...newControl("button", 150, 232, []), name: "DeleteItem", text: "削除", enabled: false},
  {...newControl("button", 260, 232, []), name: "CancelNew", text: "登録を中止", width: 110, visible: false},
  {...newControl("label", 20, 288, []), name: "NameLabel", text: "品目名", labelFor: "ItemName"},
  {...newControl("input", 138, 284, []), name: "ItemName", width: 250, readOnly: true},
  {...newControl("label", 20, 331, []), name: "WarehouseLabel", text: "倉庫", labelFor: "Warehouse"},
  {...newControl("input", 138, 327, []), name: "Warehouse", width: 180, readOnly: true},
  {...newControl("label", 20, 374, []), name: "StockLabel", text: "在庫数", labelFor: "Stock"},
  {...newControl("input", 138, 370, []), name: "Stock", width: 115, enabled: false},
  {...newControl("button", 268, 370, []), name: "SaveStock", text: "保存", enabled: false},
  {...newControl("label", 20, 420, []), name: "SaveResult", text: "一覧から品目を選ぶか、新しい品目を登録してください。", width: 555, height: 75}
];

// These functions are authored as normal JS and emitted as routine event bodies.
function loadForm() {
  const form = document.querySelector("main");
  const table = document.getElementById("Table1");
  const name = document.getElementById("ItemName");
  const warehouse = document.getElementById("Warehouse");
  const stock = document.getElementById("Stock");
  const save = document.getElementById("SaveStock");
  const remove = document.getElementById("DeleteItem");
  const cancel = document.getElementById("CancelNew");
  const status = document.getElementById("SaveResult");
  const reload = table.caption.querySelector("button");
  const add = document.getElementById("NewItem");
  let selected = null;
  let mode = "idle";
  let busy = false;

  stock.inputMode = "numeric";
  name.maxLength = warehouse.maxLength = 100;
  for (const input of [name, warehouse, stock]) input.removeAttribute("aria-label");
  status.setAttribute("role", "status");
  Object.assign(table.style, {display: "block", overflowY: "auto", tableLayout: "fixed"});

  function setFields(row, nextMode) {
    selected = row;
    mode = nextMode;
    name.value = row?.name ?? "";
    warehouse.value = row?.warehouse ?? "";
    stock.value = row?.stock ?? "";
    name.readOnly = warehouse.readOnly = mode !== "create";
    stock.disabled = save.disabled = mode === "idle";
    remove.disabled = mode !== "edit";
    cancel.hidden = mode !== "create";
    save.textContent = mode === "create" ? "登録" : "保存";
  }

  function reset() {
    setFields(null, "idle");
    for (const button of table.querySelectorAll('button[aria-pressed="true"]')) button.setAttribute("aria-pressed", "false");
    table.caption.querySelector("output").textContent = "";
  }

  // A normal DOM event connects the generated RowSelect event to the form.
  form.addEventListener("itemselect", ({detail}) => {
    if (busy) return;
    setFields(detail.row, "edit");
    table.caption.querySelector("output").textContent = JSON.stringify({key: detail.key, row: detail.row});
    status.textContent = "在庫数を変更して保存するか、この品目を削除できます。";
  });
  add.addEventListener("click", () => {
    reset();
    setFields(null, "create");
    status.textContent = "品目名・倉庫・在庫数を入力してください。";
    name.focus();
  });
  cancel.addEventListener("click", () => {
    reset();
    status.textContent = "登録を中止しました。";
  });
  reload.addEventListener("click", reset);

  async function submit(endpoint, data, message) {
    busy = true;
    add.disabled = cancel.disabled = remove.disabled = save.disabled = stock.disabled = reload.disabled = true;
    name.readOnly = warehouse.readOnly = true;
    table.tBodies[0].inert = true;
    status.textContent = "処理中…";
    let done = false;
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {"Content-Type": "application/json", "X-Nyanrad-Stock": "1"},
        body: JSON.stringify(data)
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) throw new Error(result.error || "処理結果を確認できませんでした。");
      done = true;
      reload.disabled = false;
      reload.click();
      status.textContent = message(result.row);
    } catch (error) {
      status.textContent = error.message;
    } finally {
      busy = false;
      table.tBodies[0].inert = false;
      add.disabled = cancel.disabled = false;
      if (!done) {
        reload.disabled = stock.disabled = save.disabled = false;
        name.readOnly = warehouse.readOnly = mode !== "create";
        remove.disabled = mode !== "edit";
      }
    }
  }

  save.addEventListener("click", () => {
    if (busy || mode === "idle") return;
    const value = stock.value.trim();
    const quantity = Number(value);
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(quantity)) {
      status.textContent = "在庫数を0以上の整数で入力してください。";
      stock.focus();
      return;
    }
    if (mode === "create") {
      if (!name.value.trim() || !warehouse.value.trim()) {
        status.textContent = "品目名と倉庫を入力してください。";
        return;
      }
      void submit("/sqlite-item", {action: "create", name: name.value, stock: quantity, warehouse: warehouse.value},
        (row) => row.name + "を登録しました（品目ID " + row.id + "）。");
      return;
    }
    void submit("/sqlite-stock", {id: selected.id, stock: quantity, previous: selected.stock},
      (row) => row.name + "の在庫を " + row.stock + " に保存しました。");
  });
  remove.addEventListener("click", () => {
    if (busy || !selected) return;
    if (!window.confirm(selected.name + "（品目ID " + selected.id + "）を削除しますか？")) {
      status.textContent = "削除を取り消しました。";
      return;
    }
    void submit("/sqlite-item", {action: "delete", ...selected}, (row) => row.name + "を削除しました。");
  });
}

const handlers = [
  {target: table.name, event: "RowSelect",
    body: 'target.closest("main").dispatchEvent(new CustomEvent("itemselect", {detail: value}));'},
  {target: form.name, event: "Load", body: "(" + loadForm.toString() + ")();"}
];
process.stdout.write(formHTML(form, controls, false, handlers));
