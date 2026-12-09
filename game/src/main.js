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

let world = createWorld(createRandom(1));
let screen = SCREEN_TITLE;
let last = performance.now();

function toTitle() {
  world = createWorld(createRandom(1));
  screen = SCREEN_TITLE;
}

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;
  const actions = input.takeActions();
  if (actions & ACTION_PAUSE) {
    if (screen === SCREEN_PLAY) screen = SCREEN_TITLE;
    else if (screen === SCREEN_TITLE) screen = SCREEN_PLAY;
  }
  if (screen === SCREEN_TITLE) {
    if (actions & ACTION_LAUNCH) {
      screen = SCREEN_PLAY;
    }
  } else if (screen === SCREEN_PLAY) {
    let steps = Math.round(dt / STEP);
    while (steps-- > 0) {
      const ev = world.step(input.held, STEP);
      if (ev & EVENT_DRAIN) {
        if (world.state === STATE_OVER) {
          screen = SCREEN_OVER;
          break;
        }
      }
    }
  } else if (screen === SCREEN_OVER) {
    if (actions & ACTION_LAUNCH) toTitle();
  }
  renderer.draw(world, screen);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
