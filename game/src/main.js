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
const status = document.getElementById('status');

let world = createWorld(createRandom(1));
let screen = SCREEN_TITLE;
let last = performance.now();
let acc = 0;

function toTitle() {
  world = createWorld(createRandom(1));
  screen = SCREEN_TITLE;
}

function stepGame(actions) {
  if (screen === SCREEN_TITLE) {
    if (actions & ACTION_LAUNCH) {
      screen = SCREEN_PLAY;
      world = createWorld(createRandom(1));
    }
    return;
  }
  if (screen === SCREEN_OVER) {
    if (actions & ACTION_LAUNCH) toTitle();
    return;
  }
  if (actions & ACTION_PAUSE) {
    screen = screen === SCREEN_PLAY ? 'pause' : SCREEN_PLAY;
    return;
  }
  if (screen === 'pause') return;
  const events = world.step(actions, input.held());
  if (events & EVENT_DRAIN) {
    if (world.state === STATE_OVER) screen = SCREEN_OVER;
  }
}

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;
  acc += dt;
  let actions = 0;
  while (acc >= STEP) {
    acc -= STEP;
    actions |= input.takeActions();
    stepGame(actions);
    actions = 0;
  }
  renderer.draw(world, screen);
  status.textContent = `${world.score}  ♥ ${world.lives}  L${world.level}`;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
