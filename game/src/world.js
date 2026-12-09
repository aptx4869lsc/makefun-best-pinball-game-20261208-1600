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
  return {
    state: STATE_READY,
    score: 0,
    balls: LIVES,
    level: 1,
    ball: { x: LAUNCH.x, y: FIELD.height - 60, vx: 0, vy: 0 },
    bumpers: BUMPER.layout.map((b) => ({ x: b.x, y: b.y, radius: BUMPER.radius })),
    targets: makeTargets(),
    flippers: [
      { x: FLIPPER.leftX, y: FLIPPER.pivotY, angle: FLIPPER.restAngle, side: -1 },
      { x: FLIPPER.rightX, y: FLIPPER.pivotY, angle: -FLIPPER.restAngle, side: 1 },
    ],
  };
}

function makeTargets() {
  const out = [];
  for (let r = 0; r < TARGET.rows; r++) {
    for (let c = 0; c < TARGET.cols; c++) {
      out.push({
        x: 120 + c * 80,
        y: TARGET.y + r * 26,
        width: TARGET.width,
        height: TARGET.height,
        hit: false,
      });
    }
  }
  return out;
}

export function step(world, dt, held, launch) {
  let events = 0;
  if (world.state === STATE_READY) {
    if (launch) {
      world.ball.vy = -LAUNCH.speed;
      world.state = STATE_PLAY;
      events |= EVENT_LAUNCH;
    }
    return events;
  }
  const b = world.ball;
  b.vy += BALL.gravity * dt;
  const speed = Math.hypot(b.vx, b.vy);
  if (speed > BALL.maxSpeed) {
    const k = BALL.maxSpeed / speed;
    b.vx *= k;
    b.vy *= k;
  }
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  collideWalls(b);
  collideBumpers(b, world);
  collideTargets(b, world);
  collideFlippers(b, world, held);
  if (b.y > FIELD.drainY) {
    world.balls--;
    if (world.balls <= 0) world.state = STATE_OVER;
    else {
      world.ball = { x: LAUNCH.x, y: FIELD.height - 60, vx: 0, vy: 0 };
      world.state = STATE_READY;
    }
    events |= EVENT_DRAIN;
  }
  return events;
}

function collideWalls(b) {
  const r = BALL.radius;
  if (b.x < FIELD.wall + r) { b.x = FIELD.wall + r; b.vx = Math.abs(b.vx) * BALL.restitution; }
  if (b.x > FIELD.width - FIELD.wall - r) { b.x = FIELD.width - FIELD.wall - r; b.vx = -Math.abs(b.vx) * BALL.restitution; }
  if (b.y < FIELD.wall + r) { b.y = FIELD.wall + r; b.vy = Math.abs(b.vy) * BALL.restitution; }
}

function collideBumpers(b, world) {
  for (const bp of world.bumpers) {
    const dx = b.x - bp.x;
    const dy = b.y - bp.y;
    const d = Math.hypot(dx, dy);
    const min = BALL.radius + bp.radius;
    if (d < min && d > 0.001) {
      const nx = dx / d;
      const ny = dy / d;
      b.x = bp.x + nx * min;
      b.y = bp.y + ny * min;
      const dot = b.vx * nx + b.vy * ny;
      b.vx -= 2 * dot * nx;
      b.vy -= 2 * dot * ny;
      b.vx *= 1.15;
      b.vy *= 1.15;
      world.score += BUMPER.points;
    }
  }
}

function collideTargets(b, world) {
  for (const t of world.targets) {
    if (t.hit) continue;
    if (b.x + BALL.radius > t.x && b.x - BALL.radius < t.x + t.width &&
        b.y + BALL.radius > t.y && b.y - BALL.radius < t.y + t.height) {
      t.hit = true;
      world.score += TARGET.points;
      b.vy = -Math.abs(b.vy) - 120;
    }
  }
}

function collideFlippers(b, world, held) {
  for (const f of world.flippers) {
    const target = (held.left && f.side === -1) || (held.right && f.side === 1)
      ? FLIPPER.activeAngle * -f.side
      : FLIPPER.restAngle * -f.side;
    f.angle += clamp(target - f.angle, -FLIPPER.angularSpeed * STEP, FLIPPER.angularSpeed * STEP);
    const tipX = f.x + Math.cos(f.angle) * FLIPPER.width;
    const tipY = f.y + Math.sin(f.angle) * FLIPPER.width;
    const cx = (f.x + tipX) / 2;
    const cy = (f.y + tipY) / 2;
    const dx = b.x - cx;
    const dy = b.y - cy;
    const d = Math.hypot(dx, dy);
    const min = BALL.radius + FLIPPER.height / 2;
    if (d < min && d > 0.001) {
      const nx = dx / d;
      const ny = dy / d;
      b.x = cx + nx * min;
      b.y = cy + ny * min;
      const dot = b.vx * nx + b.vy * ny;
      b.vx -= 2 * dot * nx;
      b.vy -= 2 * dot * ny;
      if (Math.abs(f.angle - target) > 0.01) {
        b.vx += nx * 260;
        b.vy += ny * 260;
      }
    }
  }
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
