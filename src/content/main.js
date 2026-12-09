"use strict";
// Entry point: load settings, watch Netflix re-rendering and settings changes.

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
