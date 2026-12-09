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
  const targets = [];
  for (let i = 0; i < TARGET.count; i++) {
    targets.push({ x: TARGET.startX + i * (TARGET.width + TARGET.gap), y: TARGET.y, width: TARGET.width, height: TARGET.height, down: false });
  }
  return {
    random,
    ball: { x: LAUNCH.x, y: FIELD.height - 40, vx: 0, vy: 0 },
    flippers: {
      left: { angle: FLIPPER.restAngle, active: false },
      right: { angle: FLIPPER.restAngle, active: false },
    },
    targets,
    score: 0,
    balls: LEVEL.balls,
    state: STATE_READY,
  };
}

export function step(world, held, actions) {
  let ev = 0;
  const b = world.ball;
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
  for (const bumper of BUMPER) {
    const dx = b.x - bumper.x, dy = b.y - bumper.y;
    const d = Math.hypot(dx, dy);
    if (d < bumper.radius + BALL.radius) {
      const nx = dx / (d || 1), ny = dy / (d || 1);
      b.x = bumper.x + nx * (bumper.radius + BALL.radius);
      b.y = bumper.y + ny * (bumper.radius + BALL.radius);
      const dot = b.vx * nx + b.vy * ny;
      b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny;
      b.vx *= 1.1; b.vy *= 1.1;
      world.score += bumper.score;
      ev |= EVENT_BUMPER;
    }
  }
  for (const t of world.targets) {
    if (t.down) continue;
    if (b.x + BALL.radius > t.x && b.x - BALL.radius < t.x + t.width && b.y + BALL.radius > t.y && b.y - BALL.radius < t.y + t.height) {
      t.down = true;
      world.score += TARGET.score;
      ev |= EVENT_TARGET;
    }
  }
  if (b.y > FIELD.drainY) {
    world.balls--;
    ev |= EVENT_DRAIN;
    if (world.balls <= 0) { world.state = STATE_OVER; ev |= EVENT_OVER; }
    else { b.x = LAUNCH.x; b.y = FIELD.height - 40; b.vx = 0; b.vy = 0; }
  }
  return ev;
}
