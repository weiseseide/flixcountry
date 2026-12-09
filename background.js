"use strict";
// Datenbeschaffung: Netflix-ID -> IMDb (Wikidata) -> TMDB -> Watch-Provider (alle Länder).
const NETFLIX_PROVIDERS = new Set([8, 1796]);
const TTL = 3 * 24 * 3600 * 1000;
const NEG_TTL = 24 * 3600 * 1000;
const pending = new Map(); // nfId -> Promise

async function getKey() {
  const { tmdbKey } = await browser.storage.sync.get("tmdbKey");
  return (tmdbKey || "").trim();
}

// einfache Begrenzung gleichzeitiger Anfragen + Mindestabstand
function limiter(max, gapMs) {
  let active = 0, last = 0; const q = [];
  const next = () => {
    if (active >= max || !q.length) return;
    const wait = Math.max(0, last + gapMs - Date.now());
    if (wait) { setTimeout(next, wait); return; }
    const { fn, res, rej } = q.shift();
    active++; last = Date.now();
    fn().then(res, rej).finally(() => { active--; next(); });
    next();
  };
  return fn => new Promise((res, rej) => { q.push({ fn, res, rej }); next(); });
}
const tmdbLimit = limiter(4, 60);
const wdLimit = limiter(1, 1000);

async function tmdb(path, params = {}) {
  const key = await getKey();
  if (!key) throw new Error("NOKEY");
  const url = new URL("https://api.themoviedb.org/3" + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const headers = { Accept: "application/json" };
  if (key.startsWith("eyJ")) headers.Authorization = "Bearer " + key;
  else url.searchParams.set("api_key", key);
  return tmdbLimit(async () => {
    const r = await fetch(url, { headers, credentials: "omit" });
    if (!r.ok) throw new Error("TMDB " + r.status);
    return r.json();
  });
}

// --- Wikidata-Bündelung ---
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

async function resolveTmdb(nfId, title) {
  const imdb = await wikidataImdb(nfId);
  if (imdb) {
    const f = await tmdb(`/find/${imdb}`, { external_source: "imdb_id" });
    if (f.movie_results?.length) return { type: "movie", id: f.movie_results[0].id };
    if (f.tv_results?.length) return { type: "tv", id: f.tv_results[0].id };
  }
  if (title) {
    const s = await tmdb("/search/multi", { query: title, include_adult: "false" });
    const norm = t => (t || "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
    const hits = (s.results || []).filter(r => r.media_type === "movie" || r.media_type === "tv");
    const hit = hits.find(r => norm(r.title || r.name) === norm(title) ||
      norm(r.original_title || r.original_name) === norm(title)) || hits[0];
    if (hit) return { type: hit.media_type, id: hit.id };
  }
  return null;
}

async function lookup(nfId, title) {
  const ck = "t:" + nfId;
  const cached = (await browser.storage.local.get(ck))[ck];
  if (cached && Date.now() - cached.ts < (cached.countries ? TTL : NEG_TTL)) return cached;
  const ref = await resolveTmdb(nfId, title);
  let entry = { ts: Date.now(), countries: null };
  if (ref) {
    const p = await tmdb(`/${ref.type}/${ref.id}/watch/providers`);
    const countries = [];
    for (const [cc, info] of Object.entries(p.results || {})) {
      if ((info.flatrate || []).some(x => NETFLIX_PROVIDERS.has(x.provider_id))) countries.push(cc);
    }
    entry = { ts: Date.now(), countries, tmdb: ref };
  }
  await browser.storage.local.set({ [ck]: entry });
  return entry;
}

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
