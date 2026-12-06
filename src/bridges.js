import { allBlocksPaired } from "./blocks.js";

export function updateBridges(state) {
  const paired = allBlocksPaired(state.world);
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
    const canBuild = state.angleAligned && paired && hazardsClear && pathClear && crustsClear;
    bridge.stability = canBuild ? Math.round(state.alignment * 100) : 0;
    bridge.active = canBuild && bridge.stability >= 87;
    if (bridge.active !== wasActive) {
      state.lastMessage = bridge.active
        ? `Stable viaduct locked at ${bridge.stability}% integrity.`
        : "Viaduct destabilized. Restore alignment, paired blocks, and safe conditions.";
    }
  }
}

export function activeBridgePlatforms(world) {
  return world.bridges
    .filter((bridge) => bridge.active)
    .map(({ x, y, width, height }) => ({ x, y, width, height, kind: "bridge" }));
}
