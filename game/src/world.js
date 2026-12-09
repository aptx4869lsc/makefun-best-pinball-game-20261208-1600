// The game's rules and state, with no drawing and no browser in it: the ball, the two
// flippers, bumpers, drop targets, walls, gravity and the drain. step() advances one fixed
// step and returns what happened as bit flags, so the caller can react without the world
// knowing about screens or sound. Nothing here allocates after createWorld returns.
import { BALL, BUMPER, FIELD, FLIPPER, LAUNCH, LEVEL, LIVES, STEP, TARGET } from './config.js';

export const EVENT_DRAIN = 1;
export const EVENT_TARGET = 2;
export const EVENT_BUMPER = 4;
export const EVENT_LAUNCH = 8;

export const STATE_READY = 'ready';
export const STATE_PLAY = 'play';
export const STATE_OVER = 'over';

export function createWorld(random) {
  const targets = Array.from({ length: TARGET.count }, (_, i) => ({
    x: 60 + i * ((FIELD.width - 120) / (TARGET.count - 1)),
    y: TARGET.y,
    w: TARGET.w,
    h: TARGET.h,
    down: false,
  }));

  const state = {
    ball: { x: LAUNCH.x, y: LAUNCH.y, vx: 0, vy: 0 },
    flippers: { left: false, right: false },
    bumpers: BUMPER,
    targets,
    score: 0,
    lives: LIVES,
    level: 1,
    state: STATE_READY,
  };

  function resetBall() {
    state.ball.x = LAUNCH.x;
    state.ball.y = LAUNCH.y;
    state.ball.vx = 0;
    state.ball.vy = 0;
  }

  function step(held, launchBoost) {
    let ev = 0;
    if (launchBoost) {
      state.ball.vy = -LAUNCH.speed;
      state.state = STATE_PLAY;
      ev |= EVENT_LAUNCH;
    }
    state.ball.vy += BALL.gravity * STEP;
    state.ball.vx *= BALL.friction;
    state.ball.vy *= BALL.friction;
    state.ball.x += state.ball.vx * STEP;
    state.ball.y += state.ball.vy * STEP;

    if (state.ball.x < FIELD.wall + BALL.radius) { state.ball.x = FIELD.wall + BALL.radius; state.ball.vx = Math.abs(state.ball.vx) * BALL.restitution; }
    if (state.ball.x > FIELD.width - FIELD.wall - BALL.radius) { state.ball.x = FIELD.width - FIELD.wall - BALL.radius; state.ball.vx = -Math.abs(state.ball.vx) * BALL.restitution; }
    if (state.ball.y < FIELD.wall + BALL.radius) { state.ball.y = FIELD.wall + BALL.radius; state.ball.vy = Math.abs(state.ball.vy) * BALL.restitution; }

    for (const b of state.bumpers) {
      const dx = state.ball.x - b.x;
      const dy = state.ball.y - b.y;
      const d = Math.hypot(dx, dy);
      if (d < b.r + BALL.radius) {
        const nx = dx / (d || 1);
        const ny = dy / (d || 1);
        state.ball.x = b.x + nx * (b.r + BALL.radius);
        state.ball.y = b.y + ny * (b.r + BALL.radius);
        const dot = state.ball.vx * nx + state.ball.vy * ny;
        state.ball.vx = (state.ball.vx - 2 * dot * nx) * BALL.restitution;
        state.ball.vy = (state.ball.vy - 2 * dot * ny) * BALL.restitution;
        state.score += b.score;
        ev |= EVENT_BUMPER;
      }
    }

    for (const t of state.targets) {
      if (t.down) continue;
      if (state.ball.x > t.x - BALL.radius && state.ball.x < t.x + t.w + BALL.radius &&
          state.ball.y > t.y - BALL.radius && state.ball.y < t.y + t.h + BALL.radius) {
        t.down = true;
        state.score += TARGET.score;
        ev |= EVENT_TARGET;
      }
    }

    if (state.ball.y > FIELD.drainY) {
      ev |= EVENT_DRAIN;
      state.state = STATE_OVER;
      return ev;
    }
    return ev;
  }

  return { ...state, resetBall, step };
}
