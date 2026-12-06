import { allBlocksPaired } from "./blocks.js";
import { markLevelComplete } from "./progression.js";

export function updateTutorial(state) {
  if (state.screen === "complete") return;
  const paired = allBlocksPaired(state.world);
  const bridgeBuilt = state.world.bridges.some((bridge) => bridge.active);

  if (!state.isAligned) {
    state.tutorialStep = 1;
    state.objective = "1 / 3 · Click a theodolite or press E nearby; aim with ←/→, then use Q to switch scopes until both beams turn green.";
  } else if (!paired) {
    state.tutorialStep = 2;
    state.objective = "2 / 3 · Press E beside amber (+) or cyan (−) blocks to carry them; bring opposites together and press E to pair.";
  } else if (!bridgeBuilt) {
    state.tutorialStep = 3;
    state.objective = "3 / 3 · Hold a stable alignment and wait for the vent to cool.";
  } else if (state.player.x < 850) {
    state.tutorialStep = 4;
    state.objective = "Viaduct stable · Jump onto it and reach the eastern survey platform.";
  } else {
    state.tutorialStep = 5;
    state.screen = "complete";
    state.objective = "Alignment Chamber complete.";
    state.lastMessage = "Survey complete. The laser viaduct is stable.";
    markLevelComplete(state, 0);
  }
}
