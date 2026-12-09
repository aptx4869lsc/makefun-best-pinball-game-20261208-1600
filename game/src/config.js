// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 16,
  pivotX: 96,
  pivotY: 640,
  restAngle: 0.42,
  activeAngle: -0.62,
  speed: 22,
};

export const FLIPPER_R = 8;

export const BUMPER = [
  { x: 150, y: 300, r: 26, score: 100 },
  { x: 330, y: 300, r: 26, score: 100 },
  { x: 240, y: 210, r: 30, score: 150 },
];

export const TARGET = {
  rows: 2,
  cols: 3,
  width: 44,
  height: 14,
  gap: 12,
  startX: 96,
  startY: 120,
  score: 250,
};

export const LAUNCH = { x: 420, y: 660, speed: 1150 };

export const LEVEL = { targets: 6, ballBonus: 500 };

export const LIVES = 3;

export const PALETTE = {
  bg: '#0b0d16',
  field: '#141a2e',
  wall: '#3b4a7a',
  ball: '#e8ecff',
  flipper: '#ff4d6d',
  bumper: '#ffd23f',
  target: '#4dd0e1',
  text: '#e8ecff',
};

export const FONT = '16px monospace';

export const PLAYER = { name: 'NEON', maxLives: LIVES };
