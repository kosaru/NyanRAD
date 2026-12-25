/* Injected only into the temporary example served by local-projects-smoke.py. */
if (new URLSearchParams(location.search).get("check") === "safari") {
  const wait = async (predicate) => {
    for (let i = 0; i < 90; i += 1) {
      const result = predicate();
      if (result) return result;
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
    throw new Error("SQLite stock test timed out");
  };
  try {
    const row = () => [...document.querySelectorAll("tbody tr")].find((item) => item.textContent.includes("ボールペン"));
    const select = await wait(() => row()?.querySelector("button"));
    select.click();
    const name = document.getElementById("ItemName");
    const stock = document.getElementById("Stock");
    if (name.value !== "ボールペン" || !/^\d+$/.test(stock.value)) throw new Error("Wrong form values");
    const next = stock.value === "29" ? 30 : 29;
    stock.value = String(next);
    document.getElementById("SaveStock").click();
    await wait(() => row()?.cells[3]?.textContent === String(next));
    const response = await fetch("/sqlite-items", {cache: "no-store"});
    const result = await response.json();
    if (result.rows.find(({id}) => id === 204).stock !== next) throw new Error("SQLite value was not saved");
    parent.postMessage("stock-saved", "*");
  } catch (error) {
    parent.postMessage(error.message, "*");
  }
}
