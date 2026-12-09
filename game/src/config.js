// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 14,
  leftX: 132,
  rightX: 348,
  pivotY: 640,
  restAngle: 0.42,
  activeAngle: -0.62,
  speed: 22,
};

export const BUMPER = {
  radius: 26,
  points: 100,
  kick: 420,
  positions: [
    { x: 170, y: 250 },
    { x: 310, y: 250 },
    { x: 240, y: 170 },
  ],
};

export const TARGET = {
  width: 44,
  height: 14,
  points: 250,
  rows: [
    [96, 380], [164, 380], [232, 380], [300, 380], [368, 380], [436, 380],
  ],
};

export const LAUNCH = { x: 240, width: 56, speed: 1150 };

export const LEVEL = { targetsPerLevel: 6, bonusPerLevel: 5000 };

export const PLAYER = { lives: 3, startScore: 0 };

export const PALETTE = {
  backdrop: '#0b0d16',
  field: '#141a2e',
  wall: '#3b4470',
  ball: '#f4f7ff',
  flipper: '#ff3d81',
  bumper: '#22d3ee',
  target: '#a3e635',
  text: '#e8ecff',
};

export const FONT = 'bold 18px "Segoe UI", system-ui, sans-serif';
