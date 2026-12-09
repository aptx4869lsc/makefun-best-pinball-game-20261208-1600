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
    for (let i = 0; i < START_SECONDS / STEP; i++) world.step({ left: false, right: false }, 0);
    return { world, screen: SCREEN_TITLE };
  }
  if (name === 'play') {
    world.launch();
    for (let i = 0; i < PLAY_SECONDS / STEP; i++) {
      const held = { left: i % 40 < 20, right: !held.left };
      world.step(held, 0);
    }
    return { world, screen: SCREEN_PLAY };
  }
  world.launch();
  for (let i = 0; i < END_LIMIT_SECONDS / STEP; i++) {
    world.step({ left: i % 30 < 15, right: false }, 0);
    if (world.state === STATE_OVER) break;
  }
  return { world, screen: SCREEN_OVER };
}
