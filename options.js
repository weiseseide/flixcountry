"use strict";
/* global FC_COUNTRIES, fcFlag */
const $ = id => document.getElementById(id);
for (const [cc, name] of FC_COUNTRIES) {
  const o = document.createElement("option"); o.value = cc; o.textContent = fcFlag(cc) + " " + name;
  $("country").append(o);
}
browser.storage.sync.get(["tmdbKey", "country", "hideMode"]).then(s => {
  $("key").value = s.tmdbKey || ""; $("country").value = s.country || ""; $("hide").checked = !!s.hideMode;
});
const flash = t => { $("status").textContent = t; setTimeout(() => { $("status").textContent = ""; }, 2000); };
$("save").addEventListener("click", async () => {
  await browser.storage.sync.set({ tmdbKey: $("key").value.trim(), country: $("country").value, hideMode: $("hide").checked });
  flash("Gespeichert");
});
$("clear").addEventListener("click", async () => {
  await browser.runtime.sendMessage({ type: "clearCache" }); flash("Cache geleert");
});
