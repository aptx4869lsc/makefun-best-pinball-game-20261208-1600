// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 16,
  leftX: 130,
  rightX: 350,
  pivotY: 640,
  restAngle: 0.5,
  activeAngle: -0.5,
  speed: 22,
};

export const BUMPER = {
  radius: 26,
  force: 520,
  restitution: 1.05,
  layout: [
    { x: 160, y: 300 },
    { x: 320, y: 300 },
    { x: 240, y: 220 },
  ],
};

export const TARGET = {
  width: 44,
  height: 14,
  rows: 2,
  cols: 3,
  topY: 420,
  gap: 8,
};

export const LAUNCH = { speed: 1250, x: 420, width: 40 };

export const LEVEL = { targetsPerLevel: 6, ballSpeedBonus: 1.06 };
export const LIVES = 3;

export const PALETTE = {
  bg: '#0b0d16',
  wall: '#1d2233',
  ball: '#f4f6ff',
  flipper: '#ff2d78',
  bumper: '#22d3ee',
  target: '#f59e0b',
  text: '#e5e7eb',
};

export const FONT = '16px ui-monospace, monospace';
