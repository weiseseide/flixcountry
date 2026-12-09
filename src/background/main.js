"use strict";
// Entry point: messages from the content script and the options page.

const pending = new Map(); // nfId -> Promise

browser.runtime.onMessage.addListener(msg => {
  if (msg?.type === "lookup") {
    const id = String(msg.id);
    if (!pending.has(id)) {
      pending.set(id, lookup(id, msg.title).finally(() => pending.delete(id)));
    }
    return pending.get(id).then(e => ({ countries: e.countries }),
      err => ({ error: err.message }));
  }
  if (msg?.type === "openOptions") { browser.runtime.openOptionsPage(); return Promise.resolve(true); }
  if (msg?.type === "clearCache") {
    return browser.storage.local.get(null).then(all =>
      browser.storage.local.remove(Object.keys(all).filter(k => k.startsWith("t:")))).then(() => true);
  }
  return false;
});
