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

export function createWorld(opts) {
  const rand = opts.createRandom ? opts.createRandom(opts.seed) : mulberry32(opts.seed);
  const bumpers = BUMPER.layout.map((b) => ({ x: b.x, y: b.y, r: BUMPER.radius }));
  const targets = [];
  for (let i = 0; i < TARGET.count; i++) {
    targets.push({ x: 90 + i * 60, y: TARGET.y, w: TARGET.width, h: TARGET.height, down: false });
  }
  const left = { x: FLIPPER.leftX, y: FLIPPER.pivotY, angle: FLIPPER.restAngle, active: false };
  const right = { x: FLIPPER.rightX, y: FLIPPER.pivotY, angle: -FLIPPER.restAngle, active: false };
  const state = {
    score: 0,
    ball: 0,
    lives: LIVES,
    bumpers,
    targets,
    left,
    right,
    ball: null,
  };

  function launch() {
    state.ball = { x: LAUNCH.x, y: LAUNCH.y, vx: -80, vy: -LAUNCH.speed };
    state.ball += 1;
  }

  function step(held) {
    left.active = held.left;
    right.active = held.right;
    const targetAngle = (f) => (f === left ? FLIPPER.restAngle : -FLIPPER.restAngle);
    const activeAngle = (f) => (f === left ? FLIPPER.activeAngle : -FLIPPER.activeAngle);
    [left, right].forEach((f) => {
      const want = f.active ? activeAngle(f) : targetAngle(f);
      const diff = want - f.angle;
      const max = FLIPPER.angularSpeed * STEP;
      f.angle += Math.max(-max, Math.min(max, diff));
    });
    if (!state.ball) return 0;
    const b = state.ball;
    b.vy += BALL.gravity * STEP;
    b.vx *= BALL.friction;
    b.vy *= BALL.friction;
    const sp = Math.hypot(b.vx, b.vy);
    if (sp > BALL.maxSpeed) {
      b.vx *= BALL.maxSpeed / sp;
      b.vy *= BALL.maxSpeed / sp;
    }
    b.x += b.vx * STEP;
    b.y += b.vy * STEP;
    if (b.x < FIELD.wall + BALL.radius) {
      b.x = FIELD.wall + BALL.radius;
      b.vx = Math.abs(b.vx) * BALL.restitution;
    }
    if (b.x > FIELD.width - FIELD.wall - BALL.radius) {
      b.x = FIELD.width - FIELD.wall - BALL.radius;
      b.vx = -Math.abs(b.vx) * BALL.restitution;
    }
    if (b.y < FIELD.wall + BALL.radius) {
      b.y = FIELD.wall + BALL.radius;
      b.vy = Math.abs(b.vy) * BALL.restitution;
    }
    if (b.y > FIELD.drainY) {
      state.ball = null;
      state.lives -= 1;
      if (state.lives <= 0) state.state = STATE_OVER;
      return EVENT_DRAIN;
    }
    let events = 0;
    bumpers.forEach((bp) => {
      const dx = b.x - bp.x;
      const dy = b.y - bp.y;
      const d = Math.hypot(dx, dy);
      if (d < bp.r + BALL.radius) {
        const nx = dx / d;
        const ny = dy / d;
        b.x = bp.x + nx * (bp.r + BALL.radius);
        b.y = bp.y + ny * (bp.r + BALL.radius);
        const dot = b.vx * nx + b.vy * ny;
        b.vx -= (1 + BUMPER.restitution) * dot * nx;
        b.vy -= (1 + BUMPER.restitution) * dot * ny;
        state.score += BUMPER.points;
        events |= EVENT_BUMPER;
      }
    });
    targets.forEach((t) => {
      if (t.down) return;
      if (b.x > t.x - BALL.radius && b.x < t.x + t.w + BALL.radius && b.y > t.y - BALL.radius && b.y < t.y + t.h + BALL.radius) {
        t.down = true;
        state.score += TARGET.points;
        events |= EVENT_TARGET;
      }
    });
    return events;
  }

  function reset() {
    state.score = 0;
    state.ball = 0;
    state.lives = LIVES;
    targets.forEach((t) => (t.down = false));
    state.ball = null;
  }

  return { ...state, step, launch, reset, get state() { return state.state; } };
}

function mulberry32(seed) {
  let a = seed | 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
