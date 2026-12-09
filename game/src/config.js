// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 14,
  gap: 150,
  pivotY: 640,
  restAngle: 0.5,
  activeAngle: -0.45,
  speed: 22,
};

export const BUMPER = {
  radius: 26,
  kick: 520,
  points: 100,
  layout: [
    { x: 160, y: 300 },
    { x: 320, y: 300 },
    { x: 240, y: 210 },
  ],
};

export const TARGET = {
  width: 44,
  height: 14,
  rows: 2,
  cols: 3,
  points: 250,
  resetY: 180,
};

export const LAUNCH = { x: 440, width: 28, speed: 1100 };

export const LEVEL = { targetsPerLevel: 6, timeBonus: 30 };

export const PLAYER = { lives: 3, name: 'P1' };

export const PALETTE = {
  bg: '#0b0d16',
  field: '#141a2e',
  wall: '#3a4a7a',
  ball: '#e8ecff',
  flipper: '#ff4d6d',
  bumper: '#4dd2ff',
  target: '#ffd24d',
  text: '#e8ecff',
  accent: '#7a5cff',
};

export const FONT = 'bold 18px "Courier New", monospace';
