// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 14,
  pivotY: 640,
  leftX: 150,
  rightX: 330,
  restAngle: 0.5,
  activeAngle: -0.5,
  speed: 22,
};

export const FLIPPER_R = 8;

export const BUMPER = {
  radius: 26,
  kick: 420,
  points: 100,
  layout: [
    { x: 240, y: 250 },
    { x: 150, y: 360 },
    { x: 330, y: 360 },
  ],
};

export const TARGET = {
  width: 44,
  height: 14,
  points: 250,
  rows: [
    { y: 470, count: 3 },
    { y: 510, count: 3 },
  ],
};

export const LAUNCH = { x: 440, width: 24, speed: 900, topY: 120 };

export const LEVEL = { targetsPerLevel: 6, bonusPerLevel: 5000 };

export const LIVES = 3;

export const PALETTE = {
  bg: '#0b0d16',
  wall: '#1e2436',
  ball: '#e8ecff',
  flipper: '#ff3d7f',
  bumper: '#3dffb2',
  target: '#ffd23d',
  text: '#e8ecff',
  accent: '#7a5cff',
};

export const FONT = '16px monospace';

export const PLAYER = { name: 'NEON' };
