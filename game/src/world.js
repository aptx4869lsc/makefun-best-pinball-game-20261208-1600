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
  const state = {
    bumpers: BUMPER.map((b) => ({ ...b })),
    targets: Array.from({ length: TARGET.count }, (_, i) => ({
      x: 60 + i * 60, y: TARGET.y, width: TARGET.width, height: TARGET.height, down: false,
    })),
    leftFlipper: { pivot: FLIPPER.pivotLeft, width: FLIPPER.width, height: FLIPPER.height, angle: FLIPPER.restAngle, active: false },
    rightFlipper: { pivot: FLIPPER.pivotRight, width: FLIPPER.width, height: FLIPPER.height, angle: -FLIPPER.restAngle, active: false },
    ball: { x: LAUNCH.x, y: LAUNCH.y, vx: 0, vy: 0 },
    score: 0,
    lives: LIVES.lives,
    screen: STATE_READY,
    paused: false,
  };

  function step(dt, held, launch) {
    if (state.screen === STATE_OVER) return 0;
    if (state.screen === STATE_READY && launch) {
      state.ball.vx = -LAUNCH.speed * 0.3;
      state.ball.vy = -LAUNCH.speed;
      state.screen = STATE_PLAY;
      return EVENT_LAUNCH;
    }
    if (state.paused) return 0;
    const b = state.ball;
    b.vy += BALL.gravity * dt;
    b.vx *= BALL.friction;
    b.vy *= BALL.friction;
    const speed = Math.hypot(b.vx, b.vy);
    if (speed > BALL.maxSpeed) { b.vx *= BALL.maxSpeed / speed; b.vy *= BALL.maxSpeed / speed; }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x < FIELD.wall + BALL.radius) { b.x = FIELD.wall + BALL.radius; b.vx = -b.vx * BALL.restitution; }
    if (b.x > FIELD.width - FIELD.wall - BALL.radius) { b.x = FIELD.width - FIELD.wall - BALL.radius; b.vx = -b.vx * BALL.restitution; }
    if (b.y < FIELD.wall + BALL.radius) { b.y = FIELD.wall + BALL.radius; b.vy = -b.vy * BALL.restitution; }
    if (b.y > FIELD.drainY) return EVENT_DRAIN;
    for (const bumper of state.bumpers) {
      const dx = b.x - bumper.x, dy = b.y - bumper.y;
      const dist = Math.hypot(dx, dy);
      if (dist < bumper.radius + BALL.radius) {
        const nx = dx / (dist || 1), ny = dy / (dist || 1);
        b.x = bumper.x + nx * (bumper.radius + BALL.radius);
        b.y = bumper.y + ny * (bumper.radius + BALL.radius);
        const dot = b.vx * nx + b.vy * ny;
        b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny;
        b.vx += nx * 120; b.vy += ny * 120;
        state.score += bumper.score;
      }
    }
    for (const t of state.targets) {
      if (t.down) continue;
      if (b.x + BALL.radius > t.x && b.x - BALL.radius < t.x + t.width &&
          b.y + BALL.radius > t.y && b.y - BALL.radius < t.y + t.height) {
        t.down = true;
        state.score += TARGET.score;
      }
    }
    return 0;
  }

  function loseLife() {
    state.lives -= 1;
    if (state.lives <= 0) state.screen = STATE_OVER;
    else { state.ball.x = LAUNCH.x; state.ball.y = LAUNCH.y; state.ball.vx = 0; state.ball.vy = 0; state.screen = STATE_READY; }
  }

  function togglePause() { state.paused = !state.paused; }

  return { ...state, step, loseLife, togglePause };
}
