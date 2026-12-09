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

export function createWorld(random) {
  return {
    random,
    state: STATE_READY,
    score: 0,
    lives: LIVES,
    ball: { x: LAUNCH.x, y: LAUNCH.y, vx: 0, vy: 0 },
    flippers: {
      left: { x: FLIPPER.pivotX, y: FLIPPER.pivotY, angle: FLIPPER.restAngle, active: false },
      right: { x: FIELD.width - FLIPPER.pivotX, y: FLIPPER.pivotY, angle: -FLIPPER.restAngle, active: false },
    },
    bumpers: BUMPER.layout.map((b) => ({ x: b.x, y: b.y, hit: 0 })),
    targets: Array.from({ length: TARGET.count }, (_, i) => ({
      x: 90 + i * 60, y: TARGET.resetY, down: false,
    })),
  };
}

export function step(world, dt, action) {
  if (world.state === STATE_OVER) return 0;
  if (world.state === STATE_READY) {
    if (action & ACTION_LAUNCH) {
      world.ball.vx = -120;
      world.ball.vy = -LAUNCH.speed;
      world.state = STATE_PLAY;
      return EVENT_LAUNCH;
    }
    return 0;
  }
  const b = world.ball;
  b.vy += BALL.gravity * dt;
  b.vx *= BALL.friction;
  b.x += b.vx * dt;
  b.y += b.vy * dt;

  if (b.x < FIELD.wall + BALL.radius) { b.x = FIELD.wall + BALL.radius; b.vx = Math.abs(b.vx) * BALL.restitution; }
  if (b.x > FIELD.width - FIELD.wall - BALL.radius) { b.x = FIELD.width - FIELD.wall - BALL.radius; b.vx = -Math.abs(b.vx) * BALL.restitution; }

  for (const bumper of world.bumpers) {
    const dx = b.x - bumper.x, dy = b.y - bumper.y;
    const d = Math.hypot(dx, dy);
    if (d < BUMPER.radius + BALL.radius) {
      const nx = dx / (d || 1), ny = dy / (d || 1);
      b.x = bumper.x + nx * (BUMPER.radius + BALL.radius);
      b.y = bumper.y + ny * (BUMPER.radius + BALL.radius);
      const dot = b.vx * nx + b.vy * ny;
      b.vx = (b.vx - 2 * dot * nx) * 1.2;
      b.vy = (b.vy - 2 * dot * ny) * 1.2;
      bumper.hit = 0.3;
      world.score += BUMPER.points;
      return EVENT_BUMPER;
    }
  }

  for (const t of world.targets) {
    if (!t.down && b.x > t.x && b.x < t.x + TARGET.width && b.y > t.y - BALL.radius && b.y < t.y + TARGET.height) {
      t.down = true;
      world.score += TARGET.points;
      return EVENT_TARGET;
    }
  }

  if (b.y > FIELD.drainY) {
    world.lives -= 1;
    if (world.lives <= 0) { world.state = STATE_OVER; return EVENT_DRAIN | EVENT_OVER; }
    world.ball.x = LAUNCH.x; world.ball.y = LAUNCH.y;
    world.ball.vx = 0; world.ball.vy = 0;
    world.state = STATE_READY;
    return EVENT_DRAIN;
  }
  return 0;
}
