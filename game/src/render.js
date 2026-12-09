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
  function fit() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = FIELD.width * scale;
    canvas.height = FIELD.height * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }
  window.addEventListener('resize', fit);
  fit();
  function draw(world, screen) {
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(FIELD.wall, FIELD.wall, FIELD.width - 2 * FIELD.wall, FIELD.height - 2 * FIELD.wall);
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
    ctx.fillStyle = PALETTE.flipper;
    for (const f of world.flippers) {
      ctx.save();
      ctx.translate(f.pivotX, f.pivotY);
      ctx.rotate(f.angle);
      ctx.fillRect(0, -f.height / 2, f.width, f.height);
      ctx.restore();
    }
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(`SCORE ${world.score}`, FIELD.wall + 8, FIELD.wall + 22);
    ctx.fillText(`LIVES ${world.lives}`, FIELD.width - FIELD.wall - 80, FIELD.wall + 22);
    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = PALETTE.accent;
      ctx.font = '32px monospace';
      ctx.fillText('NEON PINBALL', FIELD.width / 2 - 110, FIELD.height / 2);
      ctx.font = FONT;
      ctx.fillText('press space', FIELD.width / 2 - 50, FIELD.height / 2 + 40);
    }
    if (screen === SCREEN_OVER) {
      ctx.fillStyle = PALETTE.accent;
      ctx.font = '32px monospace';
      ctx.fillText('GAME OVER', FIELD.width / 2 - 90, FIELD.height / 2);
      ctx.font = FONT;
      ctx.fillText('press space', FIELD.width / 2 - 50, FIELD.height / 2 + 40);
    }
  }
  return { draw };
}
