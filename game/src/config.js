// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 16,
  pivotX: 150,
  pivotY: 640,
  rightPivotX: 330,
  restAngle: 0.5,
  activeAngle: -0.5,
  speed: 24,
  restitution: 1.05,
};

export const BUMPER = {
  radius: 22,
  restitution: 1.15,
  flashMs: 220,
};

export const TARGET = { width: 44, height: 14, restitution: 0.6 };

export const LAUNCH = { x: 456, topY: 120, speed: 900 };

export const LEVEL = { targetsToClear: 6, ballSpeedScale: 1.06 };

export const LIVES = 3;

export const PALETTE = {
  bg: '#0b0d16',
  wall: '#2b3350',
  ball: '#f4f6ff',
  flipper: '#ff3d7f',
  flipperActive: '#ffd23f',
  bumper: '#3ddc97',
  bumperFlash: '#a8ffe0',
  target: '#7c5cff',
  targetHit: '#b49bff',
  text: '#e8ecff',
  accent: '#ff3d7f',
};

export const FONT = 'bold 18px "Segoe UI", system-ui, sans-serif';
