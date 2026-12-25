import {controlHTML, formHTML, newControl, newForm, readForm, tools, validate, validName, validSize} from "./form-source.mjs";
import {eventProblem, eventsFor} from "./form-events.mjs";
import {parseRows} from "./table-rows.mjs";

const view = document.querySelector("#designer");
const palette = view.querySelector("#palette");
const surface = view.querySelector("#form-canvas");
const properties = view.querySelector("#control-properties");
const formProperties = view.querySelector("#form-properties");
const guide = view.querySelector("#designer-guide");
const warning = view.querySelector("#designer-warning");
const source = view.querySelector("#generated-html");
const stage = view.querySelector("#designer-stage");
const output = view.querySelector("#designer-output");
const designTab = view.querySelector("#tab-design");
const sourceTab = view.querySelector("#tab-html");
const codeTab = view.querySelector("#tab-code");
const codePanel = view.querySelector("#designer-code");
const eventTarget = view.querySelector("#event-target");
const eventName = view.querySelector("#event-name");
const eventBody = view.querySelector("#event-body");
const eventStatus = view.querySelector("#event-status");
const download = view.querySelector("#download-html");
const previewButton = view.querySelector("#preview-form");
const preview = document.querySelector("#form-preview");
const previewFrame = preview.querySelector("iframe");
const formName = view.querySelector("#form-name");
let form = newForm("Form1");
let routeFile = "Form1.html";
let otherFormNames = [];
let handlers = [];
let controls = [];
let selected = -1;
let placing = null;
let gesture;
let changed = false;

const rowEditors = {
  options: {kind: "select", panel: "#option-properties", rows: "#option-rows", title: "選択肢",
    fields: [["label", "表示"], ["value", "値"]]},
  columns: {kind: "table", panel: "#column-properties", rows: "#column-rows", title: "列",
    fields: [["key", "列名"], ["label", "見出し"], ["width", "列幅", "number"]]}
};

function refreshOptions(control) {
  if (control.kind !== "select") return;
  const initial = properties.elements.selectedIndex;
  initial.replaceChildren(...control.options.map(({label}, index) =>
    new Option(label || "選択肢 " + (index + 1), index)));
  initial.value = control.selectedIndex;
}

function renderRows(key, control) {
  const editor = rowEditors[key];
  const entries = control.kind === editor.kind ? control[key] : null;
  properties.querySelector(editor.panel).hidden = !entries;
  if (!entries) return;
  const rows = entries.map((entry, index) => {
    const row = document.createElement("fieldset");
    row.className = "property-row";
    row.dataset.key = key;
    row.dataset.index = index;
    const heading = document.createElement("legend");
    heading.textContent = editor.title + " " + (index + 1);
    row.append(heading);
    for (const [name, caption, type = "text"] of editor.fields) {
      const label = document.createElement("label");
      label.textContent = caption;
      const input = document.createElement("input");
      input.type = type;
      input.value = entry[name];
      input.dataset.field = name;
      label.append(input);
      row.append(label);
    }
    const actions = document.createElement("div");
    actions.className = "row-actions";
    for (const [action, label, disabled] of [
      ["up", "上へ", index === 0],
      ["down", "下へ", index === entries.length - 1],
      ["remove", "削除", false]
    ]) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.dataset.action = action;
      button.disabled = disabled;
      button.setAttribute("aria-label", heading.textContent + "を" + label);
      actions.append(button);
    }
    row.append(actions);
    return row;
  });
  properties.querySelector(editor.rows).replaceChildren(...rows);
}

function sourceProblem() {
  return handlers.map(({target, event, body}) => {
    const error = eventProblem(body);
    return error ? `${target} / ${event}　${error}` : "";
  }).find(Boolean) || "";
}

function updateSource() {
  const problem = sourceProblem();
  download.disabled = Boolean(problem);
  previewButton.disabled = Boolean(problem);
  if (!output.hidden) source.value = problem || formHTML(form, controls, false, handlers);
}

function updateTabs(tab) {
  stage.hidden = tab !== "design";
  output.hidden = tab !== "html";
  codePanel.hidden = tab !== "code";
  designTab.setAttribute("aria-pressed", tab === "design");
  sourceTab.setAttribute("aria-pressed", tab === "html");
  codeTab.setAttribute("aria-pressed", tab === "code");
  updateSource();
}

function showEvent(target, event) {
  const targets = [{name: form.name, kind: "form"}, ...controls].filter(({kind}) => eventsFor(kind).length > 0);
  const current = targets.find(({name}) => name === target) || targets[0];
  eventTarget.replaceChildren(...targets.map(({name}) => new Option(name, name)));
  eventTarget.value = current.name;
  const names = eventsFor(current.kind);
  eventName.replaceChildren(...names.map((name) => new Option(name === "RowSelect" ? "行選択 (RowSelect)" : name, name)));
  eventName.value = names.includes(event) ? event : names[0];
  const entry = handlers.find((item) => item.target === current.name && item.event === eventName.value);
  eventBody.value = entry?.body || "";
  eventBody.placeholder = `// ${current.name} の ${eventName.value}\n// ここに処理を書きます`;
  view.querySelector("#event-arguments").textContent = eventName.value === "RowSelect"
    ? "value.key はキー、value.row は行データ、value.rowNumber は現在の行番号（1から）、value.keyMode は field または index。"
    : "target は対象、value は現在値、event はブラウザーのイベント。";
  if (eventName.value === "RowSelect") {
    eventBody.placeholder = controls.find(({name}) => name === current.name)?.source === "sqlite"
      ? '// 例: target.caption.querySelector("output").textContent = JSON.stringify(value);'
      : '// 例: target.caption.querySelector("[role=status]").textContent = JSON.stringify(value);';
  }
  eventStatus.textContent = entry ? eventProblem(entry.body) : "未作成のイベントです。";
}

function startCode(index) {
  const control = controls[index];
  showEvent(control?.name || form.name);
  updateTabs("code");
  eventBody.focus();
}

function readProperties(includeRows = true) {
  const control = controls[selected];
  properties.hidden = !control;
  formProperties.hidden = Boolean(control);
  if (!control) {
    for (const field of formProperties.elements) field.value = form[field.name];
    return;
  }
  for (const key of ["name", "text", "x", "y", "width", "height", "visible", "enabled", "placeholder", "readOnly", "checked"]) {
    const field = properties.elements[key];
    if (field.type === "checkbox") field.checked = Boolean(control[key]);
    else field.value = control[key] ?? "";
  }
  const tool = tools[control.kind];
  const textInput = Boolean(tool.value);
  properties.elements.multiline.value = control.text;
  properties.elements.rowKey.value = control.rowKey || "";
  properties.elements.source.value = control.source || "";
  properties.elements.rows.value = control.rows?.length ? JSON.stringify(control.rows, null, 2) : "";
  const sqlite = control.source === "sqlite";
  view.querySelector("#manual-rows").hidden = sqlite;
  view.querySelector("#add-sample-rows").hidden = sqlite;
  view.querySelector("#use-sqlite-items").hidden = !sqlite;
  const labelFor = properties.elements.labelFor;
  labelFor.replaceChildren(new Option("指定なし", ""), ...controls
    .filter(({kind}) => ["input", "textarea", "checkbox", "select"].includes(kind))
    .map(({name}) => new Option(name, name)));
  labelFor.value = control.labelFor || "";
  properties.querySelector("#control-kind").textContent = tool.label;
  properties.querySelector("#caption-label").textContent = textInput ? "初期値" : "表示文字";
  properties.querySelector("#single-caption").hidden = ["select", "table", "textarea"].includes(control.kind);
  properties.querySelector("#multiline-caption").hidden = control.kind !== "textarea";
  properties.querySelector("#input-placeholder").hidden = !textInput;
  properties.querySelector("#input-readonly").hidden = !textInput;
  properties.querySelector("#checkbox-initial").hidden = control.kind !== "checkbox";
  properties.querySelector("#label-target").hidden = control.kind !== "label";
  properties.querySelector('[name="enabled"]').closest("label").hidden = ["label", "table"].includes(control.kind);
  if (includeRows) for (const key of Object.keys(rowEditors)) renderRows(key, control);
  refreshOptions(control);
}

function render() {
  const focusedIndex = document.activeElement?.dataset.index;
  formName.textContent = form.name;
  surface.classList.toggle("form-selected", selected < 0);
  surface.style.width = form.width + "px";
  surface.style.height = form.height + "px";
  surface.style.backgroundColor = form.background;
  surface.replaceChildren(...controls.map((control, index) => {
    const item = document.createElement("div");
    item.className = "design-control";
    item.classList.toggle("selected", index === selected);
    item.classList.toggle("control-hidden", !control.visible);
    item.dataset.index = index;
    item.tabIndex = 0;
    item.setAttribute("aria-label", `${tools[control.kind].label} ${control.name}`);
    item.style.left = control.x + "px";
    item.style.top = control.y + "px";
    item.style.width = control.width + "px";
    item.style.height = control.height + "px";
    const preview = document.createElement("div");
    preview.className = "control-preview";
    preview.inert = true;
    preview.innerHTML = controlHTML(control);
    item.append(preview);
    if (index === selected) {
      const grip = document.createElement("span");
      grip.className = "resize-grip";
      grip.setAttribute("aria-hidden", "true");
      item.append(grip);
    }
    return item;
  }));
  if (focusedIndex !== undefined && Number(focusedIndex) === selected) {
    surface.querySelector(`[data-index="${focusedIndex}"]`)?.focus();
  }
  document.querySelector("#edit-state").textContent = changed ? "未保存の変更あり" : "";
  warning.textContent = controls.some(({x, y, width, height}) => x + width > form.width || y + height > form.height)
    ? "フォームの外にはみ出した部品があります。" : "";
  updateSource();
}

function select(index) {
  selected = index;
  view.querySelector("#property-error").textContent = "";
  render();
  readProperties();
}

function position(x, y) {
  const rect = surface.getBoundingClientRect();
  return {
    x: Math.max(0, Math.round(x - rect.left - surface.clientLeft)),
    y: Math.max(0, Math.round(y - rect.top - surface.clientTop))
  };
}

function setPlacing(kind) {
  placing = kind;
  surface.classList.toggle("placing", Boolean(kind));
  for (const button of palette.children) button.setAttribute("aria-pressed", button.dataset.kind === kind);
  guide.textContent = kind ? `${tools[kind].label}を置く場所をクリックしてください。` :
    "部品をフォームへドラッグするか、部品を選んでフォームをクリックします。";
}

function add(kind, location) {
  controls.push(newControl(kind, location.x, location.y, controls.concat({name: form.name})));
  changed = true;
  setPlacing(null);
  select(controls.length - 1);
}

for (const [kind, tool] of Object.entries(tools)) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = tool.label;
  button.dataset.kind = kind;
  button.draggable = true;
  button.addEventListener("click", () => setPlacing(placing === kind ? null : kind));
  button.addEventListener("dragstart", (event) => event.dataTransfer.setData("application/x-nyanrad-control", kind));
  palette.append(button);
}

surface.addEventListener("dragover", (event) => {
  if (event.dataTransfer.types.includes("application/x-nyanrad-control")) event.preventDefault();
});
surface.addEventListener("drop", (event) => {
  event.preventDefault();
  const kind = event.dataTransfer.getData("application/x-nyanrad-control");
  if (Object.hasOwn(tools, kind)) add(kind, position(event.clientX, event.clientY));
});
surface.addEventListener("click", (event) => {
  if (placing) add(placing, position(event.clientX, event.clientY));
  else if (event.target === surface) select(-1);
});
surface.addEventListener("dblclick", (event) => {
  const item = event.target.closest(".design-control");
  startCode(item ? Number(item.dataset.index) : -1);
});
surface.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setPlacing(null);
  if (event.target === surface && placing && ["Enter", " "].includes(event.key)) {
    event.preventDefault();
    const inset = 12 + controls.length * 10;
    add(placing, {x: inset, y: inset});
  }
});
surface.addEventListener("focusin", (event) => {
  if (!placing && event.target.dataset.index !== undefined && Number(event.target.dataset.index) !== selected) {
    select(Number(event.target.dataset.index));
  }
});
surface.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  if (placing) {
    event.preventDefault();
    return;
  }
  if (!event.target.closest(".design-control")) return;
  const index = Number(event.target.closest(".design-control").dataset.index);
  const resize = event.target.classList.contains("resize-grip");
  if (selected !== index) {
    selected = index;
    view.querySelector("#property-error").textContent = "";
    surface.querySelector(".selected")?.classList.remove("selected");
    surface.querySelector(".resize-grip")?.remove();
    const item = event.target.closest(".design-control");
    item.classList.add("selected");
    surface.classList.remove("form-selected");
    readProperties();
  }
  gesture = {index, pointer: event.pointerId, resize, x: event.clientX, y: event.clientY, initial: controls[index]};
  event.preventDefault();
});
window.addEventListener("pointermove", (event) => {
  if (gesture?.pointer !== event.pointerId) return;
  const dx = Math.round(event.clientX - gesture.x);
  const dy = Math.round(event.clientY - gesture.y);
  if (!dx && !dy && controls[gesture.index] === gesture.initial) return;
  const initial = gesture.initial;
  const patch = gesture.resize ? {width: Math.max(1, initial.width + dx), height: Math.max(1, initial.height + dy)} :
    {x: Math.max(0, initial.x + dx), y: Math.max(0, initial.y + dy)};
  controls[gesture.index] = {...initial, ...patch};
  changed = true;
  render();
  readProperties(false);
});
window.addEventListener("pointercancel", () => { gesture = null; });
window.addEventListener("pointerup", () => {
  if (gesture && !surface.querySelector(".resize-grip")) {
    const grip = document.createElement("span");
    grip.className = "resize-grip";
    grip.setAttribute("aria-hidden", "true");
    surface.querySelector(".selected")?.append(grip);
  }
  gesture = null;
});

properties.addEventListener("submit", (event) => {
  event.preventDefault();
  properties.querySelector(":focus")?.blur();
});
function applyProperties(next) {
  const control = controls[selected];
  const error = validate(next, controls.filter((_, index) => index !== selected), form.name);
  view.querySelector("#property-error").textContent = error;
  if (error) return false;
  controls[selected] = next;
  if (next.name !== control.name) {
    controls = controls.map((item) => item.labelFor === control.name ? {...item, labelFor: next.name} : item);
    renameEventTarget(control.name, next.name);
  }
  changed = true;
  render();
  return true;
}

function itemColumns() {
  return [{key: "id", label: "品目ID", width: 75}, {key: "name", label: "品目名", width: 100},
    {key: "stock", label: "在庫", width: 60}, {key: "warehouse", label: "倉庫", width: 80}];
}

function useSQLiteItems(control) {
  const columns = itemColumns();
  if (applyProperties({...control, source: "sqlite", rowKey: "id", columns, width: Math.max(350, control.width)})) {
    readProperties();
  }
}

view.querySelector("#use-sqlite-items").addEventListener("click", () => useSQLiteItems(controls[selected]));

properties.addEventListener("change", ({target}) => {
  const control = controls[selected];
  if (!control) return;
  const value = target.type === "number" ? target.valueAsNumber :
    target.type === "checkbox" ? target.checked : target.value;
  const row = target.closest(".property-row");
  if (row && target.dataset.field) {
    const {key, index} = row.dataset;
    const entries = control[key].map((entry, i) => i === Number(index) ? {...entry, [target.dataset.field]: value} : entry);
    if (!applyProperties({...control, [key]: entries})) target.value = control[key][index][target.dataset.field];
    refreshOptions(controls[selected]);
    return;
  }
  if (!target.name) return;
  const field = target.name === "multiline" ? "text" : target.name;
  if (field === "source" && value === "sqlite" && control.columns.length === 1 && control.columns[0].key === "column1") {
    useSQLiteItems(control);
    return;
  }
  if (field === "rows") {
    try {
      applyProperties({...control, rows: parseRows(value)});
    } catch {
      view.querySelector("#property-error").textContent = "行データはJSONのオブジェクトの配列で入力してください。前の行データを保持しました。";
    }
    return;
  }
  applyProperties({...control, [field]: field === "selectedIndex" ? Number(value) : value});
  readProperties(false);
});

view.querySelector("#add-sample-rows").addEventListener("click", () => {
  const control = controls[selected];
  if (properties.elements.rows.value.trim() && !window.confirm("行データをサンプルで置き換えますか？")) return;
  const keys = control.columns.map(({key}) => key);
  const rowKey = control.rowKey || keys[0] || "";
  const rows = [1, 2, 3].map((number) => Object.fromEntries(
    [...new Set(keys.concat(rowKey).filter(Boolean))].map((key) => [key, key === rowKey ? number : key + " " + number])
  ));
  if (applyProperties({...control, rows})) readProperties(false);
});

properties.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-add], button[data-action]");
  if (!button) return;
  const control = controls[selected];
  const row = button.closest(".property-row");
  const key = button.dataset.add || row.dataset.key;
  const entries = [...control[key]];
  const initial = key === "options" ? entries[control.selectedIndex] : null;
  if (button.dataset.add) {
    const prefix = key === "options" ? "" : "column";
    const field = key === "options" ? "value" : "key";
    let number = 1;
    while (entries.some((entry) => entry[field] === prefix + number)) number += 1;
    entries.push(key === "options" ? {value: String(number), label: "選択肢 " + number} :
      {key: prefix + number, label: "項目 " + number, width: 120});
  } else {
    const index = Number(row.dataset.index);
    const [entry] = entries.splice(index, 1);
    if (button.dataset.action !== "remove") entries.splice(index + (button.dataset.action === "up" ? -1 : 1), 0, entry);
  }
  const next = {...control, [key]: entries};
  if (key === "options") next.selectedIndex = entries.length ? Math.max(0, entries.indexOf(initial)) : -1;
  if (applyProperties(next)) {
    readProperties();
    properties.querySelector(`[data-add="${key}"]`).focus();
  }
});

function renameEventTarget(previous, next) {
  handlers = handlers.map((entry) => entry.target === previous ? {...entry, target: next} : entry);
  if (!codePanel.hidden) showEvent(eventTarget.value === previous ? next : eventTarget.value, eventName.value);
  if (handlers.length) {
    view.querySelector("#property-error").textContent = "イベントの接続先を更新しました。コードに書いた名前は確認してください。";
  }
}

formProperties.addEventListener("submit", (event) => {
  event.preventDefault();
  formProperties.querySelector(":focus")?.blur();
});

formProperties.addEventListener("change", ({target}) => {
  const value = target.type === "number" ? target.valueAsNumber : target.value;
  const next = {...form, [target.name]: value};
  let error = "";
  if (!validName(next.name)) error = "フォーム名は半角英字または _ で始め、半角英数字と _ を使ってください。";
  else if (otherFormNames.includes(next.name) || controls.some(({name}) => name === next.name)) error = "その名前はすでに使われています。";
  else if (!validSize(next.width) || !validSize(next.height)) error = "フォームの幅と高さは1以上の整数で指定してください。";
  view.querySelector("#property-error").textContent = error;
  if (!error) {
    const previous = form.name;
    form = next;
    if (previous !== form.name) renameEventTarget(previous, form.name);
    changed = true;
    render();
  }
  readProperties();
});

eventTarget.addEventListener("change", () => showEvent(eventTarget.value));
eventName.addEventListener("change", () => showEvent(eventTarget.value, eventName.value));
eventBody.addEventListener("input", () => {
  const entry = {target: eventTarget.value, event: eventName.value, body: eventBody.value};
  const index = handlers.findIndex((item) => item.target === entry.target && item.event === entry.event);
  if (index >= 0) {
    if (entry.body.length) handlers[index] = entry;
    else handlers.splice(index, 1);
  } else if (entry.body.length) handlers.push(entry);
  changed = true;
  eventStatus.textContent = eventProblem(entry.body) || (entry.body ? "未保存のイベントです。" : "未作成のイベントです。");
  document.querySelector("#edit-state").textContent = "未保存の変更あり";
  updateSource();
});

view.querySelector("#designer-file").addEventListener("click", () => { select(-1); updateTabs("design"); });
designTab.addEventListener("click", () => updateTabs("design"));
codeTab.addEventListener("click", () => startCode(selected));
sourceTab.addEventListener("click", () => updateTabs("html"));
previewButton.addEventListener("click", () => {
  if (sourceProblem()) return;
  const connect = controls.some(({kind, source}) => kind === "table" && source === "sqlite")
    ? location.origin + "/sqlite-items" : "'none'";
  const policy = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src ${connect}">`;
  previewFrame.srcdoc = formHTML(form, controls, false, handlers).replace("<head>", "<head>\n" + policy);
  preview.showModal();
});
preview.addEventListener("close", () => { previewFrame.removeAttribute("srcdoc"); });
download.addEventListener("click", () => {
  if (sourceProblem()) return;
  const url = URL.createObjectURL(new Blob([formHTML(form, controls, false, handlers)], {type: "text/html;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = routeFile;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

export function openDesigner(name, html, project = "練習フォーム", path = name + ".html", siblings = []) {
  const state = html === undefined ? {form: newForm(name), controls: [], handlers: []} : readForm(name, html);
  view.hidden = state === null;
  if (state === null) return false;
  form = state.form;
  handlers = state.handlers;
  otherFormNames = siblings;
  routeFile = path.split("/").pop();
  view.querySelector("#designer-project").textContent = project;
  view.querySelector("#designer-file").textContent = routeFile;
  changed = false;
  setPlacing(null);
  controls = state.controls;
  view.querySelector("#property-error").textContent = "";
  updateTabs("design");
  select(-1);
  return true;
}

export function hasFormChanges() { return changed && !view.hidden; }
export function hideDesigner() {
  view.hidden = true;
  document.querySelector("#edit-state").textContent = "";
}
openDesigner("Form1");
