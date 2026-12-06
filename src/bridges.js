import { allBlocksPaired } from "./blocks.js";

export function updateBridges(state) {
  const paired = allBlocksPaired(state.world);
  const hazardsClear = state.world.vents.every((vent) => vent.phase === "dormant");
  const canBuild = state.isAligned && paired && hazardsClear && !state.alignmentObstructed;

  for (const bridge of state.world.bridges) {
    const wasActive = bridge.active;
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
