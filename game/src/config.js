// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 14,
  pivotLeft: { x: 150, y: 640 },
  pivotRight: { x: 330, y: 640 },
  restAngle: 0.5,
  activeAngle: -0.5,
  speed: 24,
};

export const BUMPER = [
  { x: 150, y: 300, radius: 26, score: 100 },
  { x: 240, y: 240, radius: 30, score: 150 },
  { x: 330, y: 300, radius: 26, score: 100 },
];

export const TARGET = { count: 6, width: 40, height: 12, y: 420, score: 250 };

export const LAUNCH = { x: 440, y: 660, speed: 1100 };

export const LEVEL = { targetScore: 3000, drainLoss: 1 };

export const PLAYER = { lives: 3 };

export const PALETTE = {
  field: '#0b0d16',
  wall: '#1e2a4a',
  ball: '#e8f4ff',
  flipper: '#ff3d7f',
  bumper: '#3dffc1',
  target: '#ffd23d',
  text: '#e8f4ff',
};

export const FONT = 'bold 18px monospace';
