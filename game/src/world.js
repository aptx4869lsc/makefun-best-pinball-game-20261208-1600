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
export const KIND_BUMPER = 'bumper';

export function createWorld(random) {
  return {
    state: STATE_READY,
    score: 0,
    lives: LIVES,
    ball: null,
    targets: makeTargets(),
    flippers: { left: false, right: false },
    random,
  };
}

function makeTargets() {
  const arr = [];
  const totalW = TARGET.count * TARGET.width + (TARGET.count - 1) * TARGET.gap;
  let x = TARGET.startX;
  for (let i = 0; i < TARGET.count; i++) {
    arr.push({ x, y: TARGET.topY, width: TARGET.width, height: TARGET.height, down: false });
    x += TARGET.width + TARGET.gap;
  }
  return arr;
}

export function step(world, held, launch) {
  if (world.state === STATE_OVER) return 0;
  if (world.state === STATE_READY) {
    if (launch) {
      world.state = STATE_PLAY;
      world.ball = { x: LAUNCH.x, y: LAUNCH.y, vx: 0, vy: -LAUNCH.speed };
      return EVENT_LAUNCH;
    }
    return 0;
  }
  const b = world.ball;
  b.vy += BALL.gravity * STEP;
  b.vx *= BALL.friction;
  b.vy *= BALL.friction;
  const sp = Math.hypot(b.vx, b.vy);
  if (sp > BALL.maxSpeed) {
    b.vx = (b.vx / sp) * BALL.maxSpeed;
    b.vy = (b.vy / sp) * BALL.maxSpeed;
  }
  b.x += b.vx * STEP;
  b.y += b.vy * STEP;

  let ev = 0;
  if (b.x - BALL.radius < FIELD.wall) { b.x = FIELD.wall + BALL.radius; b.vx = -b.vx * BALL.restitution; }
  if (b.x + BALL.radius > FIELD.width - FIELD.wall) { b.x = FIELD.width - FIELD.wall - BALL.radius; b.vx = -b.vx * BALL.restitution; }
  if (b.y - BALL.radius < FIELD.wall) { b.y = FIELD.wall + BALL.radius; b.vy = -b.vy * BALL.restitution; }

  for (const bumper of BUMPER) {
    const dx = b.x - bumper.x;
    const dy = b.y - bumper.y;
    const d = Math.hypot(dx, dy);
    if (d < bumper.radius + BALL.radius) {
      const nx = dx / (d || 1);
      const ny = dy / (d || 1);
      b.x = bumper.x + nx * (bumper.radius + BALL.radius);
      b.y = bumper.y + ny * (bumper.radius + BALL.radius);
      const dot = b.vx * nx + b.vy * ny;
      b.vx = (b.vx - 2 * dot * nx) * BALL.restitution + nx * 120;
      b.vy = (b.vy - 2 * dot * ny) * BALL.restitution + ny * 120;
      world.score += bumper.score;
      ev |= EVENT_BUMPER;
    }
  }

  for (const t of world.targets) {
    if (t.down) continue;
    if (b.x + BALL.radius > t.x && b.x - BALL.radius < t.x + t.width &&
        b.y + BALL.radius > t.y && b.y - BALL.radius < t.y + t.height) {
      t.down = true;
      world.score += TARGET.score;
      ev |= EVENT_TARGET;
    }
  }

  if (b.y > FIELD.drainY) {
    world.ball = null;
    world.state = STATE_READY;
    ev |= EVENT_DRAIN;
    return ev;
  }

  if (world.targets.every((t) => t.down)) {
    world.targets = makeTargets();
    world.score += LEVEL.targets * 100;
  }

  return ev;
}
