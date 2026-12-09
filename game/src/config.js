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
  restAngle: 0.55,
  activeAngle: -0.55,
  angularSpeed: 22,
};

export const FLIPPER_R = 130;

export const BUMPER = {
  radius: 22,
  restitution: 1.15,
  impulse: 260,
  positions: [
    { x: 160, y: 300 },
    { x: 320, y: 300 },
    { x: 240, y: 220 },
  ],
};

export const TARGET = {
  width: 40,
  height: 14,
  count: 6,
  y: 180,
  resetOnClear: true,
};

export const LAUNCH = { speed: 900, x: 420, y: 660 };

export const LEVEL = { targetsPerLevel: 6, speedFactor: 1.08 };

export const LIVES = 3;

export const PLAYER = { name: 'NEON', maxLives: LIVES };

export const PALETTE = {
  bg: '#0b0d16',
  field: '#141a2e',
  wall: '#2c3550',
  ball: '#e8ecff',
  flipper: '#41d6ff',
  bumper: '#ff3d7f',
  target: '#ffd23f',
  targetHit: '#3ddc84',
  text: '#e8ecff',
  accent: '#ff3d7f',
};

export const FONT = 'bold 18px monospace';
