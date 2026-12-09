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
  pivotY: 660,
  restAngle: 0.5,
  activeAngle: -0.5,
  speed: 22,
};

export const FLIPPER_R = {
  width: 92,
  height: 14,
  pivotX: 350,
  pivotY: 660,
  restAngle: Math.PI - 0.5,
  activeAngle: Math.PI + 0.5,
  speed: 22,
};

export const BUMPER = {
  radius: 26,
  restitution: 1.15,
  points: 100,
  positions: [
    { x: 160, y: 300 },
    { x: 320, y: 300 },
    { x: 240, y: 220 },
  ],
};

export const TARGET = {
  width: 40,
  height: 12,
  points: 250,
  positions: [
    { x: 90, y: 420 },
    { x: 150, y: 420 },
    { x: 210, y: 420 },
    { x: 270, y: 420 },
    { x: 330, y: 420 },
    { x: 390, y: 420 },
  ],
};

export const LAUNCH = { speed: 1100, width: 40 };

export const LEVEL = { targetsToClear: 6, ballSpeedBonus: 1.05 };

export const LIVES = 3;

export const PALETTE = {
  bg: '#0b0d16',
  field: '#141a2e',
  wall: '#2a3354',
  ball: '#e8ecff',
  flipper: '#ff4d6d',
  flipperR: '#4dd2ff',
  bumper: '#ffd166',
  target: '#06d6a0',
  targetHit: '#073b4c',
  text: '#e8ecff',
  accent: '#ff4d6d',
};

export const FONT = '16px monospace';

export const PLAYER = { name: 'YOU', score: 0, lives: LIVES };
