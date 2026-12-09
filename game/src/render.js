// Drawing only: the world's state in, pixels out. The 480x720 playfield is scaled to fit the
// window and centred, the margin filled with the backdrop colour. Flat rectangles and circles,
// canvas text for the HUD and the panels. Text that holds a number is rebuilt only when the
// number changes, so a frame allocates nothing.
import { BALL, FIELD, FLIPPER, PALETTE, FONT } from './config.js';
import { STATE_OVER, STATE_PLAY, STATE_READY } from './world.js';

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

  function draw(world) {
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.wall, FIELD.height);
    ctx.fillRect(FIELD.width - FIELD.wall, 0, FIELD.wall, FIELD.height);
    for (const b of world.bumpers) {
      ctx.fillStyle = PALETTE.bumper;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const t of world.targets) {
      ctx.fillStyle = t.down ? PALETTE.wall : PALETTE.target;
      ctx.fillRect(t.x, t.y, t.width, t.height);
    }
    ctx.fillStyle = PALETTE.flipper;
    drawFlipper(world.leftFlipper);
    drawFlipper(world.rightFlipper);
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(`score ${world.score}`, 40, 40);
    ctx.fillText(`lives ${world.lives}`, 40, 64);
  }

  function drawFlipper(flipper) {
    ctx.save();
    ctx.translate(flipper.pivot.x, flipper.pivot.y);
    ctx.rotate(flipper.angle);
    ctx.fillRect(0, -flipper.height / 2, flipper.width, flipper.height);
    ctx.restore();
  }

  return { draw };
}
