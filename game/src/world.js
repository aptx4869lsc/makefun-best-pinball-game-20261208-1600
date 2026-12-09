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
  const bumpers = BUMPER.layout.map((p) => ({ x: p.x, y: p.y, radius: BUMPER.radius }));
  const targets = [];
  for (let r = 0; r < TARGET.rows; r += 1) {
    for (let c = 0; c < TARGET.cols; c += 1) {
      targets.push({
        x: 120 + c * 80,
        y: TARGET.topY + r * 34,
        width: TARGET.width,
        height: TARGET.height,
        down: false,
      });
    }
  }
  const flippers = [
    { x: FIELD.width / 2 - FLIPPER.gap / 2, y: FLIPPER.y, angle: FLIPPER.restAngle, active: false },
    { x: FIELD.width / 2 + FLIPPER.gap / 2, y: FLIPPER.y, angle: FLIPPER.restAngle, active: false },
  ];
  return {
    bumpers,
    targets,
    flippers,
    ball: { x: LAUNCH.x, y: FIELD.height - 60, vx: 0, vy: 0 },
    score: 0,
    level: 1,
    ballsLeft: LIVES,
    state: STATE_READY,
    paused: false,
    launch() {
      if (this.state !== STATE_READY) return;
      this.state = STATE_PLAY;
      this.ball.vy = -LAUNCH.speed;
    },
    togglePause() { this.paused = !this.paused; return this; },
    step(held) {
      if (this.state !== STATE_PLAY || this.paused) return 0;
      let events = 0;
      const b = this.ball;
      b.vy += BALL.gravity * STEP;
      b.x += b.vx * STEP;
      b.y += b.vy * STEP;
      if (b.x < FIELD.wall + BALL.radius) { b.x = FIELD.wall + BALL.radius; b.vx = Math.abs(b.vx) * BALL.restitution; }
      if (b.x > FIELD.width - FIELD.wall - BALL.radius) { b.x = FIELD.width - FIELD.wall - BALL.radius; b.vx = -Math.abs(b.vx) * BALL.restitution; }
      if (b.y < FIELD.wall + BALL.radius) { b.y = FIELD.wall + BALL.radius; b.vy = Math.abs(b.vy) * BALL.restitution; }
      for (const bp of this.bumpers) {
        const dx = b.x - bp.x;
        const dy = b.y - bp.y;
        const d = Math.hypot(dx, dy);
        if (d < bp.radius + BALL.radius) {
          const nx = dx / (d || 1);
          const ny = dy / (d || 1);
          b.x = bp.x + nx * (bp.radius + BALL.radius);
          b.y = bp.y + ny * (bp.radius + BALL.radius);
          const speed = Math.max(Math.hypot(b.vx, b.vy) * BUMPER.restitution, BUMPER.kick);
          b.vx = nx * speed;
          b.vy = ny * speed;
          this.score += BUMPER.points;
          events |= EVENT_BUMPER;
        }
      }
      for (const t of this.targets) {
        if (t.down) continue;
        if (b.x > t.x - BALL.radius && b.x < t.x + t.width + BALL.radius && b.y > t.y - BALL.radius && b.y < t.y + t.height + BALL.radius) {
          t.down = true;
          this.score += TARGET.points;
          events |= EVENT_TARGET;
        }
      }
      if (b.y > FIELD.drainY) {
        events |= EVENT_DRAIN;
        this.ballsLeft -= 1;
        if (this.ballsLeft <= 0) this.state = STATE_OVER;
        else { b.x = LAUNCH.x; b.y = FIELD.height - 60; b.vx = 0; b.vy = 0; this.state = STATE_READY; }
      }
      return events;
    },
  };
}
