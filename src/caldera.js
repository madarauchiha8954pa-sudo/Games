export function segmentIntersectsRectangle(start, end, rectangle) {
  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;
  let low = 0;
  let high = 1;
  const edges = [
    [-deltaX, start.x - rectangle.x],
    [deltaX, rectangle.x + rectangle.width - start.x],
    [-deltaY, start.y - rectangle.y],
    [deltaY, rectangle.y + rectangle.height - start.y],
  ];

  for (const [direction, distance] of edges) {
    if (direction === 0) {
      if (distance < 0) return false;
      continue;
    }
    const ratio = distance / direction;
    if (direction < 0) low = Math.max(low, ratio);
    else high = Math.min(high, ratio);
    if (low > high) return false;
  }
  return true;
}

function isBlockedBy(obstacle, scope, partner) {
  if (!obstacle.blocking || !partner) return false;
  return segmentIntersectsRectangle(
    { x: scope.x, y: scope.y },
    { x: partner.x, y: partner.y },
    obstacle,
  );
}

function updateTemporaryCrust(world, elapsed) {
  for (const crust of world.temporaryCrust ?? []) {
    if (elapsed < crust.startAt) {
      crust.phase = "dormant";
      continue;
    }
    const time = (elapsed - crust.startAt) % crust.period;
    const warningEnd = crust.warningDuration;
    const formedEnd = warningEnd + crust.formedDuration;
    const crumblingEnd = formedEnd + crust.crumblingDuration;
    if (time < warningEnd) crust.phase = "warning";
    else if (time < formedEnd) crust.phase = "formed";
    else if (time < crumblingEnd) crust.phase = "crumbling";
    else crust.phase = "dormant";
  }
}

function isCrustBlocking(crust, scope, partner) {
  return (crust.phase === "formed" || crust.phase === "crumbling")
    && segmentIntersectsRectangle(
      { x: scope.x, y: scope.y },
      { x: partner.x, y: partner.y },
      crust,
    );
}

function updateSafeZone(state) {
  if (!state.input.safeZonePressed) return;
  state.input.safeZonePressed = false;
  const playerCenter = state.player.x + state.player.width / 2;
  const zone = state.world.safeZones.find((item) => (
    playerCenter >= item.x - 16 && playerCenter <= item.x + item.width + 16
  ));
  if (!zone) {
    state.lastMessage = "Stand inside a marked safe zone to establish a checkpoint.";
    return;
  }

  state.world.spawn = {
    x: zone.x + zone.width / 2 - state.player.width / 2,
    y: zone.y - state.player.height,
  };
  state.player.health = 3;
  state.lastMessage = `${zone.label} checkpoint secured. Health restored.`;
}

export function updateCaldera(state) {
  const { world } = state;
  for (const platform of world.rotatingPlatforms) {
    const motion = state.elapsed * platform.speed;
    platform.angle = Math.sin(motion) * 0.42;
    platform.x = platform.originX + Math.sin(motion * 0.7) * platform.travel;
    platform.y = platform.originY + Math.cos(motion) * 4;
  }
  for (const obstacle of world.alignmentObstacles) {
    obstacle.blocking = (state.elapsed + obstacle.phaseOffset) % obstacle.period
      < obstacle.blockedDuration;
  }
  updateTemporaryCrust(world, state.elapsed);

  state.alignmentObstructed = world.theodolites.some((scope) => {
    const partner = world.theodolites.find(({ id }) => id === scope.partnerId);
    return world.alignmentObstacles.some((obstacle) => isBlockedBy(obstacle, scope, partner))
      || (world.temporaryCrust ?? []).some((crust) => isCrustBlocking(crust, scope, partner));
  });
  state.isAligned = state.angleAligned && !state.alignmentObstructed;
  updateSafeZone(state);

  for (const crystal of world.rotatingCrystals ?? []) {
    crystal.angle = crystal.targetAngle
      + Math.sin(state.elapsed * crystal.speed) * 0.72;
    crystal.aligned = Math.abs(
      ((crystal.angle - crystal.targetAngle + Math.PI) % (Math.PI * 2)) - Math.PI
    ) < 0.16;
  }

  for (const platform of world.unstablePlatforms ?? []) {
    if (state.elapsed < platform.startAt) {
      platform.phase = "stable";
      continue;
    }
    const time = (state.elapsed - platform.startAt) % platform.period;
    if (time < platform.warningDuration) platform.phase = "warning";
    else if (time < platform.warningDuration + platform.collapsedDuration) platform.phase = "collapsed";
    else platform.phase = "stable";
  }
}

export function rotatingPlatformCollisionBounds(platform) {
  const cosine = Math.abs(Math.cos(platform.angle));
  const sine = Math.abs(Math.sin(platform.angle));
  const width = platform.width * cosine + platform.height * sine;
  const height = platform.width * sine + platform.height * cosine;
  return {
    x: platform.x + (platform.width - width) / 2,
    y: platform.y + (platform.height - height) / 2,
    width,
    height,
    kind: "rotating",
  };
}
