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
import { loadLevel, loadProgress } from "./progression.js";
import { isAudioSupported, playFeedback, setAudioEnabled } from "./audio.js";

const LEVEL_LABELS = [
  "LEVEL 1 · THE ALIGNMENT CHAMBER",
  "LEVEL 2 · THE VOLCANIC CROSSING",
  "LEVEL 3 · THE SHATTERED CALDERA",
  "LEVEL 4 · THE CORE OF OBLIVION",
];
const LEVEL_NAMES = [
  "Alignment Chamber",
  "Volcanic Crossing",
  "Shattered Caldera",
  "Core of Oblivion",
];

function updateText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}

function updateHidden(element, hidden) {
  if (element.hidden !== hidden) element.hidden = hidden;
}

const canvas = document.querySelector("#game-canvas");
const context = canvas?.getContext("2d");
if (!canvas || !context) throw new Error("Unable to initialize the game canvas.");

const state = createGameState();
state.progress = loadProgress();
state.world = createWorld(state.levelIndex);
const objective = document.querySelector("#objective");
const status = document.querySelector("#status");
const levelLabel = document.querySelector("#level-label");
const levelButtons = [...document.querySelectorAll("[data-level]")];
const levelSelect = document.querySelector("#level-select");
const mainMenu = document.querySelector("#main-menu");
const pauseMenu = document.querySelector("#pause-menu");
const gameOverMenu = document.querySelector("#game-over-menu");
const startupOverlay = document.querySelector("#startup-overlay");
const selectionActions = document.querySelector("#selection-actions");
const startButton = document.querySelector("#start-game");
const openLevelSelectButton = document.querySelector("#open-level-select");
const resumeButton = document.querySelector("#resume-game");
const restartButton = document.querySelector("#restart-level");
const mainMenuButton = document.querySelector("#main-menu-button");
const retryButton = document.querySelector("#retry-level");
const gameOverMainMenuButton = document.querySelector("#game-over-main-menu");
const backToMenuButton = document.querySelector("#back-to-menu");
const soundToggle = document.querySelector("#sound-toggle");
const completionActions = document.querySelector("#completion-actions");
const completionMessage = document.querySelector("#completion-message");
const replayButton = document.querySelector("#replay-level");
const nextButton = document.querySelector("#next-level");
const returnToLevelsButton = document.querySelector("#return-to-levels");
if (!objective || !status || !levelLabel || !levelSelect || !mainMenu || !pauseMenu
  || !gameOverMenu || !startupOverlay || !selectionActions || !startButton
  || !openLevelSelectButton || !resumeButton || !restartButton || !mainMenuButton
  || !retryButton || !gameOverMainMenuButton || !backToMenuButton || !soundToggle
  || !completionActions || !completionMessage || !replayButton || !nextButton
  || !returnToLevelsButton) {
  throw new Error("The game interface is incomplete.");
}

bindInput(state, canvas);
function loadAndFocusLevel(levelIndex) {
  loadLevel(state, levelIndex);
  canvas.focus();
}

startButton.addEventListener("click", () => {
  playFeedback("confirm");
  loadAndFocusLevel(0);
});
openLevelSelectButton.addEventListener("click", () => {
  playFeedback("confirm");
  state.screen = "levelSelect";
});
resumeButton.addEventListener("click", () => {
  state.screen = "playing";
  canvas.focus();
});
restartButton.addEventListener("click", () => loadAndFocusLevel(state.levelIndex));
retryButton.addEventListener("click", () => loadAndFocusLevel(state.levelIndex));
mainMenuButton.addEventListener("click", () => {
  state.screen = "menu";
});
gameOverMainMenuButton.addEventListener("click", () => {
  state.screen = "menu";
});
backToMenuButton.addEventListener("click", () => {
  state.screen = "menu";
});
soundToggle.disabled = !isAudioSupported();
if (!isAudioSupported()) {
  soundToggle.textContent = "Sound unavailable";
  soundToggle.setAttribute("aria-pressed", "false");
}
soundToggle.addEventListener("click", () => {
  const enabled = soundToggle.getAttribute("aria-pressed") !== "true";
  setAudioEnabled(enabled);
  soundToggle.setAttribute("aria-pressed", String(enabled));
  soundToggle.textContent = enabled ? "Sound: on" : "Sound: off";
  if (enabled) playFeedback("confirm");
});
for (const button of levelButtons) {
  button.addEventListener("click", () => {
    const levelIndex = Number(button.dataset.level);
    if (levelIndex <= state.progress.unlockedLevelIndex) {
      playFeedback("confirm");
      loadAndFocusLevel(levelIndex);
    }
  });
}
replayButton.addEventListener("click", () => loadAndFocusLevel(state.levelIndex));
nextButton.addEventListener("click", () => {
  const nextLevel = state.levelIndex + 1;
  if (nextLevel <= state.progress.unlockedLevelIndex && nextLevel < 4) {
    loadAndFocusLevel(nextLevel);
  }
});
returnToLevelsButton.addEventListener("click", () => {
  state.screen = "levelSelect";
  state.lastMessage = "Choose an unlocked level from the level list.";
});
let previousTime = 0;
let previousScreen = state.screen;

function frame(timestamp) {
  const delta = Math.min((timestamp - previousTime) / 1000 || 0, 0.05);
  previousTime = timestamp;
  state.renderElapsed = timestamp / 1000;
  if (state.input.pausePressed) {
    state.input.pausePressed = false;
    if (state.screen === "playing") state.screen = "paused";
    else if (state.screen === "paused") state.screen = "playing";
  }
  if (state.screen === "playing") {
    state.elapsed += delta;
    updateTheodolites(state, delta);
    updateCaldera(state);
    updateAlignmentPuzzle(state);
    updateHazards(state, delta);
    if (state.screen === "playing") {
      updatePlayer(state, delta);
      if (state.screen === "playing") {
        updateBlocks(state);
        updateBridges(state);
        if (state.levelIndex === 0) updateTutorial(state);
        if (state.levelIndex === 1) updateLevelTwoObjective(state);
        if (state.levelIndex === 2) updateLevelThreeObjective(state);
        if (state.levelIndex === 3) updateLevelFourObjective(state);
      }
    }
  }
  if (state.screen === "complete" && previousScreen !== "complete") {
    playFeedback("construct");
  }
  previousScreen = state.screen;
  drawScene(context, state);
  updateText(objective, state.objective);
  updateText(status, state.lastMessage);
  updateText(levelLabel, LEVEL_LABELS[state.levelIndex]);
  for (const button of levelButtons) {
    const levelIndex = Number(button.dataset.level);
    const complete = state.progress.completedLevels.includes(levelIndex);
    const disabled = levelIndex > state.progress.unlockedLevelIndex;
    const active = levelIndex === state.levelIndex;
    const label = `${String(levelIndex + 1).padStart(2, "0")} · ${LEVEL_NAMES[levelIndex]}${complete ? " · Complete" : ""}`;
    const accessibleLabel = `Level ${levelIndex + 1}: ${LEVEL_NAMES[levelIndex]}${complete ? ", complete" : disabled ? ", locked" : ", unlocked"}`;
    if (button.disabled !== disabled) button.disabled = disabled;
    if (button.classList.contains("is-active") !== active) button.classList.toggle("is-active", active);
    if (button.classList.contains("is-complete") !== complete) button.classList.toggle("is-complete", complete);
    updateText(button, label);
    if (button.getAttribute("aria-label") !== accessibleLabel) {
      button.setAttribute("aria-label", accessibleLabel);
    }
    if (active && button.getAttribute("aria-current") !== "step") button.setAttribute("aria-current", "step");
    else if (!active && button.hasAttribute("aria-current")) button.removeAttribute("aria-current");
  }
  updateHidden(levelSelect, state.screen !== "levelSelect" && state.screen !== "menu");
  updateHidden(mainMenu, state.screen !== "menu");
  updateHidden(pauseMenu, state.screen !== "paused");
  updateHidden(gameOverMenu, state.screen !== "gameOver");
  updateHidden(selectionActions, state.screen !== "levelSelect");
  updateHidden(completionActions, state.screen !== "complete");
  updateText(completionMessage, state.gameWon
    ? "All four surveys complete. The volcanic core is stable."
    : `${LEVEL_LABELS[state.levelIndex]} survey complete.`);
  updateHidden(nextButton, state.levelIndex >= 3 || state.levelIndex + 1 > state.progress.unlockedLevelIndex);
  requestAnimationFrame(frame);
}

canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
document.title = "Magma Theodolite";
startupOverlay.hidden = true;
requestAnimationFrame(frame);
