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

  function apply() {
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  }

  function drawPanel(lines, y) {
    ctx.fillStyle = 'rgba(11,13,22,0.86)';
    ctx.fillRect(0, y, FIELD.width, 150);
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textAlign = 'center';
    lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, y + 34 + i * 24));
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    apply();

    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.wall, FIELD.height);
    ctx.fillRect(FIELD.width - FIELD.wall, 0, FIELD.wall, FIELD.height);
    ctx.fillRect(0, 0, FIELD.width, FIELD.wall);

    for (const t of world.targets) {
      ctx.fillStyle = t.down ? PALETTE.targetDown : PALETTE.target;
      ctx.fillRect(t.x - t.width / 2, t.y, t.width, t.height);
    }

    for (const b of world.bumpers) {
      ctx.fillStyle = b.hot > 0 ? PALETTE.bumperHot : PALETTE.bumper;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const f of world.flippers) {
      ctx.save();
      ctx.translate(f.pivot.x, f.pivot.y);
      ctx.rotate(f.angle);
      ctx.fillStyle = PALETTE.flipper;
      ctx.fillRect(-FLIPPER.width / 2, -FLIPPER.height / 2, FLIPPER.width, FLIPPER.height);
      ctx.beginPath();
      ctx.arc(0, 0, FLIPPER_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();

    if (screen === SCREEN_TITLE) {
      drawPanel(['NEON PINBALL', 'press SPACE to launch'], 250);
    } else if (screen === SCREEN_OVER) {
      drawPanel(['GAME OVER', `score ${world.score}`, 'press SPACE to restart'], 250);
    }
  }

  return { draw };
}
