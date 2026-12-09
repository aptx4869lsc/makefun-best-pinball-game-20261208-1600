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
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  }
  window.addEventListener('resize', resize);
  resize();

  function tx(x) { return (canvas.width - FIELD.width * scale) / 2 + x * scale; }
  function ty(y) { return (canvas.height - FIELD.height * scale) / 2 + y * scale; }

  function drawField() {
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(tx(0), ty(0), FIELD.width * scale, FIELD.height * scale);
    ctx.strokeStyle = PALETTE.wall;
    ctx.lineWidth = 4 * scale;
    ctx.strokeRect(tx(FIELD.wall), ty(FIELD.wall), (FIELD.width - 2 * FIELD.wall) * scale, (FIELD.height - 2 * FIELD.wall) * scale);
  }

  function drawBall(b) {
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(tx(b.x), ty(b.y), BALL.radius * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFlipper(side, held) {
    const f = side === 'left' ? FLIPPER : { ...FLIPPER, pivotX: FIELD.width - FLIPPER.pivotX };
    const angle = held ? f.activeAngle : f.restAngle;
    ctx.save();
    ctx.translate(tx(f.pivotX), ty(f.pivotY));
    ctx.rotate(angle);
    ctx.fillStyle = PALETTE.flipper;
    ctx.fillRect(-f.width * scale, -f.height * scale / 2, f.width * scale, f.height * scale);
    ctx.restore();
  }

  function drawHud(world) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${world.score}`, tx(FIELD.wall), ty(16));
    ctx.textAlign = 'right';
    ctx.fillText(`BALLS ${world.lives}`, tx(FIELD.width - FIELD.wall), ty(16));
  }

  function drawPanel(title, lines) {
    ctx.fillStyle = 'rgba(11,13,22,0.82)';
    ctx.fillRect(tx(0), ty(0), FIELD.width * scale, FIELD.height * scale);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px monospace';
    ctx.fillText(title, tx(FIELD.width / 2), ty(300));
    ctx.font = '16px monospace';
    lines.forEach((line, i) => ctx.fillText(line, tx(FIELD.width / 2), ty(360 + i * 28)));
  }

  return {
    draw(screen, world, held) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = PALETTE.backdrop;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      drawField();
      if (screen === SCREEN_PLAY) {
        world.bumpers.forEach(drawBumper);
        world.targets.forEach(drawTarget);
        drawFlipper('left', held.left);
        drawFlipper('right', held.right);
        drawBall(world.ball);
        drawHud(world);
      } else if (screen === SCREEN_TITLE) {
        drawPanel('NEON PINBALL', ['Space to launch', 'Arrows to flip', 'Clear the drop targets']);
      } else {
        drawPanel('GAME OVER', [`Score ${world.score}`, 'Space to restart']);
      }
    },
  };

  function drawBumper(b) {
    ctx.fillStyle = PALETTE.bumper;
    ctx.beginPath();
    ctx.arc(tx(b.x), ty(b.y), b.r * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawTarget(t) {
    ctx.fillStyle = t.down ? '#2a3350' : PALETTE.target;
    ctx.fillRect(tx(t.x), ty(t.y), t.w * scale, t.h * scale);
  }
}
