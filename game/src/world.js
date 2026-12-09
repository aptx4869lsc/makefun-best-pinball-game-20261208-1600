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

export function createWorld(seed) {
  const rand = createRandom(seed);
  const state = {
    ball: { x: FIELD.width / 2, y: FIELD.height - 60, vx: 0, vy: 0 },
    leftFlipper: FLIPPER.restAngle,
    rightFlipper: Math.PI - FLIPPER.restAngle,
    bumpers: BUMPER.map(b => ({ ...b })),
    targets: [],
    score: 0,
    lives: LIVES,
    state: STATE_READY,
    paused: false,
  };
  for (let r = 0; r < LEVEL.targetRows; r++) {
    for (let c = 0; c < LEVEL.targetCols; c++) {
      state.targets.push({
        x: 120 + c * (TARGET.width + TARGET.gap),
        y: TARGET.startY + r * (TARGET.height + TARGET.gap),
        w: TARGET.width,
        h: TARGET.height,
        down: false,
      });
    }
  }
  function reset() {
    state.ball.x = FIELD.width / 2;
    state.ball.y = FIELD.height - 60;
    state.ball.vx = 0;
    state.ball.vy = 0;
    state.lives = LIVES;
    state.score = 0;
    state.state = STATE_READY;
  }
  function step(dt, held, action) {
    if (state.state !== STATE_PLAY) return 0;
    const targetLeft = held.left ? FLIPPER.activeAngle : FLIPPER.restAngle;
    const targetRight = held.right ? Math.PI - FLIPPER.activeAngle : Math.PI - FLIPPER.restAngle;
    state.leftFlipper += clamp(targetLeft - state.leftFlipper, -FLIPPER.speed * dt, FLIPPER.speed * dt);
    state.rightFlipper += clamp(targetRight - state.rightFlipper, -FLIPPER.speed * dt, FLIPPER.speed * dt);
    if (action & EVENT_LAUNCH) {
      state.ball.vy = -LAUNCH.power;
    }
    state.ball.vy += BALL.gravity * dt;
    state.ball.vx *= BALL.friction;
    state.ball.vy *= BALL.friction;
    const sp = Math.hypot(state.ball.vx, state.ball.vy);
    if (sp > BALL.maxSpeed) {
      state.ball.vx *= BALL.maxSpeed / sp;
      state.ball.vy *= BALL.maxSpeed / sp;
    }
    state.ball.x += state.ball.vx * dt;
    state.ball.y += state.ball.vy * dt;
    if (state.ball.x < FIELD.wall + BALL.radius) { state.ball.x = FIELD.wall + BALL.radius; state.ball.vx = -state.ball.vx * BALL.restitution; }
    if (state.ball.x > FIELD.width - FIELD.wall - BALL.radius) { state.ball.x = FIELD.width - FIELD.wall - BALL.radius; state.ball.vx = -state.ball.vx * BALL.restitution; }
    if (state.ball.y < FIELD.wall + BALL.radius) { state.ball.y = FIELD.wall + BALL.radius; state.ball.vy = -state.ball.vy * BALL.restitution; }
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
        state.score += b.score;
      }
    }
    for (const t of state.targets) {
      if (t.down) continue;
      if (state.ball.x + BALL.radius > t.x && state.ball.x - BALL.radius < t.x + t.w &&
          state.ball.y + BALL.radius > t.y && state.ball.y - BALL.radius < t.y + t.h) {
        t.down = true;
        state.score += 100;
      }
    }
    if (state.ball.y > FIELD.drainY) {
      state.lives--;
      if (state.lives <= 0) state.state = STATE_OVER;
      state.ball.x = FIELD.width / 2;
      state.ball.y = FIELD.height - 60;
      state.ball.vx = 0;
      state.ball.vy = 0;
    }
    return 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  return { ...state, step, reset };
}
