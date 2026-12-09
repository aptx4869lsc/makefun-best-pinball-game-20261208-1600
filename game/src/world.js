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
  const rand = mulberry(seed);
  const ball = { x: LAUNCH.x, y: LAUNCH.y, vx: 0, vy: 0 };
  const flippers = [
    { x: 130, y: 640, side: 'left', angle: 0.5, active: false },
    { x: 350, y: 640, side: 'right', angle: -0.5, active: false },
  ];
  const bumpers = BUMPER.positions.map((p) => ({ x: p.x, y: p.y, hit: 0 }));
  const targets = [];
  for (const row of [
    { y: 420, count: 3 },
    { y: 470, count: 3 },
  ]) {
    for (let i = 0; i < row.count; i++) {
      targets.push({ x: 120 + i * 120, y: row.y, done: false });
    }
  }
  let score = 0;
  let lives = LIVES;
  let state = STATE_PLAY;
  return {
    ball,
    flippers,
    bumpers,
    targets,
    get score() {
      return score;
    },
    get state() {
      return state;
    },
    step(held, dt) {
      if (state !== STATE_PLAY) return 0;
      let events = 0;
      flippers[0].active = held.left;
      flippers[1].active = held.right;
      for (const f of flippers) {
        const target = f.active ? (f.side === 'left' ? -0.45 : 0.45) : 0.5;
        f.angle += clamp(target - f.angle, -22 * dt, 22 * dt);
      }
      ball.vy += BALL.gravity * dt;
      ball.vx *= BALL.friction;
      ball.vy *= BALL.friction;
      const sp = Math.hypot(ball.vx, ball.vy);
      if (sp > BALL.maxSpeed) {
        ball.vx *= BALL.maxSpeed / sp;
        ball.vy *= BALL.maxSpeed / sp;
      }
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      if (ball.x < FIELD.wall + BALL.radius) {
        ball.x = FIELD.wall + BALL.radius;
        ball.vx = Math.abs(ball.vx) * BALL.restitution;
      }
      if (ball.x > FIELD.width - FIELD.wall - BALL.radius) {
        ball.x = FIELD.width - FIELD.wall - BALL.radius;
        ball.vx = -Math.abs(ball.vx) * BALL.restitution;
      }
      if (ball.y < FIELD.wall + BALL.radius) {
        ball.y = FIELD.wall + BALL.radius;
        ball.vy = Math.abs(ball.vy) * BALL.restitution;
      }
      for (const b of bumpers) {
        const dx = ball.x - b.x;
        const dy = ball.y - b.y;
        const d = Math.hypot(dx, dy);
        if (d < BUMPER.radius + BALL.radius) {
          const nx = dx / (d || 1);
          const ny = dy / (d || 1);
          ball.x = b.x + nx * (BUMPER.radius + BALL.radius);
          ball.y = b.y + ny * (BUMPER.radius + BALL.radius);
          const dot = ball.vx * nx + ball.vy * ny;
          ball.vx -= 2 * dot * nx;
          ball.vy -= 2 * dot * ny;
          ball.vx += nx * BUMPER.kick;
          ball.vy += ny * BUMPER.kick;
          score += BUMPER.points;
          events |= EVENT_BUMPER;
        }
      }
      for (const t of targets) {
        if (t.done) continue;
        if (
          ball.x > t.x - 22 &&
          ball.x < t.x + 22 &&
          ball.y > t.y - 7 &&
          ball.y < t.y + 21
        ) {
          t.done = true;
          score += TARGET.points;
          events |= EVENT_TARGET;
        }
      }
      if (ball.y > FIELD.drainY) {
        lives -= 1;
        if (lives <= 0) {
          state = STATE_OVER;
          events |= EVENT_DRAIN;
        } else {
          ball.x = LAUNCH.x;
          ball.y = LAUNCH.y;
          ball.vx = 0;
          ball.vy = -LAUNCH.speed;
          events |= EVENT_DRAIN;
        }
      }
      return events;
    },
  };
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function mulberry(seed) {
  let a = seed | 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
