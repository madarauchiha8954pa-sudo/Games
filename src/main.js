import { bindInput } from "./input.js";
import { drawScene, CANVAS_HEIGHT, CANVAS_WIDTH } from "./renderer.js";
import { createGameState } from "./state.js";
import { createWorld } from "./world.js";
import { updatePlayer } from "./physics.js";
import { updateTheodolites } from "./theodolite.js";
import { updateBlocks } from "./blocks.js";
import { updateBridges } from "./bridges.js";
import { updateHazards } from "./hazards.js";
import { updateTutorial } from "./tutorial.js";
import {
  updateLevelFourObjective,
  updateLevelThreeObjective,
  updateLevelTwoObjective,
} from "./objectives.js";
import { updateCaldera } from "./caldera.js";
import { updateAlignmentPuzzle } from "./alignment.js";
import { loadLevel } from "./progression.js";

const canvas = document.querySelector("#game-canvas");
const context = canvas?.getContext("2d");
if (!canvas || !context) throw new Error("Unable to initialize the game canvas.");

const state = createGameState();
state.world = createWorld(state.levelIndex);
const objective = document.querySelector("#objective");
const status = document.querySelector("#status");
const levelLabel = document.querySelector("#level-label");
const levelButtons = [...document.querySelectorAll("[data-level]")];
const completionActions = document.querySelector("#completion-actions");
const completionMessage = document.querySelector("#completion-message");
const replayButton = document.querySelector("#replay-level");
const nextButton = document.querySelector("#next-level");
const returnToLevelsButton = document.querySelector("#return-to-levels");
if (!objective || !status || !levelLabel || !completionActions || !completionMessage || !replayButton || !nextButton || !returnToLevelsButton) {
  throw new Error("The game interface is incomplete.");
}

bindInput(state, canvas);
for (const button of levelButtons) {
  button.addEventListener("click", () => {
    const levelIndex = Number(button.dataset.level);
    if (levelIndex <= state.progress.unlockedLevelIndex) loadLevel(state, levelIndex);
  });
}
replayButton.addEventListener("click", () => loadLevel(state, state.levelIndex));
nextButton.addEventListener("click", () => {
  const nextLevel = state.levelIndex + 1;
  if (nextLevel <= state.progress.unlockedLevelIndex && nextLevel < 4) loadLevel(state, nextLevel);
});
returnToLevelsButton.addEventListener("click", () => {
  state.screen = "levelSelect";
  state.lastMessage = "Choose an unlocked level from the level list.";
});
let previousTime = 0;

function frame(timestamp) {
  const delta = Math.min((timestamp - previousTime) / 1000 || 0, 0.05);
  previousTime = timestamp;
  state.renderElapsed = timestamp / 1000;
  if (state.screen === "playing") {
    state.elapsed += delta;
    updateTheodolites(state, delta);
    updateCaldera(state);
    updateAlignmentPuzzle(state);
    updateHazards(state, delta);
    updatePlayer(state, delta);
    updateBlocks(state);
    updateBridges(state);
    if (state.levelIndex === 0) updateTutorial(state);
    if (state.levelIndex === 1) updateLevelTwoObjective(state);
    if (state.levelIndex === 2) updateLevelThreeObjective(state);
    if (state.levelIndex === 3) updateLevelFourObjective(state);
  }
  drawScene(context, state);
  objective.textContent = state.objective;
  status.textContent = state.lastMessage;
  levelLabel.textContent = [
    "LEVEL 1 · THE ALIGNMENT CHAMBER",
    "LEVEL 2 · THE VOLCANIC CROSSING",
    "LEVEL 3 · THE SHATTERED CALDERA",
    "LEVEL 4 · THE CORE OF OBLIVION",
  ][state.levelIndex];
  for (const button of levelButtons) {
    const levelIndex = Number(button.dataset.level);
    button.disabled = levelIndex > state.progress.unlockedLevelIndex;
    button.classList.toggle("is-active", levelIndex === state.levelIndex);
    if (levelIndex === state.levelIndex) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  }
  completionActions.hidden = state.screen !== "complete";
  completionMessage.textContent = `${levelLabel.textContent} survey complete.`;
  nextButton.hidden = state.levelIndex >= 3 || state.levelIndex + 1 > state.progress.unlockedLevelIndex;
  requestAnimationFrame(frame);
}

canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
document.title = "Magma Theodolite";
requestAnimationFrame(frame);
