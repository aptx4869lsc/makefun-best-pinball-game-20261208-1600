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
export const EVENT_OVER = 16;

let seed = 1;
function rand() {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function createWorld(level) {
  const targets = [];
  const total = TARGET.count;
  for (let i = 0; i < total; i++) {
    const x = FIELD.wall + 20 + i * (TARGET.w + TARGET.gap);
    targets.push({ x, y: TARGET.y, w: TARGET.w, h: TARGET.h, alive: true });
  }
  const flippers = [
    { pivotX: FLIPPER.pivotX, pivotY: FLIPPER.pivotY, angle: FLIPPER.restAngle, active: false, side: -1 },
    { pivotX: FIELD.width - FLIPPER.pivotX, pivotY: FLIPPER.pivotY, angle: FLIPPER.restAngle, active: false, side: 1 },
  ];
  return {
    level,
    score: 0,
    lives: LIVES,
    ball: { x: LAUNCH.x, y: LAUNCH.y, vx: 0, vy: 0 },
    bumpers: BUMPER.map((b) => ({ ...b })),
    targets,
    flippers,
    state: STATE_READY,
    loseLife() { this.lives -= 1; if (this.lives <= 0) this.state = STATE_OVER; },
  };
}

export function step(world, dt, held, launch) {
  let ev = 0;
  const b = world.ball;
  if (launch) { b.vy = -1200; b.vx = 60; ev |= EVENT_LAUNCH; }
  b.vy += BALL.gravity * dt;
  b.vx *= BALL.friction;
  b.vy *= BALL.friction;
  const sp = Math.hypot(b.vx, b.vy);
  if (sp > BALL.maxSpeed) { b.vx *= BALL.maxSpeed / sp; b.vy *= BALL.maxSpeed / sp; }
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  if (b.x < FIELD.wall + BALL.radius) { b.x = FIELD.wall + BALL.radius; b.vx = Math.abs(b.vx) * BALL.restitution; }
  if (b.x > FIELD.width - FIELD.wall - BALL.radius) { b.x = FIELD.width - FIELD.wall - BALL.radius; b.vx = -Math.abs(b.vx) * BALL.restitution; }
  if (b.y < FIELD.wall + BALL.radius) { b.y = FIELD.wall + BALL.radius; b.vy = Math.abs(b.vy) * BALL.restitution; }
  for (const bumper of world.bumpers) {
    const dx = b.x - bumper.x, dy = b.y - bumper.y;
    const d = Math.hypot(dx, dy);
    if (d < bumper.r + BALL.radius) {
      const nx = dx / (d || 1), ny = dy / (d || 1);
      b.x = bumper.x + nx * (bumper.r + BALL.radius);
      b.y = bumper.y + ny * (bumper.r + BALL.radius);
      const dot = b.vx * nx + b.vy * ny;
      b.vx -= 2 * dot * nx;
      b.vy -= 2 * dot * ny;
      b.vx += nx * bumper.power * 0.02;
      b.vy += ny * bumper.power * 0.02;
      world.score += 50;
      ev |= EVENT_BUMPER;
    }
  }
  for (const t of world.targets) {
    if (!t.alive) continue;
    if (b.x > t.x - BALL.radius && b.x < t.x + t.w + BALL.radius && b.y > t.y - BALL.radius && b.y < t.y + t.h + BALL.radius) {
      t.alive = false;
      world.score += 100;
      ev |= EVENT_TARGET;
    }
  }
  for (const f of world.flippers) {
    f.active = (f.side < 0 ? held.left : held.right) || false;
    const target = f.active ? FLIPPER.activeAngle : FLIPPER.restAngle;
    f.angle += (target - f.angle) * Math.min(1, FLIPPER.speed * dt);
  }
  if (b.y > FIELD.drainY) {
    world.loseLife();
    b.x = LAUNCH.x; b.y = LAUNCH.y; b.vx = 0; b.vy = 0;
    ev |= EVENT_DRAIN;
  }
  return ev;
}
