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
let acc = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  const actions = input.takeActions();
  if (actions & ACTION_PAUSE) screen = screen === SCREEN_PLAY ? SCREEN_TITLE : SCREEN_PLAY;
  while (acc >= STEP) {
    acc -= STEP;
    if (screen === SCREEN_PLAY) {
      const ev = world.step(STEP, input.held);
      if (ev & EVENT_DRAIN) {
        if (--world.lives <= 0) { screen = SCREEN_OVER; break; }
      }
      if (actions & ACTION_LAUNCH) world.launch();
    }
  }
  renderer.draw(screen, world);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
