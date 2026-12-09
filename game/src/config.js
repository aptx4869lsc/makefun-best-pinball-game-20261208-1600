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

export const FLIPPER_R = 130;

export const BUMPER = [
  { x: 150, y: 300, r: 26, power: 520 },
  { x: 330, y: 300, r: 26, power: 520 },
  { x: 240, y: 220, r: 30, power: 640 },
];

export const TARGET = { count: 6, width: 44, height: 12, y: 420 };

export const LAUNCH = { x: 430, y: 660, power: 1250 };

export const LEVEL = { targetsToClear: 6, bonusPerTarget: 500 };

export const PLAYER = { lives: 3, startScore: 0 };

export const LIVES = 3;

export const PALETTE = {
  bg: '#0b0d16',
  wall: '#2a2f45',
  ball: '#f4f6ff',
  flipper: '#ff3d7f',
  bumper: '#3df0c0',
  target: '#ffd23d',
  text: '#e8ecff',
};

export const FONT = '16px monospace';
