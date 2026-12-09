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

export const KIND_BLOCK = 'block';

export function createWorld(random) {
  const bumpers = BUMPER.positions.map((p) => ({ x: p.x, y: p.y, radius: BUMPER.radius }));
  const targets = [];
  for (let i = 0; i < TARGET.count; i++) {
    targets.push({
      x: 60 + i * ((FIELD.width - 120) / (TARGET.count - 1)),
      y: TARGET.y,
      width: TARGET.width,
      height: TARGET.height,
      down: false,
    });
  }
  const flippers = [
    { pivot: FLIPPER.pivotLeft, active: false, side: 'left' },
    { pivot: FLIPPER.pivotRight, active: false, side: 'right' },
  ];
  return {
    ball: { x: LAUNCH.x, y: LAUNCH.y, vx: 0, vy: 0 },
    bumpers,
    targets,
    flippers,
    lives: LIVES,
    score: 0,
    level: 1,
    state: STATE_READY,
    paused: false,
    random,
    launch() {
      if (this.state !== STATE_READY) return;
      this.ball.vx = 0;
      this.ball.vy = -LAUNCH.speed;
      this.state = STATE_PLAY;
    },
    onDrain() {
      this.lives -= 1;
      if (this.lives <= 0) {
        this.state = STATE_OVER;
      } else {
        this.ball.x = LAUNCH.x;
        this.ball.y = LAUNCH.y;
        this.ball.vx = 0;
        this.ball.vy = 0;
        this.state = STATE_READY;
      }
    },
    step(dt, held) {
      let events = 0;
      if (this.state !== STATE_PLAY) return events;
      const b = this.ball;
      b.vy += BALL.gravity * dt;
      b.vx *= BALL.friction;
      b.vy *= BALL.friction;
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > BALL.maxSpeed) {
        b.vx = (b.vx / sp) * BALL.maxSpeed;
        b.vy = (b.vy / sp) * BALL.maxSpeed;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      const w = FIELD.wall;
      if (b.x - BALL.radius < w) { b.x = w + BALL.radius; b.vx = -b.vx * BALL.restitution; }
      if (b.x + BALL.radius > FIELD.width - w) { b.x = FIELD.width - w - BALL.radius; b.vx = -b.vx * BALL.restitution; }
      if (b.y - BALL.radius < w) { b.y = w + BALL.radius; b.vy = -b.vy * BALL.restitution; }
      for (const bp of this.bumpers) {
        const dx = b.x - bp.x;
        const dy = b.y - bp.y;
        const d = Math.hypot(dx, dy);
        if (d < bp.radius + BALL.radius) {
          const nx = dx / d;
          const ny = dy / d;
          b.x = bp.x + nx * (bp.radius + BALL.radius);
          b.y = bp.y + ny * (bp.radius + BALL.radius);
          const dot = b.vx * nx + b.vy * ny;
          b.vx -= 2 * dot * nx;
          b.vy -= 2 * dot * ny;
          b.vx *= BUMPER.restitution;
          b.vy *= BUMPER.restitution;
          this.score += 10;
          events |= EVENT_BUMPER;
        }
      }
      for (const t of this.targets) {
        if (t.down) continue;
        if (b.x + BALL.radius > t.x && b.x - BALL.radius < t.x + t.width &&
            b.y + BALL.radius > t.y && b.y - BALL.radius < t.y + t.height) {
          t.down = true;
          this.score += 50;
          events |= EVENT_TARGET;
        }
      }
      for (const f of this.flippers) {
        f.active = (f.side === 'left' ? held.left : held.right) ?? false;
      }
      if (b.y - BALL.radius > FIELD.drainY) {
        events |= EVENT_DRAIN;
      }
      return events;
    },
  };
}
