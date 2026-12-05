// Keyboard and mouse input: one object the game loop reads, nothing else.
// Clicking a site sets a nav beacon; clicking SCAN (or pressing E) scans.

import { KEYS } from './config.js';

export function createInput() {
  return {
    thrust: false,
    brake: false,
    turnLeft: false,
    turnRight: false,
    scanPressed: false,
    startPressed: false,
    restartPressed: false,
    mutePressed: false,
    mouseX: 0,
    mouseY: 0,
    mouseClicked: false,
    clickX: 0,
    clickY: 0,
  };
}

function keyIn(list, code) {
  return list.includes(code);
}

export function bindInput(input, canvas) {
  const down = (e) => {
    if (keyIn(KEYS.thrust, e.code)) input.thrust = true;
    if (keyIn(KEYS.brake, e.code)) input.brake = true;
    if (keyIn(KEYS.turnLeft, e.code)) input.turnLeft = true;
    if (keyIn(KEYS.turnRight, e.code)) input.turnRight = true;
    if (keyIn(KEYS.scan, e.code) && !e.repeat) input.scanPressed = true;
    if (keyIn(KEYS.start, e.code) && !e.repeat) input.startPressed = true;
    if (keyIn(KEYS.restart, e.code) && !e.repeat) input.restartPressed = true;
    if (keyIn(KEYS.mute, e.code) && !e.repeat) input.mutePressed = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  };
  const up = (e) => {
    if (keyIn(KEYS.thrust, e.code)) input.thrust = false;
    if (keyIn(KEYS.brake, e.code)) input.brake = false;
    if (keyIn(KEYS.turnLeft, e.code)) input.turnLeft = false;
    if (keyIn(KEYS.turnRight, e.code)) input.turnRight = false;
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = e.clientX - rect.left;
    input.mouseY = e.clientY - rect.top;
  });
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.clickX = e.clientX - rect.left;
    input.clickY = e.clientY - rect.top;
    input.mouseClicked = true;
  });
  return () => {
    window.removeEventListener('keydown', down);
    window.removeEventListener('keyup', up);
  };
}

// Edge-triggered presses are consumed once per frame by the game loop.
export function consumePresses(input) {
  const pressed = {
    scan: input.scanPressed,
    start: input.startPressed,
    restart: input.restartPressed,
    mute: input.mutePressed,
    click: input.mouseClicked,
    clickX: input.clickX,
    clickY: input.clickY,
  };
  input.scanPressed = false;
  input.startPressed = false;
  input.restartPressed = false;
  input.mutePressed = false;
  input.mouseClicked = false;
  return pressed;
}
