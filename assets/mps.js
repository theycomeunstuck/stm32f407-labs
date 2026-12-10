document.querySelectorAll("[data-mps-figure]").forEach((figure) => {
  const groups = [...figure.querySelectorAll("[data-stage]")];
  const steps = [...figure.querySelectorAll("figcaption li")];
  const nav = figure.querySelector(".mps-draw-nav");
  const [back, next] = nav.querySelectorAll("button");
  const status = nav.querySelector("[role=status]");
  let step = 1;

  function show() {
    groups.forEach((group) => {
      const stage = Number(group.dataset.stage);
      group.classList.toggle("mps-upcoming", stage > step);
      group.classList.toggle("mps-current", stage === step);
      group.setAttribute("aria-hidden", String(stage > step));
    });
    steps.forEach((item, index) => {
      item.setAttribute("aria-hidden", String(index !== step - 1));
    });
    back.disabled = step === 1;
    next.disabled = step === steps.length;
    status.textContent = `Шаг ${step} из ${steps.length}`;
  }

  nav.addEventListener("click", (event) => {
    const button = event.target.closest("[data-mps-move]");
    if (!button) return;
    step += Number(button.dataset.mpsMove);
    show();
    if (button.disabled) (button === next ? back : next).focus();
  });
  show();
  figure.classList.add("mps-interactive");
  nav.hidden = false;
});

const copyTimers = new WeakMap();
let lastAnnouncement = "";

function legacyCopy(text) {
  const previousFocus = document.activeElement;
  const field = Object.assign(document.createElement("textarea"), { value: text });
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } finally {
    field.remove();
    previousFocus?.focus?.({ preventScroll: true });
  }
}

function reportCopy(button, status, ok) {
  clearTimeout(copyTimers.get(button));
  button.removeAttribute("data-copied");
  button.removeAttribute("data-failed");
  let msg = ok ? "Скопировано в буфер!" : "Не удалось скопировать – выдели код и нажми Ctrl+C";
  if (msg === lastAnnouncement) msg += "\u00A0";
  lastAnnouncement = msg;
  status.textContent = "";
  void button.offsetWidth;
  button.setAttribute(ok ? "data-copied" : "data-failed", "");
  requestAnimationFrame(() => { status.textContent = msg; });
  copyTimers.set(button, setTimeout(() => {
    button.removeAttribute("data-copied");
    button.removeAttribute("data-failed");
    status.textContent = "";
  }, 2400));
}

document.querySelectorAll("[data-mps-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const panel = button.closest(".mps-code");
    const targetId = button.dataset.mpsCopy;
    const code = (targetId && document.getElementById(targetId)) || panel.querySelector("code");
    const status = panel.querySelector("[role=status]");
    const text = code ? code.textContent : "";
    if (!text) return;
    let ok = false;
    try {
      if (!navigator.clipboard) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = legacyCopy(text);
    }
    reportCopy(button, status, ok);
  });
});
