// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 14,
  pivotX: 96,
  pivotY: 640,
  restAngle: 0.5,
  activeAngle: -0.5,
  speed: 22,
};

export const FLIPPER_R = 96;

export const BUMPER = [
  { x: 150, y: 220, r: 26, power: 520 },
  { x: 330, y: 220, r: 26, power: 520 },
  { x: 240, y: 330, r: 30, power: 620 },
];

export const TARGET = { count: 6, w: 34, h: 12, y: 150, gap: 12 };

export const LAUNCH = { x: 420, y: 660, speed: 1250 };

export const LEVEL = { targetScore: 5000, bonusPerLevel: 2500 };

export const LIVES = 3;

export const PLAYER = { name: 'NEON' };

export const PALETTE = {
  bg: '#0b0d16',
  field: '#141a2e',
  wall: '#2b3550',
  ball: '#e8ecff',
  flipper: '#ff3d7f',
  bumper: '#39d0ff',
  target: '#ffd23f',
  text: '#e8ecff',
  accent: '#ff3d7f',
};

export const FONT = '16px monospace';
