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
const seed = Number(new URLSearchParams(location.search).get('seed') || 1) || 1;
const random = createRandom(seed);
let world = createWorld(random);
let screen = SCREEN_TITLE;
let acc = 0;
let last = performance.now();

const STEP_MS = STEP * 1000;

function frame(now) {
  const actions = input.takeActions();
  if (actions & ACTION_PAUSE) world = world.paused ? world : world.togglePause();
  if (screen === SCREEN_TITLE && (actions & ACTION_LAUNCH)) { screen = SCREEN_PLAY; world.launch(); }
  if (screen === SCREEN_OVER && (actions & ACTION_LAUNCH)) { world = createWorld(random); screen = SCREEN_PLAY; world.launch(); }

  acc += Math.min(now - last, 250);
  last = now;
  while (acc >= STEP_MS) {
    acc -= STEP_MS;
    if (screen === SCREEN_PLAY) {
      const ev = world.step(input.held);
      if (ev & EVENT_DRAIN) {
        if (world.state === STATE_OVER) screen = SCREEN_OVER;
      }
    }
  }
  renderer.draw(world, screen);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
