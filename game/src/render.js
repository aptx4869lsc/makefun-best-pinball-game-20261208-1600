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
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    offsetX = (canvas.width - FIELD.width * scale) / 2;
    offsetY = (canvas.height - FIELD.height * scale) / 2;
  }
  window.addEventListener('resize', resize);
  resize();

  function applyTransform() {
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  }

  function drawBackground() {
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    applyTransform();
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.strokeStyle = PALETTE.wall;
    ctx.lineWidth = FIELD.wall;
    ctx.strokeRect(FIELD.wall / 2, FIELD.wall / 2, FIELD.width - FIELD.wall, FIELD.height - FIELD.wall);
  }

  function drawBall(ball) {
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFlipper(flipper) {
    ctx.save();
    ctx.translate(flipper.pivot.x, flipper.pivot.y);
    ctx.rotate(flipper.angle);
    ctx.fillStyle = PALETTE.flipper;
    ctx.fillRect(0, -FLIPPER.height / 2, FLIPPER.width, FLIPPER.height);
    ctx.restore();
  }

  function drawBumpers(bumpers) {
    ctx.fillStyle = PALETTE.bumper;
    for (const b of bumpers) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTargets(targets) {
    ctx.fillStyle = PALETTE.target;
    for (const t of targets) {
      if (!t.hit) ctx.fillRect(t.x, t.y, t.width, t.height);
    }
  }

  function drawHUD(world) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(`SCORE ${world.score}`, 32, 40);
    ctx.fillText(`LIVES ${world.lives}`, 32, 64);
    ctx.fillText(`LEVEL ${world.level}`, 360, 40);
  }

  function drawPanel(title, lines) {
    ctx.fillStyle = 'rgba(11,13,22,0.85)';
    ctx.fillRect(60, 260, 360, 200);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(title, FIELD.width / 2, 320);
    ctx.font = FONT;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], FIELD.width / 2, 360 + i * 24);
    }
    ctx.textAlign = 'left';
  }

  function draw(world, screen) {
    drawBackground();
    drawBumpers(world.bumpers);
    drawTargets(world.targets);
    drawBall(world.ball);
    drawFlipper(world.flippers.left);
    drawFlipper(world.flippers.right);
    drawHUD(world);
    if (screen === SCREEN_TITLE) {
      drawPanel('NEON PINBALL', ['Space to launch', 'Arrows to flip']);
    } else if (screen === SCREEN_OVER) {
      drawPanel('GAME OVER', [`Score ${world.score}`, 'Space to restart']);
    }
  }

  return { draw };
}
