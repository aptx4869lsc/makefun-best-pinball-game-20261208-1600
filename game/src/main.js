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
let acc = 0;
let last = performance.now();

function reset() {
  world = createWorld(random);
  screen = SCREEN_PLAY;
}

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    acc -= STEP;
    const actions = input.takeActions();
    if (screen === SCREEN_TITLE && (actions & ACTION_LAUNCH)) reset();
    if (screen === SCREEN_OVER && (actions & ACTION_LAUNCH)) reset();
    if (screen === SCREEN_PLAY) {
      if (actions & ACTION_PAUSE) break;
      const ev = world.step(STEP, input.held);
      if (ev & EVENT_DRAIN) {
        world.lives -= 1;
        if (world.lives <= 0) screen = SCREEN_OVER;
      }
    }
  }
  renderer.draw(screen, world);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
