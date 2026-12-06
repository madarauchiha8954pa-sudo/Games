export function createWorld() {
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
      { id: "west", x: 350, y: 390, angle: 0.28, targetAngle: 0, polarity: "positive" },
      { id: "east", x: 610, y: 390, angle: Math.PI - 0.24, targetAngle: Math.PI, polarity: "negative" },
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
