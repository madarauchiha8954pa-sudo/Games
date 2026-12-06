import { createWorld } from "./world.js";

const PROGRESS_STORAGE_KEY = "magma-theodolite-progress";

function getProgressStorage(storage) {
  if (storage) return storage;
  return typeof window === "undefined" ? null : window.localStorage;
}

export function loadProgress(storage) {
  const target = getProgressStorage(storage);
  if (!target) return { completedLevels: [], unlockedLevelIndex: 0 };

  const saved = target.getItem(PROGRESS_STORAGE_KEY);
  if (saved === null) return { completedLevels: [], unlockedLevelIndex: 0 };

  let progress;
  try {
    progress = JSON.parse(saved);
  } catch (error) {
    throw new Error("Saved Magma Theodolite progress is not valid JSON.", { cause: error });
  }
  const validLevels = Array.isArray(progress?.completedLevels)
    && progress.completedLevels.every((level) => Number.isInteger(level) && level >= 0 && level <= 3);
  if (!validLevels || !Number.isInteger(progress.unlockedLevelIndex)
    || progress.unlockedLevelIndex < 0 || progress.unlockedLevelIndex > 3) {
    throw new Error("Saved Magma Theodolite progress has an invalid format.");
  }
  return {
    completedLevels: [...new Set(progress.completedLevels)],
    unlockedLevelIndex: progress.unlockedLevelIndex,
  };
}

function saveProgress(progress, storage) {
  const target = getProgressStorage(storage);
  if (!target) return;
  target.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
}

export function markLevelComplete(state, levelIndex, storage) {
  const completed = state.progress.completedLevels;
  if (!completed.includes(levelIndex)) completed.push(levelIndex);
  state.progress.unlockedLevelIndex = Math.max(
    state.progress.unlockedLevelIndex,
    Math.min(3, levelIndex + 1),
  );
  saveProgress(state.progress, storage);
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
