export function createGameState() {
  return {
    levelIndex: 0,
    screen: "playing",
    elapsed: 0,
    lastMessage: "Inspect the chamber.",
    player: {
      x: 90,
      y: 380,
      width: 28,
      height: 42,
      vx: 0,
      vy: 0,
      grounded: false,
      health: 3,
      invulnerability: 0,
    },
    input: {
      left: false,
      right: false,
      jump: false,
      jumpPressed: false,
      interact: false,
      interactPressed: false,
      aimLeft: false,
      aimRight: false,
    },
    activeTheodoliteId: null,
    alignment: 0,
  };
}
