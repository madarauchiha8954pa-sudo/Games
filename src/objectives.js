export function updateLevelTwoObjective(state) {
  if (state.screen === "complete") return;
  const bridgesComplete = state.world.bridges.length > 0
    && state.world.bridges.every((bridge) => bridge.active);
  state.objective = bridgesComplete
    ? "2 / 2 · Cross both stable viaducts and reach the eastern safe platform."
    : "1 / 2 · Calibrate the scope network, pair both block sets, and time the vents.";
  if (bridgesComplete && state.player.x >= 870) {
    state.screen = "complete";
    state.objective = "Volcanic Crossing complete.";
    state.lastMessage = "Both viaducts are stable. The eastern platform is secure.";
  }
}
