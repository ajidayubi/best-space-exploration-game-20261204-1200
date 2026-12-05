// Ember Reach — tuning and world definition.
// Every number that shapes how the game feels lives here so the rest of the
// code only reads it: ship handling, fuel economy, scan rules, scoring and
// the nine survey sites of the Ember Reach.

export const GAME_TITLE = 'EMBER REACH';
export const GAME_SUBTITLE = 'Chart the Far Belt';
export const WORLD_SEED = 20261204;
export const WORLD_WIDTH = 5200;
export const WORLD_HEIGHT = 3600;
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;

export const SHIP = {
  radius: 14,
  thrust: 260,
  turnRate: 3.4,
  drag: 0.09,
  maxSpeed: 340,
  fuelMax: 100,
  thrustFuelPerSec: 7,
  hullMax: 100,
  scanRange: 240,
  cargoMax: 24,
};

export const SCAN = {
  durationSec: 1.6,
  fuelCost: 4,
};

export const ECONOMY = {
  fuelCellValue: 18,
  refuelRatePerSec: 30,
  dockRange: 150,
};

export const MISSION = {
  sitesToSurvey: 9,
  startFuel: 100,
  startHull: 100,
  parSeconds: 420,
};

// The nine sites worth reaching, in the order the chart lists them.
// x/y are world coordinates; orbitRadius draws the faint ring the site sits on.
export const SITES = [
  { id: 'veyl', name: 'Veyl Prime', kind: 'Ocean World', x: 900, y: 700, radius: 64, color: '#3fa7d6', ring: '#2b6f8e', resource: 'Abyssal Kelp', resourceKind: 'BIO', value: 120, orbitRadius: 210, blurb: 'Warm seas under a thin sky. Kelp forests glow at night.' },
  { id: 'cinder', name: 'Cinder Moor', kind: 'Volcanic World', x: 2100, y: 620, radius: 56, color: '#e0642e', ring: '#8e3a1a', resource: 'Basalt Glass', resourceKind: 'MINERAL', value: 90, orbitRadius: 190, blurb: 'Lava rivers cool into glass sharp enough to cut hull.' },
  { id: 'halcyon', name: 'Halcyon Deep', kind: 'Ice Giant', x: 3400, y: 760, radius: 78, color: '#7fd4c1', ring: '#3f8a7a', resource: 'Methane Ice', resourceKind: 'FUEL', value: 140, orbitRadius: 250, blurb: 'Storm bands hide lakes of frozen fuel.' },
  { id: 'rustfall', name: 'Rustfall', kind: 'Desert World', x: 4400, y: 900, radius: 60, color: '#c98a3d', ring: '#7d5423', resource: 'Ferrite Sand', resourceKind: 'MINERAL', value: 80, orbitRadius: 200, blurb: 'Dunes of red iron sing in the wind.' },
  { id: 'pale', name: 'Pale Verge', kind: 'Dead Moon', x: 4600, y: 2200, radius: 44, color: '#c9ccd4', ring: '#6f7480', resource: 'Old Beacon Core', resourceKind: 'RELIC', value: 220, orbitRadius: 170, blurb: 'A beacon older than the Reach. Someone was here first.' },
  { id: 'kestrel', name: "Kestrel's Rest", kind: 'Jungle World', x: 3600, y: 2600, radius: 66, color: '#58b368', ring: '#2f7a3e', resource: 'Spore Samples', resourceKind: 'BIO', value: 130, orbitRadius: 220, blurb: 'Canopy taller than mountains. The spores hum back.' },
  { id: 'ashen', name: 'Ashen Belt', kind: 'Asteroid Field', x: 2200, y: 2700, radius: 52, color: '#9a8f7a', ring: '#5f574a', resource: 'Xenocrystals', resourceKind: 'RELIC', value: 200, orbitRadius: 240, blurb: 'Crystals grow in the dark between the rocks.' },
  { id: 'tidepool', name: 'Tidepool', kind: 'Water Moon', x: 1100, y: 2500, radius: 48, color: '#4d7dd6', ring: '#2c4f8e', resource: 'Brine Pearls', resourceKind: 'BIO', value: 110, orbitRadius: 180, blurb: 'Tidal pools breed pearls that store light.' },
  { id: 'ember', name: 'Ember Gate', kind: 'Lava World', x: 2600, y: 1600, radius: 72, color: '#d63d2f', ring: '#7a1f16', resource: 'Helium-3', resourceKind: 'FUEL', value: 160, orbitRadius: 230, blurb: 'The farthest fire. Rich gas, thin margin for error.' },
];

export const STATION = {
  name: 'Meridian Station',
  x: 700, y: 1800, radius: 46,
};

// Drifting fuel caches the pilot can scoop up mid-route.
export const FUEL_CACHES = [
  { x: 1500, y: 1100 },
  { x: 2900, y: 1200 },
  { x: 4000, y: 1600 },
  { x: 3100, y: 2100 },
  { x: 1600, y: 2100 },
  { x: 4300, y: 2900 },
];

// Asteroid belts: each entry seeds a cluster of rocks.
export const ASTEROID_FIELDS = [
  { cx: 2200, cy: 2700, count: 14, spread: 420 },
  { cx: 1800, cy: 1500, count: 9, spread: 320 },
  { cx: 3900, cy: 1900, count: 9, spread: 300 },
  { cx: 3000, cy: 3000, count: 8, spread: 280 },
];

export const KEYS = {
  thrust: ['KeyW', 'ArrowUp'],
  brake: ['KeyS', 'ArrowDown'],
  turnLeft: ['KeyA', 'ArrowLeft'],
  turnRight: ['KeyD', 'ArrowRight'],
  scan: ['KeyE', 'Space'],
  start: ['Enter'],
  restart: ['KeyR'],
  mute: ['KeyM'],
};
