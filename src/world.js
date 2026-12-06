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
    chasms: [{ x: 285, width: 155 }, { x: 520, width: 155 }],
    theodolites: [
      { id: "crossing-west", side: "west", x: 252, y: 390, angle: 0.19, targetAngle: 0, polarity: "positive" },
      { id: "crossing-midwest", side: "east", x: 456, y: 390, angle: Math.PI - 0.16, targetAngle: Math.PI, polarity: "negative" },
      { id: "crossing-mideast", side: "west", x: 503, y: 390, angle: 0.22, targetAngle: 0, polarity: "positive" },
      { id: "crossing-east", side: "east", x: 692, y: 390, angle: Math.PI - 0.2, targetAngle: Math.PI, polarity: "negative" },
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

export function createWorld(levelIndex = 0) {
  if (levelIndex === 1) return createLevelTwoWorld();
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
      { id: "west", side: "west", x: 350, y: 390, angle: 0.28, targetAngle: 0, polarity: "positive" },
      { id: "east", side: "east", x: 610, y: 390, angle: Math.PI - 0.24, targetAngle: Math.PI, polarity: "negative" },
    ],
    blocks: [
      { id: "amber", polarity: "positive", x: 244, y: 408, width: 24, height: 22, pairedWith: null, locked: false },
      { id: "cyan", polarity: "negative", x: 303, y: 408, width: 24, height: 22, pairedWith: null, locked: false },
    ],
    bridges: [
      { id: "alignment-viaduct", x: 385, y: 407, width: 190, height: 23, active: false, stability: 0 },
    ],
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
