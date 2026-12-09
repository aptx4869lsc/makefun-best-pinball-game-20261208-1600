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

function reset() {
  world = createWorld(random);
  screen = SCREEN_PLAY;
}

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;
  acc += dt;
  let actions = input.takeActions();
  if (screen === SCREEN_TITLE && actions & ACTION_LAUNCH) reset();
  while (acc >= STEP) {
    acc -= STEP;
    if (screen === SCREEN_PLAY) {
      const ev = world.step(input.held, actions);
      if (ev & EVENT_DRAIN) {
        world.player.lives -= 1;
        if (world.player.lives <= 0) screen = SCREEN_OVER;
      }
      if (world.state === STATE_OVER) screen = SCREEN_OVER;
      if (world.state === STATE_READY && (actions & ACTION_LAUNCH)) world.launch();
    }
    actions = 0;
  }
  renderer.draw(world, screen);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
