const dialog = document.querySelector("#item-demo");
const form = document.querySelector("#item-demo-selection");
const {database, route} = form.elements;
const run = form.querySelector('button[type="submit"]');
const stop = document.querySelector("#stop-item-demo");
const refresh = document.querySelector("#refresh-item-demo");
const close = document.querySelector("#close-item-demo");
const status = document.querySelector("#item-demo-status");
const launch = document.querySelector("#open-item-demo");
let pending = false;
let activeRun;
let unknown = false;

function controls() {
  run.disabled = pending || unknown || Boolean(activeRun);
  database.disabled = route.disabled = pending || unknown || Boolean(activeRun);
  stop.hidden = !activeRun;
  stop.disabled = pending;
  refresh.disabled = pending;
}

function show(result) {
  unknown = !result.state || result.state === "unknown";
  if (result.state === "stopped" || unknown) activeRun = undefined;
  if (result.runId && result.state !== "unknown") {
    activeRun = result.runId;
    database.value = result.database;
    route.value = result.route;
  }
  launch.hidden = true;
  launch.removeAttribute("href");
  if (result.state === "running" && /^http:\/\/127\.0\.0\.1:[1-9][0-9]{0,4}\/Form1$/.test(result.url)) {
    launch.href = result.url;
    launch.hidden = false;
  }
  status.textContent = result.message || "品目管理の状態を確認できませんでした。";
}

async function manage(action) {
  if (pending) return;
  pending = true;
  controls();
  launch.hidden = true;
  status.textContent = {start: "必要なサービスを起動しています…", stop: "サービスの終了を確認しています…",
    status: "実行状態を確認しています…"}[action];
  let retryStatus = false;
  try {
    const response = await fetch("/item-demo", {
      method: "POST",
      headers: {"Content-Type": "application/json", "X-Nyanrad-Item-Demo": "1"},
      body: JSON.stringify({action, database: database.value, route: route.value, runId: activeRun})
    });
    const result = await response.json();
    show(result);
    retryStatus = action !== "status" && result.state === "busy" && !result.runId;
  } catch {
    unknown = true;
    activeRun = undefined;
    status.textContent = "実行状態を取得できませんでした。「状態を確認」を押してください。";
  } finally {
    pending = false;
    controls();
    if (retryStatus) void manage("status");
  }
}

document.querySelector("#show-item-demo").addEventListener("click", () => {
  dialog.showModal();
  void manage("status");
});
close.addEventListener("click", () => dialog.close());
refresh.addEventListener("click", () => void manage("status"));
stop.addEventListener("click", () => void manage("stop"));
form.addEventListener("submit", (event) => {
  event.preventDefault();
  void manage("start");
});
