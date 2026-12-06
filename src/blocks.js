function blockCenter(block) {
  return { x: block.x + block.width / 2, y: block.y + block.height / 2 };
}

function playerCenter(player) {
  return { x: player.x + player.width / 2, y: player.y + player.height / 2 };
}

function distanceBetween(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function compatiblePair(a, b) {
  const pairMatches = !a.pairId && !b.pairId ? true : a.pairId === b.pairId;
  return a.polarity !== b.polarity && pairMatches;
}

function validLockedPair(a, b) {
  return Boolean(
    a
    && b
    && a.id !== b.id
    && a.locked
    && b.locked
    && a.pairedWith === b.id
    && b.pairedWith === a.id
    && compatiblePair(a, b),
  );
}

function carryBlock(state) {
  const block = state.world.blocks.find(({ id }) => id === state.carriedBlockId);
  if (!block) return;
  block.x = state.player.x + state.player.width + 3;
  block.y = state.player.y + state.player.height - block.height - 4;
}

function nearestBlock(state, predicate) {
  const center = playerCenter(state.player);
  return state.world.blocks
    .filter(predicate)
    .map((block) => ({ block, distance: distanceBetween(center, blockCenter(block)) }))
    .filter((entry) => entry.distance <= 62)
    .sort((a, b) => a.distance - b.distance)[0]?.block;
}

export function updateBlocks(state) {
  carryBlock(state);
  if (!state.input.interactPressed) return;

  if (state.carriedBlockId) {
    state.input.interactPressed = false;
    const carried = state.world.blocks.find(({ id }) => id === state.carriedBlockId);
    const compatible = nearestBlock(
      state,
      (block) => block.id !== carried?.id && !block.locked && compatiblePair(block, carried),
    );
    if (carried && compatible && distanceBetween(blockCenter(carried), blockCenter(compatible)) <= 48) {
      carried.pairedWith = compatible.id;
      compatible.pairedWith = carried.id;
      carried.locked = true;
      compatible.locked = true;
      state.carriedBlockId = null;
      state.lastMessage = "Opposite polarities paired. The blocks are locked in resonance.";
      return;
    }

    const incompatible = nearestBlock(
      state,
      (block) => block.id !== carried?.id
        && !block.locked
        && (block.polarity === carried?.polarity || block.pairId !== carried?.pairId),
    );
    if (carried && incompatible && distanceBetween(blockCenter(carried), blockCenter(incompatible)) <= 48) {
      state.lastMessage = incompatible.polarity === carried.polarity
        ? "Same-polarity blocks cannot pair. Find an opposite polarity."
        : "Those blocks belong to different bridge circuits. Match the circuit markers.";
      return;
    }

    carried.x = Math.max(0, Math.min(state.world.width - carried.width, state.player.x + 30));
    carried.y = 430 - carried.height;
    state.carriedBlockId = null;
    state.lastMessage = `${carried.polarity} block positioned. Press E to move it again.`;
    return;
  }

  const block = nearestBlock(state, (item) => !item.locked && item.id !== state.carriedBlockId);
  if (!block) {
    state.input.interactPressed = false;
    state.lastMessage = "Move closer to a +/− block or theodolite to interact.";
    return;
  }
  state.input.interactPressed = false;
  state.carriedBlockId = block.id;
  state.lastMessage = `Carrying ${block.polarity} block. Bring it near the opposite polarity and press E.`;
}

export function allBlocksPaired(world) {
  return world.blocks.length > 0 && world.blocks.every((block) => {
    const partner = world.blocks.find(({ id }) => id === block.pairedWith);
    return validLockedPair(block, partner);
  });
}

export function isPairLocked(world, pairId) {
  const pair = world.blocks.filter((block) => block.pairId === pairId);
  return pair.length === 2 && validLockedPair(pair[0], pair[1]);
}
