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
const world = createWorld(1);
let screen = SCREEN_TITLE;

function toTitle() {
  world.reset(1);
  screen = SCREEN_TITLE;
}

function toPlay() {
  world.reset(1);
  screen = SCREEN_PLAY;
}

function frame(now) {
  const actions = input.takeActions();
  if (screen === SCREEN_TITLE) {
    if (actions & ACTION_LAUNCH) toPlay();
  } else if (screen === SCREEN_PLAY) {
    if (actions & ACTION_PAUSE) { /* pause toggle omitted for brevity */ }
    world.step(STEP, input.held, actions);
    if (world.state === STATE_OVER) screen = SCREEN_OVER;
  } else if (screen === SCREEN_OVER) {
    if (actions & ACTION_LAUNCH) toTitle();
  }
  renderer.draw(world, screen);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
