// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The game
// moves between three screens: ready, play and game over.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_DRAIN, STATE_OVER, STATE_READY } from './world.js';
import { ACTION_LAUNCH, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer } from './render.js';

const canvas = document.getElementById('game') as HTMLCanvasElement;
const renderer = createRenderer(canvas);
const input = createInput(window);
const world = createWorld(createRandom(1));
renderer.setWorld(world);

let last = performance.now();
let accumulator = 0;
let paused = false;

function frame(now: number) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!paused) {
    accumulator += dt;
    while (accumulator >= STEP) {
      const events = world.step(STEP, input.held);
      const action = input.take();
      if (action & ACTION_LAUNCH) {
        if (world.state === STATE_READY) world.launch();
        else if (world.state === STATE_OVER) location.reload();
      }
      if (action & ACTION_PAUSE) paused = !paused;
      accumulator -= STEP;
    }
  } else {
    input.take();
  }
  renderer.draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
