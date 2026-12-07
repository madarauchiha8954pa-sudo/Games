import assert from "node:assert/strict";
import test from "node:test";
import { isBridgeNetworkConnected, updateBridges } from "../src/bridges.js";
import { allBlocksPaired, isPairLocked, updateBlocks } from "../src/blocks.js";
import { updateCaldera } from "../src/caldera.js";
import { updateAlignmentPuzzle } from "../src/alignment.js";
import { updateCalderaHazards, updateCoreHazards, updateHazards } from "../src/hazards.js";
import { updateLevelFourObjective } from "../src/objectives.js";
import { updatePlayer } from "../src/physics.js";
import { loadLevel, loadProgress, markLevelComplete } from "../src/progression.js";
import { createGameState } from "../src/state.js";
import { findTheodoliteAt, updateTheodolites } from "../src/theodolite.js";
import { createWorld } from "../src/world.js";

function createLevelState(levelIndex) {
  const state = createGameState();
  state.levelIndex = levelIndex;
  state.screen = "playing";
  state.world = createWorld(levelIndex);
  return state;
}

function pairAllBlocks(world) {
  const groups = new Map();
  for (const block of world.blocks) {
    const key = block.pairId ?? "tutorial-pair";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(block);
  }
  for (const pair of groups.values()) {
    if (pair.length !== 2) continue;
    pair[0].locked = true;
    pair[1].locked = true;
    pair[0].pairedWith = pair[1].id;
    pair[1].pairedWith = pair[0].id;
  }
}

function lockCircuit(world, pairId) {
  const [positive, negative] = world.blocks.filter((block) => block.pairId === pairId);
  positive.locked = true;
  negative.locked = true;
  positive.pairedWith = negative.id;
  negative.pairedWith = positive.id;
}

function alignStage(world, order) {
  const stage = world.alignmentStages.find((item) => item.order === order);
  for (const id of stage.scopeIds) {
    const scope = world.theodolites.find((item) => item.id === id);
    scope.angle = scope.targetAngle;
  }
}

test("new surveys open at the branded menu before gameplay starts", () => {
  const state = createGameState();
  assert.equal(state.screen, "menu");
  assert.equal(state.progress.unlockedLevelIndex, 0);
  assert.match(state.objective, /Begin a survey/);
});

test("all four levels provide connected routes and their required mechanics", () => {
  const chamber = createWorld(0);
  const crossing = createWorld(1);
  const caldera = createWorld(2);
  const core = createWorld(3);

  assert.equal(chamber.bridges.length, 1);
  assert.equal(crossing.bridges.length, 2);
  assert.equal(crossing.blocks.length, 4);
  assert.equal(crossing.vents.some((vent) => vent.travel > 0), true);
  assert.equal(chamber.theme, undefined);
  assert.equal(crossing.theme, undefined);
  assert.equal(caldera.bridges.length, 3);
  assert.equal(caldera.rotatingPlatforms.length, 3);
  assert.equal(caldera.safeZones.length, 4);
  assert.equal(caldera.alignmentObstacles.length, 3);
  assert.equal(caldera.earthquakes.length, 2);
  assert.equal(caldera.fallingRocks.length, 3);
  assert.equal(core.theme, "core");
  assert.equal(core.bridges.length, 4);
  assert.equal(core.theodolites.length, 8);
  assert.equal(core.blocks.length, 8);
  assert.equal(core.exit.locked, true);
  assert.equal(core.vents.length, 5);
  assert.equal(new Set(core.vents.map((vent) => vent.movementPattern)).size, 2);
  assert.equal(core.rotatingCrystals.length, 2);
  assert.equal(core.magmaSurges.length, 2);
  assert.equal(core.unstablePlatforms.length, 2);
});

test("a viaduct requires aligned scopes, paired blocks, and dormant vents", () => {
  const state = createLevelState(0);
  state.angleAligned = true;
  state.alignment = 1;
  pairAllBlocks(state.world);

  updateBridges(state);
  assert.equal(state.world.bridges[0].active, true);

  state.angleAligned = false;
  updateBridges(state);
  assert.equal(state.world.bridges[0].active, false);

  state.angleAligned = true;
  state.world.vents[0].phase = "active";
  updateBridges(state);
  assert.equal(state.world.bridges[0].active, false);
});

test("theodolites turn aligned only when every target is within the aiming tolerance", () => {
  const state = createLevelState(0);
  const [west, east] = state.world.theodolites;
  west.angle = west.targetAngle - 0.04;
  east.angle = east.targetAngle + 0.04;
  updateTheodolites(state, 0);
  assert.equal(state.isAligned, true);
  assert.equal(state.alignment, 1);

  east.angle = east.targetAngle + 0.06;
  updateTheodolites(state, 0);
  assert.equal(state.isAligned, false);
  assert.equal(state.alignment < 1, true);
});

test("theodolites can be selected by their scene coordinates", () => {
  for (let levelIndex = 0; levelIndex < 4; levelIndex += 1) {
    const state = createLevelState(levelIndex);
    for (const scope of state.world.theodolites) {
      assert.equal(findTheodoliteAt(state, scope.x, scope.y)?.id, scope.id);
    }
  }

  assert.equal(findTheodoliteAt(createLevelState(1), 900, 100), null);
});

test("nearby polarity blocks take interaction priority over a theodolite", () => {
  const state = createLevelState(3);
  state.input.interactPressed = true;

  updateTheodolites(state, 0);
  assert.equal(state.activeTheodoliteId, null);
  assert.equal(state.input.interactPressed, true);

  updateBlocks(state);
  assert.equal(state.carriedBlockId, "core-cyan-1");
  assert.equal(state.input.interactPressed, false);

  state.player.x += 40;
  updateBlocks(state);
  const carried = state.world.blocks.find(({ id }) => id === state.carriedBlockId);
  assert.equal(carried.x, state.player.x + state.player.width + 3);
});

test("an interaction press without a nearby target is cleared", () => {
  const state = createLevelState(0);
  state.input.interactPressed = true;

  updateTheodolites(state, 0);
  updateBlocks(state);

  assert.equal(state.input.interactPressed, false);
  assert.match(state.lastMessage, /Move closer/);
});

test("caldera earthquakes warn before camera shake", () => {
  const state = createLevelState(2);
  state.elapsed = 18;
  updateCalderaHazards(state, 0);
  assert.equal(state.world.earthquakes[0].phase, "warning");

  state.elapsed = 20.1;
  updateCalderaHazards(state, 0);
  assert.equal(state.world.earthquakes[0].phase, "active");
  assert.equal(state.cameraShake > 0, true);
});

test("caldera falling rocks warn and reset on impact", () => {
  const state = createLevelState(2);
  const rock = state.world.fallingRocks[0];
  state.elapsed = rock.startAt;
  updateCalderaHazards(state, 0);
  assert.equal(rock.phase, "warning");

  state.elapsed = rock.startAt + rock.warningDuration + rock.fallDuration * 0.5;
  state.player.x = rock.x - 4;
  state.player.y = rock.originY + (rock.targetY - rock.originY) * 0.5;
  rock.phase = "falling";
  updateCalderaHazards(state, 0);
  assert.equal(state.player.health, 2);
  assert.equal(state.player.x, state.world.spawn.x);
});

test("core surges warn before activation and reset the player", () => {
  const state = createLevelState(3);
  const surge = state.world.magmaSurges[0];
  state.elapsed = surge.startAt;
  updateCoreHazards(state, 0);
  assert.equal(surge.phase, "warning");

  state.elapsed = surge.startAt + surge.warningDuration;
  state.player.x = surge.x + 10;
  state.player.y = 388;
  updateCoreHazards(state, 0);
  assert.equal(surge.phase, "active");
  assert.equal(state.player.health, 2);
  assert.equal(state.player.x, state.world.spawn.x);
});

test("core crystals rotate and unstable platforms collapse and recover", () => {
  const state = createLevelState(3);
  const crystal = state.world.rotatingCrystals[0];
  const platform = state.world.unstablePlatforms[0];
  state.elapsed = 12;
  updateCaldera(state);
  assert.notEqual(crystal.angle, 0);
  assert.equal(platform.phase, "warning");

  state.elapsed = 14.1;
  updateCaldera(state);
  assert.equal(platform.phase, "collapsed");

  state.elapsed = 20.1;
  updateCaldera(state);
  assert.equal(platform.phase, "stable");
});

test("vent warnings precede eruptions", () => {
  const state = createLevelState(0);
  state.elapsed = 24;
  updateHazards(state, 0);
  assert.equal(state.world.vents[0].phase, "warning");

  state.elapsed = 27;
  updateHazards(state, 0);
  assert.equal(state.world.vents[0].phase, "active");
});

test("an active vent resets the player and applies damage", () => {
  const state = createLevelState(0);
  state.elapsed = 27;
  state.player.x = 160;
  state.player.y = 388;
  updateHazards(state, 0);

  assert.equal(state.player.health, 2);
  assert.equal(state.player.x, state.world.spawn.x);
});

test("depleted health opens a recoverable game-over state", () => {
  const state = createLevelState(0);
  state.player.health = 1;
  state.player.x = 160;
  state.player.y = 388;
  state.elapsed = 27;

  updateHazards(state, 0);
  assert.equal(state.player.health, 0);
  assert.equal(state.screen, "gameOver");

  loadLevel(state, 0);
  assert.equal(state.player.health, 3);
  assert.equal(state.screen, "playing");
});

test("falling after the last health point opens game over", () => {
  const state = createLevelState(0);
  state.player.health = 1;
  state.player.y = state.world.height + 41;

  updatePlayer(state, 0);
  assert.equal(state.player.health, 0);
  assert.equal(state.screen, "gameOver");
});

test("vent cycles create a slowing crust phase after the eruption", () => {
  const state = createLevelState(3);
  const vent = state.world.vents[0];
  state.elapsed = vent.startAt + vent.warningDuration + vent.activeDuration + 0.25;
  state.player.x = vent.originX
    + Math.sin(state.elapsed * Math.PI * 2 / vent.travelPeriod + (vent.movementPhase ?? 0)) * vent.travel;
  state.player.y = 388;
  updateHazards(state, 0);

  assert.equal(vent.phase, "crusting");
  assert.equal(state.player.movementFactor, 0.58);
});

test("caldera shutters block lasers until their opening window", () => {
  const state = createLevelState(2);
  state.angleAligned = true;
  state.elapsed = 0;
  updateCaldera(state);
  assert.equal(state.alignmentObstructed, true);
  assert.equal(state.isAligned, false);

  const initialAngle = state.world.rotatingPlatforms[0].angle;
  state.elapsed = 12;
  updateCaldera(state);
  assert.equal(state.alignmentObstructed, false);
  assert.equal(state.isAligned, true);

  state.elapsed = 13;
  updateCaldera(state);
  assert.notEqual(state.world.rotatingPlatforms[0].angle, initialAngle);
});

test("temporary crust warns, obstructs its route, then clears it again", () => {
  const state = createLevelState(3);
  state.angleAligned = true;
  state.alignment = 1;
  pairAllBlocks(state.world);

  const crust = state.world.temporaryCrust[0];
  alignStage(state.world, 1);
  state.elapsed = crust.startAt + crust.warningDuration + 0.1;
  updateCaldera(state);
  updateAlignmentPuzzle(state);
  updateBridges(state);
  assert.equal(crust.phase, "formed");
  assert.equal(state.world.bridges[0].active, false);

  state.elapsed = crust.startAt + crust.warningDuration + crust.formedDuration + crust.crumblingDuration + 0.1;
  updateCaldera(state);
  updateAlignmentPuzzle(state);
  updateBridges(state);
  assert.equal(crust.phase, "dormant");
  assert.equal(state.world.bridges[0].ready, true);
  assert.equal(state.world.bridges[0].active, false);
});

test("each core alignment stage only requires its assigned scope pair", () => {
  const state = createLevelState(3);
  alignStage(state.world, 1);
  updateCaldera(state);
  updateAlignmentPuzzle(state);

  assert.equal(state.world.alignmentStages[0].ready, true);
  assert.equal(state.world.alignmentStages[1].ready, false);
  assert.equal(state.angleAligned, true);

  state.world.temporaryCrust[0].phase = "formed";
  updateAlignmentPuzzle(state);
  assert.equal(state.world.alignmentStages[0].ready, false);
  assert.equal(state.world.alignmentStages[0].obstructed, true);
});

test("each core viaduct validates only its assigned polarity circuit", () => {
  const state = createLevelState(3);
  state.angleAligned = true;
  state.alignment = 1;
  const [amber, cyan] = state.world.blocks;
  amber.locked = true;
  cyan.locked = true;
  amber.pairedWith = cyan.id;
  cyan.pairedWith = amber.id;

  alignStage(state.world, 1);
  updateCaldera(state);
  updateAlignmentPuzzle(state);
  assert.equal(isPairLocked(state.world, "core-pair-1"), true);
  assert.equal(allBlocksPaired(state.world), false);
  updateBridges(state);
  assert.equal(state.world.bridges[0].ready, true);
  assert.equal(state.world.bridges[0].active, false);
  assert.equal(state.world.bridges[1].active, false);

  state.player.x = state.world.bridges[0].controlPoint.x - state.player.width / 2;
  state.player.y = state.world.bridges[0].controlPoint.y - state.player.height / 2;
  state.input.constructPressed = true;
  updateBridges(state);
  assert.equal(state.world.bridges[0].active, true);

  cyan.polarity = "positive";
  assert.equal(isPairLocked(state.world, "core-pair-1"), false);
  updateBridges(state);
  assert.equal(state.world.bridges[0].active, true);
});

test("core bridge network connectivity requires every ordered segment", () => {
  const world = createWorld(3);
  for (const bridge of world.bridges) {
    bridge.active = true;
    bridge.complete = true;
  }
  assert.equal(isBridgeNetworkConnected(world), true);

  world.bridges[2].fromNode = "disconnected-shelf";
  assert.equal(isBridgeNetworkConnected(world), false);
});

test("core exit unlocks only after the network is complete and finishes the game", () => {
  const state = createLevelState(3);
  updateLevelFourObjective(state);
  assert.equal(state.world.exit.locked, true);

  for (const bridge of state.world.bridges) {
    bridge.active = true;
    bridge.complete = true;
  }
  updateLevelFourObjective(state);
  assert.equal(state.world.exit.locked, false);
  assert.equal(state.screen, "playing");

  state.player.x = state.world.exit.x;
  state.player.y = state.world.exit.y;
  updateLevelFourObjective(state);
  assert.equal(state.screen, "complete");
  assert.equal(state.gameWon, true);
  assert.equal(state.progress.unlockedLevelIndex, 3);

  loadLevel(state, 0);
  assert.equal(state.gameWon, false);
});

test("core bridge commissioning follows its ordered circuit and control point", () => {
  const state = createLevelState(3);
  state.angleAligned = true;
  state.alignment = 1;
  lockCircuit(state.world, "core-pair-1");
  alignStage(state.world, 1);
  updateCaldera(state);
  updateAlignmentPuzzle(state);
  state.player.x = state.world.bridges[0].controlPoint.x - state.player.width / 2;
  state.player.y = state.world.bridges[0].controlPoint.y - state.player.height / 2;

  updateBridges(state);
  assert.equal(state.world.bridges[0].ready, true);
  assert.equal(state.world.bridges[0].active, false);
  assert.equal(state.world.bridges[1].ready, false);

  state.input.constructPressed = true;
  updateBridges(state);
  assert.equal(state.world.bridgeProgress.nextOrder, 2);
  assert.equal(state.world.bridges[0].complete, true);
  assert.equal(state.world.bridges[0].active, true);
  updateLevelFourObjective(state);
  assert.match(state.objective, /circuit 2/);

  state.angleAligned = false;
  updateBridges(state);
  assert.equal(state.world.bridges[0].active, true);
  assert.equal(state.world.bridges[0].stability, 100);
});

test("level completion unlocks the next level and loading resets gameplay state", () => {
  const state = createLevelState(0);
  assert.throws(() => loadLevel(state, 1), /still locked/);

  markLevelComplete(state, 0);
  loadLevel(state, 1);
  assert.equal(state.levelIndex, 1);
  assert.equal(state.world.bridges.length, 2);
  assert.deepEqual(state.progress.completedLevels, [0]);
  assert.equal(state.screen, "playing");
});

test("unlocked levels persist and invalid saved progress is reported", () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  const state = createLevelState(2);
  state.progress.unlockedLevelIndex = 2;
  markLevelComplete(state, 2, storage);
  assert.deepEqual(loadProgress(storage), {
    completedLevels: [2],
    unlockedLevelIndex: 3,
  });

  values.set("magma-theodolite-progress", "{broken");
  assert.throws(() => loadProgress(storage), /not valid JSON/);
});

test("player lands on the basalt floor without falling through it", () => {
  const state = createLevelState(0);
  for (let frame = 0; frame < 20; frame += 1) updatePlayer(state, 0.05);

  assert.equal(state.player.grounded, true);
  assert.equal(state.player.y + state.player.height, state.world.floorY);
});
