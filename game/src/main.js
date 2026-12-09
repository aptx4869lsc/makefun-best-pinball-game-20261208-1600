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
const world = createWorld({ seed: 1 });
let screen = SCREEN_TITLE;
let acc = 0;
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  let steps = 0;
  while (acc >= STEP && steps < 6) {
    if (screen === SCREEN_PLAY) {
      const acts = input.takeActions();
      if (acts & ACTION_PAUSE) {
        screen = SCREEN_TITLE;
      }
      world.step(input.held, 0);
      if (world.state === STATE_OVER) screen = SCREEN_OVER;
    } else {
      const acts = input.takeActions();
      if (acts & ACTION_LAUNCH && screen === SCREEN_TITLE) {
        world.launch();
        screen = SCREEN_PLAY;
      }
      if (acts & ACTION_PAUSE && screen === SCREEN_OVER) {
        world.reset();
        screen = SCREEN_TITLE;
      }
    }
    acc -= STEP;
    steps += 1;
  }
  renderer.draw(world, screen);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
