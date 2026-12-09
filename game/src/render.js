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

  function drawWorld(world) {
    ctx.save();
    ctx.translate(
      (canvas.width - FIELD.width * scale) / 2,
      (canvas.height - FIELD.height * scale) / 2,
    );
    ctx.scale(scale, scale);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.width, FIELD.wall);
    ctx.fillRect(0, FIELD.height - FIELD.wall, FIELD.width, FIELD.wall);
    ctx.fillRect(0, 0, FIELD.wall, FIELD.height);
    ctx.fillRect(FIELD.width - FIELD.wall, 0, FIELD.wall, FIELD.height);
    for (const b of world.bumpers) {
      ctx.fillStyle = PALETTE.bumper;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const t of world.targets) {
      ctx.fillStyle = t.down ? '#2c3350' : PALETTE.target;
      ctx.fillRect(t.x, t.y, t.width, t.height);
    }
    ctx.fillStyle = PALETTE.flipper;
    drawFlipper(world.flippers.left, true);
    drawFlipper(world.flippers.right, false);
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFlipper(flipper, isLeft) {
    ctx.save();
    ctx.translate(flipper.x, flipper.y);
    ctx.rotate(flipper.angle);
    ctx.fillRect(-FLIPPER.width / 2, -FLIPPER.height / 2, FLIPPER.width, FLIPPER.height);
    ctx.restore();
  }

  function drawHUD(world) {
    ctx.save();
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${world.score}`, 40, 20);
    ctx.textAlign = 'right';
    ctx.fillText(`LIVES ${world.lives}`, FIELD.width - 40, 20);
    ctx.restore();
  }

  function drawPanel(title, lines) {
    ctx.save();
    ctx.fillStyle = 'rgba(11,13,22,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(title, FIELD.width / 2, 300);
    ctx.font = FONT;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], FIELD.width / 2, 380 + i * 30);
    }
    ctx.restore();
  }

  function draw(world, screen) {
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (screen === SCREEN_TITLE) {
      drawPanel('NEON PINBALL', ['Space to launch', 'Arrows to flip']);
    } else {
      drawWorld(world);
      drawHUD(world);
      if (screen === SCREEN_OVER) {
        drawPanel('GAME OVER', [`Score ${world.score}`, 'Space to restart']);
      }
    }
  }

  return { draw };
}
