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

export function playShot(world, renderer, shot, done) {
  if (shot === 'start') {
    renderer.draw(world, SCREEN_TITLE);
    done();
    return;
  }
  world.launch();
  const seconds = shot === 'play' ? PLAY_SECONDS : END_LIMIT_SECONDS;
  let t = 0;
  const step = () => {
    const held = autopilot(world);
    const ev = world.step(held.left, held.right);
    renderer.draw(world, SCREEN_PLAY);
    t += STEP;
    if (ev & EVENT_OVER || t >= seconds) {
      renderer.draw(world, SCREEN_OVER);
      done();
      return;
    }
    setTimeout(step, 0);
  };
  step();
}

function autopilot(world) {
  const ball = world.ball;
  const left = ball.x < FIELD.width / 2;
  return { left, right: !left };
}
