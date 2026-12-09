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
  restAngle: 0.42,
  activeAngle: -0.62,
  speed: 22,
};

export const BUMPER = [
  { x: 150, y: 300, r: 26, score: 100 },
  { x: 330, y: 300, r: 26, score: 100 },
  { x: 240, y: 210, r: 30, score: 150 },
];

export const TARGET = { count: 6, y: 120, w: 40, h: 14, score: 250 };

export const LAUNCH = { x: 240, y: 690, speed: 1150, tolerance: 26 };

export const LEVEL = { targetsToClear: 6, balls: 3, levelBonus: 5000 };

export const PLAYER = { name: 'NEON', lives: 3 };

export const PALETTE = {
  backdrop: '#0b0d16',
  field: '#141a2e',
  wall: '#3b4a7a',
  ball: '#e8ecff',
  flipper: '#ff4d6d',
  bumper: '#41d6a8',
  target: '#ffd166',
  text: '#f5f7ff',
};

export const FONT = 'bold 18px monospace';
