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

let world = createWorld(createRandom(1));
let screen = SCREEN_TITLE;
let last = performance.now();

function frame(now) {
  const actions = input.takeActions();
  if (actions & ACTION_PAUSE) {
    screen = screen === SCREEN_PLAY ? SCREEN_TITLE : SCREEN_PLAY;
  }
  if (screen === SCREEN_PLAY) {
    if (actions & ACTION_LAUNCH) {
      world = createWorld(createRandom(1));
    }
    let events = 0;
    let remaining = (now - last) / 1000;
    while (remaining > 0) {
      const dt = Math.min(STEP, remaining);
      events |= world.step(dt, input.held);
      remaining -= dt;
    }
    if (events & EVENT_DRAIN) {
      world.lives -= 1;
      if (world.lives <= 0) {
        screen = SCREEN_OVER;
      }
    }
  } else if (screen === SCREEN_TITLE && (actions & ACTION_LAUNCH)) {
    world = createWorld(createRandom(1));
    world.lives = 3;
    screen = SCREEN_PLAY;
  }
  last = now;
  renderer.draw(world, screen);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
