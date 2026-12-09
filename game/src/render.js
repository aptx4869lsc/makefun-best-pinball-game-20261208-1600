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

  function drawScreen(screen, world) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, offX, offY);
    drawField(world);
    if (screen === SCREEN_TITLE) drawTitle();
    else if (screen === SCREEN_OVER) drawOver(world);
    else drawHUD(world);
  }

  function drawField(world) {
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#12141f';
    ctx.fillRect(FIELD.wall, FIELD.wall, FIELD.width - 2 * FIELD.wall, FIELD.height - 2 * FIELD.wall);
    for (const b of world.bumpers) {
      ctx.fillStyle = PALETTE.bumper;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const t of world.targets) {
      if (!t.down) {
        ctx.fillStyle = PALETTE.target;
        ctx.fillRect(t.x, t.y, t.width, t.height);
      }
    }
    for (const f of world.flippers) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.angle);
      ctx.fillStyle = PALETTE.flipper;
      ctx.fillRect(-f.width / 2, -f.height / 2, f.width, f.height);
      ctx.restore();
    }
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHUD(world) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(`score ${world.score}`, 40, 60);
    ctx.fillText(`lives ${world.lives}`, 40, 84);
    ctx.fillText(`level ${world.level}`, 360, 60);
  }

  function drawTitle() {
    ctx.fillStyle = PALETTE.text;
    ctx.font = '32px ui-monospace, monospace';
    ctx.fillText('NEON PINBALL', 90, 340);
    ctx.font = FONT;
    ctx.fillText('Space / tap to launch', 120, 390);
    ctx.fillText('Arrows or A/D to flip', 120, 414);
  }

  function drawOver(world) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = '32px ui-monospace, monospace';
    ctx.fillText('GAME OVER', 140, 340);
    ctx.font = FONT;
    ctx.fillText(`final score ${world.score}`, 130, 390);
    ctx.fillText('tap to play again', 140, 414);
  }

  return { draw: drawScreen };
}
