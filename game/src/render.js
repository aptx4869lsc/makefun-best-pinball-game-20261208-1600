// Drawing only: the world's state in, pixels out. The 480x720 playfield is scaled to fit
// the window and centred, the margin filled with the backdrop colour. Flat rectangles and
// circles, canvas text for the HUD and the panels. Text that holds a number is rebuilt only
// when the number changes, so a frame allocates nothing.
import { BALL, FIELD, FLIPPER, PALETTE, FONT } from './config.js';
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
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
    scale = Math.min(w / FIELD.width, h / FIELD.height);
    offsetX = (w - FIELD.width * scale) / 2;
    offsetY = (h - FIELD.height * scale) / 2;
  }
  window.addEventListener('resize', resize);
  resize();

  function tx(x) { return offsetX + x * scale; }
  function ty(y) { return offsetY + y * scale; }

  function drawBackground() {
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(tx(0), ty(0), FIELD.width * scale, FIELD.height * scale);
  }

  function drawWalls() {
    ctx.fillStyle = PALETTE.wall;
    const w = FIELD.wall;
    ctx.fillRect(tx(0), ty(0), w * scale, FIELD.height * scale);
    ctx.fillRect(tx(FIELD.width - w), ty(0), w * scale, FIELD.height * scale);
    ctx.fillRect(tx(0), ty(0), FIELD.width * scale, w * scale);
  }

  function drawBumpers(world) {
    ctx.fillStyle = PALETTE.bumper;
    for (const b of world.bumpers) {
      ctx.beginPath();
      ctx.arc(tx(b.x), ty(b.y), b.radius * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTargets(world) {
    ctx.fillStyle = PALETTE.target;
    for (const t of world.targets) {
      if (!t.down) {
        ctx.fillRect(tx(t.x), ty(t.y), t.width * scale, t.height * scale);
      }
    }
  }

  function drawFlippers(world) {
    ctx.fillStyle = PALETTE.flipper;
    for (const f of world.flippers) {
      const angle = f.active ? FLIPPER.activeAngle : FLIPPER.restAngle;
      const px = tx(f.pivot.x);
      const py = ty(f.pivot.y);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);
      ctx.fillRect(0, -FLIPPER.height * scale / 2, FLIPPER.width * scale, FLIPPER.height * scale);
      ctx.restore();
    }
  }

  function drawBall(world) {
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(tx(world.ball.x), ty(world.ball.y), BALL.radius * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHUD(world) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(`LIVES ${world.lives}`, tx(30), ty(40));
    ctx.fillText(`SCORE ${world.score}`, tx(30), ty(64));
    ctx.fillText(`LEVEL ${world.level}`, tx(30), ty(88));
  }

  function drawPanel(title, lines) {
    ctx.fillStyle = 'rgba(11,13,22,0.85)';
    ctx.fillRect(tx(0), ty(0), FIELD.width * scale, FIELD.height * scale);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(title, tx(FIELD.width / 2), ty(FIELD.height / 2 - 40));
    ctx.font = FONT;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], tx(FIELD.width / 2), ty(FIELD.height / 2 + i * 28));
    }
    ctx.textAlign = 'left';
  }

  function draw(world) {
    drawBackground();
    drawWalls();
    drawBumpers(world);
    drawTargets(world);
    drawFlippers(world);
    drawBall(world);
    drawHUD(world);
    if (world.state === STATE_READY) {
      drawPanel('NEON PINBALL', ['Space to launch', 'Arrows to flip']);
    } else if (world.state === STATE_OVER) {
      drawPanel('GAME OVER', [`Score ${world.score}`, 'Space to restart']);
    }
  }

  return { draw };
}
