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
  restAngle: 0.45,
  activeAngle: -0.55,
  speed: 22,
};

export const FLIPPER_R = 92;

export const BUMPER = {
  radius: 26,
  kick: 380,
  points: 100,
  layout: [
    { x: 150, y: 300 },
    { x: 330, y: 300 },
    { x: 240, y: 210 },
  ],
};

export const TARGET = {
  width: 44,
  height: 14,
  count: 6,
  points: 250,
  resetY: 180,
};

export const LAUNCH = { x: 430, y: 660, speed: 1250 };

export const LEVEL = { targetsToClear: 6, ballSpeedBonus: 1.05 };
export const LIVES = 3;

export const PALETTE = {
  bg: '#0b0d16',
  wall: '#1d2233',
  ball: '#f4f6ff',
  flipper: '#ff3d7f',
  bumper: '#41d6ff',
  target: '#ffd23f',
  text: '#e8ecff',
};

export const FONT = '16px "Segoe UI", system-ui, sans-serif';

export const PLAYER = { name: 'PLAYER' };
