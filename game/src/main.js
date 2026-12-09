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

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;
  acc += dt;
  const actions = input.take();
  if (actions & ACTION_PAUSE) screen = screen === SCREEN_PLAY ? SCREEN_TITLE : SCREEN_PLAY;
  while (acc >= STEP) {
    acc -= STEP;
    if (screen === SCREEN_PLAY) {
      const ev = world.step(input.held, actions);
      if (ev & EVENT_DRAIN) {
        if (world.state === STATE_OVER) screen = SCREEN_OVER;
      }
      actions = 0;
    }
  }
  if (actions & ACTION_LAUNCH && screen !== SCREEN_OVER) {
    world.launch();
    screen = SCREEN_PLAY;
  }
  renderer.draw(world, screen);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
