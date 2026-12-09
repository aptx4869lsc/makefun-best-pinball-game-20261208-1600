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
const seed = Number(params.get('seed') || 1);
const shot = params.get('shot') || '';

let world = createWorld(seed);
let screen = SCREEN_TITLE;
let last = performance.now();
let acc = 0;

function toTitle() { screen = SCREEN_TITLE; }

function step(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  let steps = 0;
  while (acc >= STEP && steps < 5) {
    const actions = input.takeActions();
    if (screen === SCREEN_TITLE) {
      if (actions & ACTION_LAUNCH) { screen = SCREEN_PLAY; world = createWorld(seed); }
    } else if (screen === SCREEN_PLAY) {
      if (actions & ACTION_PAUSE) { /* paused: no step */ }
      else {
        const ev = world.step(input.held, actions);
        if (ev & EVENT_DRAIN) {
          if (world.lives > 0) world.launch();
          else { screen = SCREEN_OVER; }
        }
        if (world.state === STATE_OVER) screen = SCREEN_OVER;
      }
    } else if (screen === SCREEN_OVER) {
      if (actions & ACTION_LAUNCH) toTitle();
    }
    acc -= STEP;
    steps++;
  }
  renderer.draw(world, screen);
  requestAnimationFrame(step);
}

requestAnimationFrame(step);
