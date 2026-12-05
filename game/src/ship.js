// The survey ship: thrust, drift, fuel burn, hull and docking.
// Handling is deliberately drift-heavy: a route is a decision, not a lane.

import { ECONOMY, SHIP, STATION, WORLD_HEIGHT, WORLD_WIDTH } from './config.js';

export function createShip() {
  return {
    x: STATION.x + 140,
    y: STATION.y + 60,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    fuel: 100,
    hull: 100,
    cargo: 0,
    thrusting: false,
    flame: 0,
  };
}

export function updateShip(ship, input, dt) {
  ship.thrusting = false;
  if (input.turnLeft) ship.angle -= SHIP.turnRate * dt;
  if (input.turnRight) ship.angle += SHIP.turnRate * dt;
  if (input.thrust && ship.fuel > 0) {
    ship.vx += Math.cos(ship.angle) * SHIP.thrust * dt;
    ship.vy += Math.sin(ship.angle) * SHIP.thrust * dt;
    ship.fuel = Math.max(0, ship.fuel - SHIP.thrustFuelPerSec * dt);
    ship.thrusting = true;
    ship.flame = Math.min(1, ship.flame + dt * 8);
  } else {
    ship.flame = Math.max(0, ship.flame - dt * 6);
  }
  if (input.brake) {
    ship.vx *= Math.pow(0.12, dt);
    ship.vy *= Math.pow(0.12, dt);
  }
  // Gentle exponential drag: drift stays readable, and full thrust still
  // reaches near max speed in a couple of seconds.
  const dragFactor = Math.exp(-SHIP.drag * dt);
  ship.vx *= dragFactor;
  ship.vy *= dragFactor;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // The Reach has an edge: bounce softly instead of dying off-map.
  if (ship.x < 40) { ship.x = 40; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > WORLD_WIDTH - 40) { ship.x = WORLD_WIDTH - 40; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < 40) { ship.y = 40; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > WORLD_HEIGHT - 40) { ship.y = WORLD_HEIGHT - 40; ship.vy = -Math.abs(ship.vy) * 0.5; }
}

export function distanceToStation(ship) {
  return Math.hypot(ship.x - STATION.x, ship.y - STATION.y);
}

export function dockedAtStation(ship) {
  return distanceToStation(ship) < ECONOMY.dockRange;
}

export function refuelTick(ship, dt) {
  if (dockedAtStation(ship) && ship.fuel < SHIP.fuelMax) {
    ship.fuel = Math.min(SHIP.fuelMax, ship.fuel + ECONOMY.refuelRatePerSec * dt);
    return true;
  }
  return false;
}

export function damageHull(ship, amount) {
  ship.hull = Math.max(0, ship.hull - amount);
  return ship.hull <= 0;
}
