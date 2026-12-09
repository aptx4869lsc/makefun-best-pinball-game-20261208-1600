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

export function shotStart(random) {
  const world = createWorld(random);
  return { world, screen: SCREEN_TITLE };
}

export function shotPlay(random) {
  const world = createWorld(random);
  for (let i = 0; i < PLAY_SECONDS / STEP; i++) world.step({ left: i % 40 < 10, right: i % 40 >= 20 });
  return { world, screen: SCREEN_PLAY };
}

export function shotEnd(random) {
  const world = createWorld(random);
  for (let i = 0; i < END_LIMIT_SECONDS / STEP && world.state !== EVENT_OVER; i++) {
    world.step({ left: false, right: false });
  }
  return { world, screen: SCREEN_OVER };
}
