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
      ctx.fillStyle = t.hit ? PALETTE.targetHit : PALETTE.target;
      ctx.fillRect(t.x, t.y, t.width, t.height);
    }

    const f = world.flippers.left;
    drawFlipper(f, PALETTE.flipper);
    const fr = world.flippers.right;
    drawFlipper(fr, PALETTE.flipperR);

    const ball = world.ball;
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(`SCORE ${world.player.score}`, 30, 40);
    ctx.fillText(`LIVES ${world.player.lives}`, 360, 40);

    ctx.restore();

    if (screen === SCREEN_TITLE) drawTitle();
    if (screen === SCREEN_OVER) drawOver(world);
  }

  function drawFlipper(f, color) {
    ctx.save();
    ctx.translate(f.pivotX, f.pivotY);
    ctx.rotate(f.angle);
    ctx.fillStyle = color;
    ctx.fillRect(0, -f.height / 2, f.width, f.height);
    ctx.beginPath();
    ctx.arc(0, 0, f.height, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawTitle() {
    ctx.fillStyle = 'rgba(11,13,22,0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NEON PINBALL', canvas.width / 2, canvas.height / 2 - 20);
    ctx.font = FONT;
    ctx.fillText('press SPACE to launch', canvas.width / 2, canvas.height / 2 + 20);
    ctx.textAlign = 'left';
  }

  function drawOver(world) {
    ctx.fillStyle = 'rgba(11,13,22,0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = PALETTE.accent;
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 20);
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(`final score ${world.player.score}`, canvas.width / 2, canvas.height / 2 + 20);
    ctx.fillText('press SPACE to retry', canvas.width / 2, canvas.height / 2 + 50);
    ctx.textAlign = 'left';
  }

  return { draw };
}
