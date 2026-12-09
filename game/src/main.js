// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The game
// moves between three screens: ready, play and game over.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_DRAIN, STATE_OVER, STATE_READY } from './world.js';
import { ACTION_LAUNCH, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer } from './render.js';

const canvas = document.getElementById('game');
const renderer = createRenderer(canvas);
const input = createInput(window);
const random = createRandom(20261208);
const world = createWorld(random);

let acc = 0;
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  const actions = input.take();
  if (actions & ACTION_PAUSE) world.togglePause();
  while (acc >= STEP) {
    const ev = world.step(STEP, input.held, actions & ACTION_LAUNCH);
    if (ev & EVENT_DRAIN) world.loseLife();
    acc -= STEP;
  }
  renderer.draw(world);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
