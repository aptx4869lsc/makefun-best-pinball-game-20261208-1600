// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 16,
  pivotX: 0,
  pivotY: 0,
  restAngle: 0.5,
  activeAngle: -0.45,
  angularSpeed: 22,
  tipRadius: 14,
};

export const FLIPPER_R = 14;

export const BUMPER = {
  radius: 26,
  kick: 520,
  points: 100,
  positions: [
    { x: 150, y: 250 },
    { x: 330, y: 250 },
    { x: 240, y: 170 },
  ],
};

export const TARGET = {
  width: 44,
  height: 14,
  points: 250,
  rows: [
    { y: 420, count: 3 },
    { y: 470, count: 3 },
  ],
};

export const LAUNCH = { x: 420, y: 660, speed: 1250, width: 40 };

export const LEVEL = { targetsToClear: 6, ballBonus: 1000 };

export const LIVES = 3;

export const PALETTE = {
  field: '#0b0d16',
  wall: '#2b3350',
  ball: '#e8ecff',
  flipper: '#ff3d81',
  bumper: '#ffd23f',
  target: '#3ddc97',
  targetDone: '#1d6b52',
  text: '#e8ecff',
  accent: '#7c5cff',
};

export const FONT = 'bold 18px ui-monospace, monospace';
