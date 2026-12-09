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
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
  }
  window.addEventListener('resize', fit);
  fit();

  function draw() {
    const sx = canvas.width / FIELD.width;
    const sy = canvas.height / FIELD.height;
    const s = Math.min(sx, sy);
    const ox = (canvas.width - FIELD.width * s) / 2;
    const oy = (canvas.height - FIELD.height * s) / 2;
    ctx.setTransform(s, 0, 0, s, ox, oy);
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(-ox / s, -oy / s, canvas.width / s, canvas.height / s);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.strokeStyle = PALETTE.wall;
    ctx.lineWidth = FIELD.wall;
    ctx.strokeRect(FIELD.wall / 2, FIELD.wall / 2, FIELD.width - FIELD.wall, FIELD.height - FIELD.wall);
    return { s, ox, oy };
  }

  return {
    draw(world, screen) {
      const { s } = draw();
      // bumpers
      for (const b of world.bumpers) {
        ctx.fillStyle = PALETTE.bumper;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
      // drop targets
      for (const t of world.targets) {
        if (!t.down) {
          ctx.fillStyle = PALETTE.target;
          ctx.fillRect(t.x, t.y, t.w, t.h);
        }
      }
      // flippers
      for (const f of world.flippers) {
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.angle);
        ctx.fillStyle = PALETTE.flipper;
        ctx.fillRect(0, -f.h / 2, f.w, f.h);
        ctx.restore();
      }
      // ball
      ctx.fillStyle = PALETTE.ball;
      ctx.beginPath();
      ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
      ctx.fill();
      // HUD
      ctx.fillStyle = PALETTE.text;
      ctx.font = FONT;
      ctx.fillText(`SCORE ${world.score}`, 30, 40);
      ctx.fillText(`BALLS ${world.balls}`, 30, 64);
      if (screen === SCREEN_TITLE) {
        ctx.fillText('NEON PINBALL', 140, 340);
        ctx.fillText('PRESS SPACE', 170, 380);
      } else if (screen === SCREEN_OVER) {
        ctx.fillText('GAME OVER', 170, 340);
        ctx.fillText('PRESS SPACE', 170, 380);
      }
    },
  };
}
