// rng.js — deterministic seeded random numbers for STARFALL SURVEY.
// Every layout the game shows comes from a fixed seed, so two runs of the
// same sector render byte-identical frames. No unseeded randomness anywhere.

function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeRng(seedText) {
  return mulberry32(hashSeed(seedText));
}

function rngRange(rng, lo, hi) {
  return lo + rng() * (hi - lo);
}

function rngInt(rng, lo, hi) {
  return lo + Math.floor(rng() * (hi - lo + 1));
}

function rngPick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}
