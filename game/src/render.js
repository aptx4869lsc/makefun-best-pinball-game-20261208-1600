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
  function fit() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = FIELD.width * scale;
    canvas.height = FIELD.height * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }
  window.addEventListener('resize', fit);
  fit();

  function drawWorld(world) {
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.width, FIELD.wall);
    ctx.fillRect(0, FIELD.height - FIELD.wall, FIELD.width, FIELD.wall);
    ctx.fillRect(0, 0, FIELD.wall, FIELD.height);
    ctx.fillRect(FIELD.width - FIELD.wall, 0, FIELD.wall, FIELD.height);
    for (const b of world.bumpers) {
      ctx.fillStyle = PALETTE.bumper;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const t of world.targets) {
      if (t.down) continue;
      ctx.fillStyle = PALETTE.target;
      ctx.fillRect(t.x, t.y, t.width, t.height);
    }
    ctx.fillStyle = PALETTE.flipper;
    for (const f of world.flippers) {
      ctx.save();
      ctx.translate(f.pivotX, f.pivotY);
      ctx.rotate(f.angle);
      ctx.fillRect(0, -f.height / 2, f.width, f.height);
      ctx.restore();
    }
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHUD(world) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText('SCORE ' + world.score, 40, 40);
    ctx.fillText('LIVES ' + world.lives, 40, 64);
    ctx.fillText('LEVEL ' + world.level, 360, 40);
  }

  function drawPanel(title, lines) {
    ctx.fillStyle = 'rgba(11,13,22,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = '32px monospace';
    ctx.fillText(title, FIELD.width / 2, 320);
    ctx.font = FONT;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], FIELD.width / 2, 380 + i * 28);
    }
    ctx.textAlign = 'left';
  }

  function draw(world, screen) {
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    if (screen === SCREEN_TITLE) {
      drawPanel('NEON PINBALL', ['Left/Right or A/D to flip', 'Space to launch', 'P to pause']);
      return;
    }
    drawWorld(world);
    drawHUD(world);
    if (screen === SCREEN_OVER) {
      drawPanel('GAME OVER', ['Score ' + world.score, 'Press Space to restart']);
    }
  }

  return { draw };
}
