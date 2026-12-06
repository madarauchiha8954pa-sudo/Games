import { allBlocksPaired, isPairLocked } from "./blocks.js";

function bridgeReadiness(state, bridge, allPaired) {
  const requiredVentIds = bridge.requiredVentIds;
  const vents = requiredVentIds
    ? state.world.vents.filter((vent) => requiredVentIds.includes(vent.id))
    : state.world.vents;
  const hazardsClear = requiredVentIds
    ? vents.length === requiredVentIds.length && vents.every((vent) => vent.phase === "dormant")
    : vents.every((vent) => vent.phase === "dormant");
  const blockersClear = (bridge.obstacleIds ?? []).every((id) => (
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
  const alignmentStage = bridge.alignmentStageOrder
    ? state.world.alignmentStages.find(({ order }) => order === bridge.alignmentStageOrder)
    : null;
  const alignmentValid = alignmentStage ? alignmentStage.ready : state.angleAligned;
  const alignment = alignmentStage ? alignmentStage.alignment : state.alignment;
  const valid = alignmentValid && correctBlocks && hazardsClear && blockersClear && crustsClear;
  const stability = valid ? Math.round(alignment * 100) : 0;
  return { valid: valid && stability >= 87, stability };
}

function updateSequencedBridges(state, allPaired) {
  const { world, input } = state;
  const currentOrder = world.bridgeProgress.nextOrder;
  for (const bridge of world.bridges) {
    if (bridge.complete) {
      bridge.active = true;
      bridge.stability = 100;
      bridge.ready = true;
      continue;
    }
    if (bridge.sequenceOrder !== currentOrder) {
      bridge.active = false;
      bridge.stability = 0;
      bridge.ready = false;
      continue;
    }
    const readiness = bridgeReadiness(state, bridge, allPaired);
    bridge.stability = readiness.stability;
    bridge.ready = readiness.valid;
    bridge.active = false;
  }

  if (!input.constructPressed) return;
  input.constructPressed = false;
  const currentBridge = world.bridges.find(({ sequenceOrder }) => sequenceOrder === currentOrder);
  if (!currentBridge) {
    state.lastMessage = "All core viaduct sections are already commissioned.";
    return;
  }
  const centerX = state.player.x + state.player.width / 2;
  const centerY = state.player.y + state.player.height / 2;
  if (Math.hypot(centerX - currentBridge.controlPoint.x, centerY - currentBridge.controlPoint.y) > 82) {
    state.lastMessage = `Reach the control point for viaduct ${currentOrder} before locking it.`;
    return;
  }
  if (!currentBridge.ready) {
    state.lastMessage = `Viaduct ${currentOrder} is not ready. Check its polarity pair, aim, vents, and crust window.`;
    return;
  }

  currentBridge.complete = true;
  currentBridge.active = true;
  currentBridge.completedAt = state.elapsed;
  currentBridge.stability = 100;
  world.bridgeProgress.completedIds.push(currentBridge.id);
  world.bridgeProgress.nextOrder += 1;
  if (currentBridge.alignmentStageOrder) {
    const completedStage = world.alignmentStages.find(
      ({ order }) => order === currentBridge.alignmentStageOrder,
    );
    if (!completedStage) {
      throw new Error(`Missing alignment stage ${currentBridge.alignmentStageOrder}.`);
    }
    completedStage.complete = true;
    world.alignmentProgress.completedStageIds.push(completedStage.id);
    world.alignmentProgress.nextOrder += 1;
    const nextStage = world.alignmentStages.find(
      ({ order }) => order === world.alignmentProgress.nextOrder,
    );
    state.activeTheodoliteId = nextStage?.scopeIds[0] ?? null;
  }
  state.lastMessage = `Viaduct ${currentOrder} registered. Proceed to the next basalt shelf.`;
}

export function updateBridges(state) {
  const allPaired = allBlocksPaired(state.world);
  if (state.world.bridgeProgress) {
    updateSequencedBridges(state, allPaired);
    return;
  }

  state.input.constructPressed = false;
  for (const bridge of state.world.bridges) {
    const wasActive = bridge.active;
    const readiness = bridgeReadiness(state, bridge, allPaired);
    bridge.stability = readiness.stability;
    bridge.active = readiness.valid;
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
    && world.bridges.every((bridge) => (
      bridge.active && (bridge.sequenceOrder === undefined || bridge.complete)
    ));
}

export function activeBridgePlatforms(world) {
  return world.bridges
    .filter((bridge) => bridge.active)
    .map(({ x, y, width, height }) => ({ x, y, width, height, kind: "bridge" }));
}
