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
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  }
  window.addEventListener('resize', resize);
  resize();

  function tx(x) { return (canvas.width - FIELD.width * scale) / 2 + x * scale; }
  function ty(y) { return (canvas.height - FIELD.height * scale) / 2 + y * scale; }

  function draw() {
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(tx(0), ty(0));
    ctx.scale(scale, scale);
    drawField();
    ctx.restore();
  }

  function drawField() {
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.width, FIELD.wall);
    ctx.fillRect(0, FIELD.height - FIELD.wall, FIELD.width, FIELD.wall);
    ctx.fillRect(0, 0, FIELD.wall, FIELD.height);
    ctx.fillRect(FIELD.width - FIELD.wall, 0, FIELD.wall, FIELD.height);
    drawBumpers();
    drawTargets();
    drawFlippers();
    drawBall();
    drawHud();
  }

  function drawBumpers() {
    for (const b of world.bumpers) {
      ctx.fillStyle = PALETTE.bumper;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTargets() {
    for (const t of world.targets) {
      ctx.fillStyle = t.hit ? '#3a3f5c' : PALETTE.target;
      ctx.fillRect(t.x, t.y, t.width, t.height);
    }
  }

  function drawFlippers() {
    ctx.fillStyle = PALETTE.flipper;
    for (const f of world.flippers) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.angle);
      ctx.fillRect(0, -FLIPPER.height / 2, FLIPPER.width, FLIPPER.height);
      ctx.beginPath();
      ctx.arc(0, 0, FLIPPER_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawBall() {
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHud() {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textBaseline = 'top';
    ctx.fillText(`SCORE ${String(world.score).padStart(8, '0')}`, 40, 40);
    ctx.fillText(`BALL ${world.balls}`, 40, 66);
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(`TARGETS ${world.targets.filter((t) => t.hit).length}/${world.targets.length}`, 340, 40);
  }

  return { draw };
}
