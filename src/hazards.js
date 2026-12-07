function setVentPhase(vent, elapsed) {
  const crustDuration = vent.crustDuration ?? 0;
  const cycle = vent.warningDuration + vent.activeDuration + crustDuration + vent.cooldown;
  const age = elapsed - vent.startAt;
  if (age < 0) {
    vent.phase = "dormant";
    return;
  }
  const time = age % cycle;
  if (time < vent.warningDuration) vent.phase = "warning";
  else if (time < vent.warningDuration + vent.activeDuration) vent.phase = "active";
  else if (time < vent.warningDuration + vent.activeDuration + crustDuration) vent.phase = "crusting";
  else vent.phase = "dormant";
}

function updateVentPosition(vent, elapsed) {
  if (!vent.travel) return;
  const period = vent.travelPeriod;
  let displacement;
  if (vent.movementPattern === "patrol") {
    const cycle = ((elapsed / period + (vent.movementPhase ?? 0)) % 2 + 2) % 2;
    displacement = (1 - Math.abs(cycle - 1) * 2) * vent.travel;
  } else {
    displacement = Math.sin(elapsed * Math.PI * 2 / period + (vent.movementPhase ?? 0)) * vent.travel;
  }
  if (vent.movementAxis === "y") vent.y = vent.originY + displacement;
  else vent.x = vent.originX + displacement;
}

function touches(left, right) {
  return left.x < right.x + right.width
    && left.x + left.width > right.x
    && left.y < right.y + right.height
    && left.y + left.height > right.y;
}

export function updateCoreHazards(state, delta) {
  const { world, player } = state;
  let surgeActive = false;
  for (const surge of world.magmaSurges ?? []) {
    if (state.elapsed < surge.startAt) {
      surge.phase = "dormant";
      continue;
    }
    const time = (state.elapsed - surge.startAt) % surge.period;
    if (time < surge.warningDuration) surge.phase = "warning";
    else if (time < surge.warningDuration + surge.activeDuration) {
      surge.phase = "active";
      surgeActive = true;
    } else surge.phase = "dormant";
  }

  for (const pulse of world.corePulses ?? []) {
    if (state.elapsed < pulse.startAt) {
      pulse.active = false;
      continue;
    }
    pulse.active = (state.elapsed - pulse.startAt) % pulse.period < pulse.duration;
  }

  if (surgeActive && player.invulnerability <= 0) {
    const bounds = { x: player.x, y: player.y, width: player.width, height: player.height };
    const surge = (world.magmaSurges ?? []).find((item) => (
      item.phase === "active" && touches(bounds, {
        x: item.x,
        y: item.y - item.height,
        width: item.width,
        height: item.height,
      })
    ));
    if (surge) resetPlayer(state, "A magma surge swept across the core shelf.");
  }
  state.corePulseActive = (world.corePulses ?? []).some((pulse) => pulse.active);
}

export function updateCalderaHazards(state, delta) {
  const { world, player } = state;
  let earthquakeActive = false;
  let earthquakeWarning = false;

  for (const quake of world.earthquakes ?? []) {
    if (state.elapsed < quake.startAt) {
      quake.phase = "dormant";
      continue;
    }
    const time = (state.elapsed - quake.startAt) % quake.period;
    if (time < quake.warningDuration) {
      quake.phase = "warning";
      earthquakeWarning = true;
    } else if (time < quake.warningDuration + quake.activeDuration) {
      quake.phase = "active";
      earthquakeActive = true;
    } else {
      quake.phase = "dormant";
    }
  }

  state.cameraShake = earthquakeActive
    ? Math.max(state.cameraShake ?? 0, 3.5)
    : earthquakeWarning
      ? Math.max(state.cameraShake ?? 0, 0.8)
      : Math.max(0, (state.cameraShake ?? 0) - delta * 12);

  for (const rock of world.fallingRocks ?? []) {
    if (state.elapsed < rock.startAt) {
      rock.phase = "dormant";
      rock.y = rock.originY;
      continue;
    }
    const time = (state.elapsed - rock.startAt) % rock.period;
    if (time < rock.warningDuration) {
      rock.phase = "warning";
      rock.y = rock.originY;
    } else if (time < rock.warningDuration + rock.fallDuration) {
      rock.phase = "falling";
      const progress = (time - rock.warningDuration) / rock.fallDuration;
      rock.y = rock.originY + (rock.targetY - rock.originY) * Math.min(1, progress);
    } else {
      rock.phase = "dormant";
      rock.y = rock.originY;
    }
  }

  if (player.invulnerability <= 0) {
    const bounds = { x: player.x, y: player.y, width: player.width, height: player.height };
    const rock = (world.fallingRocks ?? []).find((item) => (
      item.phase === "falling"
      && touches(bounds, item)
    ));
    if (rock) resetPlayer(state, "A falling volcanic rock struck you. Regroup at the safe ledge.");
  }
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
  if (player.health === 0) {
    state.screen = "gameOver";
    state.lastMessage = `${reason} Survey over. Restart the level to try again.`;
  } else {
    state.lastMessage = reason;
  }
}

export function updateHazards(state, delta) {
  if (state.levelIndex === 2) updateCalderaHazards(state, delta);
  if (state.levelIndex === 3) updateCoreHazards(state, delta);
  for (const vent of state.world.vents) {
    setVentPhase(vent, state.elapsed);
    updateVentPosition(vent, state.elapsed);
  }
  const { player, world } = state;
  const bounds = { x: player.x, y: player.y, width: player.width, height: player.height };
  const crusted = world.vents.some((vent) => (
    vent.phase === "crusting"
    && touches(bounds, { x: vent.x, y: vent.y - 7, width: vent.width, height: 8 })
  ));
  player.movementFactor = crusted ? 0.58 : 1;
  if (crusted && !player.wasCrusted) state.lastMessage = "Cooling basalt crust is unstable and slows your footing.";
  if (!crusted && player.wasCrusted) state.lastMessage = "You are clear of the cooling crust.";
  player.wasCrusted = crusted;

  player.invulnerability = Math.max(0, player.invulnerability - delta);
  if (player.invulnerability > 0) return;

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
