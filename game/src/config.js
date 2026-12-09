// Every tuning number and colour in one place. The playfield is a fixed 480x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 480, height: 720, wall: 24, drainY: 700 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BALL = { radius: 9, gravity: 1500, restitution: 0.82, friction: 0.995, maxSpeed: 1400 };

export const FLIPPER = {
  width: 92,
  height: 16,
  pivotX: 120,
  pivotY: 640,
  restAngle: 0.5,
  activeAngle: -0.5,
  speed: 24,
};

export const BUMPER = {
  radius: 22,
  restitution: 1.1,
  positions: [
    { x: 150, y: 300 },
    { x: 330, y: 300 },
    { x: 240, y: 220 },
  ],
};

export const TARGET = {
  width: 40,
  height: 12,
  count: 6,
  y: 180,
};

export const LAUNCH = { speed: 900, width: 40, x: 440 };

export const LEVEL = { targetsToClear: 6, ballSpeedBonus: 0 };

export const LIVES = 3;

export const PLAYER = { name: 'PLAYER' };

export const PALETTE = {
  background: '#0b0d16',
  wall: '#2a2f45',
  ball: '#f4f6ff',
  flipper: '#ff4d6d',
  bumper: '#4dd2ff',
  target: '#ffd24d',
  text: '#f4f6ff',
};

export const FONT = '16px monospace';
