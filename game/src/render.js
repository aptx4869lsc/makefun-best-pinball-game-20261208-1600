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
    function drawPanel(title, lines) {
    ctx.fillStyle = 'rgba(11,13,22,0.86)';
    ctx.fillRect(0, 260, FIELD.width, 200);
    ctx.fillStyle = PALETTE.accent;
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(title, FIELD.width / 2, 320);
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, 370 + i * 28));
  }
  return {
    draw(screen, world) {
      fit();
      ctx.fillStyle = PALETTE.bg;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = PALETTE.field;
      ctx.fillRect(FIELD.wall, FIELD.wall, FIELD.width - 2 * FIELD.wall, FIELD.height - 2 * FIELD.wall);
      // Walls
      ctx.fillStyle = PALETTE.wall;
      ctx.fillRect(0, 0, FIELD.wall, FIELD.height);
      ctx.fillRect(FIELD.width - FIELD.wall, 0, FIELD.wall, FIELD.height);
      // Bumpers
      world.bumpers.forEach((b) => {
        ctx.fillStyle = PALETTE.bumper;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      });
      // Drop targets
      world.targets.forEach((t) => {
        if (t.down) return;
        ctx.fillStyle = PALETTE.target;
        ctx.fillRect(t.x, t.y, t.w, t.h);
      });
      // Flippers
      world.flippers.forEach((f) => {
        ctx.save();
        ctx.translate(f.pivotX, f.pivotY);
        ctx.rotate(f.angle);
        ctx.fillStyle = PALETTE.flipper;
        ctx.fillRect(0, -f.height / 2, f.width, f.height);
        ctx.restore();
      });
      // Ball
      ctx.fillStyle = PALETTE.ball;
      ctx.beginPath();
      ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
      ctx.fill();
      // HUD
      ctx.fillStyle = PALETTE.text;
      ctx.font = FONT;
      ctx.textAlign = 'left';
      ctx.fillText(`SCORE ${world.score}`, 40, 40);
      ctx.fillText(`LIVES ${world.lives}`, 40, 64);
      if (screen === SCREEN_TITLE) drawPanel('NEON PINBALL', ['Space to launch', 'Arrows to flip']);
      if (screen === SCREEN_OVER) drawPanel('GAME OVER', [`Final score ${world.score}`, 'Space to restart']);
    },
  };
}
