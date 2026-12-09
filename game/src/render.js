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
  const scale = () => {
    const s = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    return { s, ox: (canvas.width - FIELD.width * s) / 2, oy: (canvas.height - FIELD.height * s) / 2 };
  };

  function clear() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  function panel(lines) {
    clear();
    const { s, ox, oy } = scale();
    ctx.setTransform(s, 0, 0, s, ox, oy);
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textAlign = 'center';
    lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, 300 + i * 28));
  }

  function drawPlay(world) {
    clear();
    const { s, ox, oy } = scale();
    ctx.setTransform(s, 0, 0, s, ox, oy);
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.width, FIELD.wall);
    ctx.fillRect(0, FIELD.height - FIELD.wall, FIELD.width, FIELD.wall);
    ctx.fillRect(0, 0, FIELD.wall, FIELD.height);
    ctx.fillRect(FIELD.width - FIELD.wall, 0, FIELD.wall, FIELD.height);
    world.bumpers.forEach((b) => {
      ctx.fillStyle = PALETTE.bumper;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
    });
    world.targets.forEach((t) => {
      if (!t.down) {
        ctx.fillStyle = PALETTE.target;
        ctx.fillRect(t.x, t.y, t.width, t.height);
      }
    });
    world.flippers.forEach((f) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.angle);
      ctx.fillStyle = PALETTE.flipper;
      ctx.fillRect(-FLIPPER.width / 2, -FLIPPER.height / 2, FLIPPER.width, FLIPPER.height);
      ctx.beginPath();
      ctx.arc(0, 0, FLIPPER_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textAlign = 'left';
    ctx.fillText(`score ${world.score}`, 12, 24);
    ctx.fillText(`lives ${world.lives}`, 12, 44);
    ctx.textAlign = 'right';
    ctx.fillText(`level ${world.level}`, canvas.width - 12, 24);
  }

  return {
    draw(screen, world) {
      if (screen === SCREEN_PLAY) drawPlay(world);
      else if (screen === SCREEN_TITLE) panel(['NEON PINBALL', '', 'press SPACE to launch']);
      else panel(['GAME OVER', `score ${world.score}`, '', 'press SPACE to restart']);
    },
  };
}
