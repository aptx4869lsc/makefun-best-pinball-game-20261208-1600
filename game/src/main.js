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

function toPlay() {
  world = createWorld(1);
  screen = SCREEN_PLAY;
}

function frame(now) {
  const actions = input.takeActions();
  if (screen === SCREEN_TITLE) {
    if (actions & ACTION_LAUNCH) toPlay();
  } else if (screen === SCREEN_PLAY) {
    if (actions & ACTION_PAUSE) {
      screen = SCREEN_TITLE;
    } else {
      let budget = (now - last) / 1000;
      last = now;
      if (budget > 0.25) budget = 0.25;
      while (budget > 0) {
        const n = Math.min(5, Math.ceil(budget / STEP));
        for (let i = 0; i < n; i++) {
          world.step(input.held, STEP);
          budget -= STEP;
          if (world.state === STATE_OVER) break;
        }
        if (world.state === STATE_OVER) break;
      }
      if (world.state === STATE_OVER) screen = SCREEN_OVER;
    }
  } else if (screen === SCREEN_OVER) {
    if (actions & ACTION_LAUNCH) toPlay();
  }
  renderer.draw(world, screen);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
