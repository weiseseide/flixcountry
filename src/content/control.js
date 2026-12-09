"use strict";
// Country dropdown next to Netflix' search (or fixed top right as fallback).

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
