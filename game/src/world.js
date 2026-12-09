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
  const rand = mulberry32(seed);
  const targets = [];
  const total = TARGET.count;
  const startX = (FIELD.width - (total * TARGET.w + (total - 1) * 12)) / 2;
  for (let i = 0; i < total; i++) {
    targets.push({ x: startX + i * (TARGET.w + 12), y: TARGET.y, w: TARGET.w, h: TARGET.h, down: false });
  }
  const flippers = [
    { pivotX: FLIPPER.pivotX, pivotY: FLIPPER.pivotY, angle: FLIPPER.restAngle, active: false, side: -1 },
    { pivotX: FIELD.width - FLIPPER.pivotX, pivotY: FLIPPER.pivotY, angle: FLIPPER.restAngle, active: false, side: 1 },
  ];
  return {
    ball: { x: LAUNCH.x, y: LAUNCH.y, vx: 0, vy: 0 },
    bumpers: BUMPER.map((b) => ({ ...b })),
    targets,
    flippers,
    score: 0,
    lives: LIVES,
    state: STATE_PLAY,
    rand,
    step(held, actions) {
      let ev = 0;
      const b = this.ball;
      b.vy += BALL.gravity * STEP;
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > BALL.maxSpeed) { const k = BALL.maxSpeed / sp; b.vx *= k; b.vy *= k; }
      b.x += b.vx * STEP;
      b.y += b.vy * STEP;
      if (b.x < FIELD.wall + BALL.radius) { b.x = FIELD.wall + BALL.radius; b.vx = Math.abs(b.vx) * BALL.restitution; }
      if (b.x > FIELD.width - FIELD.wall - BALL.radius) { b.x = FIELD.width - FIELD.wall - BALL.radius; b.vx = -Math.abs(b.vx) * BALL.restitution; }
      if (b.y < FIELD.wall + BALL.radius) { b.y = FIELD.wall + BALL.radius; b.vy = Math.abs(b.vy) * BALL.restitution; }
      for (const bp of this.bumpers) {
        const dx = b.x - bp.x, dy = b.y - bp.y;
        const d = Math.hypot(dx, dy);
        if (d < bp.r + BALL.radius) {
          const nx = dx / (d || 1), ny = dy / (d || 1);
          b.x = bp.x + nx * (bp.r + BALL.radius);
          b.y = bp.y + ny * (bp.r + BALL.radius);
          const dot = b.vx * nx + b.vy * ny;
          b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny;
          b.vx *= 1.1; b.vy *= 1.1;
          this.score += 100;
          ev |= EVENT_BUMPER;
        }
      }
      for (const t of this.targets) {
        if (t.down) continue;
        if (b.x + BALL.radius > t.x && b.x - BALL.radius < t.x + t.w && b.y + BALL.radius > t.y && b.y - BALL.radius < t.y + t.h) {
          t.down = true;
          this.score += 500;
          ev |= EVENT_TARGET;
        }
      }
      for (const f of this.flippers) {
        f.active = (f.side < 0 ? held.left : held.right) || false;
        const target = f.active ? FLIPPER.activeAngle : FLIPPER.restAngle;
        f.angle += (target - f.angle) * Math.min(1, FLIPPER.speed * STEP);
      }
      if (b.y > FIELD.drainY) {
        this.lives--;
        ev |= EVENT_DRAIN;
        if (this.lives <= 0) this.state = STATE_OVER;
        else this.launch();
      }
      return ev;
    },
    launch() {
      this.ball.x = LAUNCH.x;
      this.ball.y = LAUNCH.y;
      this.ball.vx = 0;
      this.ball.vy = -LAUNCH.speed;
    },
  };
}

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
