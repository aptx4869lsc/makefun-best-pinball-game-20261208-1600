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
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  }
  window.addEventListener('resize', resize);
  resize();

  function tx(x) { return (x - FIELD.width / 2) * scale + canvas.width / 2; }
  function ty(y) { return (y - FIELD.height / 2) * scale + canvas.height / 2; }

  function drawWorld(world) {
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(tx(0), ty(0), FIELD.width * scale, FIELD.height * scale);
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(tx(0), ty(0), FIELD.wall * scale, FIELD.height * scale);
    ctx.fillRect(tx(FIELD.width - FIELD.wall), ty(0), FIELD.wall * scale, FIELD.height * scale);
    ctx.fillRect(tx(0), ty(0), FIELD.width * scale, FIELD.wall * scale);
    for (const b of world.bumpers) {
      ctx.fillStyle = PALETTE.bumper;
      ctx.beginPath();
      ctx.arc(tx(b.x), ty(b.y), b.r * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const t of world.targets) {
      if (t.down) continue;
      ctx.fillStyle = PALETTE.target;
      ctx.fillRect(tx(t.x), ty(t.y), t.width * scale, t.height * scale);
    }
    for (const f of world.flippers) {
      ctx.save();
      ctx.translate(tx(f.pivot.x), ty(f.pivot.y));
      ctx.rotate(f.angle);
      ctx.fillStyle = PALETTE.flipper;
      ctx.fillRect(0, -FLIPPER.height * scale / 2, FLIPPER.width * scale, FLIPPER.height * scale);
      ctx.beginPath();
      ctx.arc(0, 0, FLIPPER_R * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (const ball of world.balls) {
      ctx.fillStyle = PALETTE.ball;
      ctx.beginPath();
      ctx.arc(tx(ball.x), ty(ball.y), BALL.radius * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHUD(world) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${world.score}`, tx(FIELD.wall + 8), ty(FIELD.wall + 20));
    ctx.fillText(`LIVES ${world.lives}`, tx(FIELD.width - FIELD.wall - 90), ty(FIELD.wall + 20));
    ctx.fillText(`LEVEL ${world.level}`, tx(FIELD.width / 2 - 30), ty(FIELD.wall + 20));
  }

  function drawPanel(title, body) {
    ctx.fillStyle = 'rgba(11,13,22,0.82)';
    ctx.fillRect(tx(0), ty(0), FIELD.width * scale, FIELD.height * scale);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = '28px monospace';
    ctx.fillText(title, tx(FIELD.width / 2), ty(FIELD.height / 2 - 40));
    ctx.font = FONT;
    ctx.fillText(body, tx(FIELD.width / 2), ty(FIELD.height / 2 + 10));
  }

  return {
    draw(world, screen) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = PALETTE.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      drawWorld(world);
      drawHUD(world);
      if (screen === SCREEN_TITLE) drawPanel('NEON PINBALL', 'Space to launch');
      else if (screen === SCREEN_OVER) drawPanel('GAME OVER', `Score ${world.score} — Space to restart`);
    },
  };
}
