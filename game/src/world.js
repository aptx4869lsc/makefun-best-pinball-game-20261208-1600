// The game's rules and state, with no drawing and no browser in it: the ball, the two
// flippers, bumpers, drop targets, walls, gravity and the drain. step() advances one fixed
// step and returns what happened as bit flags, so the caller can react without the world
// knowing about screens or sound. Nothing here allocates after createWorld returns.
import { BALL, BUMPER, FIELD, FLIPPER, FLIPPER_R, LAUNCH, LEVEL, LIVES, STEP, TARGET } from './config.js';

export const EVENT_DRAIN = 1;
export const EVENT_TARGET = 2;
export const EVENT_BUMPER = 4;
export const EVENT_LAUNCH = 8;

export const STATE_READY = 'ready';
export const STATE_PLAY = 'play';
export const STATE_OVER = 'over';

export const KIND_BLOCK = 'block';

export function createWorld(seed) {
  const rand = createRandom(seed);
  const state = {
    ball: { x: LAUNCH.x, y: LAUNCH.y, vx: 0, vy: 0 },
    flippers: [
      { x: FLIPPER.pivotX, y: FLIPPER.pivotY, angle: FLIPPER.restAngle, w: FLIPPER.width, h: FLIPPER.height, side: 'left' },
      { x: FIELD.width - FLIPPER.pivotX, y: FLIPPER.pivotY, angle: -FLIPPER.restAngle, w: FLIPPER.width, h: FLIPPER.height, side: 'right' },
    ],
    bumpers: BUMPER.map(b => ({ ...b, hit: 0 })),
    targets: Array.from({ length: TARGET.count }, (_, i) => ({
      x: TARGET.x + i * (TARGET.w / TARGET.count), y: TARGET.y, w: TARGET.w / TARGET.count, h: TARGET.h, down: false,
    })),
    score: 0,
    balls: LIVES,
    state: STATE_READY,
  };
  function reset(seed) {
    state.ball = { x: LAUNCH.x, y: LAUNCH.y, vx: 0, vy: 0 };
    state.score = 0;
    state.balls = LIVES;
    state.state = STATE_READY;
  }
  function step(dt, held, actions) {
    if (state.state === STATE_OVER) return 0;
    if (actions & EVENT_LAUNCH && state.state === STATE_READY) {
      state.ball.vy = -LAUNCH.speed;
      state.state = STATE_PLAY;
    }
    // gravity
    state.ball.vy += BALL.gravity * dt;
    // clamp
    const sp = Math.hypot(state.ball.vx, state.ball.vy);
    if (sp > BALL.maxSpeed) { state.ball.vx *= BALL.maxSpeed / sp; state.ball.vy *= BALL.maxSpeed / sp; }
    state.ball.x += state.ball.vx * dt;
    state.ball.y += state.ball.vy * dt;
    // walls
    if (state.ball.x < FIELD.wall + BALL.radius) { state.ball.x = FIELD.wall + BALL.radius; state.ball.vx = Math.abs(state.ball.vx) * BALL.restitution; }
    if (state.ball.x > FIELD.width - FIELD.wall - BALL.radius) { state.ball.x = FIELD.width - FIELD.wall - BALL.radius; state.ball.vx = -Math.abs(state.ball.vx) * BALL.restitution; }
    if (state.ball.y < FIELD.wall + BALL.radius) { state.ball.y = FIELD.wall + BALL.radius; state.ball.vy = Math.abs(state.ball.vy) * BALL.restitution; }
    // drain
    if (state.ball.y > FIELD.drainY) {
      state.balls--;
      if (state.balls <= 0) { state.state = STATE_OVER; return EVENT_DRAIN; }
      state.ball.x = LAUNCH.x; state.ball.y = LAUNCH.y; state.ball.vx = 0; state.ball.vy = 0;
      state.state = STATE_READY;
      return EVENT_DRAIN;
    }
    // bumpers
    for (const b of state.bumpers) {
      const dx = state.ball.x - b.x, dy = state.ball.y - b.y;
      const d = Math.hypot(dx, dy);
      if (d < b.r + BALL.radius) {
        const nx = dx / d, ny = dy / d;
        state.ball.x = b.x + nx * (b.r + BALL.radius);
        state.ball.y = b.y + ny * (b.r + BALL.radius);
        const dot = state.ball.vx * nx + state.ball.vy * ny;
        state.ball.vx -= 2 * dot * nx;
        state.ball.vy -= 2 * dot * ny;
        state.ball.vx *= 1.1; state.ball.vy *= 1.1;
        state.score += 100;
        b.hit = 10;
      }
    }
    // targets
    for (const t of state.targets) {
      if (t.down) continue;
      if (state.ball.x > t.x && state.ball.x < t.x + t.w && state.ball.y > t.y && state.ball.y < t.y + t.h) {
        t.down = true;
        state.score += 250;
      }
    }
    // flippers
    for (const f of state.flippers) {
      const active = f.side === 'left' ? held.left : held.right;
      const target = active ? (f.side === 'left' ? FLIPPER.activeAngle : -FLIPPER.activeAngle)
                             : (f.side === 'left' ? FLIPPER.restAngle : -FLIPPER.restAngle);
      f.angle += (target - f.angle) * Math.min(1, FLIPPER.speed * dt);
    }
    return 0;
  }
  return { ...state, step, reset };
}
