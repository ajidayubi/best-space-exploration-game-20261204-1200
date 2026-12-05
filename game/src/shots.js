// Screenshot staging: put the live game into a photogenic state through its
// own code — same ship, same world, same log — so every screenshot is a real
// render of the game, never an edit. Used only with ?shot=<name>.

import { MISSION, SHIP } from './config.js';
import { logDiscovery } from './scan.js';

function surveySite(state, index) {
  const site = state.world.sites[index];
  site.surveyed = true;
  state.credits += site.value;
  state.ship.cargo = Math.min(SHIP.cargoMax, state.ship.cargo + 1);
  return site;
}

function placeShipNear(state, x, y, angle) {
  state.ship.x = x;
  state.ship.y = y;
  state.ship.vx = 40;
  state.ship.vy = -20;
  state.ship.angle = angle;
  state.ship.thrusting = true;
  state.ship.flame = 1;
}

export function stageShot(state, name) {
  const world = state.world;
  if (name === 'start') {
    state.phase = 'title';
    // Empty stretch of the Reach, so the title text sits over starfield
    // alone; the camera offset drops the ship below the text block.
    placeShipNear(state, 1500, 1900, -Math.PI / 2);
    state.cameraOffset = { x: -260, y: -150 };
    return;
  }
  if (name === 'survey') {
    state.phase = 'playing';
    const first = surveySite(state, 0);
    logDiscovery(state.log, `Charted ${first.name} — ${first.resource} (+${first.value} cr).`, 'good');
    logDiscovery(state.log, 'Kestrel launched from Meridian Station. Chart all 9 sites.', 'info');
    state.ship.fuel = 82;
    state.beacon = { x: world.sites[1].x, y: world.sites[1].y, name: world.sites[1].name };
    placeShipNear(state, world.sites[0].x + 260, world.sites[0].y + 150, -2.2);
    state.elapsed = 95;
    return;
  }
  if (name === 'discovery') {
    state.phase = 'playing';
    const a = surveySite(state, 0);
    const b = surveySite(state, 1);
    const c = surveySite(state, 6);
    logDiscovery(state.log, `Charted ${c.name} — ${c.resource} (+${c.value} cr).`, 'good');
    logDiscovery(state.log, `Charted ${b.name} — ${b.resource} (+${b.value} cr).`, 'good');
    logDiscovery(state.log, `Charted ${a.name} — ${a.resource} (+${a.value} cr).`, 'good');
    logDiscovery(state.log, 'Fuel cache scooped: +18 fuel.', 'good');
    logDiscovery(state.log, 'Kestrel launched from Meridian Station. Chart all 9 sites.', 'info');
    state.ship.fuel = 64;
    state.ship.hull = 88;
    const target = world.sites[2];
    state.scanner.active = true;
    state.scanner.target = target;
    state.scanner.progress = 0.45;
    state.beacon = { x: target.x, y: target.y, name: target.name };
    placeShipNear(state, target.x - 190, target.y + 130, -0.6);
    state.elapsed = 214;
    return;
  }
  if (name === 'complete') {
    state.phase = 'won';
    for (let i = 0; i < world.sites.length; i++) surveySite(state, i);
    logDiscovery(state.log, 'Survey complete. The Ember Reach is charted.', 'good');
    logDiscovery(state.log, `Charted ${world.sites[8].name} — ${world.sites[8].resource} (+${world.sites[8].value} cr).`, 'good');
    logDiscovery(state.log, 'All sites charted! Return to Meridian Station.', 'good');
    state.ship.fuel = 41;
    state.ship.hull = 76;
    placeShipNear(state, world.station.x + 120, world.station.y + 40, -Math.PI / 2);
    state.elapsed = 388;
    return;
  }
  // Unknown name: leave the title screen alone.
  state.phase = 'title';
}
