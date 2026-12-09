// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 14,
  pivotX: 120,
  pivotY: 640,
  restAngle: 0.5,
  activeAngle: -0.5,
  speed: 22,
};

export const FLIPPER_R = 92;

export const BUMPER = [
  { x: 160, y: 300, r: 26 },
  { x: 320, y: 300, r: 26 },
  { x: 240, y: 220, r: 30 },
];

export const TARGET = { x: 120, y: 160, w: 240, h: 18, count: 6 };

export const LAUNCH = { x: 440, y: 660, speed: 900 };

export const LEVEL = { targetsToClear: 6, balls: 3 };

export const LIVES = 3;

export const PLAYER = { name: 'PLAYER' };

export const PALETTE = {
  bg: '#0b0d16',
  field: '#141a2e',
  wall: '#2a3354',
  ball: '#e8ecff',
  flipper: '#ff4d6d',
  bumper: '#4dd0ff',
  target: '#ffd166',
  text: '#e8ecff',
};

export const FONT = '16px monospace';
