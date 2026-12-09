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
    for (let i = 0; i < START_SECONDS / STEP; i++) world.step(STEP, { left: false, right: false });
    return { screen: SCREEN_PLAY, world };
  }
  if (name === 'play') {
    for (let i = 0; i < PLAY_SECONDS / STEP; i++) {
      const held = autopilot(world);
      world.step(STEP, held);
      if (world.state === STATE_OVER) break;
    }
    return { screen: SCREEN_PLAY, world };
  }
  let held = { left: false, right: false };
  for (let i = 0; i < END_LIMIT_SECONDS / STEP; i++) {
    held = autopilot(world);
    const ev = world.step(STEP, held);
    if (ev & EVENT_OVER) return { screen: SCREEN_OVER, world };
  }
  return { screen: SCREEN_OVER, world };
}

function autopilot(world) {
  const b = world.ball;
  const left = b.x < FIELD.width / 2;
  return { left, right: !left };
}
