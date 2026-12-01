// Keyboard and pointer input for Sunplot Vale. Held keys move the gardener;
// one-shot presses (tool select, interact, sleep, restart, buy) are queued as
// bit flags and taken once by the loop. Pointer clicks carry field coords.

export const ACTION_CONFIRM = 1;
export const ACTION_INTERACT = 2;
export const ACTION_SLEEP = 4;
export const ACTION_RESTART = 8;
export const ACTION_BUY = 16;
export const ACTION_NEXT_SEED = 32;

const UP = new Set(['ArrowUp', 'KeyW']);
const DOWN = new Set(['ArrowDown', 'KeyS']);
const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);

export function createInput(target, toField) {
  const held = { up: false, down: false, left: false, right: false };
  let actions = 0;
  let toolPick = -1;
  const clicks = [];

  window.addEventListener('keydown', (event) => {
    if (UP.has(event.code)) held.up = true;
    else if (DOWN.has(event.code)) held.down = true;
    else if (LEFT.has(event.code)) held.left = true;
    else if (RIGHT.has(event.code)) held.right = true;
    else if (!event.repeat && (event.code === 'Space' || event.code === 'Enter')) actions |= ACTION_CONFIRM | ACTION_INTERACT;
    else if (!event.repeat && event.code === 'KeyE') actions |= ACTION_INTERACT;
    else if (!event.repeat && event.code === 'KeyN') actions |= ACTION_SLEEP;
    else if (!event.repeat && event.code === 'KeyR') actions |= ACTION_RESTART;
    else if (!event.repeat && event.code === 'KeyB') actions |= ACTION_BUY;
    else if (!event.repeat && (event.code === 'Tab' || event.code === 'KeyQ')) actions |= ACTION_NEXT_SEED;
    else if (!event.repeat && event.code === 'Digit1') toolPick = 0;
    else if (!event.repeat && event.code === 'Digit2') toolPick = 1;
    else if (!event.repeat && event.code === 'Digit3') toolPick = 2;
    else if (!event.repeat && event.code === 'Digit4') toolPick = 3;
    else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (UP.has(event.code)) held.up = false;
    else if (DOWN.has(event.code)) held.down = false;
    else if (LEFT.has(event.code)) held.left = false;
    else if (RIGHT.has(event.code)) held.right = false;
  });
  window.addEventListener('blur', () => {
    held.up = held.down = held.left = held.right = false;
  });
  target.addEventListener('pointerdown', (event) => {
    const p = toField(event.clientX, event.clientY);
    clicks.push(p);
    actions |= ACTION_CONFIRM;
  });

  return {
    move() {
      return {
        x: (held.right ? 1 : 0) - (held.left ? 1 : 0),
        y: (held.down ? 1 : 0) - (held.up ? 1 : 0),
      };
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeToolPick() {
      const picked = toolPick;
      toolPick = -1;
      return picked;
    },
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
  };
}
