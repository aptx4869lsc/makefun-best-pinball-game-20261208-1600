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
  let offX = 0;
  let offY = 0;

  function resize() {
    canvas.width = innerWidth * devicePixelRatio;
    canvas.height = innerHeight * devicePixelRatio;
    const s = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    scale = s;
    offX = (canvas.width - FIELD.width * s) / 2;
    offY = (canvas.height - FIELD.height * s) / 2;
  }
  addEventListener('resize', resize);
  resize();

  function tx(x) { return offX + x * scale; }
  function ty(y) { return offY + y * scale; }

  function drawBackground() {
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(tx(0), ty(0), FIELD.width * scale, FIELD.height * scale);
  }

  function drawWalls() {
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(tx(0), ty(0), FIELD.width * scale, FIELD.wall * scale);
    ctx.fillRect(tx(0), ty(FIELD.height - FIELD.wall), FIELD.width * scale, FIELD.wall * scale);
    ctx.fillRect(tx(0), ty(0), FIELD.wall * scale, FIELD.height * scale);
    ctx.fillRect(tx(FIELD.width - FIELD.wall), ty(0), FIELD.wall * scale, FIELD.height * scale);
  }

  function drawBumpers(hot) {
    for (const b of world.bumpers) {
      ctx.fillStyle = hot ? PALETTEbumperHot : PALETTE.bumper;
      ctx.beginPath();
      ctx.arc(tx(b.x), ty(b.y), b.radius * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTargets() {
    for (const t of world.targets) {
      ctx.fillStyle = t.down ? PALETTE.targetDown : PALETTE.target;
      ctx.fillRect(tx(t.x), ty(t.y), t.width * scale, t.height * scale);
    }
  }

  function drawFlippers() {
    ctx.fillStyle = PALETTE.flipper;
    for (const f of world.flippers) {
      ctx.save();
      ctx.translate(tx(f.x), ty(f.y));
      ctx.rotate(f.angle);
      ctx.fillRect(-FLIPPER.width * scale / 2, -FLIPPER.height * scale / 2, FLIPPER.width * scale, FLIPPER.height * scale);
      ctx.restore();
    }
  }

  function drawBall() {
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(tx(world.ball.x), ty(world.ball.y), BALL.radius * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHUD() {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${world.score}`, tx(FIELD.wall + 8), ty(FIELD.wall + 24));
    ctx.fillText(`BALL ${world.ballsLeft + 1}`, tx(FIELD.width - 120), ty(FIELD.wall + 24));
    ctx.fillText(`LV ${world.level}`, tx(FIELD.width / 2 - 20), ty(FIELD.height - FIELD.wall - 8));
  }

  function drawPanel(title, hint) {
    ctx.fillStyle = 'rgba(11,13,22,0.78)';
    ctx.fillRect(tx(0), ty(0), FIELD.width * scale, FIELD.height * scale);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = `bold 40px ui-monospace, monospace`;
    ctx.fillText(title, tx(FIELD.width / 2), ty(FIELD.height / 2 - 20));
    ctx.font = FONT;
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(hint, tx(FIELD.width / 2), ty(FIELD.height / 2 + 24));
  }

  let world = null;
  let screen = SCREEN_TITLE;

  return {
    draw(state, currentScreen) {
      world = state;
      screen = currentScreen;
      drawBackground();
      drawWalls();
      drawBumpers(false);
      drawTargets();
      drawFlippers();
      drawBall();
      drawHUD();
      if (screen === SCREEN_TITLE) drawPanel('NEON PINBALL', 'press SPACE to launch');
      if (screen === SCREEN_OVER) drawPanel('GAME OVER', `final score ${world.score} — press SPACE`);
    },
  };
}
