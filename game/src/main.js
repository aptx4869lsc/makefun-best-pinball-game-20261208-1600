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
const random = createRandom(1);
let world = createWorld(random);
let screen = SCREEN_TITLE;
let last = performance.now();

function toTitle() {
  world = createWorld(random);
  screen = SCREEN_TITLE;
}

function frame(now) {
  const actions = input.takeActions();
  if (actions & ACTION_PAUSE) screen = screen === SCREEN_PLAY ? SCREEN_TITLE : SCREEN_PLAY;
  if (screen === SCREEN_TITLE) {
    if (actions & ACTION_LAUNCH) { world = createWorld(random); screen = SCREEN_PLAY; }
  } else if (screen === SCREEN_PLAY) {
    if (actions & ACTION_LAUNCH) world.launch();
    let acc = (now - last) / 1000;
    last = now;
    if (acc > 0.25) acc = 0.25;
    while (acc > 0) {
      const dt = Math.min(STEP, acc);
      const ev = world.step(dt, input.held);
      acc -= dt;
      if (ev & EVENT_DRAIN) {
        if (world.state === STATE_OVER) screen = SCREEN_OVER;
        else { world = createWorld(random); screen = SCREEN_TITLE; }
        break;
      }
    }
  } else if (screen === SCREEN_OVER) {
    if (actions & ACTION_LAUNCH) toTitle();
  }
  renderer.draw(world, screen);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
