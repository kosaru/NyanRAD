/* Served only by the test fixture. The token arrives in the URL fragment. */
"use strict";

window.addEventListener("DOMContentLoaded", async () => {
  const params = new URLSearchParams(location.hash.slice(1));
  const token = params.get("token");
  const marker = params.get("marker");
  history.replaceState(null, "", "/");
  const form = document.querySelector("#new-project");
  const status = document.querySelector("#result");

  async function waitUntil(predicate) {
    for (let i = 0; i < 120; i += 1) {
      if (predicate()) return;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    throw new Error("UI test timed out");
  }

  if (!token || !marker) return;
  form.elements.name.value = marker;
  form.elements.token.value = token;
  form.requestSubmit();
  await waitUntil(() => status.textContent === "プロジェクトを作成しました。");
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
  if (!document.querySelector("#source-text").textContent.includes('id="Form1"')) {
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
