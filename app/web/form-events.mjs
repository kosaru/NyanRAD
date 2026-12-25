const inputEvents = ["Change", "Input", "Focus", "Blur"];
const byKind = {
  form: ["Load"],
  label: ["Click"],
  input: inputEvents,
  textarea: inputEvents,
  button: ["Click"],
  checkbox: ["Change"],
  select: ["Change"],
  table: ["RowSelect"]
};

export function eventsFor(kind) {
  return byKind[kind] || [];
}

export function eventProblem(body) {
  if (/<\/script|<!--|\u0000/i.test(body)) {
    return "HTMLのscriptタグを閉じる文字列や、HTMLコメントの開始文字列はJavaScript内で分割してください。";
  }
  try {
    // Compile a function body to check syntax. The editor never calls it.
    new Function("target", "value", "event", '"use strict";\n' + body);
    return "";
  } catch (error) {
    return "JavaScriptの構文を確認してください。 " + error.message;
  }
}

function eventFrame(target, eventName) {
  const start = '<script type="module" data-target="' + target + '" data-event="' + eventName + '">\n';
  const lookup = "const target = document.getElementById(" + JSON.stringify(target) + ");\n";
  const fn = "function handler(target, value, event) {\n";
  const end = "\n}\n";
  if (eventName === "Load") {
    return [start + lookup + fn, end + "handler(target, null, null);\n</script>"];
  }
  if (eventName === "RowSelect") {
    return [start + lookup + fn, end +
      'target.addEventListener("rowselect", ({detail}) => handler(target, detail.value, detail.event));\n</script>'];
  }
  const bind = 'target.addEventListener("' + eventName.toLowerCase() + '", (event) => {\n' +
    '  const value = target.type === "checkbox" ? target.checked : target.value ?? null;\n' +
    "  handler(target, value, event);\n});\n";
  return [start + lookup + fn, end + bind + "</script>"];
}

export function eventHTML(handlers) {
  const ordered = handlers.filter(({event}) => event !== "Load").concat(handlers.filter(({event}) => event === "Load"));
  return ordered.map(({target, event, body}) => {
    const [before, after] = eventFrame(target, event);
    return before + body + after;
  }).join("\n");
}

export function readEvent(script) {
  const target = script.dataset.target;
  const event = script.dataset.event;
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(target || "") || !Object.values(byKind).some((names) => names.includes(event))) return null;
  const [before, after] = eventFrame(target, event);
  const content = script.outerHTML;
  if (!content.startsWith(before) || !content.endsWith(after)) return null;
  return {target, event, body: content.slice(before.length, content.length - after.length)};
}
