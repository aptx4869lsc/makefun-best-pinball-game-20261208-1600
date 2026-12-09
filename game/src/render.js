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

  function draw(world, screen) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const ox = (canvas.width - FIELD.width * scale) / 2;
    const oy = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);

    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.wall, FIELD.height);
    ctx.fillRect(FIELD.width - FIELD.wall, 0, FIELD.wall, FIELD.height);
    ctx.fillRect(0, 0, FIELD.width, FIELD.wall);

    for (const b of world.bumpers) {
      ctx.fillStyle = PALETTE.bumper;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 26, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const t of world.targets) {
      ctx.fillStyle = t.down ? PALETTE.wall : PALETTE.target;
      ctx.fillRect(t.x, t.y, 44, 14);
    }

    ctx.save();
    ctx.translate(world.flippers.left.x, world.flippers.left.y);
    ctx.rotate(world.flippers.left.angle);
    ctx.fillStyle = PALETTE.flipper;
    ctx.fillRect(0, -7, FLIPPER.width, 14);
    ctx.restore();
    ctx.save();
    ctx.translate(world.flippers.right.x, world.flippers.right.y);
    ctx.rotate(world.flippers.right.angle);
    ctx.fillStyle = PALETTE.flipper;
    ctx.fillRect(0, -7, FLIPPER.width, 14);
    ctx.restore();

    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(`SCORE ${world.score}   LIVES ${world.lives}`, 16, 24);
    if (screen === SCREEN_TITLE) panel('NEON PINBALL', 'Space to launch');
    if (screen === SCREEN_OVER) panel('GAME OVER', 'Space to restart');
  }

  function panel(title, sub) {
    ctx.fillStyle = 'rgba(11,13,22,0.72)';
    ctx.fillRect(canvas.width / 2 - 140, canvas.height / 2 - 60, 280, 120);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 10);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(sub, canvas.width / 2, canvas.height / 2 + 18);
    ctx.textAlign = 'left';
  }

  return { draw };
}
