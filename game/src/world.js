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
  const bumpers = BUMPER.layout.map((b) => ({ x: b.x, y: b.y, radius: BUMPER.radius }));
  const targets = [];
  TARGET.rows.forEach((row) => {
    for (let i = 0; i < row.count; i += 1) {
      const x = (FIELD.width - (row.count * TARGET.width + (row.count - 1) * 12)) / 2 + i * (TARGET.width + 12);
      targets.push({ x, y: row.y, width: TARGET.width, height: TARGET.height, down: false });
    }
  });
  const flippers = [
    { x: FLIPPER.leftX, y: FLIPPER.pivotY, angle: FLIPPER.restAngle, active: false, dir: 1 },
    { x: FLIPPER.rightX, y: FLIPPER.pivotY, angle: -FLIPPER.restAngle, active: false, dir: -1 },
  ];
  const world = {
    ball: { x: LAUNCH.x, y: FIELD.height - 60, vx: 0, vy: 0 },
    bumpers,
    targets,
    flippers,
    score: 0,
    lives: LIVES,
    level: 1,
    state: STATE_READY,
  };
  return world;
}

export function step(world, dt, held, action) {
  let events = 0;
  const ball = world.ball;
  if (world.state === STATE_READY) {
    if (action & 8) {
      ball.vy = -900;
      world.state = STATE_PLAY;
      events |= 8;
    }
    return events;
  }
  if (world.state === STATE_OVER) return events;

  ball.vy += BALL.gravity * dt;
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > BALL.maxSpeed) {
    ball.vx = (ball.vx / speed) * BALL.maxSpeed;
    ball.vy = (ball.vy / speed) * BALL.maxSpeed;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;

  if (ball.x < FIELD.wall + BALL.radius) { ball.x = FIELD.wall + BALL.radius; ball.vx = Math.abs(ball.vx) * BALL.restitution; }
  if (ball.x > FIELD.width - FIELD.wall - BALL.radius) { ball.x = FIELD.width - FIELD.wall - BALL.radius; ball.vx = -Math.abs(ball.vx) * BALL.restitution; }
  if (ball.y < FIELD.wall + BALL.radius) { ball.y = FIELD.wall + BALL.radius; ball.vy = Math.abs(ball.vy) * BALL.restitution; }

  world.bumpers.forEach((b) => {
    const dx = ball.x - b.x;
    const dy = ball.y - b.y;
    const dist = Math.hypot(dx, dy);
    const min = BALL.radius + b.radius;
    if (dist < min && dist > 0.001) {
      const nx = dx / dist;
      const ny = dy / dist;
      ball.x = b.x + nx * min;
      ball.y = b.y + ny * min;
      const dot = ball.vx * nx + ball.vy * ny;
      ball.vx -= 2 * dot * nx;
      ball.vy -= 2 * dot * ny;
      ball.vx += nx * BUMPER.kick * 0.3;
      ball.vy += ny * BUMPER.kick * 0.3;
      world.score += BUMPER.points;
      events |= 4;
    }
  });

  world.targets.forEach((t) => {
    if (t.down) return;
    if (ball.x + BALL.radius > t.x && ball.x - BALL.radius < t.x + t.width &&
        ball.y + BALL.radius > t.y && ball.y - BALL.radius < t.y + t.height) {
      t.down = true;
      world.score += TARGET.points;
      events |= 2;
    }
  });
  if (world.targets.every((t) => t.down)) {
    world.level += 1;
    world.targets.forEach((t) => { t.down = false; });
    world.score += LEVEL.bonusPerLevel;
  }

  world.flippers.forEach((f, i) => {
    const want = (i === 0 ? held.left : held.right) ? f.dir * -1 : f.dir;
    const target = want < 0 ? (i === 0 ? FLIPPER.activeAngle : -FLIPPER.activeAngle) : (i === 0 ? FLIPPER.restAngle : -FLIPPER.restAngle);
    f.angle += (target - f.angle) * Math.min(1, FLIPPER.speed * dt);
    const nx = Math.cos(f.angle) * (FLIPPER.width / 2);
    const ny = Math.sin(f.angle) * (FLIPPER.width / 2);
    const cx = f.x + nx;
    const cy = f.y + ny;
    const dx = ball.x - cx;
    const dy = ball.y - cy;
    const dist = Math.hypot(dx, dy);
    const min = BALL.radius + FLIPPER_R;
    if (dist < min && dist > 0.001) {
      const ux = dx / dist;
      const uy = dy / dist;
      ball.x = cx + ux * min;
      ball.y = cy + uy * min;
      const dot = ball.vx * ux + ball.vy * uy;
      if (dot < 0) {
        ball.vx -= 2 * dot * ux;
        ball.vy -= 2 * dot * uy;
        if (want < 0) {
          ball.vx += ux * 320;
          ball.vy += uy * 320;
        }
      }
    }
  });

  if (ball.y > FIELD.drainY) {
    world.lives -= 1;
    events |= 1;
    if (world.lives <= 0) world.state = STATE_OVER;
    else { ball.x = LAUNCH.x; ball.y = FIELD.height - 60; ball.vx = 0; ball.vy = 0; world.state = STATE_READY; }
  }
  return events;
}
