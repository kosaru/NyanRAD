export function parseRows(text) {
  if (!text.trim()) return [];
  const rows = JSON.parse(text);
  if (!Array.isArray(rows) || rows.some((row) => !row || typeof row !== "object" || Array.isArray(row))) {
    throw new Error("行データはJSONのオブジェクトの配列で入力してください。");
  }
  return rows;
}

// This function is emitted as ordinary JavaScript in the generated form.
// It uses the table's headers and data attributes and has no designer dependencies.
function mountTable(table) {
  const header = table.tHead.rows[0];
  const fields = Array.from(header.cells, (cell) => cell.dataset.field);
  const body = table.tBodies[0];
  const keyField = table.dataset.rowKey;
  const keyMode = keyField ? "field" : "index";
  const caption = table.createCaption();
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  caption.append(status);
  const selectHeading = document.createElement("th");
  selectHeading.scope = "col";
  selectHeading.textContent = "選択";
  header.prepend(selectHeading);
  if (table.querySelector("colgroup")) table.querySelector("colgroup").prepend(document.createElement("col"));

  function render(input) {
    body.replaceChildren();
    if (!Array.isArray(input) || input.some((row) => !row || typeof row !== "object" || Array.isArray(row))) {
      status.textContent = "行データはオブジェクトの配列で指定してください。";
      return;
    }
    let rows;
    try {
      rows = structuredClone(input);
    } catch {
      status.textContent = "行データを読み込めませんでした。";
      return;
    }
    const keys = rows.map((row, index) => keyField
      ? Object.hasOwn(row, keyField) ? row[keyField] : undefined
      : index + 1);
    const missing = keyField && keys.some((key) =>
      typeof key === "string" ? !key.trim() : typeof key !== "number" || !Number.isFinite(key));
    const duplicate = keyField && new Set(keys).size !== keys.length;
    const description = keyField ? "行キー " + keyField : "現在の行番号（1から）";
    status.textContent = missing ? "行キー「" + keyField + "」が空欄か無効です。"
      : duplicate ? "行キー「" + keyField + "」が重複しています。"
      : rows.length ? description : "データがありません。";

    let active;
    rows.forEach((row, index) => {
      const number = index + 1;
      const tr = body.insertRow();
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = String(number);
      button.setAttribute("aria-label", number + "行目を選択");
      button.setAttribute("aria-pressed", "false");
      button.disabled = Boolean(missing || duplicate);
      tr.insertCell().append(button);
      for (const field of fields) {
        const value = Object.hasOwn(row, field) ? row[field] : null;
        tr.insertCell().textContent = value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
      }
      tr.addEventListener("click", (event) => {
        if (button.disabled) return;
        if (active) active.setAttribute("aria-pressed", "false");
        active = button;
        button.setAttribute("aria-pressed", "true");
        const key = keys[index];
        status.textContent = description + "　選択 " + String(key);
        const value = {key, row: structuredClone(row), rowNumber: number, keyMode};
        table.dispatchEvent(new CustomEvent("rowselect", {detail: {value, event}}));
      });
    });
  }

  table.addEventListener("rowschange", (event) => render(event.detail));
  if (table.dataset.source !== "sqlite") {
    render(JSON.parse(table.dataset.rows || "[]"));
    return;
  }

  const reload = document.createElement("button");
  reload.type = "button";
  reload.textContent = "再読込";
  const result = document.createElement("output");
  result.setAttribute("aria-label", "行選択の結果");
  result.style.display = "block";
  caption.append(" ", reload, result);

  async function fetchRows() {
    reload.disabled = true;
    body.replaceChildren();
    result.textContent = "";
    status.textContent = "SQLiteから読み込み中…";
    try {
      const response = await fetch("/sqlite-items", {cache: "no-store", credentials: "omit"});
      const payload = await response.json();
      if (!response.ok || payload.success !== true || !Array.isArray(payload.rows)) {
        throw new Error(payload.error || "NyanQLの応答を確認してください。");
      }
      render(payload.rows);
    } catch (error) {
      status.textContent = "SQLiteから取得できませんでした。 " + error.message;
    } finally {
      reload.disabled = false;
    }
  }

  reload.addEventListener("click", fetchRows);
  fetchRows();
}

export function tableRuntime(name) {
  return '<script type="module">\n(' + mountTable.toString() + ')(document.getElementById(' +
    JSON.stringify(name) + '));\n</script>';
}
