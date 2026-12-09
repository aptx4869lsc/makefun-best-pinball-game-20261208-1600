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

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  }
  window.addEventListener('resize', resize);
  resize();

  function draw(world, screen) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, (canvas.width - FIELD.width * scale) / 2, (canvas.height - FIELD.height * scale) / 2);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.width, FIELD.wall);
    ctx.fillRect(0, FIELD.height - FIELD.wall, FIELD.width, FIELD.wall);
    for (const b of world.bumpers) {
      ctx.fillStyle = PALETTE.bumper;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 26, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const t of world.targets) {
      ctx.fillStyle = t.hit ? '#3a3f55' : PALETTE.target;
      ctx.fillRect(t.x, t.y, 44, 12);
    }
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.flipper;
    drawFlipper(ctx, world.flippers.left, FLIPPER.leftX, FLIPPER.pivotY);
    drawFlipper(ctx, world.flippers.right, FLIPPER.rightX, FLIPPER.pivotY);
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(`${world.score}`, 40, 50);
    if (screen !== SCREEN_PLAY) {
      ctx.fillStyle = 'rgba(11,13,22,0.72)';
      ctx.fillRect(0, 260, FIELD.width, 200);
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'center';
      ctx.font = '28px "DejaVu Sans", sans-serif';
      ctx.fillText(screen === SCREEN_TITLE ? 'NEON PINBALL' : 'GAME OVER', FIELD.width / 2, 340);
      ctx.font = FONT;
      ctx.fillText('Space launches · arrows flip · P pauses', FIELD.width / 2, 380);
      ctx.textAlign = 'left';
    }
  }

  function drawFlipper(ctx, flipper, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(flipper.angle);
    ctx.fillRect(0, -7, 74, 14);
    ctx.restore();
  }

  return { draw };
}
