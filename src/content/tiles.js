"use strict";
// Marks tiles: flag = also available, dimmed/hidden = not available.

function tileOf(a) {
  return a.closest(".title-card-container, .slider-item, .title-card, .ptrack-content") || a;
}
function titleOf(a) {
  return a.getAttribute("aria-label") || a.querySelector("img[alt]")?.alt || a.textContent.trim() || "";
}
function clearMark(t) {
  t.classList.remove("fc-no", "fc-hidden");
  t.querySelectorAll(":scope > .fc-flag").forEach(f => f.remove());
}
function mark(t, id) {
  clearMark(t);
  if (!country) return;
  const r = results.get(id);
  if (!Array.isArray(r)) return; // unbekannt oder lädt
  if (r.includes(country)) {
    if (getComputedStyle(t).position === "static") t.style.position = "relative";
    t.append(el("span", { className: "fc-flag", textContent: fcFlag(country) }));
  } else t.classList.add(hideMode ? "fc-hidden" : "fc-no");
}

function scan() {
  placeCtrl();
  if (!country || !hasKey) {
    document.querySelectorAll(".fc-no, .fc-hidden, .fc-flag").forEach(n =>
      n.classList.contains("fc-flag") ? n.remove() : n.classList.remove("fc-no", "fc-hidden"));
    return;
  }
  const seen = new Set();
  for (const a of document.querySelectorAll("a[href*='/watch/'], a[href*='/title/'], a[href*='jbv=']")) {
    const m = a.getAttribute("href").match(ID_RE);
    if (!m) continue;
    const t = tileOf(a);
    if (seen.has(t)) continue;
    seen.add(t);
    const id = m[1];
    if (t.dataset.fcId === id && t.dataset.fcFor === country + hideMode + String(results.get(id))) continue;
    t.dataset.fcId = id;
    if (!results.has(id)) {
      results.set(id, "loading");
      browser.runtime.sendMessage({ type: "lookup", id, title: titleOf(a) }).then(res => {
        results.set(id, res && !res.error ? res.countries : null);
        schedule();
      }, () => results.set(id, null));
    }
    t.dataset.fcFor = country + hideMode + String(results.get(id));
    mark(t, id);
  }
}

let timer = null;
function schedule() { if (!timer) timer = setTimeout(() => { timer = null; scan(); }, 300); }
