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
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  }
  window.addEventListener('resize', resize);
  resize();

  function ox() { return (canvas.width - FIELD.width * scale) / 2; }
  function oy() { return (canvas.height - FIELD.height * scale) / 2; }

  function drawTitle() {
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 42px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('NEON PINBALL', canvas.width / 2, canvas.height / 2 - 20);
    ctx.font = FONT;
    ctx.fillStyle = PALETTE.flipper;
    ctx.fillText('press Space to launch', canvas.width / 2, canvas.height / 2 + 30);
  }

  function drawOver(world) {
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = PALETTE.accent;
    ctx.font = `bold 42px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 20);
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(`score ${world.score} — press Space`, canvas.width / 2, canvas.height / 2 + 30);
  }

  function drawPlay(world) {
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(ox(), oy());
    ctx.scale(scale, scale);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.wall, FIELD.height);
    ctx.fillRect(FIELD.width - FIELD.wall, 0, FIELD.wall, FIELD.height);
    ctx.fillRect(0, 0, FIELD.width, FIELD.wall);
    for (const b of BUMPER.positions) {
      ctx.fillStyle = PALETTE.bumper;
      ctx.beginPath();
      ctx.arc(b.x, b.y, BUMPER.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const t of world.targets) {
      ctx.fillStyle = t.hit ? PALETTE.targetHit : PALETTE.target;
      ctx.fillRect(t.x, t.y, t.width, t.height);
    }
    ctx.fillStyle = PALETTE.flipper;
    for (const f of world.flippers) {
      ctx.save();
      ctx.translate(f.pivotX, f.pivotY);
      ctx.rotate(f.angle);
      ctx.fillRect(-FLIPPER.width / 2, -FLIPPER.height / 2, FLIPPER.width, FLIPPER.height);
      ctx.restore();
    }
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textAlign = 'left';
    ctx.fillText(`${world.score}`, 34, 34);
    ctx.fillText(`lives ${world.lives}`, 34, 58);
    ctx.restore();
  }

  return {
    draw(screen, world) {
      if (screen === SCREEN_TITLE) drawTitle();
      else if (screen === SCREEN_OVER) drawOver(world);
      else drawPlay(world);
    },
  };
}
