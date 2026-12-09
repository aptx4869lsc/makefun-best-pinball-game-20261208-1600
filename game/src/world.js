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

export function createWorld() {
  const state = {
    ball: { x: LAUNCH.x, y: LAUNCH.y, vx: 0, vy: 0 },
    flippers: [
      { pivotX: FLIPPER.pivotX, pivotY: FLIPPER.pivotY, angle: FLIPPER.restAngle, side: -1 },
      { pivotX: FIELD.width - FLIPPER.pivotX, pivotY: FLIPPER.pivotY, angle: FLIPPER.restAngle, side: 1 },
    ],
    bumpers: BUMPER.map((b) => ({ ...b })),
    targets: [],
    score: 0,
    lives: LIVES,
    state: STATE_READY,
    paused: false,
  };
  for (let i = 0; i < TARGET.count; i++) {
    state.targets.push({
      x: 60 + i * ((FIELD.width - 120) / (TARGET.count - 1)),
      y: TARGET.y,
      w: TARGET.width,
      h: TARGET.height,
      down: false,
    });
  }
  return state;
}

state.reset = () => {
  state.ball.x = LAUNCH.x;
  state.ball.y = LAUNCH.y;
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.score = 0;
  state.lives = LIVES;
  state.state = STATE_READY;
};

function collideBallWalls(s) {
  const r = BALL.radius;
  if (s.ball.x < FIELD.wall + r) { s.ball.x = FIELD.wall + r; s.ball.vx = Math.abs(s.ball.vx) * BALL.restitution; }
  if (s.ball.x > FIELD.width - FIELD.wall - r) { s.ball.x = FIELD.width - FIELD.wall - r; s.ball.vx = -Math.abs(s.ball.vx) * BALL.restitution; }
  if (s.ball.y < FIELD.wall + r) { s.ball.y = FIELD.wall + r; s.ball.vy = Math.abs(s.ball.vy) * BALL.restitution; }
}

function stepFlippers(s, held, dt) {
  for (const f of s.flippers) {
    const active = (f.side < 0 && held.left) || (f.side > 0 && held.right);
    const target = active ? FLIPPER.activeAngle : FLIPPER.restAngle;
    const d = target - f.angle;
    const max = FLIPPER.angularSpeed * dt;
    f.angle += Math.abs(d) < max ? d : Math.sign(d) * max;
  }
}

function stepBall(s, dt) {
  s.ball.vy += BALL.gravity * dt;
  const sp = Math.hypot(s.ball.vx, s.ball.vy);
  if (sp > BALL.maxSpeed) {
    s.ball.vx *= BALL.maxSpeed / sp;
    s.ball.vy *= BALL.maxSpeed / sp;
  }
  s.ball.x += s.ball.vx * dt;
  s.ball.y += s.ball.vy * dt;
  s.ball.vx *= BALL.friction;
  s.ball.vy *= BALL.friction;
}

function stepBumpers(s) {
  for (const b of s.bumpers) {
    const dx = s.ball.x - b.x;
    const dy = s.ball.y - b.y;
    const d = Math.hypot(dx, dy);
    if (d < b.r + BALL.radius) {
      const nx = dx / (d || 1);
      const ny = dy / (d || 1);
      s.ball.x = b.x + nx * (b.r + BALL.radius);
      s.ball.y = b.y + ny * (b.r + BALL.radius);
      const dot = s.ball.vx * nx + s.ball.vy * ny;
      s.ball.vx -= 2 * dot * nx;
      s.ball.vy -= 2 * dot * ny;
      s.score += b.score;
    }
  }
}

function stepTargets(s) {
  for (const t of s.targets) {
    if (t.down) continue;
    if (s.ball.x > t.x - BALL.radius && s.ball.x < t.x + t.w + BALL.radius &&
        s.ball.y > t.y - BALL.radius && s.ball.y < t.y + t.h + BALL.radius) {
      t.down = true;
      s.score += TARGET.score;
    }
  }
}

function stepDrain(s) {
  if (s.ball.y > FIELD.drainY + BALL.radius * 4) {
    s.lives -= 1;
    s.score = Math.max(0, s.score - LEVEL.drainPenalty);
    if (s.lives <= 0) s.state = STATE_OVER;
    s.ball.x = LAUNCH.x;
    s.ball.y = LAUNCH.y;
    s.ball.vx = 0;
    s.ball.vy = 0;
    return EVENT_DRAIN;
  }
  return 0;
}

export function step(world, held, dt) {
  stepFlippers(world, held, dt);
  stepBall(world, dt);
  collideBallWalls(world);
  stepBumpers(world);
  stepTargets(world);
  return stepDrain(world);
}
