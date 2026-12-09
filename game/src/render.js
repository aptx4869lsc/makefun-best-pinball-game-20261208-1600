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
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
    scale = Math.min(w / FIELD.width, h / FIELD.height);
    ox = (w - FIELD.width * scale) / 2;
    oy = (h - FIELD.height * scale) / 2;
  }
  window.addEventListener('resize', resize);
  resize();

  function tx(x) { return ox + x * scale; }
  function ty(y) { return oy + y * scale; }

  function drawField() {
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(tx(0), ty(0), FIELD.width * scale, FIELD.height * scale);
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(tx(0), ty(0), FIELD.width * scale, FIELD.wall * scale);
    ctx.fillRect(tx(0), ty(0), FIELD.wall * scale, FIELD.height * scale);
    ctx.fillRect(tx(FIELD.width - FIELD.wall), ty(0), FIELD.wall * scale, FIELD.height * scale);
  }

  function drawBall(b) {
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(tx(b.x), ty(b.y), BALL.radius * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFlipper(flipper, active) {
    const angle = active ? FLIPPER.activeAngle : FLIPPER.restAngle;
    const cx = flipper === 'left' ? FLIPPER.leftX : FLIPPER.rightX;
    const dir = flipper === 'left' ? 1 : -1;
    ctx.save();
    ctx.translate(tx(cx), ty(FLIPPER.pivotY));
    ctx.rotate(angle * dir);
    ctx.fillStyle = PALETTE.flipper;
    ctx.fillRect(-FLIPPER.width * scale / 2, -FLIPPER.height * scale / 2, FLIPPER.width * scale, FLIPPER.height * scale);
    ctx.restore();
  }

  function drawBumpers() {
    ctx.fillStyle = PALETTE.bumper;
    for (const b of BUMPER) {
      ctx.beginPath();
      ctx.arc(tx(b.x), ty(b.y), b.radius * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTargets(world) {
    for (const t of world.targets) {
      ctx.fillStyle = t.down ? PALETTE.targetDown : PALETTE.target;
      ctx.fillRect(tx(t.x), ty(t.y), t.width * scale, t.height * scale);
    }
  }

  function drawHUD(world) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(`SCORE ${world.score}`, tx(FIELD.wall + 8), ty(FIELD.wall + 22));
    ctx.fillText(`LIVES ${world.lives}`, tx(FIELD.width - FIELD.wall - 80), ty(FIELD.wall + 22));
  }

  function drawTitle() {
    ctx.fillStyle = PALETTE.text;
    ctx.font = '32px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NEON PINBALL', tx(FIELD.width / 2), ty(FIELD.height / 2 - 40));
    ctx.font = FONT;
    ctx.fillText('PRESS SPACE TO LAUNCH', tx(FIELD.width / 2), ty(FIELD.height / 2 + 10));
    ctx.textAlign = 'left';
  }

  function drawOver(world) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = '32px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', tx(FIELD.width / 2), ty(FIELD.height / 2 - 40));
    ctx.font = FONT;
    ctx.fillText(`FINAL SCORE ${world.score}`, tx(FIELD.width / 2), ty(FIELD.height / 2 + 10));
    ctx.fillText('PRESS SPACE TO RESTART', tx(FIELD.width / 2), ty(FIELD.height / 2 + 40));
    ctx.textAlign = 'left';
  }

  function draw(screen, world, held) {
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawField();
    drawBumpers();
    drawTargets(world);
    drawFlipper('left', held.left);
    drawFlipper('right', held.right);
    if (world.ball) drawBall(world.ball);
    drawHUD(world);
    if (screen === SCREEN_TITLE) drawTitle();
    if (screen === SCREEN_OVER) drawOver(world);
  }

  return { draw };
}
