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
  const bumpers = BUMPER.layout.map((b) => ({ x: b.x, y: b.y, hit: 0 }));
  const targets = [];
  for (const row of TARGET.rows) {
    for (let i = 0; i < row.count; i++) {
      targets.push({
        x: 90 + i * ((FIELD.width - 180) / (row.count - 1)),
        y: row.y,
        width: TARGET.width,
        height: TARGET.height,
        down: false,
      });
    }
  }
  const flippers = [
    { pivot: FLIPPER.pivotLeft, angle: FLIPPER.restAngle, dir: 1, active: false },
    { pivot: FLIPPER.pivotRight, angle: FLIPPER.restAngle, dir: -1, active: false },
  ];
  return {
    seed,
    ball: { x: LAUNCH.x, y: FIELD.height - 60, vx: 0, vy: 0 },
    bumpers,
    targets,
    flippers,
    score: 0,
    lives: LIVES,
    level: 1,
    state: STATE_READY,
    step(dt, held, actions) {
      let events = 0;
      if (actions & ACTION_LAUNCH_BIT) {
        this.ball.vy = -LAUNCH.speed;
        events |= EVENT_LAUNCH;
        this.state = STATE_PLAY;
      }
      for (const f of this.flippers) f.active = (f.dir > 0 ? held.left : held.right);
      for (const f of this.flippers) {
        const target = f.active ? FLIPPER.activeAngle : FLIPPER.restAngle;
        const delta = (target - f.angle) * FLIPPER.speed;
        f.angle += Math.max(-FLIPPER.speed, Math.min(FLIPPER.speed, delta));
      }
      const b = this.ball;
      b.vy += BALL.gravity * dt;
      b.vx *= BALL.friction;
      b.vy *= BALL.friction;
      const speed = Math.hypot(b.vx, b.vy);
      if (speed > BALL.maxSpeed) {
        b.vx = (b.vx / speed) * BALL.maxSpeed;
        b.vy = (b.vy / speed) * BALL.maxSpeed;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.x < FIELD.wall + BALL.radius) { b.x = FIELD.wall + BALL.radius; b.vx = -b.vx * BALL.restitution; }
      if (b.x > FIELD.width - FIELD.wall - BALL.radius) { b.x = FIELD.width - FIELD.wall - BALL.radius; b.vx = -b.vx * BALL.restitution; }
      if (b.y < FIELD.wall + BALL.radius) { b.y = FIELD.wall + BALL.radius; b.vy = -b.vy * BALL.restitution; }
      for (const bp of this.bumpers) {
        const dx = b.x - bp.x;
        const dy = b.y - bp.y;
        const dist = Math.hypot(dx, dy);
        const min = BALL.radius + BUMPER.radius;
        if (dist < min) {
          const nx = dx / (dist || 1);
          const ny = dy / (dist || 1);
          b.x = bp.x + nx * min;
          b.y = bp.y + ny * min;
          const dot = b.vx * nx + b.vy * ny;
          b.vx -= (1 + BUMPER.restitution) * dot * nx;
          b.vy -= (1 + BUMPER.restitution) * dot * ny;
          this.score += BUMPER.points;
          events |= EVENT_BUMPER;
        }
      }
      for (const t of this.targets) {
        if (t.down) continue;
        if (b.x + BALL.radius > t.x && b.x - BALL.radius < t.x + t.width &&
            b.y + BALL.radius > t.y && b.y - BALL.radius < t.y + t.height) {
          t.down = true;
          this.score += TARGET.points;
          events |= EVENT_TARGET;
        }
      }
      if (b.y > FIELD.drainY) {
        this.lives -= 1;
        if (this.lives <= 0) {
          this.state = STATE_OVER;
          events |= EVENT_DRAIN | EVENT_OVER;
        } else {
          this.state = STATE_READY;
          b.x = LAUNCH.x;
          b.y = FIELD.height - 60;
          b.vx = 0;
          b.vy = 0;
          events |= EVENT_DRAIN;
        }
      }
      return events;
    },
  };
}

const ACTION_LAUNCH_BIT = 1;
const EVENT_OVER = 16;
import { createRandom } from './random.js';
