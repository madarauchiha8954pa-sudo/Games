export function markLevelComplete(state, levelIndex) {
  const completed = state.progress.completedLevels;
  if (!completed.includes(levelIndex)) completed.push(levelIndex);
  state.progress.unlockedLevelIndex = Math.max(
    state.progress.unlockedLevelIndex,
    Math.min(2, levelIndex + 1),
  );
}
