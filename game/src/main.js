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

function toTitle() {
  world = createWorld(random);
  screen = SCREEN_TITLE;
}

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  const actions = input.take();
  if (actions & ACTION_PAUSE) screen = screen === SCREEN_PLAY ? SCREEN_TITLE : SCREEN_PLAY;
  if (screen === SCREEN_TITLE && (actions & ACTION_LAUNCH)) {
    world = createWorld(random);
    screen = SCREEN_PLAY;
  }
  while (acc >= STEP) {
    acc -= STEP;
    if (screen === SCREEN_PLAY) {
      const ev = world.step(input.held, actions & ACTION_LAUNCH ? STEP * 3 : 0);
      if (ev & EVENT_DRAIN) {
        world.lives -= 1;
        if (world.lives <= 0) { screen = SCREEN_OVER; break; }
        world.resetBall();
      }
      if (world.state === STATE_OVER) screen = SCREEN_OVER;
    }
  }
  renderer.draw(screen, world, input.held);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
