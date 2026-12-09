// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 18,
  pivotX: 130,
  pivotY: 640,
  restAngle: 0.55,
  activeAngle: -0.55,
  speed: 28,
};

export const FLIPPER_R = 130;

export const BUMPER = {
  radius: 26,
  restitution: 1.15,
  kick: 360,
  points: 100,
};

export const TARGET = {
  width: 40,
  height: 14,
  points: 250,
};

export const LAUNCH = { speed: 900, x: 420, y: 680 };

export const LEVEL = { targets: 6, bonus: 5000 };

export const LIVES = 3;

export const PLAYER = { name: 'PLAYER' };

export const PALETTE = {
  bg: '#0b0d16',
  field: '#141a2e',
  wall: '#3a4a7a',
  ball: '#e8ecff',
  flipper: '#ff4d6d',
  bumper: '#ffd166',
  target: '#06d6a0',
  text: '#e8ecff',
  accent: '#ff4d6d',
};

export const FONT = 'bold 18px monospace';
