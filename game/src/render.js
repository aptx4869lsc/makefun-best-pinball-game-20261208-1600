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
  let ox = 0;
  let oy = 0;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    ox = (canvas.width - FIELD.width * scale) / 2;
    oy = (canvas.height - FIELD.height * scale) / 2;
  }
  window.addEventListener('resize', resize);
  resize();

  function tx(x) {
    return ox + x * scale;
  }
  function ty(y) {
    return oy + y * scale;
  }

  function draw(world, screen) {
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#12182b';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.strokeStyle = PALETTE.wall;
    ctx.lineWidth = FIELD.wall;
    ctx.strokeRect(FIELD.wall / 2, FIELD.wall / 2, FIELD.width - FIELD.wall, FIELD.height - FIELD.wall);
    for (const b of world.bumpers) {
      ctx.fillStyle = PALETTE.bumper;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 26, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const t of world.targets) {
      ctx.fillStyle = t.done ? PALETTE.targetDone : PALETTE.target;
      ctx.fillRect(t.x, t.y, 44, 14);
    }
    for (const f of world.flippers) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.angle);
      ctx.fillStyle = PALETTE.flipper;
      ctx.fillRect(-6, -FLIPPER.height / 2, FLIPPER.width + 6, FLIPPER.height);
      ctx.restore();
    }
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(`score ${world.score}`, 16, 28);
    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = PALETTE.accent;
      ctx.font = 'bold 40px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('NEON PINBALL', canvas.width / 2, canvas.height / 2 - 20);
      ctx.font = FONT;
      ctx.fillText('Space to launch', canvas.width / 2, canvas.height / 2 + 30);
      ctx.textAlign = 'left';
    } else if (screen === SCREEN_OVER) {
      ctx.fillStyle = PALETTE.accent;
      ctx.font = 'bold 40px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);
      ctx.textAlign = 'left';
    }
  }

  return { draw };
}
