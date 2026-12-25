export const formSize = {width: 620, height: 400};

export const tools = {
  label: {label: "ラベル", prefix: "Label", text: "ラベル", width: 100, height: 28},
  input: {label: "入力欄", prefix: "Text", text: "", width: 168, height: 32, value: true},
  textarea: {label: "複数行入力", prefix: "TextArea", text: "", width: 168, height: 68, value: true},
  button: {label: "ボタン", prefix: "Button", text: "ボタン", width: 100, height: 34},
  checkbox: {label: "チェック", prefix: "Check", text: "チェック", width: 125, height: 30},
  select: {label: "選択欄", prefix: "Select", text: "選択してください", width: 150, height: 32},
  table: {label: "一覧表", prefix: "Table", text: "項目", width: 220, height: 92}
};

const escape = (text) => String(text).replace(/[&<>"']/g, (character) =>
  ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[character]);

export function newControl(kind, x, y, controls) {
  const tool = tools[kind];
  let number = 1;
  while (controls.some(({name}) => name === tool.prefix + number)) number += 1;
  return {kind, name: tool.prefix + number, text: tool.text, x, y,
    width: tool.width, height: tool.height, visible: true, enabled: true};
}

export function validate(control, others, formName) {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(control.name)) {
    return "名前は半角英字または _ で始め、半角英数字と _ を使ってください。";
  }
  if (control.name === formName || others.some(({name}) => name === control.name)) {
    return "その名前はこのフォームで使われています。";
  }
  if ([control.x, control.y, control.width, control.height].some((value) => !Number.isSafeInteger(value)) ||
      control.x < 0 || control.y < 0 || control.width < 1 || control.height < 1) {
    return "位置は0以上、幅と高さは1以上の整数で入力してください。";
  }
  return "";
}

export function controlHTML(control) {
  const {kind, name, text, x, y, width, height, visible, enabled} = control;
  const style = `position:absolute;left:${x}px;top:${y}px;width:${width}px;height:${height}px`;
  const attrs = `id="${escape(name)}" style="${style}"${visible ? "" : " hidden"}`;
  const disabled = enabled ? "" : " disabled";
  const caption = escape(text);
  switch (kind) {
    case "label": return `<label ${attrs}>${caption}</label>`;
    case "input": return `<input ${attrs} type="text" aria-label="${escape(name)}" value="${caption}"${disabled}>`;
    case "textarea": return `<textarea ${attrs} aria-label="${escape(name)}"${disabled}>${caption}</textarea>`;
    case "button": return `<button ${attrs} type="button"${disabled}>${caption}</button>`;
    case "checkbox": return `<label ${attrs}><input type="checkbox"${disabled}> ${caption}</label>`;
    case "select": return `<select ${attrs} aria-label="${escape(name)}"${disabled}><option>${caption}</option></select>`;
    case "table": return `<table ${attrs} aria-label="${escape(name)}"><thead><tr><th scope="col">${caption}</th></tr></thead><tbody></tbody></table>`;
  }
}

export function formHTML(name, controls) {
  const nodes = controls.map((control) => "  " + controlHTML(control)).join("\n");
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<title>${escape(name)}</title>
<style>
  * { box-sizing: border-box; }
  main { position: relative; width: ${formSize.width}px; height: ${formSize.height}px; overflow: hidden; }
  input, select, textarea, button, table { font: inherit; }
  table { border-collapse: collapse; }
  th { border: 1px solid #aaa; text-align: left; }
</style>
</head>
<body>
<main id="${escape(name)}" aria-label="${escape(name)}">
${nodes}
</main>
</body>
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
  return {kind, name: element.id, text: visibleText ?? "", x: position[0], y: position[1],
    width: position[2], height: position[3], visible: !element.hidden, enabled: !(element.disabled || first?.disabled)};
}

export function readForm(name, source) {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) return null;
  const oldEmpty = `<!doctype html>\n<html lang="ja">\n<meta charset="utf-8">\n<title>${name}</title>\n<main id="${name}" aria-label="${name}"></main>\n</html>\n`;
  if (source === oldEmpty) return [];
  const template = document.createElement("template");
  template.innerHTML = source;
  const root = template.content.getElementById(name);
  if (root?.tagName !== "MAIN") return null;
  const controls = [...root.children].map(readControl);
  if (controls.some((control, index) => !control || validate(control, controls.slice(0, index), name))) return null;
  return formHTML(name, controls) === source ? controls : null;
}
