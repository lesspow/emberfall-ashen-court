// Seeded RNG so screenshot staging and duels can be reproduced exactly.
export function makeRng(seed = 1) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
export function shuffled(items, rng) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function seedFromQuery() {
  const q = new URLSearchParams(location.search);
  const n = Number(q.get("seed"));
  return Number.isFinite(n) && n > 0 ? n : (Date.now() % 1000000007);
}
