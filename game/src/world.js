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
      x: TARGET.startX + i * (TARGET.width + TARGET.gap),
      y: TARGET.y,
      width: TARGET.width,
      height: TARGET.height,
      hit: false,
    });
  }
  const world = {
    state: STATE_READY,
    score: 0,
    lives: LIVES,
    level: 1,
    ball: { x: LAUNCH.x, y: LAUNCH.y, vx: 0, vy: 0 },
    bumpers,
    targets,
    flippers: {
      left: { pivot: FLIPPER.pivotLeft, angle: FLIPPER.restAngle, active: false },
      right: { pivot: FLIPPER.pivotRight, angle: FLIPPER.restAngle, active: false },
    },
    paused: false,
  };

  function launch() {
    if (world.state !== STATE_READY) return 0;
    world.state = STATE_PLAY;
    world.ball.vx = 0;
    world.ball.vy = -LAUNCH.speed;
    return EVENT_LAUNCH;
  }

  function togglePause() {
    world.paused = !world.paused;
  }

  function step(held) {
    if (world.state !== STATE_PLAY || world.paused) return 0;
    let events = 0;
    const ball = world.ball;
    ball.vy += BALL.gravity * STEP;
    ball.vx *= BALL.friction;
    ball.vy *= BALL.friction;
    const speed = Math.hypot(ball.vx, ball.vy);
    if (speed > BALL.maxSpeed) {
      ball.vx = (ball.vx / speed) * BALL.maxSpeed;
      ball.vy = (ball.vy / speed) * BALL.maxSpeed;
    }
    ball.x += ball.vx * STEP;
    ball.y += ball.vy * STEP;
    const r = BALL.radius;
    if (ball.x < FIELD.wall + r) { ball.x = FIELD.wall + r; ball.vx = -ball.vx * BALL.restitution; }
    if (ball.x > FIELD.width - FIELD.wall - r) { ball.x = FIELD.width - FIELD.wall - r; ball.vx = -ball.vx * BALL.restitution; }
    if (ball.y < FIELD.wall + r) { ball.y = FIELD.wall + r; ball.vy = -ball.vy * BALL.restitution; }
    if (ball.y > FIELD.drainY) {
      world.lives -= 1;
      if (world.lives <= 0) { world.state = STATE_OVER; return EVENT_DRAIN; }
      world.ball.x = LAUNCH.x; world.ball.y = LAUNCH.y; world.ball.vx = 0; world.ball.vy = 0;
      world.state = STATE_READY;
      return EVENT_DRAIN;
    }
    for (const b of bumpers) {
      const dx = ball.x - b.x;
      const dy = ball.y - b.y;
      const dist = Math.hypot(dx, dy);
      if (dist < b.radius + r) {
        const nx = dx / (dist || 1);
        const ny = dy / (dist || 1);
        ball.x = b.x + nx * (b.radius + r);
        ball.y = b.y + ny * (b.radius + r);
        const dot = ball.vx * nx + ball.vy * ny;
        ball.vx -= 2 * dot * nx;
        ball.vy -= 2 * dot * ny;
        ball.vx *= BUMPER.restitution;
        ball.vy *= BUMPER.restitution;
        world.score += 50;
        events |= EVENT_BUMPER;
      }
    }
    for (const t of targets) {
      if (t.hit) continue;
      if (ball.x + r > t.x && ball.x - r < t.x + t.width && ball.y + r > t.y && ball.y - r < t.y + t.height) {
        t.hit = true;
        world.score += 100;
        events |= EVENT_TARGET;
      }
    }
    if (events & EVENT_TARGET && world.targets.every((t) => t.hit)) {
      world.level += 1;
      world.score += 500;
      for (const t of world.targets) t.hit = false;
    }
    return events;
  }

  return { state: world.state, get score() { return world.score; }, get lives() { return world.lives; }, get level() { return world.level; }, ball: world.ball, bumpers, targets, flippers, paused: false, launch, togglePause, step };
}
