import { playFeedback } from "./audio.js";
import { findTheodoliteAt } from "./theodolite.js";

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
  ["escape", "pause"],
  ["p", "pause"],
]);

export function bindInput(state, canvas) {
  const setKey = (event, pressed) => {
    const action = KEY_MAP.get(event.key.toLowerCase());
    if (!action) return;
    if (action === "pause") {
      if (pressed && !state.input.pause) {
        state.input.pausePressed = true;
        playFeedback("confirm");
      }
      state.input.pause = pressed;
      event.preventDefault();
      return;
    }
    if (action === "jump" && pressed && !state.input.jump) {
      state.input.jumpPressed = true;
      playFeedback("jump");
    }
    if (action === "interact" && pressed && !state.input.interact) {
      state.input.interactPressed = true;
      playFeedback("interact");
    }
    if (action === "nextScope" && pressed && !state.input.nextScope) {
      state.input.nextScopePressed = true;
    }
    if (action === "safeZone" && pressed && !state.input.safeZone) {
      state.input.safeZonePressed = true;
    }
    if (action === "construct" && pressed && !state.input.construct) {
      state.input.constructPressed = true;
      playFeedback("construct");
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
  canvas.addEventListener("pointerdown", (event) => {
    canvas.focus();
    if (state.screen !== "playing") return;

    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * canvas.width / bounds.width;
    const y = (event.clientY - bounds.top) * canvas.height / bounds.height;
    const scope = findTheodoliteAt(state, x, y);
    if (!scope) return;

    state.activeTheodoliteId = scope.id;
    state.lastMessage = `Mouse-selected ${scope.id} theodolite. Use the arrow keys to calibrate.`;
    playFeedback("confirm");
  });
  canvas.addEventListener("pointermove", (event) => {
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * canvas.width / bounds.width;
    const y = (event.clientY - bounds.top) * canvas.height / bounds.height;
    const cursor = state.screen === "playing" && findTheodoliteAt(state, x, y)
      ? "pointer"
      : "";
    if (canvas.style.cursor !== cursor) canvas.style.cursor = cursor;
  });
}
