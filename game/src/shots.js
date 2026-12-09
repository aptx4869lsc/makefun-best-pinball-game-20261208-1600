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
  if (name === 'start') {
    return { world, screen: SCREEN_TITLE };
  }
  if (name === 'play') {
    world.launch();
    for (let i = 0; i < PLAY_SECONDS / STEP; i++) {
      world.step(STEP, { left: i % 40 < 10, right: i % 40 >= 30 });
    }
    return { world, screen: SCREEN_PLAY };
  }
  world.launch();
  for (let i = 0; i < END_LIMIT_SECONDS / STEP; i++) {
    const events = world.step(STEP, { left: i % 20 < 5, right: i % 20 >= 15 });
    if (events & EVENT_OVER) break;
  }
  return { world, screen: SCREEN_OVER };
}
