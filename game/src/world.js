// The world of the Ember Reach: starfield, nebulae, planets, fuel caches and
// drifting asteroids, all built once from the seed in config.js.

import { ASTEROID_FIELDS, FUEL_CACHES, SITES, STATION, WORLD_HEIGHT, WORLD_SEED, WORLD_WIDTH } from './config.js';
import { mulberry32, range } from './random.js';

export function buildWorld() {
  const rng = mulberry32(WORLD_SEED);
  const stars = [];
  for (let i = 0; i < 900; i++) {
    stars.push({
      x: rng() * WORLD_WIDTH,
      y: rng() * WORLD_HEIGHT,
      r: range(rng, 0.6, 2.2),
      twinkle: range(rng, 0, Math.PI * 2),
      tint: rng() < 0.12 ? '#ffd9a0' : rng() < 0.24 ? '#a0c8ff' : '#ffffff',
    });
  }
  const nebulae = [];
  const nebulaColors = ['#2a1e5c', '#0e3a4d', '#4d1e33', '#1e3a2a'];
  for (let i = 0; i < 14; i++) {
    nebulae.push({
      x: rng() * WORLD_WIDTH,
      y: rng() * WORLD_HEIGHT,
      r: range(rng, 320, 720),
      color: nebulaColors[i % nebulaColors.length],
    });
  }
  const sites = SITES.map((s) => ({
    ...s,
    surveyed: false,
    // A few craters / surface marks per planet, placed by the seed.
    marks: Array.from({ length: 7 }, () => ({
      angle: rng() * Math.PI * 2,
      dist: rng() * 0.62,
      r: range(rng, 3, 9),
    })),
  }));
  const fuelCaches = FUEL_CACHES.map((c) => ({ ...c, taken: false, bob: rng() * Math.PI * 2 }));
  const asteroids = [];
  for (const field of ASTEROID_FIELDS) {
    for (let i = 0; i < field.count; i++) {
      const angle = rng() * Math.PI * 2;
      const dist = Math.sqrt(rng()) * field.spread;
      asteroids.push({
        x: field.cx + Math.cos(angle) * dist,
        y: field.cy + Math.sin(angle) * dist,
        r: range(rng, 12, 30),
        vx: range(rng, -14, 14),
        vy: range(rng, -14, 14),
        rot: rng() * Math.PI * 2,
        rotSpeed: range(rng, -0.4, 0.4),
        points: Array.from({ length: 9 }, (_, k) => {
          const a = (k / 9) * Math.PI * 2;
          return { a, d: range(rng, 0.72, 1.08) };
        }),
      });
    }
  }
  return {
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    stars,
    nebulae,
    sites,
    station: { ...STATION },
    fuelCaches,
    asteroids,
  };
}

export function nearestSite(world, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const site of world.sites) {
    const d = Math.hypot(site.x - x, site.y - y) - site.radius;
    if (d < bestDist) {
      bestDist = d;
      best = site;
    }
  }
  return { site: best, edgeDist: bestDist };
}

export function surveyedCount(world) {
  return world.sites.filter((s) => s.surveyed).length;
}
