// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 16,
  gap: 150,
  restAngle: 0.55,
  activeAngle: -0.55,
  speed: 22,
  y: 640,
};

export const BUMPER = {
  radius: 26,
  restitution: 1.15,
  kick: 380,
  points: 100,
  layout: [
    { x: 150, y: 300 },
    { x: 330, y: 300 },
    { x: 240, y: 210 },
  ],
};

export const TARGET = {
  width: 40,
  height: 14,
  points: 250,
  rows: 2,
  cols: 3,
  topY: 120,
};

export const LAUNCH = { x: 420, width: 32, speed: 1150 };

export const LEVEL = { targetsToClear: 6, ballSpeedFloor: 260 };
export const LIVES = 3;

export const PALETTE = {
  backdrop: '#0b0d16',
  field: '#141a2b',
  wall: '#3b4a6b',
  ball: '#f4f7ff',
  flipper: '#ff5470',
  bumper: '#ffd166',
  bumperHot: '#ff7b54',
  target: '#4cc9f0',
  targetDown: '#2a2f45',
  text: '#e8ecf8',
  dim: '#8b93ad',
};

export const FONT = 'bold 18px ui-monospace, monospace';
