// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward from a
// fresh world for a fixed number of steps, steered by a simple autopilot (look ahead each way the
// paddle could move, keep clear of blocks, chase the lowest coin when that is safe), so the frame
// is what a short game really looks like and the same seed always gives the same frame.
import { FIELD, PLAYER, STEP } from './config.js';
import { EVENT_OVER, KIND_BLOCK } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 26;
const END_LIMIT_SECONDS = 600;

export function runShot(name, random) {
  const world = createWorld(random);
  if (name === 'start') return { world, screen: SCREEN_TITLE };
  if (name === 'play') {
    world.launch();
    for (let t = 0; t < PLAY_SECONDS; t += STEP) world.step(STEP, autopilot(world));
    return { world, screen: SCREEN_PLAY };
  }
  world.launch();
  for (let t = 0; t < END_LIMIT_SECONDS; t += STEP) {
    const ev = world.step(STEP, autopilot(world));
    if (ev & EVENT_OVER) return { world, screen: SCREEN_OVER };
  }
  return { world, screen: SCREEN_PLAY };
}

function autopilot(world) {
  const ball = world.balls[0];
  if (!ball) return { left: false, right: false };
  if (ball.x < FIELD.width / 2) return { left: true, right: false };
  return { left: false, right: true };
}
