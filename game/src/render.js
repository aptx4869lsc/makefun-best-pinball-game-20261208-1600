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

  function draw(world, screen) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.width, FIELD.wall);
    ctx.fillRect(0, FIELD.height - FIELD.wall, FIELD.width, FIELD.wall);
    ctx.fillRect(0, 0, FIELD.wall, FIELD.height);
    ctx.fillRect(FIELD.width - FIELD.wall, 0, FIELD.wall, FIELD.height);
    for (const b of BUMPER) {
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
    ctx.fillStyle = PALETTE.flipper;
    drawFlipper(world.flippers.left, true);
    drawFlipper(world.flippers.right, false);
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(`SCORE ${world.score}`, 12, 24);
    ctx.fillText(`BALLS ${world.balls}`, canvas.width - 100, 24);
    if (screen !== SCREEN_PLAY) {
      ctx.fillStyle = 'rgba(11,13,22,0.7)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = PALETTE.accent;
      ctx.font = '32px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(screen === SCREEN_TITLE ? 'NEON PINBALL' : 'GAME OVER', canvas.width / 2, canvas.height / 2);
      ctx.font = FONT;
      ctx.fillStyle = PALETTE.text;
      ctx.fillText('press SPACE to start', canvas.width / 2, canvas.height / 2 + 40);
      ctx.textAlign = 'left';
    }
  }

  function drawFlipper(flipper, left) {
    ctx.save();
    ctx.translate(left ? FLIPPER.pivotLeft.x : FLIPPER.pivotRight.x, FLIPPER.pivotLeft.y);
    ctx.rotate(left ? flipper.angle : -flipper.angle);
    ctx.fillRect(0, -FLIPPER.height / 2, FLIPPER.width, FLIPPER.height);
    ctx.restore();
  }

  return { draw };
}
