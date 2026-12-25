"use strict";

import {hasFormChanges, hideDesigner, openDesigner} from "./designer.mjs";

const form = document.querySelector("#new-project");
const notice = document.querySelector("#result");
const collision = document.querySelector("#collision");
const submit = form.querySelector('button[type="submit"]');
const openForm = document.querySelector("#open-project");
const openSubmit = openForm.querySelector('button[type="submit"]');
const openNotice = document.querySelector("#open-result");
const sourceFile = document.querySelector("#source-file");
const sourcePanel = document.querySelector("#opened-source");
let openedProject;
const projectPanel = document.querySelector("#project-controls-panel");
const toggleProject = document.querySelector("#toggle-project");

window.addEventListener("beforeunload", (event) => {
  if (!hasFormChanges()) return;
  event.preventDefault();
  event.returnValue = "";
});

function setProjectPanel(show) {
  projectPanel.hidden = !show;
  toggleProject.setAttribute("aria-expanded", show);
}

function canLeaveDesigner() {
  return !hasFormChanges() || window.confirm("フォームの未保存の変更を破棄しますか？");
}

toggleProject.addEventListener("click", () => setProjectPanel(projectPanel.hidden));
document.querySelector("#practice-form").addEventListener("click", () => {
  if (!canLeaveDesigner()) return;
  document.querySelector("#project").hidden = true;
  document.querySelector("#current").textContent = "練習フォーム";
  openDesigner("Form1", undefined, "練習フォーム");
  setProjectPanel(false);
});

function projectRequest(endpoint, data) {
  return fetch(endpoint, {
    method: "POST",
    headers: {"Content-Type": "application/json", "X-Nyanrad-Token": form.elements.token.value},
    body: JSON.stringify(data)
  });
}

function setBusy(busy) {
  submit.disabled = busy;
  openSubmit.disabled = busy;
}

function showDestination() {
  const segments = ["作業フォルダ", form.elements.location.value, form.elements.name.value];
  document.querySelector("#destination").textContent = segments.filter(Boolean).join(" / ");
}

form.elements.location.addEventListener("input", showDestination);
form.elements.name.addEventListener("input", showDestination);
showDestination();

document.querySelector("#choose-location").addEventListener("click", () => {
  form.elements.location.focus();
  form.elements.location.select();
});

document.querySelector("#cancel").addEventListener("click", () => {
  collision.hidden = true;
  notice.textContent = "新規作成を中止しました。";
});

function showProject(result) {
  document.querySelector("#current").textContent = result.name;
  document.querySelector("#project-name").textContent = result.name;
  document.querySelector("#project-path").textContent = result.path;
  const files = document.querySelector("#files");
  files.hidden = result.status === "opened";
  files.replaceChildren(...result.createdFiles.map((file) => {
    const item = document.createElement("li");
    item.textContent = file;
    return item;
  }));
  if (result.view === "designer") openDesigner(result.form, undefined, result.name);
  else hideDesigner();
  document.querySelector("#project").hidden = false;
}

function showSource() {
  const file = openedProject.files.find(({path}) => path === sourceFile.value);
  document.querySelector("#source-text").textContent = file.source;
  const designForm = openedProject.forms.find(({path}) => path === file.path);
  let scope = "元のファイルを保持し、内容をソースで表示しています。";
  if (designForm) {
    // A template parses HTML into an inert document. Project scripts and
    // resources are never attached to the editor's document.
    const template = document.createElement("template");
    template.innerHTML = file.source;
    const mains = template.content.querySelectorAll("main");
    const area = mains.length === 1 && /^[A-Za-z_][A-Za-z0-9_]*$/.test(mains[0].id);
    const extra = [...template.content.children].some((element) => !["META", "TITLE", "MAIN"].includes(element.tagName));
    scope = area ? "フォーム " + mains[0].id + " の領域を認識できました。" :
      "フォームの領域を確認できないため、このファイルはソースで確認できます。";
    if (area && (extra || mains[0].textContent.trim() || mains[0].children.length ||
        [...mains[0].attributes].some(({name}) => !["id", "aria-label"].includes(name)))) {
      scope += " 手書きのHTML・CSS・JavaScriptは保持し、配置として解釈できない部分はソースに表示します。";
    }
  }
  document.querySelector("#edit-scope").textContent = scope;
}

sourceFile.addEventListener("change", showSource);

openForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!form.elements.token.reportValidity() || !canLeaveDesigner()) return;
  setBusy(true);
  openNotice.textContent = "読み込んでいます…";
  try {
    const response = await projectRequest("/open-project", {location: openForm.elements.location.value});
    const result = await response.json();
    if (!response.ok || result.status !== "opened") {
      openNotice.textContent = result.message || "プロジェクトを開けませんでした。";
      return;
    }
    openedProject = result;
    showProject({...result, createdFiles: result.files.map(({path}) => path)});
    sourceFile.replaceChildren(...result.files.map(({path}) => new Option(path, path)));
    sourceFile.value = result.forms[0]?.path || result.files[0].path;
    sourcePanel.hidden = false;
    showSource();
    openNotice.textContent = "プロジェクトを開きました。";
    const design = result.forms[0];
    const html = design && result.files.find(({path}) => path === design.path)?.source;
    if (typeof html === "string" && openDesigner(design.name, html, result.name, design.path,
        result.forms.slice(1).map(({name}) => name))) {
      sourcePanel.hidden = true;
      setProjectPanel(false);
    }
  } catch {
    openNotice.textContent = "管理サービスから結果を取得できませんでした。";
  } finally {
    setBusy(false);
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!canLeaveDesigner()) return;
  const {name, location, configuration} = Object.fromEntries(new FormData(form));
  setBusy(true);
  collision.hidden = true;
  notice.textContent = "作成しています…";
  try {
    const response = await projectRequest("/create-project", {name, location, configuration});
    const result = await response.json();
    if (response.ok && result.status === "created") {
      showProject(result);
      sourcePanel.hidden = true;
      openNotice.textContent = "";
      notice.textContent = "プロジェクトを作成しました。";
    } else if (result.status === "occupied") {
      notice.textContent = "作成先にはファイルがあります。別の保存場所を選んでください。";
      collision.hidden = false;
    } else {
      const files = (result.createdFiles || []).join("、");
      notice.textContent = (result.message || "プロジェクトを作成できませんでした。") +
        (files ? " 作成済み: " + files : "");
    }
  } catch {
    notice.textContent = "管理サービスから結果を取得できませんでした。";
  } finally {
    setBusy(false);
  }
});
