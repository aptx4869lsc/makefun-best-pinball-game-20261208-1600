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

import { createRandom } from './random.js';

export function createWorld(random) {
  const bumpers = BUMPER.map((b) => ({ ...b, hit: 0 }));
  const targets = [];
  for (let i = 0; i < TARGET.count; i++) {
    targets.push({ x: TARGET.startX + i * (TARGET.width + TARGET.gap), y: TARGET.y, width: TARGET.width, height: TARGET.height, down: false });
  }
  const flippers = [
    { pivot: FLIPPER.pivotLeft, angle: FLIPPER.restAngle, dir: 1 },
    { pivot: FLIPPER.pivotRight, angle: -FLIPPER.restAngle, dir: -1 },
  ];
  const state = {
    balls: [{ x: LAUNCH.x, y: LAUNCH.y, vx: 0, vy: 0 }],
    bumpers, targets, flippers,
    score: 0, lives: LIVES, level: 1,
    state: STATE_READY,
  };
  return {
    ...state,
    launch() {
      if (this.state !== STATE_READY) return;
      this.state = STATE_PLAY;
      const b = this.balls[0];
      b.vx = -80; b.vy = -LAUNCH.speed;
    },
    step(dt, held) {
      let ev = 0;
      if (this.state !== STATE_PLAY) return 0;
      const b = this.balls[0];
      b.vy += BALL.gravity * dt;
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > BALL.maxSpeed) { b.vx *= BALL.maxSpeed / sp; b.vy *= BALL.maxSpeed / sp; }
      b.x += b.vx * dt; b.y += b.vy * dt;
      const r = BALL.radius;
      if (b.x < FIELD.wall + r) { b.x = FIELD.wall + r; b.vx = Math.abs(b.vx) * BALL.restitution; }
      if (b.x > FIELD.width - FIELD.wall - r) { b.x = FIELD.width - FIELD.wall - r; b.vx = -Math.abs(b.vx) * BALL.restitution; }
      if (b.y < FIELD.wall + r) { b.y = FIELD.wall + r; b.vy = Math.abs(b.vy) * BALL.restitution; }
      for (const bp of this.bumpers) {
        const dx = b.x - bp.x, dy = b.y - bp.y;
        const d = Math.hypot(dx, dy);
        if (d < bp.r + r) {
          const nx = dx / (d || 1), ny = dy / (d || 1);
          b.x = bp.x + nx * (bp.r + r); b.y = bp.y + ny * (bp.r + r);
          const dot = b.vx * nx + b.vy * ny;
          b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny;
          b.vx *= 1.15; b.vy *= 1.15;
          bp.hit = 0.2;
          this.score += bp.score;
          ev |= EVENT_BUMPER;
        }
      }
      for (const t of this.targets) {
        if (t.down) continue;
        if (b.x > t.x - r && b.x < t.x + t.width + r && b.y > t.y - r && b.y < t.y + t.height + r) {
          t.down = true;
          this.score += TARGET.score;
          ev |= EVENT_TARGET;
        }
      }
      if (ev & EVENT_TARGET && this.targets.every((t) => t.down)) {
        this.level += 1;
        for (const t of this.targets) t.down = false;
      }
      for (const f of this.flippers) {
        const want = (f.dir > 0 ? held.left : held.right) ? (f.dir > 0 ? FLIPPER.activeAngle : -FLIPPER.activeAngle) : (f.dir > 0 ? FLIPPER.restAngle : -FLIPPER.restAngle);
        f.angle += Math.max(-FLIPPER.speed * dt, Math.min(FLIPPER.speed * dt, want - f.angle));
      }
      if (b.y > FIELD.drainY) {
        this.lives -= 1;
        if (this.lives <= 0) { this.state = STATE_OVER; ev |= EVENT_DRAIN; }
        else { this.balls[0] = { x: LAUNCH.x, y: LAUNCH.y, vx: 0, vy: 0 }; this.state = STATE_READY; ev |= EVENT_DRAIN; }
      }
      return ev;
    },
  };
}
