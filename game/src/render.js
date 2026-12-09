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

  function applyTransform() {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.translate((canvas.width / scale - FIELD.width) / 2, (canvas.height / scale - FIELD.height) / 2);
  }

  function drawBackground() {
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    applyTransform();
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function drawWalls() {
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.wall, FIELD.height);
    ctx.fillRect(FIELD.width - FIELD.wall, 0, FIELD.wall, FIELD.height);
    ctx.fillRect(0, 0, FIELD.width, FIELD.wall);
  }

  function drawBumpers(world) {
    for (const b of world.bumpers) {
      ctx.fillStyle = PALETTE.bumper;
      ctx.beginPath();
      ctx.arc(b.x, b.y, BALL.radius + 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTargets(world) {
    for (const t of world.targets) {
      ctx.fillStyle = t.down ? '#3a3f52' : PALETTE.target;
      ctx.fillRect(t.x, t.y, t.width, t.height);
    }
  }

  function drawFlippers(world) {
    ctx.fillStyle = PALETTE.flipper;
    for (const f of world.flippers) {
      ctx.save();
      ctx.translate(f.pivot.x, f.pivot.y);
      ctx.rotate(f.angle);
      ctx.fillRect(-FLIPPER.width / 2, -FLIPPER.height / 2, FLIPPER.width, FLIPPER.height);
      ctx.beginPath();
      ctx.arc(0, 0, FLIPPER_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawBall(world) {
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ball.x, world.ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHUD(world) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textAlign = 'left';
    ctx.fillText(`Score ${world.score}`, 40, 50);
    ctx.textAlign = 'right';
    ctx.fillText(`Lives ${world.lives}`, FIELD.width - 40, 50);
    ctx.textAlign = 'center';
    ctx.fillText(`Level ${world.level}`, FIELD.width / 2, 50);
  }

  function drawTitle() {
    ctx.fillStyle = 'rgba(5,8,20,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('NEON', FIELD.width / 2, 300);
    ctx.fillText('PINBALL', FIELD.width / 2, 350);
    ctx.font = FONT;
    ctx.fillText('Space to launch', FIELD.width / 2, 420);
    ctx.fillText('Arrows to flip', FIELD.width / 2, 446);
  }

  function drawOver(world) {
    ctx.fillStyle = 'rgba(5,8,20,0.78)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = 'bold 40px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('GAME OVER', FIELD.width / 2, 320);
    ctx.font = FONT;
    ctx.fillText(`Final score ${world.score}`, FIELD.width / 2, 380);
    ctx.fillText('Space to restart', FIELD.width / 2, 420);
  }

  function drawReady() {
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = FONT;
    ctx.fillText('Space to launch', FIELD.width / 2, 560);
  }

  return {
    draw(world, screen) {
      drawBackground();
      drawWalls();
      drawBumpers(world);
      drawTargets(world);
      drawFlippers(world);
      drawBall(world);
      drawHUD(world);
      if (screen === SCREEN_TITLE) drawTitle();
      else if (screen === SCREEN_OVER) drawOver(world);
      else if (screen === SCREEN_PLAY && world.state === STATE_READY) drawReady();
    },
  };
}
