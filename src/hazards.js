function setVentPhase(vent, elapsed) {
  const cycle = vent.warningDuration + vent.activeDuration + vent.cooldown;
  const age = elapsed - vent.startAt;
  if (age < 0) {
    vent.phase = "dormant";
    return;
  }
  const time = age % cycle;
  if (time < vent.warningDuration) vent.phase = "warning";
  else if (time < vent.warningDuration + vent.activeDuration) vent.phase = "active";
  else vent.phase = "dormant";
}

function touches(left, right) {
  return left.x < right.x + right.width
    && left.x + left.width > right.x
    && left.y < right.y + right.height
    && left.y + left.height > right.y;
}

function resetPlayer(state, reason) {
  const { player, world } = state;
  if (player.invulnerability > 0) return;
  const carriedBlock = world.blocks.find(({ id }) => id === state.carriedBlockId);
  if (carriedBlock) {
    carriedBlock.x = world.spawn.x;
    carriedBlock.y = world.floorY - carriedBlock.height;
  }
  state.carriedBlockId = null;
  player.x = world.spawn.x;
  player.y = world.spawn.y;
  player.vx = 0;
  player.vy = 0;
  player.health = Math.max(0, player.health - 1);
  player.invulnerability = 1.25;
  state.activeTheodoliteId = null;
  state.carriedBlockId = null;
  state.lastMessage = reason;
}

export function updateHazards(state, delta) {
  for (const vent of state.world.vents) {
    setVentPhase(vent, state.elapsed);
    if (vent.travel) {
      vent.x = vent.originX + Math.sin(state.elapsed * Math.PI * 2 / vent.travelPeriod) * vent.travel;
    }
  }
  const { player, world } = state;
  player.invulnerability = Math.max(0, player.invulnerability - delta);
  if (player.invulnerability > 0) return;

  const bounds = { x: player.x, y: player.y, width: player.width, height: player.height };
  const safeZone = world.safeZones.some((zone) => (
    bounds.x + bounds.width > zone.x
    && bounds.x < zone.x + zone.width
    && bounds.y + bounds.height >= zone.y - 20
  ));
  if (safeZone) return;
  const vent = world.vents.find((item) => (
    item.phase === "active"
    && touches(bounds, { x: item.x, y: item.y - 64, width: item.width, height: 64 })
  ));
  if (vent) {
    resetPlayer(state, "A basalt vent erupted beneath you. Regroup at the safe ledge.");
    return;
  }

  const inLava = world.chasms.some((chasm) => (
    bounds.x < chasm.x + chasm.width
    && bounds.x + bounds.width > chasm.x
    && bounds.y + bounds.height > 474
  ));
  if (inLava) resetPlayer(state, "Lava impact! You were returned to the last safe platform.");
}
