// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 14,
  radius: 7,
  pivotL: { x: 132, y: 640 },
  pivotR: { x: 348, y: 640 },
  restAngle: 0.42,
  activeAngle: -0.62,
  speed: 22,
  cooldown: 0.06,
};

export const FLIPPER_R = FLIPPER.radius;

export const BUMPER = {
  radius: 26,
  power: 520,
  restitution: 1.05,
  positions: [
    { x: 240, y: 250 },
    { x: 150, y: 360 },
    { x: 330, y: 360 },
  ],
};

export const TARGET = {
  width: 44,
  height: 14,
  count: 6,
  y: 180,
  resetY: 120,
};

export const LAUNCH = { x: 420, y: 640, speed: 1150, angle: -1.32 };

export const LEVEL = { targetsToClear: 6, bonusPerTarget: 5000, clearBonus: 50000 };

export const PLAYER = { lives: 3, startScore: 0 };

export const LIVES = PLAYER.lives;

export const PALETTE = {
  backdrop: '#0b0d16',
  field: '#141a2e',
  wall: '#2b3554',
  ball: '#e8ecff',
  flipper: '#ff3d7f',
  bumper: '#ffd23f',
  bumperHot: '#ff6b35',
  target: '#3ddc97',
  targetDown: '#1f6f4f',
  text: '#e8ecff',
  dim: '#8b93b8',
};

export const FONT = '16px "Courier New", monospace';
