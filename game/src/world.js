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

export const KIND_BUMPER = 'bumper';
export const KIND_TARGET = 'target';
export const KIND_BLOCK = 'block';

export function createWorld(random) {
  const targets = [];
  for (let i = 0; i < TARGET.count; i++) {
    targets.push({
      kind: KIND_TARGET,
      x: 90 + (i * (FIELD.width - 180)) / (TARGET.count - 1),
      y: TARGET.y,
      width: TARGET.width,
      height: TARGET.height,
      down: false,
    });
  }

  const bumpers = BUMPER.positions.map((p) => ({
    kind: KIND_BUMPER,
    x: p.x,
    y: p.y,
    radius: BUMPER.radius,
    hot: 0,
  }));

  const flippers = [
    makeFlipper(FLIPPER.pivotL, 1),
    makeFlipper(FLIPPER.pivotR, -1),
  ];

  const state = {
    ball: { x: LAUNCH.x, y: LAUNCH.y, vx: 0, vy: 0 },
    targets,
    bumpers,
    flippers,
    score: 0,
    lives: LIVES,
    level: 1,
    state: STATE_READY,
    random,
  };

  return state;
}

function makeFlipper(pivot, dir) {
  return {
    pivot,
    dir,
    angle: FLIPPER.restAngle,
    target: FLIPPER.restAngle,
    cooldown: 0,
  };
}

export function step(world, actions, held) {
  let events = 0;
  if (world.state === STATE_OVER) return events;

  if (world.state === STATE_READY) {
    if (actions & 8) {
      world.state = STATE_PLAY;
      world.ball.vx = Math.cos(LAUNCH.angle) * LAUNCH.speed;
      world.ball.vy = Math.sin(LAUNCH.angle) * LAUNCH.speed;
      events |= EVENT_LAUNCH;
    }
    return events;
  }

  for (const f of world.flippers) {
    const want = f.dir > 0 ? held.left : held.right;
    f.target = want ? FLIPPER.activeAngle : FLIPPER.restAngle;
    if (f.cooldown > 0) f.cooldown -= STEP;
    const d = f.target - f.angle;
    const max = FLIPPER.speed * STEP;
    f.angle += Math.max(-max, Math.min(max, d));
  }

  const b = world.ball;
  b.vy += BALL.gravity * STEP;
  const speed = Math.hypot(b.vx, b.vy);
  if (speed > BALL.maxSpeed) {
    b.vx *= BALL.maxSpeed / speed;
    b.vy *= BALL.maxSpeed / speed;
  }
  b.x += b.vx * STEP;
  b.y += b.vy * STEP;

  collideWalls(world);
  collideBumpers(world, (e) => (events |= e));
  collideTargets(world, (e) => (events |= e));
  collideFlippers(world);

  if (b.y > FIELD.drainY) {
    world.lives -= 1;
    if (world.lives <= 0) {
      world.state = STATE_OVER;
      events |= EVENT_DRAIN;
    } else {
      resetBall(world);
      events |= EVENT_DRAIN;
    }
  }
  return events;
}

function resetBall(world) {
  world.ball.x = LAUNCH.x;
  world.ball.y = LAUNCH.y;
  world.ball.vx = 0;
  world.ball.vy = 0;
  world.state = STATE_READY;
}

function collideWalls(world) {
  const b = world.ball;
  const r = BALL.radius;
  if (b.x < FIELD.wall + r) {
    b.x = FIELD.wall + r;
    b.vx = Math.abs(b.vx) * BALL.restitution;
  }
  if (b.x > FIELD.width - FIELD.wall - r) {
    b.x = FIELD.width - FIELD.wall - r;
    b.vx = -Math.abs(b.vx) * BALL.restitution;
  }
  if (b.y < FIELD.wall + r) {
    b.y = FIELD.wall + r;
    b.vy = Math.abs(b.vy) * BALL.restitution;
  }
}

function collideBumpers(world, emit) {
  const b = world.ball;
  for (const bump of world.bumpers) {
    const dx = b.x - bump.x;
    const dy = b.y - bump.y;
    const dist = Math.hypot(dx, dy);
    const min = BALL.radius + bump.radius;
    if (dist < min && dist > 0.0001) {
      const nx = dx / dist;
      const ny = dy / dist;
      b.x = bump.x + nx * min;
      b.y = bump.y + ny * min;
      const dot = b.vx * nx + b.vy * ny;
      if (dot < 0) {
        b.vx -= 2 * dot * nx;
        b.vy -= 2 * dot * ny;
        b.vx *= BUMPER.restitution;
        b.vy *= BUMPER.restitution;
        const boost = BUMPER.power * (1 - dot / 400);
        b.vx += nx * boost;
        b.vy += ny * boost;
        bump.hot = 0.2;
        world.score += 100;
        emit(EVENT_BUMPER);
      }
    }
    if (bump.hot > 0) bump.hot -= STEP;
  }
}

function collideTargets(world, emit) {
  const b = world.ball;
  for (const t of world.targets) {
    if (t.down) continue;
    const left = t.x - t.width / 2;
    const right = t.x + t.width / 2;
    if (b.x > left - BALL.radius && b.x < right + BALL.radius && b.y > t.y - BALL.radius && b.y < t.y + t.height + BALL.radius) {
      t.down = true;
      world.score += LEVEL.bonusPerTarget;
      emit(EVENT_TARGET);
      if (world.targets.every((x) => x.down)) {
        world.score += LEVEL.clearBonus;
        world.level += 1;
        for (const x of world.targets) x.down = false;
      }
    }
  }
}

function collideFlippers(world) {
  const b = world.ball;
  for (const f of world.flippers) {
    const cos = Math.cos(f.angle);
    const sin = Math.sin(f.angle);
    const half = FLIPPER.width / 2;
    const lx = b.x - f.pivot.x;
    const ly = b.y - f.pivot.y;
    const localX = lx * cos + ly * sin;
    const localY = -lx * sin + ly * cos;
    const inX = Math.abs(localX) < half + BALL.radius;
    const inY = Math.abs(localY) < FLIPPER.height / 2 + BALL.radius;
    if (inX && inY) {
      const push = FLIPPER.height / 2 + BALL.radius - Math.abs(localY);
      const ny = localY < 0 ? -1 : 1;
      const wx = -ny * sin;
      const wy = ny * cos;
      b.x += wx * push;
      b.y += wy * push;
      const dot = b.vx * wx + b.vy * wy;
      if (dot < 0) {
        b.vx -= 2 * dot * wx;
        b.vy -= 2 * dot * wy;
        b.vx *= BALL.restitution;
        b.vy *= BALL.restitution;
      }
      const flick = Math.abs(f.angle - FLIPPER.restAngle) > 0.1 ? 260 : 0;
      b.vx += wx * flick;
      b.vy += wy * flick;
    }
  }
}
