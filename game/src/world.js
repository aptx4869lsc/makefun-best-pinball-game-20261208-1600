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

export function createWorld(level = 1) {
  const bumpers = BUMPER.map((b) => ({ ...b }));
  const targets = makeTargets();
  const leftFlipper = { pivotX: FLIPPER.pivotX, pivotY: FLIPPER.pivotY, angle: FLIPPER.restAngle, side: -1 };
  const rightFlipper = { pivotX: FIELD.width - FLIPPER.pivotX, pivotY: FLIPPER.pivotY, angle: -FLIPPER.restAngle, side: 1 };
  const world = {
    level,
    score: 0,
    lives: LIVES,
    state: STATE_PLAY,
    ball: { x: LAUNCH.x, y: LAUNCH.y, vx: 0, vy: 0 },
    bumpers,
    targets,
    leftFlipper,
    rightFlipper,
    launched: false,
  };
  return world;
}

function makeTargets() {
  const out = [];
  for (let r = 0; r < TARGET.rows; r++) {
    for (let c = 0; c < TARGET.cols; c++) {
      out.push({
        x: TARGET.startX + c * (TARGET.width + TARGET.gap),
        y: TARGET.startY + r * (TARGET.height + TARGET.gap),
        w: TARGET.width,
        h: TARGET.height,
        alive: true,
      });
    }
  }
  return out;
}

world.reset = function () {
  this.score = 0;
  this.lives = LIVES;
  this.state = STATE_PLAY;
  this.ball.x = LAUNCH.x;
  this.ball.y = LAUNCH.y;
  this.ball.vx = 0;
  this.ball.vy = 0;
  this.launched = false;
  for (const t of this.targets) t.alive = true;
};

world.launch = function () {
  if (this.launched) return;
  this.launched = true;
  this.ball.vx = -180;
  this.ball.vy = -LAUNCH.speed;
};

world.step = function (leftHeld, rightHeld) {
  if (this.state !== STATE_PLAY) return 0;
  const ball = this.ball;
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
  collideWalls(ball);
  collideBumpers(ball, this);
  collideTargets(ball, this);
  collideFlipper(ball, this.leftFlipper, leftHeld);
  collideFlipper(ball, this.rightFlipper, rightHeld);
  if (ball.y > FIELD.drainY) {
    this.lives -= 1;
    if (this.lives <= 0) this.state = STATE_OVER;
    else { ball.x = LAUNCH.x; ball.y = LAUNCH.y; ball.vx = 0; ball.vy = 0; this.launched = false; }
    return EVENT_DRAIN;
  }
  return 0;
};

function collideWalls(ball) {
  const r = BALL.radius;
  if (ball.x < FIELD.wall + r) { ball.x = FIELD.wall + r; ball.vx = Math.abs(ball.vx) * BALL.restitution; }
  if (ball.x > FIELD.width - FIELD.wall - r) { ball.x = FIELD.width - FIELD.wall - r; ball.vx = -Math.abs(ball.vx) * BALL.restitution; }
  if (ball.y < FIELD.wall + r) { ball.y = FIELD.wall + r; ball.vy = Math.abs(ball.vy) * BALL.restitution; }
}

function collideBumpers(ball, world) {
  for (const b of world.bumpers) {
    const dx = ball.x - b.x;
    const dy = ball.y - b.y;
    const dist = Math.hypot(dx, dy);
    if (dist < b.r + BALL.radius) {
      const nx = dx / (dist || 1);
      const ny = dy / (dist || 1);
      ball.x = b.x + nx * (b.r + BALL.radius);
      ball.y = b.y + ny * (b.r + BALL.radius);
      const dot = ball.vx * nx + ball.vy * ny;
      ball.vx -= 2 * dot * nx;
      ball.vy -= 2 * dot * ny;
      ball.vx *= 1.05;
      ball.vy *= 1.05;
      world.score += b.score;
    }
  }
}

function collideTargets(ball, world) {
  for (const t of world.targets) {
    if (!t.alive) continue;
    if (ball.x + BALL.radius > t.x && ball.x - BALL.radius < t.x + t.w &&
        ball.y + BALL.radius > t.y && ball.y - BALL.radius < t.y + t.h) {
      t.alive = false;
      world.score += TARGET.score;
      ball.vy = -Math.abs(ball.vy) - 200;
    }
  }
}

function collideFlipper(ball, flipper, held) {
  const target = held ? (flipper.side < 0 ? FLIPPER.activeAngle : -FLIPPER.activeAngle) : (flipper.side < 0 ? FLIPPER.restAngle : -FLIPPER.restAngle);
  flipper.angle += (target - flipper.angle) * 0.4;
  const cos = Math.cos(flipper.angle);
  const sin = Math.sin(flipper.angle);
  const lx = flipper.pivotX + cos * FLIPPER.width;
  const ly = flipper.pivotY + sin * FLIPPER.width;
  const dist = pointSegDist(ball.x, ball.y, flipper.pivotX, flipper.pivotY, lx, ly);
  if (dist < BALL.radius + FLIPPER.height / 2) {
    const nx = (ball.x - (flipper.pivotX + lx) / 2) / (dist || 1);
    const ny = (ball.y - (flipper.pivotY + ly) / 2) / (dist || 1);
    ball.x += nx * (BALL.radius + FLIPPER.height / 2 - dist);
    ball.y += ny * (BALL.radius + FLIPPER.height / 2 - dist);
    ball.vx = nx * 500;
    ball.vy = ny * 500 - 300;
  }
}

function pointSegDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((px - ax) * dx + (py - ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + t * dx;
  const cy = ay + t * dy;
  return Math.hypot(px - cx, py - cy);
}
