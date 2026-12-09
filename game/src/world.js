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
  const bumpers = BUMPER.layout.map((b) => ({ x: b.x, y: b.y, radius: BUMPER.radius }));
  const targets = [];
  for (let row = 0; row < TARGET.rows; row++) {
    for (let col = 0; col < TARGET.cols; col++) {
      targets.push({
        x: 120 + col * (TARGET.width + TARGET.gap),
        y: TARGET.topY + row * (TARGET.height + TARGET.gap),
        width: TARGET.width,
        height: TARGET.height,
        down: false,
      });
    }
  }
  const flippers = [
    { x: FLIPPER.leftX, y: FLIPPER.pivotY, angle: FLIPPER.restAngle, side: -1 },
    { x: FLIPPER.rightX, y: FLIPPER.pivotY, angle: FLIPPER.restAngle, side: 1 },
  ];
  return {
    bumpers,
    targets,
    flippers,
    ball: { x: LAUNCH.x, y: FIELD.height - 40, vx: 0, vy: 0 },
    score: 0,
    lives: LIVES,
    level: 1,
    state: STATE_READY,
    random,
  };
}

export function step(world, held, actions) {
  if (world.state === STATE_OVER) return 0;
  if (world.state === STATE_READY) {
    if (actions & EVENT_LAUNCH) {
      world.ball.vy = -LAUNCH.speed;
      world.state = STATE_PLAY;
      return EVENT_LAUNCH;
    }
    return 0;
  }
  const ball = world.ball;
  ball.vy += BALL.gravity * STEP;
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > BALL.maxSpeed) {
    ball.vx *= BALL.maxSpeed / speed;
    ball.vy *= BALL.maxSpeed / speed;
  }
  ball.x += ball.vx * STEP;
  ball.y += ball.vy * STEP;
  let ev = 0;
  for (const b of world.bumpers) {
    const dx = ball.x - b.x;
    const dy = ball.y - b.y;
    const d = Math.hypot(dx, dy);
    if (d < b.radius + BALL.radius) {
      const nx = dx / d;
      const ny = dy / d;
      ball.x = b.x + nx * (b.radius + BALL.radius);
      ball.y = b.y + ny * (b.radius + BALL.radius);
      const dot = ball.vx * nx + ball.vy * ny;
      ball.vx -= 2 * dot * nx * BUMPER.restitution;
      ball.vy -= 2 * dot * ny * BUMPER.restitution;
      ball.vx += nx * BUMPER.force;
      ball.vy += ny * BUMPER.force;
      world.score += 100;
      ev |= EVENT_BUMPER;
    }
  }
  for (const t of world.targets) {
    if (t.down) continue;
    if (ball.x > t.x && ball.x < t.x + t.width && ball.y > t.y && ball.y < t.y + t.height) {
      t.down = true;
      world.score += 250;
      ev |= EVENT_TARGET;
    }
  }
  if (ball.x < FIELD.wall + BALL.radius) { ball.x = FIELD.wall + BALL.radius; ball.vx = Math.abs(ball.vx) * BALL.restitution; }
  if (ball.x > FIELD.width - FIELD.wall - BALL.radius) { ball.x = FIELD.width - FIELD.wall - BALL.radius; ball.vx = -Math.abs(ball.vx) * BALL.restitution; }
  if (ball.y < FIELD.wall + BALL.radius) { ball.y = FIELD.wall + BALL.radius; ball.vy = Math.abs(ball.vy) * BALL.restitution; }
  for (const f of world.flippers) {
    const active = f.side < 0 ? held.left : held.right;
    const target = active ? FLIPPER.activeAngle : FLIPPER.restAngle;
    f.angle += Math.sign(target - f.angle) * Math.min(Math.abs(target - f.angle), FLIPPER.speed * STEP);
  }
  if (ball.y > FIELD.drainY) {
    world.lives--;
    if (world.lives <= 0) {
      world.state = STATE_OVER;
      ev |= EVENT_DRAIN;
    } else {
      ball.x = LAUNCH.x;
      ball.y = FIELD.height - 40;
      ball.vx = 0;
      ball.vy = 0;
      world.state = STATE_READY;
      ev |= EVENT_DRAIN;
    }
  }
  return ev;
}
