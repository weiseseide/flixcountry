"use strict";
// TMDB API access with the user's own key.

async function getKey() {
  const { tmdbKey } = await browser.storage.sync.get("tmdbKey");
  return (tmdbKey || "").trim();
}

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
