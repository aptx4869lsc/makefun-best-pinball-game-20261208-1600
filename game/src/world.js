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

export function createWorld(random) {
  const targets = [];
  for (let i = 0; i < TARGET.count; i++) {
    targets.push({
      x: 60 + i * ((FIELD.width - 120) / (TARGET.count - 1)) - TARGET.width / 2,
      y: TARGET.y,
      width: TARGET.width,
      height: TARGET.height,
      hit: false,
    });
  }
  const flippers = [
    { pivotX: FLIPPER.pivotX, pivotY: FLIPPER.pivotY, angle: FLIPPER.restAngle, active: false, side: -1 },
    { pivotX: FIELD.width - FLIPPER.pivotX, pivotY: FLIPPER.pivotY, angle: -FLIPPER.restAngle, active: false, side: 1 },
  ];
  return {
    ball: { x: LAUNCH.x, y: LAUNCH.y, vx: 0, vy: 0 },
    targets,
    flippers,
    score: 0,
    lives: LIVES,
    level: 1,
    state: STATE_READY,
    random,
    step(dt, held) {
      if (this.state === STATE_READY) {
        this.ball.vy = -LAUNCH.speed;
        this.state = STATE_PLAY;
        return EVENT_LAUNCH;
      }
      if (this.state === STATE_OVER) return 0;
      const b = this.ball;
      b.vy += BALL.gravity * dt;
      b.vx *= BALL.friction;
      b.vy *= BALL.friction;
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > BALL.maxSpeed) { b.vx *= BALL.maxSpeed / sp; b.vy *= BALL.maxSpeed / sp; }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      let ev = 0;
      if (b.x < FIELD.wall + BALL.radius) { b.x = FIELD.wall + BALL.radius; b.vx = -b.vx * BALL.restitution; }
      if (b.x > FIELD.width - FIELD.wall - BALL.radius) { b.x = FIELD.width - FIELD.wall - BALL.radius; b.vx = -b.vx * BALL.restitution; }
      if (b.y < FIELD.wall + BALL.radius) { b.y = FIELD.wall + BALL.radius; b.vy = -b.vy * BALL.restitution; }
      for (const bp of BUMPER.positions) {
        const dx = b.x - bp.x, dy = b.y - bp.y;
        const d = Math.hypot(dx, dy);
        const min = BUMPER.radius + BALL.radius;
        if (d < min && d > 0.001) {
          const nx = dx / d, ny = dy / d;
          b.x = bp.x + nx * min; b.y = bp.y + ny * min;
          const dot = b.vx * nx + b.vy * ny;
          b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny;
          b.vx += nx * BUMPER.impulse; b.vy += ny * BUMPER.impulse;
          this.score += 50;
          ev |= EVENT_BUMPER;
        }
      }
      for (const t of this.targets) {
        if (t.hit) continue;
        if (b.x + BALL.radius > t.x && b.x - BALL.radius < t.x + t.width &&
            b.y + BALL.radius > t.y && b.y - BALL.radius < t.y + t.height) {
          t.hit = true;
          this.score += 100;
          ev |= EVENT_TARGET;
          b.vy = -Math.abs(b.vy) * BALL.restitution;
        }
      }
      if (this.targets.every(t => t.hit)) {
        this.level += 1;
        for (const t of this.targets) t.hit = false;
        this.score += 500;
      }
      for (const f of this.flippers) {
        f.active = (f.side < 0 ? held.left : held.right) || (f.side < 0 ? held.right : held.left);
        const target = f.active ? (f.side < 0 ? FLIPPER.activeAngle : -FLIPPER.activeAngle) : (f.side < 0 ? FLIPPER.restAngle : -FLIPPER.restAngle);
        const d = target - f.angle;
        f.angle += Math.max(-FLIPPER.angularSpeed * dt, Math.min(FLIPPER.angularSpeed * dt, d));
      }
      if (b.y > FIELD.drainY) {
        this.lives -= 1;
        if (this.lives <= 0) { this.state = STATE_OVER; return EVENT_DRAIN | EVENT_OVER; }
        b.x = LAUNCH.x; b.y = LAUNCH.y; b.vx = 0; b.vy = 0;
        this.state = STATE_READY;
        return EVENT_DRAIN;
      }
      return ev;
    },
  };
}
