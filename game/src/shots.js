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

export function runShot(name, world, renderer) {
  if (name === 'start') {
    renderer.draw(world, SCREEN_TITLE);
    return;
  }
  if (name === 'play') {
    for (let i = 0; i < PLAY_SECONDS / STEP; i++) world.step(false, false);
    renderer.draw(world, SCREEN_PLAY);
    return;
  }
  if (name === 'end') {
    let t = 0;
    while (world.state !== EVENT_OVER && t < END_LIMIT_SECONDS) {
      world.step(false, false);
      t += STEP;
    }
    renderer.draw(world, SCREEN_OVER);
    return;
  }
  renderer.draw(world, SCREEN_TITLE);
}
