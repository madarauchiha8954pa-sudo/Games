
function createLevelTwoWorld() {
  return {
    width: 960,
    height: 540,
    floorY: 430,
    platforms: [
      { x: 0, y: 430, width: 285, height: 110, kind: "basalt" },
      { x: 440, y: 430, width: 80, height: 110, kind: "basalt" },
      { x: 675, y: 430, width: 285, height: 110, kind: "basalt" },
      { x: 70, y: 354, width: 95, height: 16, kind: "ledge" },
      { x: 760, y: 354, width: 95, height: 16, kind: "ledge" },
    ],
    chasms: [
      { x: 285, width: 155 },
      { x: 520, width: 155 },
    ],
    theodolites: [
      { id: "crossing-west", side: "west", partnerId: "crossing-midwest", x: 252, y: 390, angle: 0.19, targetAngle: 0, polarity: "positive" },
      { id: "crossing-midwest", side: "east", partnerId: "crossing-west", x: 456, y: 390, angle: Math.PI - 0.16, targetAngle: Math.PI, polarity: "negative" },
      { id: "crossing-mideast", side: "west", partnerId: "crossing-east", x: 503, y: 390, angle: 0.22, targetAngle: 0, polarity: "positive" },
      { id: "crossing-east", side: "east", partnerId: "crossing-mideast", x: 692, y: 390, angle: Math.PI - 0.2, targetAngle: Math.PI, polarity: "negative" },
    ],
    blocks: [
      { id: "crossing-amber-1", polarity: "positive", x: 84, y: 408, width: 24, height: 22, pairedWith: null, locked: false },
      { id: "crossing-cyan-1", polarity: "negative", x: 128, y: 408, width: 24, height: 22, pairedWith: null, locked: false },
      { id: "crossing-amber-2", polarity: "positive", x: 180, y: 408, width: 24, height: 22, pairedWith: null, locked: false },
      { id: "crossing-cyan-2", polarity: "negative", x: 224, y: 408, width: 24, height: 22, pairedWith: null, locked: false },
    ],
    bridges: [
      { id: "western-viaduct", x: 285, y: 407, width: 155, height: 23, active: false, stability: 0 },
      { id: "eastern-viaduct", x: 520, y: 407, width: 155, height: 23, active: false, stability: 0 },
    ],
    rotatingPlatforms: [],
    safeZones: [],
    alignmentObstacles: [],
    vents: [
      {
        id: "crossing-west-vent",
        x: 172,
        originX: 172,
        travel: 58,
        travelPeriod: 7,
        y: 430,
        width: 38,
        height: 34,
        startAt: 12,
        warningDuration: 2,
        activeDuration: 3,
        cooldown: 7,
        phase: "dormant",
      },
      {
        id: "crossing-mid-vent",
        x: 452,
        originX: 452,
        travel: 24,
        travelPeriod: 5,
        y: 430,
        width: 34,
        height: 34,
        startAt: 20,
        warningDuration: 2.5,
        activeDuration: 3.5,
        cooldown: 9,
        phase: "dormant",
      },
    ],
    spawn: { x: 54, y: 380 },
    decorations: [
      { x: 48, y: 390, size: 15 },
      { x: 250, y: 372, size: 17 },
      { x: 471, y: 377, size: 14 },
      { x: 706, y: 377, size: 18 },
      { x: 910, y: 392, size: 16 },
    ],
  };
}

function createLevelThreeWorld() {
  return {
    width: 960,
    height: 540,
    floorY: 430,
    platforms: [
      { x: 0, y: 430, width: 210, height: 110, kind: "basalt" },
      { x: 350, y: 430, width: 80, height: 110, kind: "basalt" },
      { x: 565, y: 430, width: 80, height: 110, kind: "basalt" },
      { x: 820, y: 430, width: 140, height: 110, kind: "basalt" },
      { x: 30, y: 354, width: 76, height: 16, kind: "ledge" },
      { x: 848, y: 354, width: 74, height: 16, kind: "ledge" },
    ],
    chasms: [
      { x: 210, width: 140 },
      { x: 430, width: 135 },
      { x: 645, width: 175 },
    ],
    theodolites: [
      { id: "caldera-west-1", side: "west", partnerId: "caldera-east-1", x: 188, y: 390, angle: 0.21, targetAngle: 0, polarity: "positive" },
      { id: "caldera-east-1", side: "east", partnerId: "caldera-west-1", x: 367, y: 390, angle: Math.PI - 0.2, targetAngle: Math.PI, polarity: "negative" },
      { id: "caldera-west-2", side: "west", partnerId: "caldera-east-2", x: 410, y: 390, angle: 0.23, targetAngle: 0, polarity: "positive" },
      { id: "caldera-east-2", side: "east", partnerId: "caldera-west-2", x: 584, y: 390, angle: Math.PI - 0.19, targetAngle: Math.PI, polarity: "negative" },
      { id: "caldera-west-3", side: "west", partnerId: "caldera-east-3", x: 626, y: 390, angle: 0.18, targetAngle: 0, polarity: "positive" },
      { id: "caldera-east-3", side: "east", partnerId: "caldera-west-3", x: 842, y: 390, angle: Math.PI - 0.22, targetAngle: Math.PI, polarity: "negative" },
    ],
    blocks: [
      { id: "caldera-amber-1", polarity: "positive", x: 8, y: 408, width: 24, height: 22, pairedWith: null, locked: false },
      { id: "caldera-cyan-1", polarity: "negative", x: 39, y: 408, width: 24, height: 22, pairedWith: null, locked: false },
      { id: "caldera-amber-2", polarity: "positive", x: 70, y: 408, width: 24, height: 22, pairedWith: null, locked: false },
      { id: "caldera-cyan-2", polarity: "negative", x: 101, y: 408, width: 24, height: 22, pairedWith: null, locked: false },
      { id: "caldera-amber-3", polarity: "positive", x: 132, y: 408, width: 24, height: 22, pairedWith: null, locked: false },
      { id: "caldera-cyan-3", polarity: "negative", x: 163, y: 408, width: 24, height: 22, pairedWith: null, locked: false },
    ],
    bridges: [
      { id: "caldera-west-viaduct", x: 210, y: 407, width: 140, height: 23, active: false, stability: 0, obstacleIds: ["west-blocker"] },
      { id: "caldera-middle-viaduct", x: 430, y: 407, width: 135, height: 23, active: false, stability: 0, obstacleIds: ["middle-blocker"] },
      { id: "caldera-east-viaduct", x: 645, y: 407, width: 175, height: 23, active: false, stability: 0, obstacleIds: ["east-blocker"] },
    ],
    rotatingPlatforms: [
      { id: "west-crust", x: 366, y: 356, originX: 366, originY: 356, width: 48, height: 12, angle: 0, speed: 0.65, travel: 12 },
      { id: "middle-crust", x: 579, y: 352, originX: 579, originY: 352, width: 50, height: 12, angle: 0.4, speed: -0.52, travel: 10 },
      { id: "east-crust", x: 738, y: 360, originX: 738, originY: 360, width: 58, height: 12, angle: 0.1, speed: 0.78, travel: 14 },
    ],
    safeZones: [
      { x: 62, y: 424, width: 76, height: 6, label: "WEST SAFE ZONE" },
      { x: 352, y: 424, width: 76, height: 6, label: "CALDERA 1" },
      { x: 567, y: 424, width: 76, height: 6, label: "CALDERA 2" },
      { x: 844, y: 424, width: 92, height: 6, label: "EAST SAFE ZONE" },
    ],
    alignmentObstacles: [
      { id: "west-blocker", x: 270, y: 376, width: 16, height: 34, period: 20, blockedDuration: 12, phaseOffset: 0, blocking: true },
      { id: "middle-blocker", x: 483, y: 371, width: 18, height: 39, period: 20, blockedDuration: 12, phaseOffset: 0, blocking: true },
      { id: "east-blocker", x: 710, y: 377, width: 16, height: 33, period: 20, blockedDuration: 12, phaseOffset: 0, blocking: true },
    ],
    vents: [
      {
        id: "caldera-west-vent",
        x: 100,
        originX: 100,
        travel: 48,
        travelPeriod: 6.5,
        y: 430,
        width: 36,
        height: 34,
        startAt: 16,
        warningDuration: 2,
        activeDuration: 3,
        cooldown: 6,
        phase: "dormant",
      },
      {
        id: "caldera-east-vent",
        x: 856,
        originX: 856,
        travel: 35,
        travelPeriod: 5.5,
        y: 430,
        width: 36,
        height: 34,
        startAt: 28,
        warningDuration: 2,
        activeDuration: 3,
        cooldown: 7,
        phase: "dormant",
      },
    ],
    spawn: { x: 28, y: 380 },
    decorations: [
      { x: 224, y: 389, size: 15 },
      { x: 332, y: 384, size: 13 },
      { x: 444, y: 385, size: 15 },
      { x: 550, y: 383, size: 14 },
      { x: 657, y: 385, size: 13 },
      { x: 806, y: 388, size: 15 },
    ],
  };
}

export function createWorld(levelIndex = 0) {
  if (levelIndex === 1) return createLevelTwoWorld();
  if (levelIndex === 2) return createLevelThreeWorld();

  return {
    width: 960,
    height: 540,
    floorY: 430,
    platforms: [
      { x: 0, y: 430, width: 385, height: 110, kind: "basalt" },
      { x: 575, y: 430, width: 385, height: 110, kind: "basalt" },
      { x: 112, y: 354, width: 126, height: 16, kind: "ledge" },
      { x: 720, y: 354, width: 128, height: 16, kind: "ledge" },
    ],
    chasms: [{ x: 385, width: 190 }],
    theodolites: [
      { id: "west", side: "west", partnerId: "east", x: 350, y: 390, angle: 0.28, targetAngle: 0, polarity: "positive" },
      { id: "east", side: "east", partnerId: "west", x: 610, y: 390, angle: Math.PI - 0.24, targetAngle: Math.PI, polarity: "negative" },
    ],
    blocks: [
      { id: "amber", polarity: "positive", x: 244, y: 408, width: 24, height: 22, pairedWith: null, locked: false },
      { id: "cyan", polarity: "negative", x: 303, y: 408, width: 24, height: 22, pairedWith: null, locked: false },
    ],
    bridges: [
      { id: "alignment-viaduct", x: 385, y: 407, width: 190, height: 23, active: false, stability: 0 },
    ],
    rotatingPlatforms: [],
    safeZones: [],
    alignmentObstacles: [],
    vents: [
      {
        id: "west-vent",
        x: 158,
        y: 430,
        width: 42,
        height: 34,
        startAt: 24,
        warningDuration: 2.5,
        activeDuration: 4,
        cooldown: 13.5,
        phase: "dormant",
      },
    ],
    spawn: { x: 90, y: 380 },
    decorations: [
      { x: 72, y: 307, size: 23 },
      { x: 309, y: 374, size: 18 },
      { x: 644, y: 382, size: 24 },
      { x: 892, y: 307, size: 20 },
    ],
  };
}
