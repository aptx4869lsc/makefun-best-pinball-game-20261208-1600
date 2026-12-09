// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 14,
  pivotLeft: { x: 130, y: 640 },
  pivotRight: { x: 350, y: 640 },
  restAngle: 0.5,
  activeAngle: -0.5,
  speed: 22,
};

export const FLIPPER_R = 7;

export const BUMPER = {
  radius: 22,
  restitution: 1.15,
  points: 100,
  layout: [
    { x: 160, y: 300 },
    { x: 320, y: 300 },
    { x: 240, y: 220 },
  ],
};

export const TARGET = {
  width: 40,
  height: 12,
  points: 250,
  rows: [
    { y: 420, count: 3 },
    { y: 460, count: 3 },
  ],
};

export const LAUNCH = { speed: 1150, x: 240, width: 60 };

export const LEVEL = { targetsToClear: 6, ballBonus: 5000 };

export const LIVES = 3;

export const PLAYER = { start: 0, maxBalls: 3 };

export const PALETTE = {
  backdrop: '#0b0d16',
  field: '#141a2e',
  wall: '#2b3a5e',
  ball: '#f4f6ff',
  flipper: '#ff4d8d',
  bumper: '#41d6ff',
  target: '#ffd23f',
  text: '#e8ecff',
};

export const FONT = '16px "Segoe UI", system-ui, sans-serif';
