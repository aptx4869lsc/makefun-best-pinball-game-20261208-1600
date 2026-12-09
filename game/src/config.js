// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 14,
  length: 74,
  pivotY: 640,
  leftX: 150,
  rightX: 330,
  restAngle: 0.45,
  activeAngle: -0.55,
  speed: 22,
};

export const BUMPER = {
  radius: 26,
  power: 520,
  restitution: 1.15,
  points: 100,
  layout: [
    { x: 160, y: 300 },
    { x: 320, y: 300 },
    { x: 240, y: 220 },
  ],
};

export const TARGET = {
  width: 44,
  height: 12,
  count: 6,
  points: 250,
  resetY: 180,
};

export const LAUNCH = { speed: 1150, x: 420, y: 660 };

export const LEVEL = { targetsToClear: 6, ballSpeedBonus: 0.02 };

export const PLAYER = { lives: 3, startScore: 0 };

export const PALETTE = {
  bg: '#0b0d16',
  field: '#141a2e',
  wall: '#2b3554',
  ball: '#e8ecff',
  flipper: '#ff4d8d',
  bumper: '#41d6ff',
  target: '#ffd23f',
  text: '#f2f5ff',
};

export const FONT = '16px "DejaVu Sans", sans-serif';
