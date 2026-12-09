// Keyboard and pointer input. Held keys give the flipper state; one-shot presses (launch,
// restart, pause) are queued as bit flags and taken once by the loop, so a press between two
// frames is never lost and never counted twice.

export const ACTION_LAUNCH = 1;
export const ACTION_PAUSE = 2;

export function createInput(target) {
  const held = { left: false, right: false };
  let queued = 0;
  const onKeyDown = (e) => {
    if (e.repeat) return;
    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        held.left = true;
        break;
      case 'ArrowRight':
      case 'KeyD':
        held.right = true;
        break;
      case 'Space':
        queued |= ACTION_LAUNCH;
        e.preventDefault();
        break;
      case 'KeyP':
        queued |= ACTION_PAUSE;
        break;
      default:
        break;
    }
  };
  const onKeyUp = (e) => {
    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        held.left = false;
        break;
      case 'ArrowRight':
      case 'KeyD':
        held.right = false;
        break;
      default:
        break;
    }
  };
  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  return {
    held() {
      return held;
    },
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
    dispose() {
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
    },
  };
}
