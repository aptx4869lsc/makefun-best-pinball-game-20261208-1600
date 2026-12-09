// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The game
// moves between three screens: ready, play and game over.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_DRAIN, STATE_OVER, STATE_READY } from './world.js';
import { ACTION_LAUNCH, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const canvas = document.getElementById('game');
const renderer = createRenderer(canvas);
const input = createInput(window);
const world = createWorld();
let screen = SCREEN_TITLE;
let last = performance.now();

function frame(now) {
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.25) dt = 0.25;
  let steps = Math.floor(dt / STEP);
  while (steps-- > 0) {
    const acts = input.take();
    if (screen === SCREEN_TITLE && (acts & ACTION_LAUNCH)) {
      world.reset();
      screen = SCREEN_PLAY;
    }
    if (screen === SCREEN_OVER && (acts & ACTION_LAUNCH)) {
      world.reset();
      screen = SCREEN_PLAY;
    }
    if (acts & ACTION_PAUSE) world.paused = !world.paused;
    if (screen === SCREEN_PLAY && !world.paused) {
      world.step(input.held, STEP);
      if (world.state === STATE_OVER) screen = SCREEN_OVER;
    }
  }
  renderer.draw(world, screen);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
