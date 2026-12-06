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
import { updateLevelThreeObjective, updateLevelTwoObjective } from "./objectives.js";
import { updateCaldera } from "./caldera.js";

const canvas = document.querySelector("#game-canvas");
const context = canvas?.getContext("2d");
if (!canvas || !context) throw new Error("Unable to initialize the game canvas.");

const state = createGameState();
state.world = createWorld(state.levelIndex);
const objective = document.querySelector("#objective");
const status = document.querySelector("#status");
const levelLabel = document.querySelector("#level-label");
if (!objective || !status || !levelLabel) throw new Error("The game interface is incomplete.");

bindInput(state, canvas);
let previousTime = 0;

function frame(timestamp) {
  const delta = Math.min((timestamp - previousTime) / 1000 || 0, 0.05);
  previousTime = timestamp;
  if (state.screen !== "complete") {
    state.elapsed += delta;
    updateTheodolites(state, delta);
    updateCaldera(state);
    updatePlayer(state, delta);
    updateBlocks(state);
    updateBridges(state);
    updateHazards(state, delta);
    if (state.levelIndex === 0) updateTutorial(state);
    if (state.levelIndex === 1) updateLevelTwoObjective(state);
    if (state.levelIndex === 2) updateLevelThreeObjective(state);
  }
  drawScene(context, state);
  objective.textContent = state.objective;
  status.textContent = state.lastMessage;
  levelLabel.textContent = [
    "LEVEL 1 · THE ALIGNMENT CHAMBER",
    "LEVEL 2 · THE VOLCANIC CROSSING",
    "LEVEL 3 · THE SHATTERED CALDERA",
  ][state.levelIndex];
  requestAnimationFrame(frame);
}

canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
document.title = "Magma Theodolite";
requestAnimationFrame(frame);
