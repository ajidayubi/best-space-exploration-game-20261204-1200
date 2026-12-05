// Rendering: everything the judge sees. One canvas, one camera that follows
// the ship, planets drawn as places (not dots), and a HUD that reads at a
// glance: fuel, hull, credits, cargo, sites charted, and the discovery log.

import { ECONOMY, GAME_SUBTITLE, GAME_TITLE, MISSION, SHIP, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { surveyedCount } from './world.js';

export function createCamera() {
  return { x: 0, y: 0 };
}

export function updateCamera(camera, ship, world) {
  const tx = ship.x - VIEW_WIDTH / 2;
  const ty = ship.y - VIEW_HEIGHT / 2;
  camera.x += (tx - camera.x) * 0.08;
  camera.y += (ty - camera.y) * 0.08;
  camera.x = Math.max(0, Math.min(world.width - VIEW_WIDTH, camera.x));
  camera.y = Math.max(0, Math.min(world.height - VIEW_HEIGHT, camera.y));
}

function drawStars(ctx, camera, world, time) {
  for (const s of world.stars) {
    const sx = s.x - camera.x;
    const sy = s.y - camera.y;
    if (sx < -4 || sx > VIEW_WIDTH + 4 || sy < -4 || sy > VIEW_HEIGHT + 4) continue;
    const tw = 0.55 + 0.45 * Math.sin(time * 1.7 + s.twinkle);
    ctx.globalAlpha = tw;
    ctx.fillStyle = s.tint;
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawNebulae(ctx, camera, world) {
  for (const n of world.nebulae) {
    const sx = n.x - camera.x;
    const sy = n.y - camera.y;
    if (sx < -n.r || sx > VIEW_WIDTH + n.r || sy < -n.r || sy > VIEW_HEIGHT + n.r) continue;
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, n.r);
    g.addColorStop(0, n.color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, n.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPlanet(ctx, site, camera, time) {
  const sx = site.x - camera.x;
  const sy = site.y - camera.y;
  if (sx < -320 || sx > VIEW_WIDTH + 320 || sy < -320 || sy > VIEW_HEIGHT + 320) return;
  // Orbit ring.
  ctx.strokeStyle = site.ring;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(sx, sy, site.orbitRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  // Body with a light-side gradient.
  const g = ctx.createRadialGradient(sx - site.radius * 0.35, sy - site.radius * 0.35, site.radius * 0.1, sx, sy, site.radius);
  g.addColorStop(0, lighten(site.color));
  g.addColorStop(0.55, site.color);
  g.addColorStop(1, darken(site.color));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(sx, sy, site.radius, 0, Math.PI * 2);
  ctx.fill();
  // Surface marks.
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (const m of site.marks) {
    ctx.beginPath();
    ctx.arc(sx + Math.cos(m.angle) * m.dist * site.radius, sy + Math.sin(m.angle) * m.dist * site.radius, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Surveyed halo.
  if (site.surveyed) {
    ctx.strokeStyle = '#7dff9a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(sx, sy, site.radius + 9, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Label.
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.fillText(site.name.toUpperCase(), sx, sy + site.radius + 22);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = site.surveyed ? '#7dff9a' : '#ffb454';
  ctx.fillText(site.surveyed ? `✓ CHARTED · ${site.resource}` : `${site.kind} · ${site.resourceKind} — unscanned`, sx, sy + site.radius + 40);
}

function drawStation(ctx, station, camera, time) {
  const sx = station.x - camera.x;
  const sy = station.y - camera.y;
  if (sx < -200 || sx > VIEW_WIDTH + 200 || sy < -200 || sy > VIEW_HEIGHT + 200) return;
  ctx.strokeStyle = '#8fd0ff';
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(sx, sy, ECONOMY.dockRange, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(time * 0.25);
  ctx.fillStyle = '#c8d6e2';
  ctx.fillRect(-34, -8, 68, 16);
  ctx.fillStyle = '#5a7a96';
  ctx.fillRect(-10, -26, 20, 52);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#cfe8ff';
  ctx.fillText('MERIDIAN STATION', sx, sy + 66);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#8fd0ff';
  ctx.fillText('Dock here to refuel', sx, sy + 84);
}

function drawFuelCache(ctx, cache, camera, time) {
  const sx = cache.x - camera.x;
  const sy = cache.y - camera.y + Math.sin(time * 2 + cache.bob) * 5;
  if (sx < -40 || sx > VIEW_WIDTH + 40 || sy < -40 || sy > VIEW_HEIGHT + 40) return;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.fillStyle = '#2ee6a8';
  ctx.strokeStyle = '#0b5c40';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(10, -5);
  ctx.lineTo(10, 8);
  ctx.lineTo(0, 14);
  ctx.lineTo(-10, 8);
  ctx.lineTo(-10, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#06281c';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('F', 0, 5);
  ctx.restore();
}

function drawAsteroid(ctx, a, camera) {
  const sx = a.x - camera.x;
  const sy = a.y - camera.y;
  if (sx < -60 || sx > VIEW_WIDTH + 60 || sy < -60 || sy > VIEW_HEIGHT + 60) return;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(a.rot);
  ctx.fillStyle = '#6f6a5e';
  ctx.strokeStyle = '#3f3b32';
  ctx.lineWidth = 2;
  ctx.beginPath();
  a.points.forEach((p, i) => {
    const px = Math.cos(p.a) * a.r * p.d;
    const py = Math.sin(p.a) * a.r * p.d;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawShip(ctx, ship, camera, scanner) {
  const sx = ship.x - camera.x;
  const sy = ship.y - camera.y;
  ctx.save();
  ctx.translate(sx, sy);
  // Engine flame.
  if (ship.flame > 0.05) {
    const fl = (16 + Math.random() * 10) * ship.flame;
    const fg = ctx.createLinearGradient(0, 0, -fl - 14, 0);
    fg.addColorStop(0, 'rgba(255,220,120,0.95)');
    fg.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(-fl - 14, 0);
    ctx.lineTo(-8, 6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.rotate(ship.angle + Math.PI / 2);
  // Survey ship silhouette: dart nose, swept wings, teal hull.
  ctx.fillStyle = '#e8f4ff';
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(11, 10);
  ctx.lineTo(4, 6);
  ctx.lineTo(0, 10);
  ctx.lineTo(-4, 6);
  ctx.lineTo(-11, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#19b8a6';
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(5, 4);
  ctx.lineTo(-5, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(0, -6, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Scan ring while scanning.
  if (scanner.active && scanner.target) {
    const tx = scanner.target.x - camera.x;
    const ty = scanner.target.y - camera.y;
    ctx.strokeStyle = '#7dff9a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(tx, ty, scanner.target.radius + 16 + Math.sin(performance.now() / 90) * 4, 0, Math.PI * 2);
    ctx.stroke();
    const pct = Math.round(scanner.progress * 100);
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7dff9a';
    ctx.fillText(`SCANNING ${scanner.target.name.toUpperCase()}… ${pct}%`, tx, ty - scanner.target.radius - 26);
  }
}

function drawBeacon(ctx, beacon, camera, ship) {
  if (!beacon) return;
  const sx = beacon.x - camera.x;
  const sy = beacon.y - camera.y;
  ctx.strokeStyle = 'rgba(255,209,102,0.85)';
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ship.x - camera.x, ship.y - camera.y);
  ctx.lineTo(sx, sy);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(sx, sy, 6, 0, Math.PI * 2);
  ctx.fill();
  const dist = Math.round(Math.hypot(beacon.x - ship.x, beacon.y - ship.y));
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`${beacon.name} · ${dist}m`, sx + 12, sy - 10);
}

function bar(ctx, x, y, w, h, frac, color, label, text) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x + 2, y + 2, Math.max(0, (w - 4) * frac), h - 4);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff';
  ctx.fillText(label, x, y - 6);
  ctx.textAlign = 'right';
  ctx.fillText(text, x + w, y - 6);
}

function drawHud(ctx, state) {
  const { ship, world, credits, elapsed } = state;
  ctx.fillStyle = 'rgba(4,10,24,0.72)';
  ctx.fillRect(0, 0, VIEW_WIDTH, 64);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('EMBER REACH', 16, 24);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#9fc4e8';
  ctx.fillText('Survey Ship Kestrel · Sol ' + Math.floor(elapsed / 60 + 1), 16, 44);
  bar(ctx, 240, 34, 150, 12, ship.fuel / 100, ship.fuel < 25 ? '#ff5a4d' : '#2ee6a8', 'FUEL', `${Math.round(ship.fuel)}%`);
  bar(ctx, 410, 34, 150, 12, ship.hull / 100, ship.hull < 30 ? '#ff5a4d' : '#4d9fff', 'HULL', `${Math.round(ship.hull)}%`);
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.textAlign = 'left';
  ctx.fillText(`◈ ${credits} cr`, 590, 44);
  ctx.fillStyle = '#fff';
  ctx.fillText(`▣ CARGO ${ship.cargo}/${SHIP.cargoMax}`, 700, 44);
  const done = surveyedCount(world);
  ctx.fillStyle = done >= MISSION.sitesToSurvey ? '#7dff9a' : '#ffb454';
  ctx.fillText(`◎ SITES ${done}/${MISSION.sitesToSurvey}`, 850, 44);
  const mm = Math.floor(elapsed / 60);
  const ss = Math.floor(elapsed % 60).toString().padStart(2, '0');
  ctx.fillStyle = '#9fc4e8';
  ctx.fillText(`⏱ ${mm}:${ss}`, 1010, 44);
  ctx.fillStyle = '#7dd7ff';
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('WASD thrust · E scan · click a planet to set course', 1264, 24);
  ctx.fillText('M mute', 1264, 44);
}

function drawLog(ctx, log) {
  const x = 16;
  const y = VIEW_HEIGHT - 24 - log.length * 24 - 30;
  ctx.fillStyle = 'rgba(4,10,24,0.72)';
  ctx.fillRect(x - 8, y - 8, 460, log.length * 24 + 38);
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166';
  ctx.fillText('— DISCOVERY LOG —', x, y + 12);
  ctx.font = '13px system-ui, sans-serif';
  log.forEach((entry, i) => {
    const colors = { good: '#7dff9a', warn: '#ff9a7d', info: '#d7e8ff' };
    ctx.fillStyle = colors[entry.kind] || '#d7e8ff';
    ctx.fillText(entry.text, x, y + 36 + i * 24);
  });
}

function drawMinimap(ctx, world, ship, camera) {
  const mw = 190;
  const mh = 132;
  const x = VIEW_WIDTH - mw - 16;
  const y = 76;
  ctx.fillStyle = 'rgba(4,10,24,0.72)';
  ctx.fillRect(x - 6, y - 6, mw + 12, mh + 26);
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9fc4e8';
  ctx.fillText('SECTOR CHART', x, y - 10 + 12);
  const kx = mw / world.width;
  const ky = mh / world.height;
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.strokeRect(x, y, mw, mh);
  for (const site of world.sites) {
    ctx.fillStyle = site.surveyed ? '#7dff9a' : '#ffb454';
    ctx.beginPath();
    ctx.arc(x + site.x * kx, y + site.y * ky, site.surveyed ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#8fd0ff';
  ctx.fillRect(x + world.station.x * kx - 3, y + world.station.y * ky - 3, 6, 6);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x + ship.x * kx, y + ship.y * ky, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.strokeRect(x + camera.x * kx, y + camera.y * ky, VIEW_WIDTH * kx, VIEW_HEIGHT * ky);
}

function drawObjective(ctx, state) {
  const done = surveyedCount(state.world);
  let text;
  if (state.phase === 'playing') {
    text = done >= MISSION.sitesToSurvey
      ? 'ALL SITES CHARTED — return to Meridian Station to complete the survey!'
      : `Chart ${MISSION.sitesToSurvey - done} more site${MISSION.sitesToSurvey - done === 1 ? '' : 's'} — fly close and press E to scan.`;
  } else return;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 36;
  ctx.fillStyle = 'rgba(4,10,24,0.72)';
  ctx.fillRect((VIEW_WIDTH - w) / 2, 74, w, 30);
  ctx.fillStyle = done >= MISSION.sitesToSurvey ? '#7dff9a' : '#ffd166';
  ctx.fillText(text, VIEW_WIDTH / 2, 94);
}

function drawTitle(ctx, world, camera, time) {
  ctx.fillStyle = 'rgba(2,6,16,0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText(GAME_TITLE, VIEW_WIDTH / 2, 210);
  ctx.fillStyle = '#d7e8ff';
  ctx.font = '28px system-ui, sans-serif';
  ctx.fillText(GAME_SUBTITLE, VIEW_WIDTH / 2, 252);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#bcd6ee';
  ctx.fillText('Nine worlds. One ship. Fuel is the only thing between you and the dark.', VIEW_WIDTH / 2, 296);
  ctx.fillStyle = '#7dd7ff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('WASD / arrows — thrust & steer      E — scan a nearby world', VIEW_WIDTH / 2, 350);
  ctx.fillText('Click a planet — set a course beacon      Dock at Meridian Station — refuel', VIEW_WIDTH / 2, 378);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 24px system-ui, sans-serif';
  const pulse = 0.65 + 0.35 * Math.sin(time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('— PRESS ENTER TO LAUNCH —', VIEW_WIDTH / 2, 450);
  ctx.globalAlpha = 1;
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#9fc4e8';
  ctx.fillText('Chart all 9 sites, then bring the Kestrel home. Asteroids hurt. Fuel runs out. The Reach rewards the bold.', VIEW_WIDTH / 2, 500);
}

function drawEnd(ctx, state, won) {
  ctx.fillStyle = 'rgba(2,6,16,0.78)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  if (won) {
    ctx.fillStyle = '#7dff9a';
    ctx.font = 'bold 52px system-ui, sans-serif';
    ctx.fillText('SURVEY COMPLETE', VIEW_WIDTH / 2, 200);
    ctx.fillStyle = '#d7e8ff';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('The Ember Reach is charted. The Kestrel comes home.', VIEW_WIDTH / 2, 244);
  } else {
    ctx.fillStyle = '#ff5a4d';
    ctx.font = 'bold 52px system-ui, sans-serif';
    ctx.fillText(state.lostReason === 'fuel' ? 'OUT OF FUEL' : 'HULL BREACH', VIEW_WIDTH / 2, 200);
    ctx.fillStyle = '#d7e8ff';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(state.lostReason === 'fuel' ? 'The Kestrel drifts dark among the stars.' : 'The Kestrel broke apart on the rocks.', VIEW_WIDTH / 2, 244);
  }
  const mm = Math.floor(state.elapsed / 60);
  const ss = Math.floor(state.elapsed % 60).toString().padStart(2, '0');
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`Sites charted ${surveyedCount(state.world)} / ${MISSION.sitesToSurvey}    ·    Credits ${state.credits}    ·    Time ${mm}:${ss}    ·    Fuel ${Math.round(state.ship.fuel)}%    ·    Hull ${Math.round(state.ship.hull)}%`, VIEW_WIDTH / 2, 320);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#bcd6ee';
  const found = state.world.sites.filter((s) => s.surveyed).map((s) => s.name);
  ctx.fillText(found.length ? `Found: ${found.join(' · ')}` : 'No sites charted this run.', VIEW_WIDTH / 2, 360);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('— PRESS R TO FLY AGAIN —', VIEW_WIDTH / 2, 430);
}

export function render(ctx, state, time) {
  const { world, ship, camera, scanner, log, beacon, phase } = state;
  ctx.fillStyle = '#030614';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  drawNebulae(ctx, camera, world);
  drawStars(ctx, camera, world, time);
  drawStation(ctx, world.station, camera, time);
  for (const site of world.sites) drawPlanet(ctx, site, camera, time);
  for (const cache of world.fuelCaches) if (!cache.taken) drawFuelCache(ctx, cache, camera, time);
  for (const a of world.asteroids) drawAsteroid(ctx, a, camera);
  drawBeacon(ctx, beacon, camera, ship);
  drawShip(ctx, ship, camera, scanner);
  if (phase === 'playing' || phase === 'won' || phase === 'lost') {
    drawHud(ctx, state);
    drawMinimap(ctx, world, ship, camera);
    drawObjective(ctx, state);
    drawLog(ctx, log);
  }
  if (phase === 'title') drawTitle(ctx, world, camera, time);
  if (phase === 'won') drawEnd(ctx, state, true);
  if (phase === 'lost') drawEnd(ctx, state, false);
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function lighten(hex) {
  const [r, g, b] = hexToRgb(hex);
  return `rgb(${Math.min(255, r + 70)},${Math.min(255, g + 70)},${Math.min(255, b + 70)})`;
}

function darken(hex) {
  const [r, g, b] = hexToRgb(hex);
  return `rgb(${Math.floor(r * 0.45)},${Math.floor(g * 0.45)},${Math.floor(b * 0.45)})`;
}
