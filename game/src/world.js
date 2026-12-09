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
    ball: { x: LAUNCH.x, y: FIELD.height - 60, vx: 0, vy: 0 },
    flippers: [
      { ...FLIPPER.left, angle: FLIPPER.left.restAngle, active: false },
      { ...FLIPPER.right, angle: FLIPPER.right.restAngle, active: false },
    ],
    bumpers: BUMPER.map((b) => ({ ...b, cooldown: 0 })),
    targets: Array.from({ length: TARGET.count }, (_, i) => ({
      x: TARGET.startX + i * (TARGET.width + TARGET.gap),
      y: TARGET.y,
      width: TARGET.width,
      height: TARGET.height,
      hit: false,
    })),
    lives: LIVES,
    level: 1,
    state: STATE_READY,
  };

  function step(held, actions) {
    let ev = 0;
    if (state.state === STATE_READY && actions & EVENT_LAUNCH) {
      state.state = STATE_PLAY;
      state.ball.vy = -LAUNCH.speed;
      ev |= EVENT_LAUNCH;
    }
    if (state.state !== STATE_PLAY) return ev;

    const b = state.ball;
    b.vy += BALL.gravity * STEP;
    b.vx *= BALL.friction;
    b.vy *= BALL.friction;
    const sp = Math.hypot(b.vx, b.vy);
    if (sp > BALL.maxSpeed) { b.vx *= BALL.maxSpeed / sp; b.vy *= BALL.maxSpeed / sp; }
    b.x += b.vx * STEP;
    b.y += b.vy * STEP;

    if (b.x < FIELD.wall + BALL.radius) { b.x = FIELD.wall + BALL.radius; b.vx = -b.vx * BALL.restitution; }
    if (b.x > FIELD.width - FIELD.wall - BALL.radius) { b.x = FIELD.width - FIELD.wall - BALL.radius; b.vx = -b.vx * BALL.restitution; }
    if (b.y < FIELD.wall + BALL.radius) { b.y = FIELD.wall + BALL.radius; b.vy = -b.vy * BALL.restitution; }

    for (const bp of state.bumpers) {
      if (bp.cooldown > 0) { bp.cooldown -= STEP; continue; }
      const dx = b.x - bp.x, dy = b.y - bp.y;
      const d = Math.hypot(dx, dy);
      if (d < bp.radius + BALL.radius) {
        const nx = dx / (d || 1), ny = dy / (d || 1);
        b.x = bp.x + nx * (bp.radius + BALL.radius);
        b.y = bp.y + ny * (bp.radius + BALL.radius);
        const dot = b.vx * nx + b.vy * ny;
        b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny;
        b.vx += nx * bp.kick; b.vy += ny * bp.kick;
        bp.cooldown = 0.1;
        ev |= EVENT_BUMPER;
      }
    }

    for (const t of state.targets) {
      if (t.hit) continue;
      if (b.x + BALL.radius > t.x && b.x - BALL.radius < t.x + t.width &&
          b.y + BALL.radius > t.y && b.y - BALL.radius < t.y + t.height) {
        t.hit = true;
        b.vy = -Math.abs(b.vy) * BALL.restitution;
        ev |= EVENT_TARGET;
        if (state.targets.every((x) => x.hit)) {
          state.level += 1;
          state.targets.forEach((x) => { x.hit = false; });
        }
      }
    }

    for (const f of state.flippers) {
      const want = (f === state.flippers[0] ? held.left : held.right) ? 1 : 0;
      const target = want ? f.activeAngle : f.restAngle;
      const d = target - f.angle;
      const max = f.speed * STEP;
      f.angle += Math.max(-max, Math.min(max, d));
    }

    if (b.y > FIELD.drainY) {
      state.lives -= 1;
      if (state.lives <= 0) {
        state.state = STATE_OVER;
      } else {
        b.x = LAUNCH.x; b.y = FIELD.height - 60; b.vx = 0; b.vy = 0;
        state.state = STATE_READY;
      }
      ev |= EVENT_DRAIN;
    }
    return ev;
  }

  return { step, get state() { return state.state; }, get lives() { return state.lives; }, get level() { return state.level; }, get ball() { return state.ball; }, get flippers() { return state.flippers; }, get bumpers() { return state.bumpers; }, get targets() { return state.targets; } };
}
