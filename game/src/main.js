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

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const shot = params.get('shot');

const world = createWorld(seed);
let screen = SCREEN_TITLE;
let acc = 0;
let last = performance.now();

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    acc -= STEP;
    stepOnce();
  }
  renderer.draw(world, screen);
  requestAnimationFrame(frame);
}

function stepOnce() {
  if (screen === SCREEN_TITLE) {
    if (input.takeQueued() & ACTION_LAUNCH) {
      world.launch();
      screen = SCREEN_PLAY;
    }
    return;
  }
  if (screen === SCREEN_OVER) {
    if (input.takeQueued() & ACTION_LAUNCH) {
      world.reset();
      screen = SCREEN_TITLE;
    }
    return;
  }
  const actions = input.takeQueued();
  if (actions & ACTION_PAUSE) world.togglePause();
  const ev = world.step(input.held.left, input.held.right);
  if (ev & EVENT_DRAIN) {
    if (world.state === STATE_OVER) screen = SCREEN_OVER;
  }
}

world.reset();
if (shot) {
  import('./shots.js').then((m) => m.playShot(world, renderer, shot, () => {
    screen = SCREEN_TITLE;
    requestAnimationFrame(frame);
  }));
} else {
  requestAnimationFrame(frame);
}
