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
export const EVENT_OVER = 16;

export function createWorld(random) {
  const ball = { x: FIELD.width / 2, y: FIELD.height - 60, vx: 0, vy: 0, stuck: true };
  const flippers = {
    left: { ...FLIPPER, angle: FLIPPER.restAngle, active: false },
    right: { ...FLIPPER_R, angle: FLIPPER_R.restAngle, active: false },
  };
  const bumpers = BUMPER.positions.map((p) => ({ ...p, radius: BUMPER.radius, hit: 0 }));
  const targets = TARGET.positions.map((p) => ({ ...p, width: TARGET.width, height: TARGET.height, hit: false }));
  const player = { name: PLAYER.name, score: 0, lives: LIVES };
  return {
    ball, flippers, bumpers, targets, player,
    state: STATE_READY,
    step(held, actions) {
      let events = 0;
      if (this.state === STATE_OVER) return events;
      if (this.state === STATE_READY) {
        if (actions & EVENT_LAUNCH) this.launch();
        return events;
      }
      this.state = STATE_PLAY;
      flippers.left.active = held.left;
      flippers.right.active = held.right;
      updateFlipper(flippers.left, FLIPPER.speed);
      updateFlipper(flippers.right, FLIPPER_R.speed);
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
      collideWalls();
      collideBumpers();
      collideTargets();
      collideFlippers();
      if (ball.y > FIELD.drainY) {
        events |= EVENT_DRAIN;
        this.state = STATE_OVER;
      }
      return events;
    },
    launch() {
      ball.vx = (random() - 0.5) * 200;
      ball.vy = -LAUNCH.speed;
      ball.stuck = false;
      this.state = STATE_PLAY;
    },
  };

  function updateFlipper(f, speed) {
    const target = f.active ? f.activeAngle : f.restAngle;
    const diff = target - f.angle;
    if (Math.abs(diff) > 0.01) f.angle += Math.sign(diff) * speed * STEP;
  }

  function collideWalls() {
    if (ball.x - BALL.radius < FIELD.wall) { ball.x = FIELD.wall + BALL.radius; ball.vx = Math.abs(ball.vx) * BALL.restitution; }
    if (ball.x + BALL.radius > FIELD.width - FIELD.wall) { ball.x = FIELD.width - FIELD.wall - BALL.radius; ball.vx = -Math.abs(ball.vx) * BALL.restitution; }
    if (ball.y - BALL.radius < FIELD.wall) { ball.y = FIELD.wall + BALL.radius; ball.vy = Math.abs(ball.vy) * BALL.restitution; }
  }

  function collideBumpers() {
    for (const b of bumpers) {
      const dx = ball.x - b.x;
      const dy = ball.y - b.y;
      const dist = Math.hypot(dx, dy);
      const min = BALL.radius + b.radius;
      if (dist < min && dist > 0) {
        const nx = dx / dist;
        const ny = dy / dist;
        ball.x = b.x + nx * min;
        ball.y = b.y + ny * min;
        const dot = ball.vx * nx + ball.vy * ny;
        ball.vx -= 2 * dot * nx;
        ball.vy -= 2 * dot * ny;
        ball.vx *= BUMPER.restitution;
        ball.vy *= BUMPER.restitution;
        player.score += BUMPER.points;
        events |= EVENT_BUMPER;
      }
    }
  }

  function collideTargets() {
    for (const t of targets) {
      if (t.hit) continue;
      if (ball.x + BALL.radius > t.x && ball.x - BALL.radius < t.x + t.width &&
          ball.y + BALL.radius > t.y && ball.y - BALL.radius < t.y + t.height) {
        t.hit = true;
        player.score += TARGET.points;
        events |= EVENT_TARGET;
      }
    }
  }

  function collideFlippers() {
    for (const f of [flippers.left, flippers.right]) {
      const cx = f.pivotX + Math.cos(f.angle) * f.width / 2;
      const cy = f.pivotY + Math.sin(f.angle) * f.width / 2;
      const dx = ball.x - cx;
      const dy = ball.y - cy;
      const dist = Math.hypot(dx, dy);
      const min = BALL.radius + f.height / 2;
      if (dist < min && dist > 0) {
        const nx = dx / dist;
        const ny = dy / dist;
        ball.x = cx + nx * min;
        ball.y = cy + ny * min;
        const dot = ball.vx * nx + ball.vy * ny;
        if (dot < 0) {
          ball.vx -= 2 * dot * nx;
          ball.vy -= 2 * dot * ny;
          if (f.active) {
            ball.vx += nx * 200;
            ball.vy += ny * 200;
          }
          ball.vx *= BALL.restitution;
          ball.vy *= BALL.restitution;
        }
      }
    }
  }
}
