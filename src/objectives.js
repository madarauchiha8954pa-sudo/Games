import { allBlocksPaired, isPairLocked } from "./blocks.js";
import { isBridgeNetworkConnected } from "./bridges.js";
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

export function updateLevelFourObjective(state) {
  if (state.screen === "complete") return;
  const { world } = state;
  const networkConnected = isBridgeNetworkConnected(world);
  world.exit.locked = !networkConnected;
  if (networkConnected) {
    state.objective = "All core viaducts registered. Reach the unlocked volcanic exit.";
    const playerBounds = {
      x: state.player.x,
      y: state.player.y,
      width: state.player.width,
      height: state.player.height,
    };
    const touchingExit = playerBounds.x < world.exit.x + world.exit.width
      && playerBounds.x + playerBounds.width > world.exit.x
      && playerBounds.y < world.exit.y + world.exit.height
      && playerBounds.y + playerBounds.height > world.exit.y;
    if (touchingExit) {
      state.screen = "complete";
      state.gameWon = true;
      state.endingStartedAt = state.elapsed;
      state.objective = "Magma Theodolite · Core of Oblivion stabilized.";
      state.lastMessage = "The volcanic core is stable. The survey is complete.";
      markLevelComplete(state, 3);
    }
    return;
  }

  const order = world.bridgeProgress.nextOrder;
  const bridge = world.bridges.find((item) => item.sequenceOrder === order);
  const completeCount = world.bridgeProgress.completedIds.length;

  if (!bridge) {
    state.objective = "Core network complete. Find the volcanic exit.";
    return;
  }

  if (!isPairLocked(world, bridge.requiredPairId)) {
    state.objective = `${order} / 4 · Press E beside +/− blocks marked for circuit ${order} to carry and pair them.`;
  } else if (!world.alignmentStages.find((stage) => stage.order === order)?.angleAligned) {
    state.objective = `${order} / 4 · Calibrate the active core scopes; use Q to switch instruments.`;
  } else if (world.alignmentStages.find((stage) => stage.order === order)?.obstructed) {
    state.objective = `${order} / 4 · Wait for the temporary crust to clear the active laser path.`;
  } else if (!bridge.ready) {
    state.objective = `${order} / 4 · Wait for vent and crust hazards to clear (${completeCount}/4 viaducts registered).`;
  } else {
    state.objective = `${order} / 4 · At the control point, press R to lock viaduct ${order}.`;
  }

}
