import { createWorld } from "./world.js";

export function markLevelComplete(state, levelIndex) {
  const completed = state.progress.completedLevels;
  if (!completed.includes(levelIndex)) completed.push(levelIndex);
  state.progress.unlockedLevelIndex = Math.max(
    state.progress.unlockedLevelIndex,
    Math.min(3, levelIndex + 1),
  );
}

export function loadLevel(state, levelIndex) {
  if (!Number.isInteger(levelIndex) || levelIndex < 0 || levelIndex > 3) {
    throw new RangeError(`Unknown level index: ${levelIndex}`);
  }
  if (levelIndex > state.progress.unlockedLevelIndex) {
    throw new Error(`Level ${levelIndex + 1} is still locked.`);
  }

  state.levelIndex = levelIndex;
  state.world = createWorld(levelIndex);
  state.player.x = state.world.spawn.x;
  state.player.y = state.world.spawn.y;
  state.player.vx = 0;
  state.player.vy = 0;
  state.player.grounded = false;
  state.player.health = 3;
  state.player.invulnerability = 0;
  for (const action of Object.keys(state.input)) state.input[action] = false;
  state.elapsed = 0;
  state.screen = "playing";
  state.gameWon = false;
  state.endingStartedAt = null;
  state.activeTheodoliteId = null;
  state.carriedBlockId = null;
  state.alignment = 0;
  state.angleAligned = false;
  state.isAligned = false;
  state.alignmentObstructed = false;
  state.lastMessage = `Level ${levelIndex + 1} loaded.`;
  state.objective = "Survey the volcanic route and build stable viaducts.";
  state.tutorialStep = 0;
}
