const KEY_MAP = new Map([
  ["a", "left"],
  ["arrowleft", "aimLeft"],
  ["d", "right"],
  ["arrowright", "aimRight"],
  ["w", "jump"],
  [" ", "jump"],
  ["e", "interact"],
  ["q", "nextScope"],
  ["f", "safeZone"],
  ["r", "construct"],
]);

export function bindInput(state, canvas) {
  const setKey = (event, pressed) => {
    const action = KEY_MAP.get(event.key.toLowerCase());
    if (!action) return;
    if (action === "jump" && pressed && !state.input.jump) {
      state.input.jumpPressed = true;
    }
    if (action === "interact" && pressed && !state.input.interact) {
      state.input.interactPressed = true;
    }
    if (action === "nextScope" && pressed && !state.input.nextScope) {
      state.input.nextScopePressed = true;
    }
    if (action === "safeZone" && pressed && !state.input.safeZone) {
      state.input.safeZonePressed = true;
    }
    if (action === "construct" && pressed && !state.input.construct) {
      state.input.constructPressed = true;
    }
    state.input[action] = pressed;
    if (action === "jump" || action === "aimLeft" || action === "aimRight") {
      event.preventDefault();
    }
  };

  window.addEventListener("keydown", (event) => setKey(event, true));
  window.addEventListener("keyup", (event) => setKey(event, false));
  window.addEventListener("blur", () => {
    for (const action of Object.keys(state.input)) state.input[action] = false;
  });
  canvas.addEventListener("pointerdown", () => canvas.focus());
}
