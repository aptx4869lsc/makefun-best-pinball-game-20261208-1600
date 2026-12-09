// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 16,
  pivotLeft: { x: 120, y: 640 },
  pivotRight: { x: 360, y: 640 },
  restAngle: 0.5,
  activeAngle: -0.5,
  flipSpeed: 18,
};

export const BUMPER = [
  { x: 160, y: 300, radius: 26, score: 100 },
  { x: 320, y: 300, radius: 26, score: 100 },
  { x: 240, y: 220, radius: 30, score: 150 },
];

export const TARGET = {
  count: 6,
  width: 40,
  height: 12,
  y: 420,
  startX: 120,
  gap: 8,
  score: 500,
};

export const LAUNCH = { x: 440, width: 28, speed: 1100 };

export const LEVEL = { targetScore: 3000, balls: 3 };

export const PLAYER = { name: 'PLAYER' };

export const PALETTE = {
  bg: '#0b0d16',
  field: '#141a2e',
  wall: '#2a3354',
  ball: '#e8ecff',
  flipper: '#ff4d6d',
  bumper: '#4dd4ff',
  target: '#ffd24d',
  text: '#e8ecff',
  accent: '#ff4d6d',
};

export const FONT = '16px monospace';
