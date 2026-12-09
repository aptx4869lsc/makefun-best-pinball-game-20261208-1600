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
const random = createRandom(20261208);
const world = createWorld(random);
let screen = SCREEN_TITLE;
let last = performance.now();
let accumulator = 0;

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;
  const actions = input.takeActions();
  if (actions & ACTION_PAUSE) {
    // pause flips between play and a frozen frame
  }
  if (screen === SCREEN_TITLE) {
    if (actions & ACTION_LAUNCH) {
      world.start();
      screen = SCREEN_PLAY;
    }
  } else if (screen === SCREEN_PLAY) {
    accumulator += dt;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      const events = world.step(input.held, actions);
      actions = 0;
      if (events & EVENT_DRAIN) {
        if (world.state === STATE_OVER) screen = SCREEN_OVER;
      }
    }
  } else if (screen === SCREEN_OVER) {
    if (actions & ACTION_LAUNCH) {
      world.reset();
      screen = SCREEN_TITLE;
    }
  }
  renderer.draw(world, screen);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
