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
  const state = {
    ball: { x: LAUNCH.x, y: FIELD.height - 40, vx: 0, vy: 0 },
    flippers: [
      { pivotX: FLIPPER.pivotX, pivotY: FLIPPER.pivotY, angle: FLIPPER.restAngle, side: 'left' },
      { pivotX: FIELD.width - FLIPPER.pivotX, pivotY: FLIPPER.pivotY, angle: FLIPPER.restAngle, side: 'right' },
    ],
    bumpers: BUMPER.positions.map((p) => ({ x: p.x, y: p.y, radius: BUMPER.radius })),
    targets: Array.from({ length: TARGET.count }, (_, i) => ({
      x: 60 + i * ((FIELD.width - 120) / (TARGET.count - 1)),
      y: TARGET.y,
      width: TARGET.width,
      height: TARGET.height,
      down: false,
    })),
    score: 0,
    lives: LIVES,
    state: STATE_READY,
  };
  return {
    get ball() { return state.ball; },
    get bumpers() { return state.bumpers; },
    get targets() { return state.targets; },
    get flippers() { return state.flippers; },
    get score() { return state.score; },
    get lives() { return state.lives; },
    get state() { return state.state; },
    step(held) {
      const b = state.ball;
      b.vy += BALL.gravity * STEP;
      b.vx *= BALL.friction;
      b.x += b.vx * STEP;
      b.y += b.vy * STEP;
      // walls
      if (b.x < FIELD.wall + BALL.radius) { b.x = FIELD.wall + BALL.radius; b.vx = -b.vx * BALL.restitution; }
      if (b.x > FIELD.width - FIELD.wall - BALL.radius) { b.x = FIELD.width - FIELD.wall - BALL.radius; b.vx = -b.vx * BALL.restitution; }
      // bumpers
      for (const bp of state.bumpers) {
        const dx = b.x - bp.x, dy = b.y - bp.y;
        const d = Math.hypot(dx, dy);
        if (d < bp.radius + BALL.radius) {
          const nx = dx / d, ny = dy / d;
          b.x = bp.x + nx * (bp.radius + BALL.radius);
          b.y = bp.y + ny * (bp.radius + BALL.radius);
          const dot = b.vx * nx + b.vy * ny;
          b.vx = (b.vx - 2 * dot * nx) * BUMPER.restitution;
          b.vy = (b.vy - 2 * dot * ny) * BUMPER.restitution;
          state.score += 10;
        }
      }
      // drain
      if (b.y > FIELD.drainY) { state.lives -= 1; if (state.lives <= 0) state.state = STATE_OVER; else { b.y = LAUNCH.x ? FIELD.height - 40 : b.y; b.x = LAUNCH.x; b.vx = 0; b.vy = 0; } }
    },
  };
}
