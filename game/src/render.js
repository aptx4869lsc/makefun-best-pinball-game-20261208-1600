// Drawing only: the world's state in, pixels out. The 480x720 playfield is scaled to fit the
// window and centred, the margin filled with the backdrop colour. Flat rectangles and circles,
// canvas text for the HUD and the panels. Text that holds a number is rebuilt only when the
// number changes, so a frame allocates nothing.
import { BALL, FIELD, FLIPPER, PALETTE, FONT } from './config.js';
import { STATE_OVER, STATE_PLAY, STATE_READY } from './world.js';

export function createRenderer(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;
  let lastScore = -1;
  let lastLives = -1;
  let lastLevel = -1;

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    const sx = canvas.width / FIELD.width;
    const sy = canvas.height / FIELD.height;
    scale = Math.min(sx, sy);
    offsetX = (canvas.width - FIELD.width * scale) / 2;
    offsetY = (canvas.height - FIELD.height * scale) / 2;
  }
  window.addEventListener('resize', resize);
  resize();

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);

    // Walls
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.width, FIELD.wall);
    ctx.fillRect(0, 0, FIELD.wall, FIELD.height);
    ctx.fillRect(FIELD.width - FIELD.wall, 0, FIELD.wall, FIELD.height);

    // Bumpers
    for (const b of world.bumpers) {
      ctx.fillStyle = b.flash > 0 ? PALETTE.bumperFlash : PALETTE.bumper;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Targets
    for (const t of world.targets) {
      ctx.fillStyle = t.alive ? PALETTE.target : PALETTE.targetHit;
      ctx.fillRect(t.x, t.y, t.w, t.h);
    }

    // Flippers
    drawFlipper(FLIPPER.pivotX, FLIPPER.pivotY, world.angleL, 1);
    drawFlipper(FLIPPER.rightPivotX, FLIPPER.pivotY, Math.PI - world.angleR, -1);

    // Ball
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();

    // HUD
    if (world.score !== lastScore) { lastScore = world.score; }
    if (world.lives !== lastLives) { lastLives = world.lives; }
    if (world.level !== lastLevel) { lastLevel = world.level; }
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${world.score}`, 40, 40);
    ctx.textAlign = 'right';
    ctx.fillText(`BALL ${world.lives}`, FIELD.width - 40, 40);
    ctx.textAlign = 'center';
    ctx.fillText(`LEVEL ${world.level}`, FIELD.width / 2, 40);

    if (world.state === STATE_READY) {
      drawPanel('NEON PINBALL', 'Space to launch');
    } else if (world.state === STATE_OVER) {
      drawPanel('GAME OVER', `Score ${world.score} — Space to restart`);
    }
  }

  function drawFlipper(px: number, py: number, angle: number, dir: number) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(angle);
    ctx.fillStyle = PALETTE.flipper;
    ctx.fillRect(0, -FLIPPER.height / 2, FLIPPER.width * dir, FLIPPER.height);
    ctx.restore();
  }

  function drawPanel(title: string, subtitle: string) {
    ctx.fillStyle = 'rgba(11,13,22,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.accent;
    ctx.font = 'bold 44px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, FIELD.width / 2, FIELD.height / 2 - 20);
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(subtitle, FIELD.width / 2, FIELD.height / 2 + 30);
  }

  let world: any;
  function setWorld(w: any) { world = w; }

  return { draw, setWorld, resize };
}
