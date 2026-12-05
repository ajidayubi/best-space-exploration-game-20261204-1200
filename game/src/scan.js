// Scanning and the discovery log: what the pilot found, in the order found.
// A scan only lands in range of an unsurveyed site, takes time, and costs fuel.

import { ECONOMY, MISSION, SCAN, SHIP } from './config.js';
import { nearestSite, surveyedCount } from './world.js';

export function createLog() {
  return [];
}

export function logDiscovery(log, text, kind) {
  log.unshift({ text, kind: kind || 'info', at: performance.now() });
  if (log.length > 7) log.pop();
}

export function createScanner() {
  return { active: false, target: null, progress: 0 };
}

export function tryStartScan(scanner, world, ship, log) {
  if (scanner.active) return false;
  const { site, edgeDist } = nearestSite(world, ship.x, ship.y);
  if (!site) return false;
  if (site.surveyed) {
    logDiscovery(log, `${site.name} already charted — nothing new to scan.`, 'info');
    return false;
  }
  if (edgeDist > SHIP.scanRange) return false;
  if (ship.fuel < SCAN.fuelCost) {
    logDiscovery(log, 'Not enough fuel to run the scanner.', 'warn');
    return false;
  }
  scanner.active = true;
  scanner.target = site;
  scanner.progress = 0;
  return true;
}

export function updateScanner(scanner, ship, dt, onDone) {
  if (!scanner.active) return;
  scanner.progress += dt / SCAN.durationSec;
  if (scanner.progress >= 1) {
    const site = scanner.target;
    scanner.active = false;
    scanner.target = null;
    scanner.progress = 0;
    ship.fuel = Math.max(0, ship.fuel - SCAN.fuelCost);
    site.surveyed = true;
    ship.cargo = Math.min(SHIP.cargoMax, ship.cargo + 1);
    onDone(site);
  }
}

export function cancelScan(scanner) {
  scanner.active = false;
  scanner.target = null;
  scanner.progress = 0;
}

export function collectFuelCache(world, ship, log) {
  for (const cache of world.fuelCaches) {
    if (cache.taken) continue;
    if (Math.hypot(ship.x - cache.x, ship.y - cache.y) < 46) {
      cache.taken = true;
      ship.fuel = Math.min(SHIP.fuelMax, ship.fuel + ECONOMY.fuelCellValue);
      logDiscovery(log, `Fuel cache scooped: +${ECONOMY.fuelCellValue} fuel.`, 'good');
      return true;
    }
  }
  return false;
}

export function missionComplete(world, ship) {
  return surveyedCount(world) >= MISSION.sitesToSurvey;
}
