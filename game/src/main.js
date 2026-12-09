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
const random = createRandom(1);
let world = createWorld(random);
let last = performance.now();
let acc = 0;

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  acc += dt;
  let events = 0;
  while (acc >= STEP) {
    acc -= STEP;
    const q = input.takeQueued();
    if (q & ACTION_LAUNCH && world.state === STATE_READY) {
      world.launch();
    }
    if (q & ACTION_PAUSE) {
      world.paused = !world.paused;
    }
    if (!world.paused) {
      events |= world.step(STEP, input.held);
    }
  }
  if (events & EVENT_DRAIN) {
    world.onDrain();
  }
  renderer.draw(world);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
