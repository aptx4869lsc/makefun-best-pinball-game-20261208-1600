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
  restAngle: 0.55,
  activeAngle: -0.55,
  angularSpeed: 22,
};

export const FLIPPER_R = 6;

export const BUMPER = {
  radius: 22,
  restitution: 1.15,
  points: 100,
  layout: [
    { x: 240, y: 260 },
    { x: 150, y: 360 },
    { x: 330, y: 360 },
  ],
};

export const TARGET = {
  width: 44,
  height: 14,
  count: 6,
  y: 180,
  points: 500,
};

export const LAUNCH = { speed: 1150, x: 420, y: 690 };

export const LEVEL = { targetsToClear: 6, ballSpeedBonus: 0.04 };

export const LIVES = 3;

export const PLAYER = { name: 'NEON' };

export const PALETTE = {
  bg: '#0b0d16',
  field: '#141a2b',
  wall: '#2b3550',
  ball: '#e8f4ff',
  flipper: '#ff4d6d',
  bumper: '#ffd166',
  target: '#06d6a0',
  text: '#e8f4ff',
  dim: '#8b98b8',
};

export const FONT = '16px "Courier New", monospace';
