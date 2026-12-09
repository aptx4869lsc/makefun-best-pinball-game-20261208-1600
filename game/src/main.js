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

let world = createWorld(seed);
let screen = SCREEN_TITLE;
let last = performance.now();
let acc = 0;

function toTitle() {
  world = createWorld(seed);
  screen = SCREEN_TITLE;
}

function toPlay() {
  screen = SCREEN_PLAY;
}

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  let actions = 0;
  while (acc >= STEP) {
    acc -= STEP;
    actions = world.step(STEP, input.held, input.takeActions() | actions);
    if (screen === SCREEN_PLAY && (actions & EVENT_DRAIN)) {
      if (world.state === STATE_OVER) {
        screen = SCREEN_OVER;
      } else {
        screen = SCREEN_READY;
      }
    }
  }
  renderer.draw(world, screen);
  requestAnimationFrame(frame);
}

input.destroy();
window.addEventListener('keydown', (e) => {
  if (screen === SCREEN_TITLE && e.code === 'Space') toPlay();
  else if (screen === SCREEN_OVER && e.code === 'Space') toTitle();
  else if (screen === SCREEN_READY && e.code === 'Space') toPlay();
});
requestAnimationFrame(frame);
