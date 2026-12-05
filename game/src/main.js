// Ember Reach — game loop and state machine.
// Title → playing → won / lost. The loop owns time, collisions, docking,
// the win/lose checks and the discovery log; the other modules own the pieces.

import { MISSION, SHIP, STATION } from './config.js';
import { bindInput, consumePresses, createInput } from './input.js';
import { createCamera, render, updateCamera } from './render.js';
import { createShip, damageHull, dockedAtStation, refuelTick, updateShip } from './ship.js';
import { cancelScan, collectFuelCache, createLog, createScanner, logDiscovery, missionComplete, tryStartScan, updateScanner } from './scan.js';
import { buildWorld, nearestSite, surveyedCount } from './world.js';
import { createAudio, playAlarm, playDiscovery, playDock, playScan, playThrustTick, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

export function createState() {
  const world = buildWorld();
  return {
    world,
    ship: createShip(),
    camera: createCamera(),
    scanner: createScanner(),
    log: createLog(),
    input: createInput(),
    audio: createAudio(),
    beacon: null,
    cameraOffset: { x: 0, y: 0 },
    phase: 'title',
    credits: 0,
    elapsed: 0,
    lostReason: null,
    invulnerableUntil: 0,
    fuelWarned: false,
    time: 0,
  };
}

const state = createState();
bindInput(state.input, canvas);

function resetRun() {
  const fresh = createState();
  // Swap the run's world, ship and log in place; the bound input and audio
  // stay put so no listener is ever registered twice.
  state.world = fresh.world;
  state.ship = fresh.ship;
  state.camera = fresh.camera;
  state.scanner = fresh.scanner;
  state.log = fresh.log;
  state.beacon = null;
  state.phase = 'playing';
  state.credits = 0;
  state.elapsed = 0;
  state.lostReason = null;
  state.invulnerableUntil = 0;
  state.fuelWarned = false;
  state.time = 0;
  logDiscovery(state.log, 'Kestrel launched from Meridian Station. Chart all 9 sites.', 'info');
  logDiscovery(state.log, 'Fuel is the only thing between you and the dark.', 'info');
}

function onSurveyDone(site) {
  state.credits += site.value;
  playDiscovery(state.audio);
  logDiscovery(state.log, `Charted ${site.name} — ${site.resource} (+${site.value} cr).`, 'good');
  if (surveyedCount(state.world) >= MISSION.sitesToSurvey) {
    logDiscovery(state.log, 'All sites charted! Return to Meridian Station.', 'good');
  }
}

function checkAsteroidHits(now) {
  if (now < state.invulnerableUntil) return;
  for (const a of state.world.asteroids) {
    const d = Math.hypot(state.ship.x - a.x, state.ship.y - a.y);
    if (d < a.r + SHIP.radius * 0.8) {
      const destroyed = damageHull(state.ship, 12);
      playAlarm(state.audio);
      logDiscovery(state.log, `Hull strike! Asteroid impact — hull ${Math.round(state.ship.hull)}%.`, 'warn');
      // Shove the ship away from the rock and give a second of grace.
      const push = Math.max(1, d);
      const nx = (state.ship.x - a.x) / push;
      const ny = (state.ship.y - a.y) / push;
      state.ship.vx = nx * 180;
      state.ship.vy = ny * 180;
      state.invulnerableUntil = now + 1000;
      if (destroyed) {
        state.phase = 'lost';
        state.lostReason = 'hull';
        cancelScan(state.scanner);
      }
      return;
    }
  }
}

function handleClick(pressed) {
  if (!pressed.click) return;
  // Clicks in world space: a site click sets the nav beacon.
  const wx = pressed.clickX + state.camera.x;
  const wy = pressed.clickY + state.camera.y;
  let best = null;
  let bestD = 130;
  for (const site of state.world.sites) {
    const d = Math.hypot(wx - site.x, wy - site.y);
    if (d < bestD) {
      bestD = d;
      best = site;
    }
  }
  const stationD = Math.hypot(wx - STATION.x, wy - STATION.y);
  if (stationD < 110) {
    state.beacon = { x: STATION.x, y: STATION.y, name: STATION.name };
    return;
  }
  if (best) {
    state.beacon = { x: best.x, y: best.y, name: best.name };
    // Clicking a site in scan range scans it at once.
    const { edgeDist } = nearestSite(state.world, state.ship.x, state.ship.y);
    if (edgeDist < SHIP.scanRange && !best.surveyed) {
      if (tryStartScan(state.scanner, state.world, state.ship, state.log)) playScan(state.audio);
    }
  }
}

function update(dt) {
  const now = performance.now();
  const pressed = consumePresses(state.input);
  if (pressed.mute) toggleMute(state.audio);
  if (state.phase === 'title') {
    updateCamera(state.camera, state.ship, state.world);
    if (pressed.start) {
      state.phase = 'playing';
      logDiscovery(state.log, 'Kestrel launched from Meridian Station. Chart all 9 sites.', 'info');
      logDiscovery(state.log, 'Fuel is the only thing between you and the dark.', 'info');
    }
    return;
  }
  if (state.phase === 'won' || state.phase === 'lost') {
    if (pressed.restart) resetRun();
    return;
  }
  // Playing.
  state.elapsed += dt;
  state.time += dt;
  updateShip(state.ship, state.input, dt);
  updateCamera(state.camera, state.ship, state.world);
  for (const a of state.world.asteroids) {
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    a.rot += a.rotSpeed * dt;
    if (a.x < 60 || a.x > state.world.width - 60) a.vx *= -1;
    if (a.y < 60 || a.y > state.world.height - 60) a.vy *= -1;
  }
  if (state.ship.thrusting && Math.random() < dt * 6) playThrustTick(state.audio);
  handleClick(pressed);
  if (pressed.scan) {
    if (tryStartScan(state.scanner, state.world, state.ship, state.log)) playScan(state.audio);
  }
  updateScanner(state.scanner, state.ship, dt, onSurveyDone);
  collectFuelCache(state.world, state.ship, state.log);
  const wasDocked = dockedAtStation(state.ship);
  if (wasDocked && refuelTick(state.ship, dt)) {
    if (!state.dockSoundPlayed) {
      playDock(state.audio);
      state.dockSoundPlayed = true;
      logDiscovery(state.log, 'Docked at Meridian Station — refuelling.', 'info');
    }
  } else if (!wasDocked) {
    state.dockSoundPlayed = false;
  }
  if (state.ship.fuel < 20 && !state.fuelWarned) {
    state.fuelWarned = true;
    playAlarm(state.audio);
    logDiscovery(state.log, 'WARNING: fuel below 20%. Find a cache or dock.', 'warn');
  }
  if (state.ship.fuel >= 25) state.fuelWarned = false;
  checkAsteroidHits(now);
  if (state.phase !== 'playing') return;
  if (missionComplete(state.world, state.ship) && dockedAtStation(state.ship)) {
    state.phase = 'won';
    playDock(state.audio);
    logDiscovery(state.log, 'Survey complete. The Ember Reach is charted.', 'good');
    return;
  }
  const speed = Math.hypot(state.ship.vx, state.ship.vy);
  if (state.ship.fuel <= 0 && speed < 8 && !dockedAtStation(state.ship)) {
    state.phase = 'lost';
    state.lostReason = 'fuel';
    cancelScan(state.scanner);
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render(ctx, state, now / 1000);
  requestAnimationFrame(frame);
}

// Screenshot staging: ?shot=start|survey|discovery|complete renders a real
// frame of the game's own code in that state. No network, no edits.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(state, shot);
  state.camera.x = Math.max(0, Math.min(state.world.width - 1280, state.ship.x - 640 + state.cameraOffset.x));
  state.camera.y = Math.max(0, Math.min(state.world.height - 720, state.ship.y - 360 + state.cameraOffset.y));
}

// Handle for the screenshot driver and for play-testing from the console.
window.__ember = { state, resetRun, stageShot };

requestAnimationFrame(frame);
