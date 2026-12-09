// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 14,
  pivotX: 130,
  pivotY: 640,
  restAngle: 0.5,
  activeAngle: -0.5,
  angularSpeed: 22,
};

export const FLIPPER_R = 92;

export const BUMPER = [
  { x: 150, y: 300, r: 26, score: 100 },
  { x: 330, y: 300, r: 26, score: 100 },
  { x: 240, y: 220, r: 30, score: 150 },
];

export const TARGET = {
  count: 6,
  width: 40,
  height: 12,
  y: 420,
  score: 250,
};

export const LAUNCH = { x: 240, y: 660, speed: 1100 };

export const LEVEL = { targetScore: 3000, drainPenalty: 500 };

export const LIVES = 3;

export const PLAYER = { startX: 240, startY: 660 };

export const PALETTE = {
  bg: '#0b0d16',
  field: '#141a2e',
  wall: '#2c3550',
  ball: '#e8ecff',
  flipper: '#ff4d6d',
  bumper: '#4dd0ff',
  target: '#ffd166',
  text: '#f5f7ff',
};

export const FONT = '16px monospace';
