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

export function createWorld(seed) {
  const rand = createRandom(seed);
  const state = {
    ball: { x: LAUNCH.x, y: FIELD.height - 40, vx: 0, vy: 0 },
    flippers: [
      { pivotX: (FIELD.width - FLIPPER.gap) / 2, pivotY: FLIPPER.pivotY, angle: FLIPPER.restAngle, dir: 1 },
      { pivotX: (FIELD.width + FLIPPER.gap) / 2, pivotY: FLIPPER.pivotY, angle: FLIPPER.restAngle, dir: -1 },
    ],
    bumpers: BUMPER.layout.map((b) => ({ x: b.x, y: b.y, radius: BUMPER.radius })),
    targets: makeTargets(),
    score: 0,
    lives: LIVES.lives,
    level: 1,
    paused: false,
  };

  function makeTargets() {
    const out = [];
    for (let r = 0; r < TARGET.rows; r++) {
      for (let c = 0; c < TARGET.cols; c++) {
        out.push({
          x: 120 + c * 90,
          y: TARGET.resetY + r * 30,
          width: TARGET.width,
          height: TARGET.height,
          hit: false,
        });
      }
    }
    return out;
  }

  function launch() {
    state.ball.x = LAUNCH.x;
    state.ball.y = FIELD.height - 40;
    state.ball.vx = 0;
    state.ball.vy = -LAUNCH.speed;
  }

  function reset() {
    state.ball = { x: LAUNCH.x, y: FIELD.height - 40, vx: 0, vy: 0 };
    state.score = 0;
    state.lives = LIVES.lives;
    state.level = 1;
    state.paused = false;
    state.targets.forEach((t) => { t.hit = false; });
  }

  function togglePause() {
    if (state.lives > 0) state.paused = !state.paused;
  }

  function step(leftHeld, rightHeld) {
    if (state.paused) return 0;
    const b = state.ball;
    b.vy += BALL.gravity * STEP;
    b.vx *= BALL.friction;
    b.vy *= BALL.friction;
    b.x += b.vx * STEP;
    b.y += b.vy * STEP;

    if (b.x < FIELD.wall + BALL.radius) { b.x = FIELD.wall + BALL.radius; b.vx = Math.abs(b.vx) * BALL.restitution; }
    if (b.x > FIELD.width - FIELD.wall - BALL.radius) { b.x = FIELD.width - FIELD.wall - BALL.radius; b.vx = -Math.abs(b.vx) * BALL.restitution; }
    if (b.y < FIELD.wall + BALL.radius) { b.y = FIELD.wall + BALL.radius; b.vy = Math.abs(b.vy) * BALL.restitution; }

    for (const bp of state.bumpers) {
      const dx = b.x - bp.x;
      const dy = b.y - bp.y;
      const dist = Math.hypot(dx, dy);
      const min = bp.radius + BALL.radius;
      if (dist < min && dist > 0.001) {
        const nx = dx / dist;
        const ny = dy / dist;
        b.x = bp.x + nx * min;
        b.y = bp.y + ny * min;
        const dot = b.vx * nx + b.vy * ny;
        b.vx -= 2 * dot * nx;
        b.vy -= 2 * dot * ny;
        b.vx += nx * BUMPER.kick;
        b.vy += ny * BUMPER.kick;
        state.score += BUMPER.points;
      }
    }

    for (const t of state.targets) {
      if (t.hit) continue;
      if (b.x + BALL.radius > t.x && b.x - BALL.radius < t.x + t.width &&
          b.y + BALL.radius > t.y && b.y - BALL.radius < t.y + t.height) {
        t.hit = true;
        state.score += TARGET.points;
        if (state.targets.every((x) => x.hit)) {
          state.level += 1;
          state.targets.forEach((x) => { x.hit = false; });
          state.score += LEVEL.timeBonus * 10;
        }
      }
    }

    for (const f of state.flippers) {
      const held = f.dir > 0 ? leftHeld : rightHeld;
      const target = held ? FLIPPER.activeAngle : FLIPPER.restAngle;
      f.angle += (target - f.angle) * Math.min(1, FLIPPER.speed * STEP);
    }

    if (b.y > FIELD.drainY) {
      state.lives -= 1;
      if (state.lives <= 0) {
        state.lives = 0;
        return EVENT_DRAIN | EVENT_OVER;
      }
      launch();
      return EVENT_DRAIN;
    }
    return 0;
  }

  return { step, launch, reset, togglePause, get ball() { return state.ball; }, get bumpers() { return state.bumpers; }, get targets() { return state.targets; }, get flippers() { return state.flippers; }, get score() { return state.score; }, get lives() { return state.lives; }, get level() { return state.level; }, get state() { return state.lives > 0 ? STATE_PLAY : STATE_OVER; } };
}

import { createRandom } from './random.js';
