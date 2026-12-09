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
  function draw(world, screen) {
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    const ox = (canvas.width - FIELD.width * scale) / 2;
    const oy = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(-ox / scale, -oy / scale, canvas.width / scale, canvas.height / scale);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.strokeStyle = PALETTE.wall;
    ctx.lineWidth = FIELD.wall;
    ctx.strokeRect(FIELD.wall / 2, FIELD.wall / 2, FIELD.width - FIELD.wall, FIELD.height - FIELD.wall);
    for (const b of world.bumpers) {
      ctx.fillStyle = PALETTE.bumper;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const t of world.targets) {
      ctx.fillStyle = t.down ? PALETTE.wall : PALETTE.target;
      ctx.fillRect(t.x, t.y, t.w, t.h);
    }
    ctx.save();
    ctx.translate(FLIPPER.pivotX, FLIPPER.pivotY);
    ctx.rotate(world.leftFlipper);
    ctx.fillStyle = PALETTE.flipper;
    ctx.fillRect(0, -FLIPPER.height / 2, FLIPPER.width, FLIPPER.height);
    ctx.restore();
    ctx.save();
    ctx.translate(FIELD.width - FLIPPER.pivotX, FLIPPER.pivotY);
    ctx.rotate(Math.PI - world.rightFlipper);
    ctx.fillStyle = PALETTE.flipper;
    ctx.fillRect(0, -FLIPPER.height / 2, FLIPPER.width, FLIPPER.height);
    ctx.restore();
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(`${world.score}`, 40, 40);
    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = 'rgba(11,13,22,0.7)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = PALETTE.accent;
      ctx.font = 'bold 40px monospace';
      ctx.fillText('NEON PINBALL', 80, 340);
      ctx.fillStyle = PALETTE.text;
      ctx.font = FONT;
      ctx.fillText('press SPACE to launch', 130, 400);
    }
    if (screen === SCREEN_OVER) {
      ctx.fillStyle = 'rgba(11,13,22,0.7)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = PALETTE.accent;
      ctx.font = 'bold 36px monospace';
      ctx.fillText('GAME OVER', 140, 330);
      ctx.fillStyle = PALETTE.text;
      ctx.font = FONT;
      ctx.fillText(`final ${world.score}`, 170, 380);
      ctx.fillText('press SPACE', 175, 420);
    }
  }
  return { draw };
}
