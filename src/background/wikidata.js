"use strict";
// Netflix ID -> IMDb ID via Wikidata (batched SPARQL, back-off on 429/503).

let wdQueue = new Map(); let wdTimer = null;
function wikidataImdb(nfId) {
  return new Promise(resolve => {
    wdQueue.set(nfId, (wdQueue.get(nfId) || []).concat(resolve));
    if (wdQueue.size >= 50) flushWd();
    else if (!wdTimer) wdTimer = setTimeout(flushWd, 400);
  });
}
async function flushWd() {
  clearTimeout(wdTimer); wdTimer = null;
  const batch = wdQueue; wdQueue = new Map();
  if (!batch.size) return;
  const values = [...batch.keys()].filter(id => /^\d+$/.test(id)).map(id => `"${id}"`).join(" ");
  const sparql = `SELECT ?nf ?imdb WHERE { VALUES ?nf { ${values} } ?item wdt:P1874 ?nf; wdt:P345 ?imdb. }`;
  let map = {};
  try {
    const data = await wdLimit(async () => {
      // On "too many requests" wait (Retry-After or growing pause) and try again, up to 3 times.
      for (let attempt = 0; ; attempt++) {
        const r = await fetch("https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(sparql),
          { headers: { Accept: "application/sparql-results+json", "Api-User-Agent": "flixCountry-firefox-addon/0.1" },
            credentials: "omit" });
        if ((r.status === 429 || r.status === 503) && attempt < 3) {
          const ra = parseInt(r.headers.get("Retry-After") || "", 10);
          await new Promise(res => setTimeout(res, Number.isFinite(ra) ? ra * 1000 : 2000 * 2 ** attempt));
          continue;
        }
        if (!r.ok) throw new Error("WD " + r.status);
        return r.json();
      }
    });
    for (const b of data.results.bindings) {
      const imdb = b.imdb.value;
      if (/^tt\d+$/.test(imdb)) map[b.nf.value] = imdb;
    }
  } catch (e) { console.warn("flixCountry Wikidata:", e); }
  for (const [id, cbs] of batch) cbs.forEach(cb => cb(map[id] || null));
}
