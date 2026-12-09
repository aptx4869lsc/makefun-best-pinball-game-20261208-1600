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
  const bumpers = BUMPER.positions.map((p) => ({ x: p.x, y: p.y, radius: BUMPER.radius }));
  const targets = TARGET.rows.map(([x, y]) => ({ x, y, width: TARGET.width, height: TARGET.height, down: false }));
  const flippers = {
    left: { x: FLIPPER.leftX, y: FLIPPER.pivotY, angle: FLIPPER.restAngle, active: false },
    right: { x: FLIPPER.rightX, y: FLIPPER.pivotY, angle: FLIPPER.restAngle, active: false },
  };
  const state = {
    random,
    bumpers,
    targets,
    flippers,
    ball: { x: LAUNCH.x, y: FIELD.height - 60, vx: 0, vy: 0 },
    score: 0,
    lives: LIVES,
    level: 1,
    phase: STATE_READY,
  };

  function resetBall() {
    state.ball.x = LAUNCH.x;
    state.ball.y = FIELD.height - 60;
    state.ball.vx = 0;
    state.ball.vy = 0;
  }

  function start() {
    state.phase = STATE_PLAY;
    state.ball.vy = -LAUNCH.speed;
  }

  function reset() {
    state.score = 0;
    state.lives = LIVES;
    state.level = 1;
    targets.forEach((t) => { t.down = false; });
    resetBall();
    state.phase = STATE_READY;
  }

  function step(held, actions) {
    let events = 0;
    if (state.phase === STATE_READY) {
      if (actions & 8) {
        start();
        events |= EVENT_LAUNCH;
      }
      return events;
    }
    if (state.phase === STATE_OVER) return events;

    const ball = state.ball;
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

    for (const bumper of bumpers) {
      const dx = ball.x - bumper.x;
      const dy = ball.y - bumper.y;
      const dist = Math.hypot(dx, dy);
      if (dist < bumper.radius + BALL.radius) {
        const nx = dx / (dist || 1);
        const ny = dy / (dist || 1);
        ball.x = bumper.x + nx * (bumper.radius + BALL.radius);
        ball.y = bumper.y + ny * (bumper.radius + BALL.radius);
        const dot = ball.vx * nx + ball.vy * ny;
        ball.vx -= 2 * dot * nx;
        ball.vy -= 2 * dot * ny;
        ball.vx += nx * BUMPER.kick;
        ball.vy += ny * BUMPER.kick;
        state.score += BUMPER.points;
        events |= EVENT_BUMPER;
      }
    }

    for (const target of targets) {
      if (target.down) continue;
      if (
        ball.x + BALL.radius > target.x &&
        ball.x - BALL.radius < target.x + target.width &&
        ball.y + BALL.radius > target.y &&
        ball.y - BALL.radius < target.y + target.height
      ) {
        target.down = true;
        state.score += TARGET.points;
        events |= EVENT_TARGET;
        if (targets.every((t) => t.down)) {
          state.level += 1;
          state.score += LEVEL.bonusPerLevel;
          targets.forEach((t) => { t.down = false; });
        }
      }
    }

    if (ball.x < FIELD.wall + BALL.radius) {
      ball.x = FIELD.wall + BALL.radius;
      ball.vx = Math.abs(ball.vx) * BALL.restitution;
    }
    if (ball.x > FIELD.width - FIELD.wall - BALL.radius) {
      ball.x = FIELD.width - FIELD.wall - BALL.radius;
      ball.vx = -Math.abs(ball.vx) * BALL.restitution;
    }
    if (ball.y < FIELD.wall + BALL.radius) {
      ball.y = FIELD.wall + BALL.radius;
      ball.vy = Math.abs(ball.vy) * BALL.restitution;
    }

    if (ball.y > FIELD.drainY) {
      state.lives -= 1;
      events |= EVENT_DRAIN;
      if (state.lives <= 0) {
        state.phase = STATE_OVER;
        events |= EVENT_OVER;
      } else {
        resetBall();
      }
    }
    return events;
  }

  return { state, step, start, reset, get bumpers() { return bumpers; }, get targets() { return targets; }, get flippers() { return flippers; }, get ball() { return ball; }, get score() { return state.score; }, get lives() { return state.lives; }, get phase() { return state.phase; } };
}
