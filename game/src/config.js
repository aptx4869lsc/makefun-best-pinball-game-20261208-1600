// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 18,
  pivotY: 640,
  leftX: 150,
  rightX: 330,
  restAngle: 0.5,
  activeAngle: -0.45,
  angularSpeed: 22,
};

export const FLIPPER_R = 6;

export const BUMPER = {
  radius: 22,
  kick: 420,
  points: 100,
  layout: [
    { x: 240, y: 250 },
    { x: 150, y: 360 },
    { x: 330, y: 360 },
  ],
};

export const TARGET = {
  width: 44,
  height: 14,
  points: 250,
  rows: 2,
  cols: 3,
  y: 470,
};

export const LAUNCH = { speed: 1150, x: 420, width: 40 };

export const LEVEL = { targetsToClear: 6, ballBonus: 5000 };

export const LIVES = 3;

export const PLAYER = { name: 'PLAYER' };

export const PALETTE = {
  backdrop: '#0b0d16',
  field: '#141a2e',
  wall: '#2b3350',
  ball: '#e8ecff',
  flipper: '#ff4d6d',
  bumper: '#41d6ff',
  target: '#ffd166',
  text: '#f4f6ff',
  dim: '#8b93b8',
};

export const FONT = 'bold 18px "Courier New", monospace';
