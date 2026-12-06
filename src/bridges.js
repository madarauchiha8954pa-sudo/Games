import { allBlocksPaired, isPairLocked } from "./blocks.js";

export function updateBridges(state) {
  const allPaired = allBlocksPaired(state.world);
  const hazardsClear = state.world.vents.every((vent) => vent.phase === "dormant");
  for (const bridge of state.world.bridges) {
    const wasActive = bridge.active;
    const blockers = bridge.obstacleIds ?? [];
    const pathClear = blockers.every((id) => (
      !state.world.alignmentObstacles.some((obstacle) => obstacle.id === id && obstacle.blocking)
    ));
    const crustsClear = (bridge.crustIds ?? []).every((id) => (
      !(state.world.temporaryCrust ?? []).some(
        (crust) => crust.id === id && (crust.phase === "formed" || crust.phase === "crumbling"),
      )
    ));
    const correctBlocks = bridge.requiredPairId
      ? isPairLocked(state.world, bridge.requiredPairId)
      : allPaired;
    const canBuild = state.angleAligned && correctBlocks && hazardsClear && pathClear && crustsClear;
    bridge.stability = canBuild ? Math.round(state.alignment * 100) : 0;
    bridge.active = canBuild && bridge.stability >= 87;
    if (bridge.active !== wasActive) {
      state.lastMessage = bridge.active
        ? `Stable viaduct locked at ${bridge.stability}% integrity.`
        : "Viaduct destabilized. Restore alignment, paired blocks, and safe conditions.";
    }
  }
}

export function isBridgeNetworkConnected(world) {
  const network = world.bridgeNetwork;
  if (!network) return world.bridges.length > 0 && world.bridges.every((bridge) => bridge.active);

  const reachable = new Set([network.entryNode]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const bridge of world.bridges) {
      if (bridge.active && reachable.has(bridge.fromNode) && !reachable.has(bridge.toNode)) {
        reachable.add(bridge.toNode);
        changed = true;
      }
    }
  }
  return reachable.has(network.exitNode)
    && world.bridges.every((bridge) => bridge.active);
}

export function activeBridgePlatforms(world) {
  return world.bridges
    .filter((bridge) => bridge.active)
    .map(({ x, y, width, height }) => ({ x, y, width, height, kind: "bridge" }));
}
