# Ember Reach — Best Space Exploration Game

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/ajidayubi/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/ajidayubi/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

**Ember Reach** is a complete, original 2D space exploration game that runs offline in a desktop browser from its own static files. Pilot the survey ship *Kestrel* across the Ember Reach: chart nine worlds, manage fuel like it matters, dodge asteroids, scoop fuel caches, and bring the survey home to Meridian Station.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network requests.

## How it plays

- **Thrust & drift** — WASD / arrow keys. The ship has real inertia: every burn costs fuel, every route is a decision.
- **Scan** — fly close to a world and press **E** (or click it). A scan takes time and fuel, and lands a discovery in the log.
- **Nine sites worth reaching** — ocean, volcanic, ice-giant, desert, dead-moon, jungle, asteroid-field, water-moon and lava worlds, each with its own resource, value and story.
- **Fuel economy** — thrust, scans and distance all burn fuel. Scoop drifting fuel caches or dock at Meridian Station to refuel. Run dry far from home and the Kestrel drifts dark.
- **Hazards** — asteroid fields damage the hull on impact; the hull does not heal.
- **The log** — every discovery is written to the discovery log with its credit value. Chart all nine sites and return to the station to complete the survey.
- **Mouse** — click any planet to set a course beacon with a live distance readout.

## Layout

- `game/` — the game itself: `index.html`, `style.css`, `src/config.js` (tuning + the nine sites), `src/random.js` (seeded RNG), `src/world.js` (starfield, planets, asteroids), `src/ship.js` (physics, fuel, hull), `src/input.js` (keyboard + mouse), `src/scan.js` (scanning + discovery log), `src/audio.js` (synthesized WebAudio bleeps), `src/render.js` (canvas drawing + HUD), `src/main.js` (game loop + state machine), `src/shots.js` (screenshot staging through the game's own code).
- `screenshots/` — four real renders of the game in a browser.
- `main.ts` — the entry program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` with the kit's `vendor/makefun-game.ts`.
- `serve.ts` — local static server for play-testing.

## Screenshots

1. Title screen over the Reach · 2. Flying to Cinder Moor, one site charted · 3. Mid-scan at Halcyon Deep, the log filling up · 4. Survey complete at Meridian Station.

---

<sub>Entered on [make.fun](https://make.fun/?ref=cbk8hpf3&utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>
