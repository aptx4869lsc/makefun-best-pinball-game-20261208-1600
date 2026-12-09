// Drawing only: the world's state in, pixels out. The 480x720 playfield is scaled to fit
// the window and centred, the margin filled with the backdrop colour. Flat rectangles and
// circles, canvas text for the HUD and the panels.
import { BALL, FIELD, FLIPPER, FLIPPER_R, PALETTE, FONT } from './config.js';
import { STATE_OVER, STATE_PLAY, STATE_READY } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offX = 0;
  let offY = 0;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    offX = (canvas.width - FIELD.width * scale) / 2;
    offY = (canvas.height - FIELD.height * scale) / 2;
  }
  window.addEventListener('resize', resize);
  resize();

  function tx(x) { return offX + x * scale; }
  function ty(y) { return offY + y * scale; }

  function draw(world, screen) {
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(offX, offY);
    ctx.scale(scale, scale);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.strokeStyle = PALETTE.wall;
    ctx.lineWidth = FIELD.wall;
    ctx.strokeRect(FIELD.wall / 2, FIELD.wall / 2, FIELD.width - FIELD.wall, FIELD.height - FIELD.wall);
    for (const b of world.bumpers) {
      ctx.fillStyle = PALETTE.bumper;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const t of world.targets) {
      if (!t.alive) continue;
      ctx.fillStyle = PALETTE.target;
      ctx.fillRect(t.x, t.y, t.w, t.h);
    }
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();
    drawFlipper(world.leftFlipper);
    drawFlipper(world.rightFlipper);
    ctx.restore();
    drawHud(world, screen);
  }

  function drawFlipper(f) {
    ctx.save();
    ctx.translate(f.pivotX, f.pivotY);
    ctx.rotate(f.angle);
    ctx.fillStyle = PALETTE.flipper;
    ctx.fillRect(0, -FLIPPER.height / 2, FLIPPER.width, FLIPPER.height);
    ctx.beginPath();
    ctx.arc(0, 0, FLIPPER_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHud(world, screen) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(`SCORE ${world.score}`, 16, 28);
    ctx.fillText(`LIVES ${world.lives}`, FIELD.width * scale - 110, 28);
    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = PALETTE.bg;
      ctx.fillRect(offX + 60, offY + 300, FIELD.width - 120, 120);
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'center';
      ctx.fillText('NEON PINBALL', canvas.width / 2, offY + 350);
      ctx.fillText('press SPACE to launch', canvas.width / 2, offY + 380);
      ctx.textAlign = 'left';
    }
    if (screen === SCREEN_OVER) {
      ctx.fillStyle = PALETTE.bg;
      ctx.fillRect(offX + 60, offY + 300, FIELD.width - 120, 120);
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', canvas.width / 2, offY + 350);
      ctx.fillText('press SPACE to retry', canvas.width / 2, offY + 380);
      ctx.textAlign = 'left';
    }
  }

  return { draw };
}
