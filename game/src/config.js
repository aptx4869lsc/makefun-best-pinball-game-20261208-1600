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
  activeAngle: -0.5,
  angularSpeed: 22,
};

export const FLIPPER_R = 6;

export const BUMPER = {
  radius: 22,
  kick: 520,
  count: 3,
  layout: [
    { x: 160, y: 300 },
    { x: 320, y: 300 },
    { x: 240, y: 220 },
  ],
};

export const TARGET = {
  width: 40,
  height: 14,
  count: 6,
  rowY: 380,
};

export const LAUNCH = { x: 420, width: 32, speed: 1100 };

export const LEVEL = { targetsToClear: 6, ballSpeedBonus: 40 };

export const LIVES = 3;

export const PALETTE = {
  bg: '#0b0d16',
  field: '#141a2e',
  wall: '#2b3550',
  ball: '#f5f7ff',
  flipper: '#ff4d6d',
  bumper: '#4dd2ff',
  target: '#ffd166',
  text: '#e8ecff',
};

export const FONT = '16px "Segoe UI", system-ui, sans-serif';

export const PLAYER = { name: 'YOU' };
