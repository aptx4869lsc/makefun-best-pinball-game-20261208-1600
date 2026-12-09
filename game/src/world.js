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

const GRAVITY = BALL.gravity;

export function createWorld(random) {
  const bumpers = [
    { x: 150, y: 220, r: BUMPER.radius },
    { x: 330, y: 220, r: BUMPER.radius },
    { x: 240, y: 320, r: BUMPER.radius },
  ];
  const targets = [];
  for (let i = 0; i < LEVEL.targets; i++) {
    targets.push({ x: 120 + i * 48, y: 120, w: TARGET.width, h: TARGET.height, down: false });
  }
  const flippers = [
    { pivotX: FLIPPER.pivotX, pivotY: FLIPPER.pivotY, angle: FLIPPER.restAngle, side: -1 },
    { pivotX: FIELD.width - FLIPPER.pivotX, pivotY: FLIPPER.pivotY, angle: FLIPPER.restAngle, side: 1 },
  ];
  return {
    ball: { x: LAUNCH.x, y: LAUNCH.y, vx: 0, vy: 0 },
    bumpers, targets, flippers,
    score: 0, lives: LIVES, level: 1, state: STATE_READY,
    step(dt, held) {
      let ev = 0;
      const b = this.ball;
      b.vy += GRAVITY * dt;
      const speed = Math.hypot(b.vx, b.vy);
      if (speed > BALL.maxSpeed) { b.vx *= BALL.maxSpeed / speed; b.vy *= BALL.maxSpeed / speed; }
      b.x += b.vx * dt; b.y += b.vy * dt;
      // Walls
      if (b.x < FIELD.wall + BALL.radius) { b.x = FIELD.wall + BALL.radius; b.vx = -b.vx * BALL.restitution; }
      if (b.x > FIELD.width - FIELD.wall - BALL.radius) { b.x = FIELD.width - FIELD.wall - BALL.radius; b.vx = -b.vx * BALL.restitution; }
      // Bumpers
      for (const bp of this.bumpers) {
        const dx = b.x - bp.x, dy = b.y - bp.y;
        const d = Math.hypot(dx, dy);
        if (d < bp.r + BALL.radius) {
          const nx = dx / d, ny = dy / d;
          b.x = bp.x + nx * (bp.r + BALL.radius);
          b.y = bp.y + ny * (bp.r + BALL.radius);
          const dot = b.vx * nx + b.vy * ny;
          b.vx = (b.vx - 2 * dot * nx) * BUMPER.restitution;
          b.vy = (b.vy - 2 * dot * ny) * BUMPER.restitution;
          b.vx += nx * BUMPER.kick; b.vy += ny * BUMPER.kick;
          this.score += BUMPER.points; ev |= EVENT_BUMPER;
        }
      }
      // Drop targets
      for (const t of this.targets) {
        if (t.down) continue;
        if (b.x > t.x && b.x < t.x + t.w && b.y > t.y && b.y < t.y + t.h) {
          t.down = true; this.score += TARGET.points; ev |= EVENT_TARGET;
        }
      }
      if (this.targets.every((t) => t.down)) {
        this.score += LEVEL.bonus;
        this.level++;
        this.targets.forEach((t) => { t.down = false; });
      }
      // Flippers
      for (const f of this.flippers) {
        const target = (held.left && f.side < 0) || (held.right && f.side > 0) ? FLIPPER.activeAngle : FLIPPER.restAngle;
        f.angle += Math.sign(target - f.angle) * Math.min(Math.abs(target - f.angle), FLIPPER.speed * dt);
        const fx = f.pivotX + Math.cos(f.angle) * FLIPPER.width;
        const fy = f.pivotY + Math.sin(f.angle) * FLIPPER.width;
        const dx = b.x - fx, dy = b.y - fy;
        const d = Math.hypot(dx, dy);
        if (d < BALL.radius + FLIPPER.height / 2) {
          const nx = dx / d, ny = dy / d;
          b.x = fx + nx * (BALL.radius + FLIPPER.height / 2);
          b.y = fy + ny * (BALL.radius + FLIPPER.height / 2);
          const dot = b.vx * nx + b.vy * ny;
          b.vx = (b.vx - 2 * dot * nx) * BALL.restitution;
          b.vy = (b.vy - 2 * dot * ny) * BALL.restitution;
        }
      }
      // Drain
      if (b.y > FIELD.drainY) { ev |= EVENT_DRAIN; b.x = LAUNCH.x; b.y = LAUNCH.y; b.vx = 0; b.vy = 0; }
      return ev;
    },
    launch() {
      this.ball.vx = 0; this.ball.vy = -LAUNCH.speed;
      return EVENT_LAUNCH;
    },
  };
}
