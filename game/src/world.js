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

export function createWorld(random) {
  return {
    random,
    ball: { x: LAUNCH.x, y: LAUNCH.y, vx: 0, vy: 0 },
    bumpers: BUMPER.layout.map((b) => ({ ...b })),
    targets: Array.from({ length: TARGET.count }, (_, i) => ({
      x: 60 + i * 68,
      y: TARGET.resetY,
      hit: false,
    })),
    flippers: {
      left: { angle: FLIPPER.restAngle, active: false },
      right: { angle: -FLIPPER.restAngle, active: false },
    },
    score: 0,
    lives: LIVES,
    level: 1,
    state: STATE_READY,
  };
}

export function step(world, dt, held) {
  let events = 0;
  const ball = world.ball;
  ball.vy += BALL.gravity * dt;
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > BALL.maxSpeed) {
    ball.vx *= BALL.maxSpeed / speed;
    ball.vy *= BALL.maxSpeed / speed;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  if (ball.x < BALL.radius + FIELD.wall) {
    ball.x = BALL.radius + FIELD.wall;
    ball.vx = -ball.vx * BALL.restitution;
  }
  if (ball.x > FIELD.width - BALL.radius - FIELD.wall) {
    ball.x = FIELD.width - BALL.radius - FIELD.wall;
    ball.vx = -ball.vx * BALL.restitution;
  }
  for (const bumper of world.bumpers) {
    const dx = ball.x - bumper.x;
    const dy = ball.y - bumper.y;
    const dist = Math.hypot(dx, dy);
    if (dist < BALL.radius + BUMPER.radius) {
      const nx = dx / (dist || 1);
      const ny = dy / (dist || 1);
      ball.x = bumper.x + nx * (BALL.radius + BUMPER.radius);
      ball.y = bumper.y + ny * (BALL.radius + BUMPER.radius);
      const dot = ball.vx * nx + ball.vy * ny;
      ball.vx -= 2 * dot * nx;
      ball.vy -= 2 * dot * ny;
      ball.vx *= BUMPER.restitution;
      ball.vy *= BUMPER.restitution;
      ball.vx += nx * BUMPER.power;
      ball.vy += ny * BUMPER.power;
      world.score += BUMPER.points;
      events |= EVENT_BUMPER;
    }
  }
  for (const target of world.targets) {
    if (!target.hit && Math.abs(ball.x - (target.x + 22)) < 22 + BALL.radius && Math.abs(ball.y - target.y) < 6 + BALL.radius) {
      target.hit = true;
      world.score += TARGET.points;
      events |= EVENT_TARGET;
    }
  }
  if (ball.y > FIELD.drainY) {
    events |= EVENT_DRAIN;
    ball.x = LAUNCH.x;
    ball.y = LAUNCH.y;
    ball.vx = 0;
    ball.vy = 0;
  }
  return events;
}
