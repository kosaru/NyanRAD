const dialog = document.querySelector("#item-demo");
const form = document.querySelector("#item-demo-selection");
const {database, route} = form.elements;
const run = form.querySelector('button[type="submit"]');
const status = document.querySelector("#item-demo-status");
const launch = document.querySelector("#open-item-demo");
let pending;

function clearResult() {
  pending?.abort();
  pending = undefined;
  run.disabled = false;
  status.textContent = "";
  launch.hidden = true;
  launch.removeAttribute("href");
}

document.querySelector("#show-item-demo").addEventListener("click", () => dialog.showModal());
document.querySelector("#close-item-demo").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", clearResult);
form.addEventListener("change", clearResult);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearResult();
  const request = new AbortController();
  pending = request;
  run.disabled = true;
  status.textContent = "選んだ接続先を確認しています…";
  try {
    const response = await fetch("/item-demo", {
      method: "POST",
      headers: {"Content-Type": "application/json", "X-Nyanrad-Item-Demo": "1"},
      body: JSON.stringify({database: database.value, route: route.value}),
      signal: request.signal
    });
    const result = await response.json();
    if (pending !== request) return;
    if (response.ok && /^http:\/\/127\.0\.0\.1:[1-9][0-9]{0,4}\/Form1$/.test(result.url)) {
      launch.href = result.url;
      launch.hidden = false;
      status.textContent = "接続を確認しました。";
    } else {
      status.textContent = result.message || "品目管理の接続先を確認できませんでした。";
    }
  } catch {
    if (pending === request) status.textContent = "NyanRADから接続確認の結果を取得できませんでした。";
  } finally {
    if (pending === request) {
      pending = undefined;
      run.disabled = false;
    }
  }
});
