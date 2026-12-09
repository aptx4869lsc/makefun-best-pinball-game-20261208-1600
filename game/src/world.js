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
  const flippers = [
    { x: 130, y: 660, angle: FLIPPER.restAngle, side: -1 },
    { x: 350, y: 660, angle: FLIPPER.restAngle, side: 1 },
  ];
  const bumpers = BUMPER.layout.map((p) => ({ x: p.x, y: p.y, hit: 0 }));
  const targets = [];
  for (let i = 0; i < TARGET.count; i++) {
    targets.push({ x: 120 + i * 48, y: TARGET.rowY, down: false });
  }
  return {
    random,
    ball: { x: LAUNCH.x, y: FIELD.height - 40, vx: 0, vy: 0 },
    flippers,
    bumpers,
    targets,
    score: 0,
    balls: LIVES,
    level: 1,
    state: STATE_READY,
  };
}

export function step(world, held, dt) {
  let ev = 0;
  const b = world.ball;
  b.vy += BALL.gravity * dt;
  const sp = Math.hypot(b.vx, b.vy);
  if (sp > BALL.maxSpeed) {
    b.vx *= BALL.maxSpeed / sp;
    b.vy *= BALL.maxSpeed / sp;
  }
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  if (b.x < FIELD.wall + BALL.radius) { b.x = FIELD.wall + BALL.radius; b.vx = Math.abs(b.vx) * BALL.restitution; }
  if (b.x > FIELD.width - FIELD.wall - BALL.radius) { b.x = FIELD.width - FIELD.wall - BALL.radius; b.vx = -Math.abs(b.vx) * BALL.restitution; }
  if (b.y < FIELD.wall + BALL.radius) { b.y = FIELD.wall + BALL.radius; b.vy = Math.abs(b.vy) * BALL.restitution; }
  for (const f of world.flippers) {
    const target = (held.left && f.side === -1) || (held.right && f.side === 1) ? FLIPPER.activeAngle : FLIPPER.restAngle;
    f.angle += (target - f.angle) * Math.min(1, FLIPPER.angularSpeed * dt);
  }
  for (const bp of world.bumpers) {
    const d = Math.hypot(b.x - bp.x, b.y - bp.y);
    if (d < BALL.radius + 22) {
      const nx = (b.x - bp.x) / d;
      const ny = (b.y - bp.y) / d;
      b.x = bp.x + nx * (BALL.radius + 22);
      b.y = bp.y + ny * (BALL.radius + 22);
      b.vx = nx * BUMPER.kick;
      b.vy = ny * BUMPER.kick;
      world.score += 100;
      ev |= EVENT_BUMPER;
    }
  }
  for (const t of world.targets) {
    if (!t.down && Math.abs(b.x - t.x) < 20 && Math.abs(b.y - t.y) < 14) {
      t.down = true;
      world.score += 250;
      ev |= EVENT_TARGET;
    }
  }
  if (b.y > FIELD.drainY) {
    world.balls -= 1;
    if (world.balls <= 0) {
      world.state = STATE_OVER;
      ev |= EVENT_DRAIN | EVENT_OVER;
    } else {
      b.x = LAUNCH.x;
      b.y = FIELD.height - 40;
      b.vx = 0;
      b.vy = 0;
      ev |= EVENT_DRAIN;
    }
  }
  return ev;
}
