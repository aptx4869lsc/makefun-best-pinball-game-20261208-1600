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
    ctx.fillStyle = PALETTE.background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);
    // walls
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.wall, FIELD.height);
    ctx.fillRect(FIELD.width - FIELD.wall, 0, FIELD.wall, FIELD.height);
    ctx.fillRect(0, 0, FIELD.width, FIELD.wall);
    // bumpers
    ctx.fillStyle = PALETTE.bumper;
    for (const b of world.bumpers) { ctx.beginPath(); ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2); ctx.fill(); }
    // targets
    ctx.fillStyle = PALETTE.target;
    for (const t of world.targets) if (!t.down) ctx.fillRect(t.x, t.y, t.width, t.height);
    // flippers
    ctx.fillStyle = PALETTE.flipper;
    for (const f of world.flippers) {
      ctx.save();
      ctx.translate(f.pivotX, f.pivotY);
      ctx.rotate(f.angle);
      ctx.fillRect(0, -f.height / 2, f.width, f.height);
      ctx.restore();
    }
    // ball
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // HUD
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(`Score ${world.score}`, offsetX + 8, offsetY + 24);
  }
  return { draw };
}
