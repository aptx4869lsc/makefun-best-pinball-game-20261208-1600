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
  restAngle: 0.45,
  activeAngle: -0.55,
  speed: 28,
};

export const FLIPPER_R = 130;

export const LAUNCH = { power: 1150, holdTime: 0.6 };

export const LEVEL = { targets: 6, targetRows: 2, targetCols: 3 };

export const LIVES = 3;

export const PLAYER = { name: 'NEON', score: 0, lives: LIVES };

export const BUMPER = [
  { x: 150, y: 300, r: 26, score: 100 },
  { x: 330, y: 300, r: 26, score: 100 },
  { x: 240, y: 220, r: 30, score: 150 },
];

export const TARGET = {
  width: 40,
  height: 14,
  gap: 8,
  startY: 380,
  resetScore: 500,
};

export const PALETTE = {
  bg: '#0b0d16',
  field: '#141a2e',
  wall: '#2a3350',
  ball: '#e8ecff',
  flipper: '#ff3d7f',
  bumper: '#00e5ff',
  target: '#ffd23f',
  text: '#e8ecff',
  accent: '#ff3d7f',
};

export const FONT = 'bold 18px monospace';
