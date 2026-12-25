"use strict";

const form = document.querySelector("#new-project");
const notice = document.querySelector("#result");
const collision = document.querySelector("#collision");
const submit = form.querySelector('button[type="submit"]');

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
  files.replaceChildren(...result.createdFiles.map((file) => {
    const item = document.createElement("li");
    item.textContent = file;
    return item;
  }));
  document.querySelector("#designer").hidden = result.view !== "designer";
  document.querySelector("#form-name").textContent = result.form || "";
  document.querySelector("#project").hidden = false;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const {name, location, configuration} = Object.fromEntries(new FormData(form));
  const token = form.elements.token.value;
  submit.disabled = true;
  collision.hidden = true;
  notice.textContent = "作成しています…";
  try {
    const response = await fetch("/create-project", {
      method: "POST",
      headers: {"Content-Type": "application/json", "X-Nyanrad-Token": token},
      body: JSON.stringify({name, location, configuration})
    });
    const result = await response.json();
    if (response.ok && result.status === "created") {
      showProject(result);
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
    submit.disabled = false;
  }
});
