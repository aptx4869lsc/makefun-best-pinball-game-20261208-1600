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

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  }
  window.addEventListener('resize', resize);
  resize();

  function tx(x) {
    return (canvas.width - FIELD.width * scale) / 2 + x * scale;
  }
  function ty(y) {
    return (canvas.height - FIELD.height * scale) / 2 + y * scale;
  }

  function drawPlayfield() {
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(tx(0), ty(0), FIELD.width * scale, FIELD.height * scale);
    ctx.strokeStyle = PALETTE.wall;
    ctx.lineWidth = 3 * scale;
    ctx.strokeRect(tx(FIELD.wall), ty(FIELD.wall), (FIELD.width - 2 * FIELD.wall) * scale, (FIELD.height - 2 * FIELD.wall) * scale);
  }

  function drawBall(b) {
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(tx(b.x), ty(b.y), BALL.radius * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFlipper(f) {
    ctx.save();
    ctx.translate(tx(f.x), ty(f.y));
    ctx.rotate(f.angle);
    ctx.fillStyle = PALETTE.flipper;
    ctx.fillRect(-FLIPPER.width * scale / 2, -FLIPPER.height * scale / 2, FLIPPER.width * scale, FLIPPER.height * scale);
    ctx.fillStyle = PALETTE.bg;
    ctx.beginPath();
    ctx.arc(0, 0, FLIPPER_R * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHUD(w) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText('SCORE ' + w.score, tx(FIELD.wall), ty(FIELD.wall - 8));
    ctx.fillText('BALL ' + w.ball + '/' + w.lives, tx(FIELD.width - 160), ty(FIELD.wall - 8));
  }

  function drawPanel(title, lines) {
    ctx.fillStyle = 'rgba(11,13,22,0.82)';
    ctx.fillRect(tx(0), ty(0), FIELD.width * scale, FIELD.height * scale);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = '28px "Courier New", monospace';
    ctx.fillText(title, tx(FIELD.width / 2), ty(260));
    ctx.font = FONT;
    ctx.fillStyle = PALETTE.dim;
    lines.forEach((line, i) => ctx.fillText(line, tx(FIELD.width / 2), ty(320 + i * 28)));
    ctx.textAlign = 'left';
  }

  return {
    draw(world, screen) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = PALETTE.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      drawPlayfield();
      world.bumpers.forEach(drawBumper);
      world.targets.forEach(drawTarget);
      drawFlipper(world.left);
      drawFlipper(world.right);
      if (world.ball) drawBall(world.ball);
      drawHUD(world);
      if (screen === SCREEN_TITLE) drawPanel('NEON PINBALL', ['Space to launch', 'Arrows to flip']);
      if (screen === SCREEN_OVER) drawPanel('GAME OVER', ['Space to restart']);
    },
  };

  function drawBumper(b) {
    ctx.fillStyle = PALETTE.bumper;
    ctx.beginPath();
    ctx.arc(tx(b.x), ty(b.y), b.r * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawTarget(t) {
    ctx.fillStyle = t.down ? PALETTE.wall : PALETTE.target;
    ctx.fillRect(tx(t.x), ty(t.y), t.w * scale, t.h * scale);
  }
}
