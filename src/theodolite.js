const AIM_SPEED = 1.15;
export const MAX_ANGLE_ERROR = 0.045;

export function angularError(angle, target) {
  return Math.abs(Math.atan2(Math.sin(angle - target), Math.cos(angle - target)));
}

export function isTheodoliteAligned(scope) {
  return angularError(scope.angle, scope.targetAngle) <= MAX_ANGLE_ERROR;
}

function distanceTo(player, theodolite) {
  const centerX = player.x + player.width / 2;
  const centerY = player.y + player.height / 2;
  return Math.hypot(centerX - theodolite.x, centerY - theodolite.y);
}

export function updateTheodolites(state, delta) {
  const { input, world } = state;
  if (input.nextScopePressed && state.activeTheodoliteId) {
    const activeIndex = world.theodolites.findIndex(({ id }) => id === state.activeTheodoliteId);
    const next = world.theodolites[(activeIndex + 1) % world.theodolites.length];
    state.activeTheodoliteId = next.id;
    state.lastMessage = `Remote calibration selected: ${next.id} theodolite.`;
  }
  input.nextScopePressed = false;

  if (input.interactPressed) {
    if (state.activeTheodoliteId) {
      state.activeTheodoliteId = null;
      state.lastMessage = "Theodolite control released.";
    } else {
      const nearest = world.theodolites
        .map((scope) => ({ scope, distance: distanceTo(state.player, scope) }))
        .filter((entry) => entry.distance <= 76)
        .sort((a, b) => a.distance - b.distance)[0];
      if (nearest) {
        state.activeTheodoliteId = nearest.scope.id;
        state.lastMessage = `Operating ${nearest.scope.id} theodolite. Use the arrow keys to calibrate.`;
      } else {
        state.lastMessage = "Move closer to a theodolite before operating it.";
      }
    }
  }
  input.interactPressed = false;

  const scope = world.theodolites.find(({ id }) => id === state.activeTheodoliteId);
  if (scope) {
    const direction = Number(input.aimRight) - Number(input.aimLeft);
    const side = scope.side ?? (scope.id === "west" ? "west" : "east");
    const limit = side === "west" ? Math.PI / 4 : Math.PI - Math.PI / 4;
    const minAngle = side === "west" ? -limit : limit;
    const maxAngle = side === "west" ? limit : Math.PI * 2 - limit;
    scope.angle = Math.max(minAngle, Math.min(maxAngle, scope.angle + direction * AIM_SPEED * delta));
    if (direction !== 0) state.lastMessage = "Fine-tune the beam until the alignment indicator turns green.";
  }

  const errors = world.theodolites.map((item) => angularError(item.angle, item.targetAngle));
  state.angleAligned = world.theodolites.every(isTheodoliteAligned);
  state.alignment = state.angleAligned
    ? 1
    : errors.length === 0
      ? 0
      : Math.max(0, 1 - errors.reduce((sum, error) => sum + error, 0) / errors.length / 0.35);
  state.isAligned = state.angleAligned && !state.alignmentObstructed;
}
