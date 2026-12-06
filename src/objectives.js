import { allBlocksPaired } from "./blocks.js";
import { markLevelComplete } from "./progression.js";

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
    markLevelComplete(state, 1);
  }
}

export function updateLevelThreeObjective(state) {
  if (state.screen === "complete") return;
  const paired = allBlocksPaired(state.world);
  const activeBridges = state.world.bridges.filter((bridge) => bridge.active).length;
  const blockersOpen = state.world.alignmentObstacles.every((obstacle) => !obstacle.blocking);
  const ventsDormant = state.world.vents.every((vent) => vent.phase === "dormant");

  if (!paired) {
    state.objective = "1 / 4 · Pair all three opposite-polarity block sets in the western safe zone.";
  } else if (!state.angleAligned) {
    state.objective = "2 / 4 · Calibrate all six scopes. Use Q to cycle through the instruments.";
  } else if (!blockersOpen) {
    state.objective = "3 / 4 · Wait in a safe zone for the synchronized alignment shutters to open.";
  } else if (!ventsDormant) {
    state.objective = "3 / 4 · Wait for vent cycles to cool before locking the viaducts.";
  } else if (activeBridges < state.world.bridges.length) {
    state.objective = `3 / 4 · Lock all viaducts (${activeBridges}/${state.world.bridges.length} stable).`;
  } else {
    state.objective = "4 / 4 · Cross the three connected bridges and reach the eastern safe zone.";
  }

  if (activeBridges === state.world.bridges.length && state.player.x >= 875) {
    state.screen = "complete";
    state.objective = "Shattered Caldera complete.";
    state.lastMessage = "All three viaducts are stable. The separated caldera platforms are connected.";
    markLevelComplete(state, 2);
  }
}
