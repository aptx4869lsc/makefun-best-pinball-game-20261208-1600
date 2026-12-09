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
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') held.left = true;
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') held.right = true;
    else if (k === ' ' || k === 'Spacebar') queued |= ACTION_LAUNCH;
    else if (k === 'p' || k === 'P') queued |= ACTION_PAUSE;
    else if (k === 'r' || k === 'R') queued |= ACTION_LAUNCH;
  };
  const onKeyUp = (e) => {
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') held.left = false;
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') held.right = false;
  };
  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  return {
    held,
    takeActions() {
      const a = queued;
      queued = 0;
      return a;
    },
    dispose() {
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
    },
  };
}
