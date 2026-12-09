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
let world = createWorld(1);
let screen = SCREEN_TITLE;
let last = performance.now();
let acc = 0;

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    stepOnce();
    acc -= STEP;
  }
  renderer.draw(world, screen);
  requestAnimationFrame(frame);
}

function stepOnce() {
  if (screen === SCREEN_TITLE) {
    if (input.takeQueued() & ACTION_LAUNCH) { screen = SCREEN_PLAY; world.reset(); }
    return;
  }
  if (screen === SCREEN_OVER) {
    if (input.takeQueued() & ACTION_LAUNCH) { screen = SCREEN_PLAY; world.reset(); }
    return;
  }
  const q = input.takeQueued();
  if (q & ACTION_PAUSE) return;
  if (q & ACTION_LAUNCH) world.launch();
  world.step(input.held.left, input.held.right);
  if (world.state === STATE_OVER) screen = SCREEN_OVER;
}

requestAnimationFrame(frame);
