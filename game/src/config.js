// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 14,
  leftX: 130,
  rightX: 350,
  pivotY: 640,
  restAngle: 0.42,
  activeAngle: -0.52,
  speed: 22,
};

export const BUMPER = [
  { x: 150, y: 300, radius: 26, score: 100 },
  { x: 240, y: 240, radius: 26, score: 100 },
  { x: 330, y: 300, radius: 26, score: 100 },
];

export const TARGET = {
  count: 6,
  width: 34,
  height: 14,
  topY: 180,
  gap: 8,
  startX: 90,
  score: 500,
};

export const LAUNCH = { x: 240, y: 690, speed: 1100, width: 40 };

export const LEVEL = { targets: 6, timeBonus: 30 };
export const LIVES = 3;

export const PLAYER = { name: 'PLAYER' };

export const PALETTE = {
  bg: '#0b0d16',
  field: '#141a2e',
  wall: '#2b3550',
  ball: '#eef2ff',
  flipper: '#ff4d6d',
  bumper: '#ffd166',
  target: '#06d6a0',
  targetDown: '#3a4a6b',
  text: '#eef2ff',
  accent: '#ff4d6d',
};

export const FONT = '16px "Courier New", monospace';
