// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 14,
  pivotLeft: { x: 120, y: 640 },
  pivotRight: { x: 360, y: 640 },
  restAngle: 0.42,
  activeAngle: -0.62,
  speed: 22,
};

export const BUMPER = {
  radius: 26,
  restitution: 1.15,
  positions: [
    { x: 160, y: 300 },
    { x: 320, y: 300 },
    { x: 240, y: 220 },
  ],
};

export const TARGET = {
  width: 44,
  height: 12,
  count: 6,
  y: 160,
  startX: 96,
  gap: 12,
};

export const LAUNCH = { x: 420, y: 660, speed: 1100 };

export const LEVEL = { targetsToClear: 6, ballSpeedBonus: 0.02 };

export const LIVES = 3;

export const PALETTE = {
  bg: '#0b0d16',
  field: '#141a2e',
  wall: '#2a3354',
  ball: '#e8ecff',
  flipper: '#ff4d8d',
  bumper: '#4dd2ff',
  target: '#ffd24d',
  text: '#e8ecff',
};

export const FONT = '16px monospace';

export const PLAYER = { name: 'PLAYER' };
