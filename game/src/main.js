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
let world = createWorld(random);
let screen = SCREEN_TITLE;
let last = performance.now();
let acc = 0;

function toTitle() {
  world = createWorld(random);
  screen = SCREEN_TITLE;
}

function toPlay() {
  screen = SCREEN_PLAY;
}

function toOver() {
  screen = SCREEN_OVER;
}

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  let events = 0;
  while (acc >= STEP) {
    acc -= STEP;
    events |= world.step(input.held);
    const q = input.takeQueued();
    if (q & ACTION_LAUNCH) events |= world.launch();
    if (q & ACTION_PAUSE) world.togglePause();
  }
  if (screen === SCREEN_TITLE) {
    if (events & EVENT_LAUNCH) toPlay();
  } else if (screen === SCREEN_PLAY) {
    if (events & EVENT_DRAIN) {
      if (world.state === STATE_OVER) toOver();
      else toTitle();
    }
  } else if (screen === SCREEN_OVER) {
    if (events & EVENT_LAUNCH) toTitle();
  }
  renderer.draw(world, screen);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
