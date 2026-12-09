"use strict";
// Netflix title -> TMDB entry -> countries where it is in the Netflix subscription (cached).

const NETFLIX_PROVIDERS = new Set([8, 1796]);
const TTL = 3 * 24 * 3600 * 1000;
const NEG_TTL = 24 * 3600 * 1000;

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
