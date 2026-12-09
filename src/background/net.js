"use strict";
// Request limiter: max parallel requests + minimum gap per service.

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
