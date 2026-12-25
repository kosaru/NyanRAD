import {controlHTML, formHTML, formSize, newControl, readForm, tools, validate} from "./form-source.mjs";

const view = document.querySelector("#designer");
const palette = view.querySelector("#palette");
const surface = view.querySelector("#form-canvas");
const properties = view.querySelector("#control-properties");
const guide = view.querySelector("#designer-guide");
const warning = view.querySelector("#designer-warning");
const source = view.querySelector("#generated-html");
const stage = view.querySelector("#designer-stage");
const output = view.querySelector("#designer-output");
const designTab = view.querySelector("#tab-design");
const sourceTab = view.querySelector("#tab-html");
const download = view.querySelector("#download-html");
const formName = view.querySelector("#form-name");
let name = "Form1";
let controls = [];
let selected = -1;
let placing = null;
let gesture;
let changed = false;

function updateTabs(showSource) {
  stage.hidden = showSource;
  output.hidden = !showSource;
  designTab.setAttribute("aria-pressed", !showSource);
  sourceTab.setAttribute("aria-pressed", showSource);
  if (showSource) source.value = formHTML(name, controls);
}

function readProperties() {
  const control = controls[selected];
  properties.hidden = !control;
  view.querySelector("#select-control").hidden = Boolean(control);
  if (!control) return;
  for (const field of properties.elements) {
    if (!field.name) continue;
    if (field.type === "checkbox") field.checked = control[field.name];
    else field.value = control[field.name];
  }
  const tool = tools[control.kind];
  properties.querySelector("#control-kind").textContent = tool.label;
  properties.querySelector("#caption-label").textContent = tool.value ? "初期値" : "表示文字";
  properties.querySelector('[name="enabled"]').closest("label").hidden = ["label", "table"].includes(control.kind);
}

function render() {
  const focusedIndex = document.activeElement?.dataset.index;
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
  if (focusedIndex !== undefined) surface.querySelector(`[data-index="${focusedIndex}"]`)?.focus();
  document.querySelector("#edit-state").textContent = changed ? "未保存の変更あり" : "";
  warning.textContent = controls.some(({x, y, width, height}) => x + width > formSize.width || y + height > formSize.height)
    ? "フォームの外にはみ出した部品があります。" : "";
  if (!output.hidden) source.value = formHTML(name, controls);
}

function select(index) {
  selected = index;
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
  controls.push(newControl(kind, location.x, location.y, controls.concat({name})));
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

surface.style.width = formSize.width + "px";
surface.style.height = formSize.height + "px";
surface.addEventListener("dragover", (event) => {
  if (event.dataTransfer.types.includes("application/x-nyanrad-control")) event.preventDefault();
});
surface.addEventListener("drop", (event) => {
  event.preventDefault();
  const kind = event.dataTransfer.getData("application/x-nyanrad-control");
  if (Object.hasOwn(tools, kind)) add(kind, position(event.clientX, event.clientY));
});
surface.addEventListener("click", (event) => {
  if (placing && event.target === surface) add(placing, position(event.clientX, event.clientY));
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
  if (event.target.dataset.index !== undefined && Number(event.target.dataset.index) !== selected) {
    select(Number(event.target.dataset.index));
  }
});
surface.addEventListener("pointerdown", (event) => {
  if (event.button !== 0 || !event.target.closest(".design-control")) return;
  const index = Number(event.target.closest(".design-control").dataset.index);
  const resize = event.target.classList.contains("resize-grip");
  select(index);
  gesture = {index, pointer: event.pointerId, resize, x: event.clientX, y: event.clientY, initial: controls[index]};
  surface.setPointerCapture(event.pointerId);
  event.preventDefault();
});
surface.addEventListener("pointermove", (event) => {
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
  readProperties();
});
surface.addEventListener("lostpointercapture", () => { gesture = null; });

properties.addEventListener("submit", (event) => {
  event.preventDefault();
  properties.querySelector(":focus")?.blur();
});
properties.addEventListener("change", ({target}) => {
  const control = controls[selected];
  const value = target.type === "number" ? target.valueAsNumber :
    target.type === "checkbox" ? target.checked : target.value;
  const next = {...control, [target.name]: value};
  const error = validate(next, controls.filter((_, index) => index !== selected), name);
  view.querySelector("#property-error").textContent = error;
  if (!error) {
    controls[selected] = next;
    changed = true;
    render();
  }
  readProperties();
});

designTab.addEventListener("click", () => updateTabs(false));
sourceTab.addEventListener("click", () => updateTabs(true));
download.addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([formHTML(name, controls)], {type: "text/html;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = name + ".html";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

export function openDesigner(form, html, project = "練習フォーム") {
  const state = html === undefined ? [] : readForm(form, html);
  view.hidden = state === null;
  if (state === null) return false;
  name = form;
  formName.textContent = name;
  view.querySelector("#designer-project").textContent = project;
  view.querySelector("#designer-file").textContent = name + ".html";
  changed = false;
  setPlacing(null);
  controls = state;
  view.querySelector("#property-error").textContent = "";
  updateTabs(false);
  select(-1);
  return true;
}

export function hasFormChanges() { return changed && !view.hidden; }
export function hideDesigner() {
  view.hidden = true;
  document.querySelector("#edit-state").textContent = "";
}
openDesigner("Form1");
