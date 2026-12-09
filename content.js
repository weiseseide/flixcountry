"use strict";
/* global FC_COUNTRIES, fcFlag */
let country = "", hideMode = false, hasKey = false;
const results = new Map(); // nfId -> countries[]|null|"loading"
const ID_RE = /(?:\/watch\/|\/title\/|[?&]jbv=)(\d+)/;

function el(tag, props = {}, kids = []) {
  const e = document.createElement(tag);
  Object.assign(e, props);
  kids.forEach(k => e.append(k));
  return e;
}

// ---------- Steuerelement ----------
function buildCtrl() {
  const wrap = el("div", { className: "fc-ctrl", id: "fc-ctrl", title: "flixCountry: Zweitland" });
  const flag = el("span", { className: "fc-cur" });
  wrap.append(flag);
  if (!hasKey) {
    const a = el("a", { textContent: "TMDB-Schlüssel fehlt – Einstellungen" });
    a.addEventListener("click", () => browser.runtime.sendMessage({ type: "openOptions" }));
    wrap.append(a);
    flag.textContent = "🌐";
    return wrap;
  }
  const sel = el("select", { "aria-label": "Zweitland wählen" });
  sel.append(el("option", { value: "", textContent: "Zweitland: Aus" }));
  for (const [cc, name] of FC_COUNTRIES) sel.append(el("option", { value: cc, textContent: fcFlag(cc) + " " + name }));
  sel.value = country;
  flag.textContent = country ? fcFlag(country) : "🌐";
  sel.addEventListener("change", () => browser.storage.sync.set({ country: sel.value }));
  wrap.append(sel);
  return wrap;
}

function placeCtrl() {
  let ctrl = document.getElementById("fc-ctrl");
  const anchor = document.querySelector(".secondary-navigation .nav-element, .searchBox, [data-uia='search-box-launcher']");
  const target = anchor && (anchor.closest(".nav-element") || anchor);
  if (ctrl && ((target && ctrl.nextElementSibling === target) || (!target && ctrl.classList.contains("fc-fixed")))) return;
  if (ctrl) ctrl.remove();
  ctrl = buildCtrl();
  if (target && target.parentNode) target.parentNode.insertBefore(ctrl, target);
  else { ctrl.classList.add("fc-fixed"); document.body.append(ctrl); }
}

// ---------- Kacheln ----------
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

async function init() {
  const s = await browser.storage.sync.get(["country", "hideMode", "tmdbKey"]);
  country = s.country || ""; hideMode = !!s.hideMode; hasKey = !!(s.tmdbKey || "").trim();
  new MutationObserver(muts => {
    if (muts.every(m => [...m.addedNodes, ...m.removedNodes].every(n =>
      n.nodeType === 1 && (n.classList.contains("fc-flag") || n.id === "fc-ctrl")))) return;
    schedule();
  }).observe(document.body, { childList: true, subtree: true });
  browser.storage.onChanged.addListener((ch, area) => {
    if (area !== "sync") return;
    if (ch.country) country = ch.country.newValue || "";
    if (ch.hideMode) hideMode = !!ch.hideMode.newValue;
    if (ch.tmdbKey) { hasKey = !!(ch.tmdbKey.newValue || "").trim(); results.clear(); }
    document.getElementById("fc-ctrl")?.remove();
    scan();
  });
  scan();
}
init();
