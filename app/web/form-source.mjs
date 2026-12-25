import {eventHTML, eventsFor, readEvent} from "./form-events.mjs";
import {tableRuntime} from "./table-rows.mjs";

export const formSize = {width: 620, height: 400};
export const validName = (name) => /^[A-Za-z_][A-Za-z0-9_]*$/.test(name);
export const validSize = (size) => Number.isSafeInteger(size) && size > 0;

export function newForm(name) {
  return {name, title: name, ...formSize, background: "#ffffff"};
}

export const tools = {
  label: {label: "ラベル", prefix: "Label", text: "ラベル", width: 100, height: 28},
  input: {label: "入力欄", prefix: "Text", text: "", width: 168, height: 32, value: true},
  textarea: {label: "複数行入力", prefix: "TextArea", text: "", width: 168, height: 68, value: true},
  button: {label: "ボタン", prefix: "Button", text: "ボタン", width: 100, height: 34},
  checkbox: {label: "チェック", prefix: "Check", text: "チェック", width: 125, height: 30},
  select: {label: "選択欄", prefix: "Select", width: 150, height: 32},
  table: {label: "一覧表", prefix: "Table", width: 220, height: 92}
};

const escape = (text) => String(text).replace(/[&<>"']/g, (character) =>
  ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[character]);

export function newControl(kind, x, y, controls) {
  const tool = tools[kind];
  let number = 1;
  while (controls.some(({name}) => name === tool.prefix + number)) number += 1;
  return {kind, name: tool.prefix + number, text: tool.text || "", x, y,
    width: tool.width, height: tool.height, visible: true, enabled: true,
    placeholder: "", readOnly: false, checked: false, labelFor: "",
    options: [{label: "選択肢 1", value: "1"}], selectedIndex: 0,
    columns: [{key: "column1", label: "項目", width: 120}]};
}

export function validate(control, others, formName) {
  if (!validName(control.name)) {
    return "名前は半角英字または _ で始め、半角英数字と _ を使ってください。";
  }
  if (control.name === formName || others.some(({name}) => name === control.name)) {
    return "その名前はこのフォームで使われています。";
  }
  if ([control.x, control.y, control.width, control.height].some((value) => !Number.isSafeInteger(value)) ||
      control.x < 0 || control.y < 0 || control.width < 1 || control.height < 1) {
    return "位置は0以上、幅と高さは1以上の整数で入力してください。";
  }
  if (control.kind === "table") {
    const columns = control.columns;
    if (columns.some(({key, width}) => !key.trim() || !Number.isSafeInteger(width) || width < 1)) {
      return "列名を入力し、列幅は1以上の整数にしてください。";
    }
    if (new Set(columns.map(({key}) => key)).size !== columns.length) return "同じ列名は使えません。";
  }
  return "";
}

export function controlHTML(control, legacy = false, selectable = false) {
  const {kind, name, text, x, y, width, height, visible, enabled} = control;
  const style = `position:absolute;left:${x}px;top:${y}px;width:${width}px;height:${height}px`;
  const attrs = `id="${escape(name)}" style="${style}"${visible ? "" : " hidden"}`;
  const disabled = enabled ? "" : " disabled";
  const caption = escape(text);
  const placeholder = control.placeholder ? ` placeholder="${escape(control.placeholder)}"` : "";
  const readOnly = control.readOnly ? " readonly" : "";
  switch (kind) {
    case "label": return `<label ${attrs}${control.labelFor ? ` for="${escape(control.labelFor)}"` : ""}>${caption}</label>`;
    case "input": return `<input ${attrs} type="text" aria-label="${escape(name)}" value="${caption}"${placeholder}${readOnly}${disabled}>`;
    case "textarea": return `<textarea ${attrs} aria-label="${escape(name)}"${placeholder}${readOnly}${disabled}>${caption.startsWith("\n") ? "\n" : ""}${caption}</textarea>`;
    case "button": return `<button ${attrs} type="button"${disabled}>${caption}</button>`;
    case "checkbox": {
      const label = legacy ? attrs : `style="${style}"${visible ? "" : " hidden"}`;
      const id = legacy ? "" : ` id="${escape(name)}"`;
      return `<label ${label}><input${id} type="checkbox"${disabled}${control.checked ? " checked" : ""}> ${caption}</label>`;
    }
    case "select": {
      const options = legacy ? `<option>${caption}</option>` : control.options.map(({value, label}, index) =>
        `<option value="${escape(value)}"${index === control.selectedIndex ? " selected" : ""}>${escape(label)}</option>`).join("");
      return `<select ${attrs} aria-label="${escape(name)}"${disabled}>${options}</select>`;
    }
    case "table": {
      const columns = legacy ? "" : "<colgroup>" + control.columns.map(({width}) =>
        `<col style="width:${width}px">`).join("") + "</colgroup>";
      const headings = legacy ? `<th scope="col">${caption}</th>` : control.columns.map(({key, label}) =>
        `<th scope="col" data-field="${escape(key)}">${escape(label)}</th>`).join("");
      const data = control.source === "sqlite" ? ' data-source="sqlite"' :
        ` data-rows="${escape(JSON.stringify(control.rows || []))}"`;
      const rowConfig = selectable ? data + (control.rowKey ? ` data-row-key="${escape(control.rowKey)}"` : "") : "";
      return `<table ${attrs} aria-label="${escape(name)}"${rowConfig}>${columns}<thead><tr>${headings}</tr></thead><tbody></tbody></table>`;
    }
  }
}

export function formHTML(form, controls, legacy = false, handlers = []) {
  // Older callers use the default title, background and dimensions.
  const defaults = typeof form === "string";
  if (defaults) form = newForm(form);
  const {name, title, width, height, background} = form;
  const tables = new Set(controls.filter(({kind, name, rowKey, rows, source}) =>
    kind === "table" && (source === "sqlite" || rowKey || rows?.length || handlers.some(({target, event}) => target === name && event === "RowSelect")))
    .map(({name}) => name));
  const nodes = controls.map((control) => "  " + controlHTML(control, legacy, tables.has(control.name))).join("\n");
  const scripts = [...Array.from(tables, tableRuntime), eventHTML(handlers)].filter(Boolean).join("\n");
  const rowStyle = tables.size ? '\n  caption { text-align: left; }\n  td { border: 1px solid #ddd; }\n  tr:has(button[aria-pressed="true"]) { background: #dcecff; }' : "";
  const color = defaults ? "" : ` background-color: ${background};`;
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<title>${escape(title)}</title>
<style>
  * { box-sizing: border-box; }
  main { position: relative; width: ${width}px; height: ${height}px; overflow: hidden;${color} }
  input, select, textarea, button, table { font: inherit; }
  table { border-collapse: collapse; }
  th { border: 1px solid #aaa; text-align: left; }${rowStyle}
</style>
</head>
<body>
<main id="${escape(name)}" aria-label="${escape(name)}">
${nodes}
</main>
${scripts ? scripts + "\n" : ""}</body>
</html>
`;
}

function readControl(element) {
  const text = element.textContent;
  const first = element.firstElementChild;
  const kind = {LABEL: first?.type === "checkbox" ? "checkbox" : "label",
    INPUT: "input", TEXTAREA: "textarea", BUTTON: "button", SELECT: "select", TABLE: "table"}[element.tagName];
  if (!kind) return null;
  const visibleText = kind === "input" ? element.getAttribute("value") : kind === "checkbox" ? text.slice(1) : text;
  const position = [element.style.left, element.style.top, element.style.width, element.style.height].map((value) => parseInt(value, 10));
  const control = {kind, name: kind === "checkbox" ? first.id || element.id : element.id,
    text: visibleText ?? "", x: position[0], y: position[1],
    width: position[2], height: position[3], visible: !element.hidden, enabled: !(element.disabled || first?.disabled)};
  if (kind === "input" || kind === "textarea") {
    control.placeholder = element.getAttribute("placeholder") || "";
    control.readOnly = element.hasAttribute("readonly");
  }
  if (kind === "label") control.labelFor = element.getAttribute("for") || "";
  if (kind === "checkbox") control.checked = first.hasAttribute("checked");
  if (kind === "select") {
    const options = [...element.options];
    control.options = options.map((option) => ({value: option.getAttribute("value") ?? option.textContent, label: option.textContent}));
    control.selectedIndex = options.length ? Math.max(0, options.findIndex((option) => option.hasAttribute("selected"))) : -1;
  }
  if (kind === "table") {
    const widths = [...element.querySelectorAll("col")].map((col) => parseInt(col.style.width, 10));
    control.columns = [...element.querySelectorAll("th")].map((th, index) =>
      ({key: th.getAttribute("data-field") ?? ("column" + (index + 1)), label: th.textContent, width: widths[index] ?? 120}));
    control.rowKey = element.dataset.rowKey || "";
    if (element.dataset.source === "sqlite") control.source = "sqlite";
    if (element.hasAttribute("data-rows")) {
      try {
        control.rows = JSON.parse(element.dataset.rows);
        if (!Array.isArray(control.rows) || control.rows.some((row) => !row || typeof row !== "object" || Array.isArray(row))) return null;
      } catch {
        return null;
      }
    }
  }
  return control;
}

export function readForm(name, source) {
  if (!validName(name)) return null;
  const oldEmpty = `<!doctype html>\n<html lang="ja">\n<meta charset="utf-8">\n<title>${name}</title>\n<main id="${name}" aria-label="${name}"></main>\n</html>\n`;
  if (source === oldEmpty) return {form: newForm(name), controls: [], handlers: []};
  const template = document.createElement("template");
  template.innerHTML = source;
  const roots = template.content.querySelectorAll("main");
  if (roots.length !== 1 || !validName(roots[0].id)) return null;
  const root = roots[0];
  const form = newForm(root.id);
  const controls = [...root.children].map(readControl);
  if (controls.some((control, index) => !control || validate(control, controls.slice(0, index), form.name))) return null;
  if ([formHTML(name, controls), formHTML(name, controls, true)].includes(source)) return {form, controls, handlers: []};

  const rule = template.content.querySelector("style")?.textContent.match(
    /main \{ position: relative; width: (\d+)px; height: (\d+)px; overflow: hidden; background-color: (#[\da-f]{6}); \}/
  );
  if (!rule) return null;
  form.title = template.content.querySelector("title")?.textContent || "";
  form.width = Number(rule[1]);
  form.height = Number(rule[2]);
  form.background = rule[3];
  if (!validSize(form.width) || !validSize(form.height)) return null;
  // Compare all generated text below, including the runtime and its position.
  const handlers = [...template.content.querySelectorAll("script[data-event]")].map(readEvent);
  const targets = new Map([[form.name, "form"], ...controls.map(({name, kind}) => [name, kind])]);
  if (handlers.some((item) => !item || !eventsFor(targets.get(item.target)).includes(item.event)) ||
      new Set(handlers.map(({target, event}) => target + ":" + event)).size !== handlers.length) return null;
  return formHTML(form, controls, false, handlers) === source ? {form, controls, handlers} : null;
}
