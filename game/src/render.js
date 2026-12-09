// Drawing only: the world's state in, pixels out. The 480x720 playfield is scaled to fit
// the window and centred, the margin filled with the backdrop colour. Flat rectangles and
// circles, canvas text for the HUD and the panels.
import { BALL, FIELD, FLIPPER, PALETTE, FONT } from './config.js';
import { STATE_OVER, STATE_PLAY, STATE_READY } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    offsetX = (canvas.width - FIELD.width * scale) / 2;
    offsetY = (canvas.height - FIELD.height * scale) / 2;
  }
  window.addEventListener('resize', resize);
  resize();

  function tx(x) { return offsetX + x * scale; }
  function ty(y) { return offsetY + y * scale; }

  function draw(world, screen) {
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.wall, FIELD.height);
    ctx.fillRect(FIELD.width - FIELD.wall, 0, FIELD.wall, FIELD.height);
    ctx.fillRect(0, 0, FIELD.width, FIELD.wall);

    for (const b of world.bumpers) {
      ctx.fillStyle = PALETTE.bumper;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const t of world.targets) {
      ctx.fillStyle = t.hit ? PALETTE.accent : PALETTE.target;
      ctx.fillRect(t.x, t.y, t.width, t.height);
    }

    for (const f of world.flippers) {
      ctx.save();
      ctx.translate(f.pivotX, f.pivotY);
      ctx.rotate(f.angle);
      ctx.fillStyle = PALETTE.flipper;
      ctx.fillRect(-FLIPPER.width / 2, -FLIPPER.height / 2, FLIPPER.width, FLIPPER.height);
      ctx.restore();
    }

    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(`${world.score}`, 40, 50);
    ctx.fillText(`LIVES ${world.lives}`, 40, 78);
    ctx.fillText(`LEVEL ${world.level}`, 360, 50);

    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = 'rgba(11,13,22,0.7)';
      ctx.fillRect(60, 280, 360, 160);
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'center';
      ctx.fillText('NEON PINBALL', 240, 340);
      ctx.font = '14px monospace';
      ctx.fillText('SPACE to launch', 240, 380);
      ctx.fillText('Arrows to flip', 240, 404);
      ctx.textAlign = 'left';
    } else if (screen === SCREEN_OVER) {
      ctx.fillStyle = 'rgba(11,13,22,0.7)';
      ctx.fillRect(60, 280, 360, 160);
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', 240, 340);
      ctx.font = '14px monospace';
      ctx.fillText(`Final score ${world.score}`, 240, 380);
      ctx.fillText('SPACE to restart', 240, 404);
      ctx.textAlign = 'left';
    }
    ctx.restore();
  }

  return { draw };
}
