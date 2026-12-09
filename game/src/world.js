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
  const targets = [];
  for (let i = 0; i < TARGET.count; i++) {
    targets.push({
      kind: KIND_BLOCK,
      x: 60 + i * (TARGET.width + 12),
      y: TARGET.y,
      width: TARGET.width,
      height: TARGET.height,
      down: false,
    });
  }
  const flippers = [
    { pivotX: FLIPPER.pivotX, pivotY: FLIPPER.pivotY, angle: FLIPPER.restAngle, side: 'left' },
    { pivotX: FIELD.width - FLIPPER.pivotX, pivotY: FLIPPER.pivotY, angle: -FLIPPER.restAngle, side: 'right' },
  ];
  return {
    ball: { x: LAUNCH.x, y: LAUNCH.y, vx: 0, vy: 0 },
    bumpers: BUMPER.map((b) => ({ ...b })),
    targets,
    flippers,
    score: PLAYER.startScore,
    lives: LIVES,
    level: 1,
    state: STATE_READY,
  };
}

function collideBallWall(ball) {
  const r = BALL.radius;
  if (ball.x - r < FIELD.wall) { ball.x = FIELD.wall + r; ball.vx = Math.abs(ball.vx) * BALL.restitution; }
  if (ball.x + r > FIELD.width - FIELD.wall) { ball.x = FIELD.width - FIELD.wall - r; ball.vx = -Math.abs(ball.vx) * BALL.restitution; }
  if (ball.y - r < FIELD.wall) { ball.y = FIELD.wall + r; ball.vy = Math.abs(ball.vy) * BALL.restitution; }
}

function collideBallBumper(ball, bumper) {
  const dx = ball.x - bumper.x;
  const dy = ball.y - bumper.y;
  const dist = Math.hypot(dx, dy);
  const min = BALL.radius + bumper.r;
  if (dist >= min || dist === 0) return false;
  const nx = dx / dist;
  const ny = dy / dist;
  ball.x = bumper.x + nx * min;
  ball.y = bumper.y + ny * min;
  const dot = ball.vx * nx + ball.vy * ny;
  ball.vx -= 2 * dot * nx;
  ball.vy -= 2 * dot * ny;
  ball.vx += nx * bumper.power;
  ball.vy += ny * bumper.power;
  return true;
}

function collideBallTarget(ball, target) {
  if (target.down) return false;
  const nx = Math.max(target.x, Math.min(ball.x, target.x + target.width));
  const ny = Math.max(target.y, Math.min(ball.y, target.y + target.height));
  const dx = ball.x - nx;
  const dy = ball.y - ny;
  if (Math.hypot(dx, dy) > BALL.radius) return false;
  target.down = true;
  return true;
}

function collideBallFlipper(ball, flipper) {
  const cos = Math.cos(flipper.angle);
  const sin = Math.sin(flipper.angle);
  const lx = ball.x - flipper.pivotX;
  const ly = ball.y - flipper.pivotY;
  const localX = lx * cos + ly * sin;
  const localY = -lx * sin + ly * cos;
  const halfH = FLIPPER.height / 2;
  if (localX < 0 || localX > FLIPPER.width) return false;
  if (Math.abs(localY) < halfH + BALL.radius) {
    const sign = localY < 0 ? -1 : 1;
    ball.y = flipper.pivotY + (sign * (halfH + BALL.radius) - localY * 0) * 1;
    const speed = FLIPPER.angularSpeed * FLIPPER.width * (flipper.side === 'left' ? 1 : -1);
    ball.vy = -Math.abs(ball.vy) - Math.abs(speed) * 0.6;
    return true;
  }
  return false;
}

export function step(world, held, actions) {
  let events = 0;
  if (world.state === STATE_OVER) return events;
  const ball = world.ball;
  ball.vy += BALL.gravity * STEP;
  ball.vx *= BALL.friction;
  ball.vy *= BALL.friction;
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > BALL.maxSpeed) {
    ball.vx *= BALL.maxSpeed / speed;
    ball.vy *= BALL.maxSpeed / speed;
  }
  ball.x += ball.vx * STEP;
  ball.y += ball.vy * STEP;
  collideBallWall(ball);
  for (const bumper of world.bumpers) {
    if (collideBallBumper(ball, bumper)) { events |= EVENT_BUMPER; world.score += 100; }
  }
  for (const target of world.targets) {
    if (collideBallTarget(ball, target)) { events |= EVENT_TARGET; world.score += LEVEL.bonusPerTarget; }
  }
  for (const flipper of world.flippers) {
    const wantActive = (flipper.side === 'left' && held.left) || (flipper.side === 'right' && held.right);
    const targetAngle = wantActive ? (flipper.side === 'left' ? FLIPPER.activeAngle : -FLIPPER.activeAngle) : (flipper.side === 'left' ? FLIPPER.restAngle : -FLIPPER.restAngle);
    const diff = targetAngle - flipper.angle;
    const maxDelta = FLIPPER.angularSpeed * STEP;
    flipper.angle += Math.max(-maxDelta, Math.min(maxDelta, diff));
    collideBallFlipper(ball, flipper);
  }
  if (ball.y > FIELD.drainY) {
    events |= EVENT_DRAIN;
    world.lives -= 1;
    if (world.lives <= 0) world.state = STATE_OVER;
    else { ball.x = LAUNCH.x; ball.y = LAUNCH.y; ball.vx = 0; ball.vy = 0; }
  }
  return events;
}

export function launch(world) {
  world.ball.vy = -LAUNCH.power;
  world.state = STATE_PLAY;
}
