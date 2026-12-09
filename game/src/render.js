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
  const scale = { value: 1 };

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    const s = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    scale.value = s;
  }
  window.addEventListener('resize', resize);
  resize();

  function draw(world, screen) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const s = scale.value;
    const ox = (canvas.width - FIELD.width * s) / 2;
    const oy = (canvas.height - FIELD.height * s) / 2;
    ctx.setTransform(s, 0, 0, s, ox, oy);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.strokeStyle = PALETTE.wall;
    ctx.lineWidth = FIELD.wall;
    ctx.strokeRect(FIELD.wall / 2, FIELD.wall / 2, FIELD.width - FIELD.wall, FIELD.height - FIELD.wall);
    for (const b of world.bumpers) {
      ctx.fillStyle = PALETTE.bumper;
      ctx.beginPath();
      ctx.arc(b.x, b.y, BALL.radius + 8, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const t of world.targets) {
      ctx.fillStyle = t.down ? PALETTE.wall : PALETTE.target;
      ctx.fillRect(t.x - 20, t.y - 7, 40, 14);
    }
    for (const f of world.flippers) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.angle);
      ctx.fillStyle = PALETTE.flipper;
      ctx.fillRect(-FLIPPER.width / 2, -FLIPPER.height / 2, FLIPPER.width, FLIPPER.height);
      ctx.beginPath();
      ctx.arc(0, 0, FLIPPER_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText('SCORE ' + world.score, 16, 28);
    ctx.fillText('BALL ' + world.balls, 16, 52);
    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = 'rgba(11,13,22,0.7)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'center';
      ctx.fillText('NEON PINBALL', FIELD.width / 2, FIELD.height / 2 - 20);
      ctx.fillText('Space to launch', FIELD.width / 2, FIELD.height / 2 + 20);
      ctx.textAlign = 'left';
    } else if (screen === SCREEN_OVER) {
      ctx.fillStyle = 'rgba(11,13,22,0.7)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', FIELD.width / 2, FIELD.height / 2);
      ctx.textAlign = 'left';
    }
  }

  return { draw };
}
