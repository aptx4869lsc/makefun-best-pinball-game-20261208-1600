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
let acc = 0;
let last = performance.now();

function toTitle() {
  world = createWorld(random);
  screen = SCREEN_TITLE;
}

function frame(now) {
  const dt = Math.min(0.25, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    acc -= STEP;
    const action = input.takeAction();
    if (screen === SCREEN_TITLE) {
      if (action & ACTION_LAUNCH) { screen = SCREEN_PLAY; world = createWorld(random); }
    } else if (screen === SCREEN_PLAY) {
      if (action & ACTION_PAUSE) break;
      const ev = world.step(STEP, input.held, action);
      if (ev & EVENT_DRAIN) {
        if (world.state === STATE_OVER) screen = SCREEN_OVER;
        else { world = createWorld(random); screen = SCREEN_TITLE; }
      }
    } else if (screen === SCREEN_OVER) {
      if (action & ACTION_LAUNCH) toTitle();
    }
  }
  renderer.draw(screen, world);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
