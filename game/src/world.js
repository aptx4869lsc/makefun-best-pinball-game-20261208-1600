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

export function createWorld(random: () => number) {
  const targets: { x: number; y: number; w: number; h: number; alive: boolean }[] = [];
  const bumpers: { x: number; y: number; r: number; flash: number }[] = [];
  const ball = { x: LAUNCH.x, y: FIELD.height - 40, vx: 0, vy: 0, stuck: true };
  let state = STATE_READY;
  let lives = LIVES;
  let score = 0;
  let level = 1;
  let flipperL = false;
  let flipperR = false;
  let angleL = FLIPPER.restAngle;
  let angleR = FLIPPER.restAngle;

  function resetTargets() {
    targets.length = 0;
    for (let i = 0; i < LEVEL.targetsToClear; i++) {
      targets.push({ x: 120 + i * 48, y: 180, w: TARGET.width, h: TARGET.height, alive: true });
    }
  }
  resetTargets();
  bumpers.push({ x: 240, y: 300, r: BUMPER.radius, flash: 0 });
  bumpers.push({ x: 150, y: 420, r: BUMPER.radius, flash: 0 });
  bumpers.push({ x: 330, y: 420, r: BUMPER.radius, flash: 0 });

  function launch() {
    if (state !== STATE_READY && state !== STATE_PLAY) return;
    ball.stuck = false;
    ball.vx = -40;
    ball.vy = -LAUNCH.speed;
    state = STATE_PLAY;
  }

  function step(dt: number, held: { left: boolean; right: boolean }): number {
    let events = 0;
    flipperL = held.left;
    flipperR = held.right;
    const targetAngleL = flipperL ? FLIPPER.activeAngle : FLIPPER.restAngle;
    const targetAngleR = flipperR ? FLIPPER.activeAngle : FLIPPER.restAngle;
    angleL += (targetAngleL - angleL) * Math.min(1, FLIPPER.speed * dt);
    angleR += (targetAngleR - angleR) * Math.min(1, FLIPPER.speed * dt);

    if (ball.stuck) {
      ball.x = LAUNCH.x;
      ball.y = FIELD.height - 40;
      return events;
    }

    ball.vy += BALL.gravity * dt;
    ball.vx *= BALL.friction;
    ball.vy *= BALL.friction;
    const speed = Math.hypot(ball.vx, ball.vy);
    if (speed > BALL.maxSpeed) {
      ball.vx *= BALL.maxSpeed / speed;
      ball.vy *= BALL.maxSpeed / speed;
    }
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    // Walls
    if (ball.x - BALL.radius < FIELD.wall) { ball.x = FIELD.wall + BALL.radius; ball.vx = Math.abs(ball.vx) * BALL.restitution; }
    if (ball.x + BALL.radius > FIELD.width - FIELD.wall) { ball.x = FIELD.width - FIELD.wall - BALL.radius; ball.vx = -Math.abs(ball.vx) * BALL.restitution; }
    if (ball.y - BALL.radius < FIELD.wall) { ball.y = FIELD.wall + BALL.radius; ball.vy = Math.abs(ball.vy) * BALL.restitution; }

    // Drain
    if (ball.y - BALL.radius > FIELD.drainY) {
      lives--;
      events |= EVENT_DRAIN;
      if (lives <= 0) { state = STATE_OVER; }
      else { ball.stuck = true; ball.vx = 0; ball.vy = 0; state = STATE_READY; }
      return events;
    }

    // Bumpers
    for (const b of bumpers) {
      const dx = ball.x - b.x;
      const dy = ball.y - b.y;
      const dist = Math.hypot(dx, dy);
      const min = BALL.radius + b.r;
      if (dist < min && dist > 0.001) {
        const nx = dx / dist;
        const ny = dy / dist;
        ball.x = b.x + nx * min;
        ball.y = b.y + ny * min;
        const dot = ball.vx * nx + ball.vy * ny;
        ball.vx -= 2 * dot * nx;
        ball.vy -= 2 * dot * ny;
        ball.vx *= BUMPER.restitution;
        ball.vy *= BUMPER.restitution;
        b.flash = BUMPER.flashMs;
        score += 50;
        events |= EVENT_BUMPER;
      }
      if (b.flash > 0) b.flash -= dt * 1000;
    }

    // Targets
    for (const t of targets) {
      if (!t.alive) continue;
      if (ball.x + BALL.radius > t.x && ball.x - BALL.radius < t.x + t.w &&
          ball.y + BALL.radius > t.y && ball.y - BALL.radius < t.y + t.h) {
        t.alive = false;
        score += 150;
        events |= EVENT_TARGET;
        ball.vy = -Math.abs(ball.vy) * TARGET.restitution - 120;
      }
    }
    if (events & EVENT_TARGET && targets.every((t) => !t.alive)) {
      level++;
      score += 500;
      resetTargets();
    }

    // Flippers (approximated as circles at the tip)
    const flipperTips = [
      { x: FLIPPER.pivotX + Math.cos(angleL) * FLIPPER.width, y: FLIPPER.pivotY + Math.sin(angleL) * FLIPPER.width, active: flipperL, angle },
      { x: FLIPPER.rightPivotX + Math.cos(Math.PI - angleR) * FLIPPER.width, y: FLIPPER.pivotY + Math.sin(Math.PI - angleR) * FLIPPER.width, active: flipperR, angle },
    ];
    for (const tip of flipperTips) {
      const dx = ball.x - tip.x;
      const dy = ball.y - tip.y;
      const dist = Math.hypot(dx, dy);
      const min = BALL.radius + FLIPPER.height / 2;
      if (dist < min && dist > 0.001) {
        const nx = dx / dist;
        const ny = dy / dist;
        ball.x = tip.x + nx * min;
        ball.y = tip.y + ny * min;
        const dot = ball.vx * nx + ball.vy * ny;
        ball.vx -= 2 * dot * nx;
        ball.vy -= 2 * dot * ny;
        const boost = tip.active ? FLIPPER.restitution : BALL.restitution;
        ball.vx *= boost;
        ball.vy *= boost;
        if (tip.active && ball.vy > 0) ball.vy = -Math.abs(ball.vy) - 200;
      }
    }

    return events;
  }

  return {
    step,
    launch,
    get state() { return state; },
    get lives() { return lives; },
    get score() { return score; },
    get level() { return level; },
    get ball() { return ball; },
    get targets() { return targets; },
    get bumpers() { return bumpers; },
    get angleL() { return angleL; },
    get angleR() { return angleR; },
  };
}
