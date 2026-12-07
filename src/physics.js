import { rotatingPlatformCollisionBounds } from "./caldera.js";

const RUN_SPEED = 235;
const JUMP_SPEED = 465;
const GRAVITY = 1250;

function getPlatforms(state) {
  const bridges = state.world.bridges.filter((bridge) => bridge.active);
  const rotating = state.world.rotatingPlatforms.map(rotatingPlatformCollisionBounds);
  const collapsedIds = new Set(
    (state.world.unstablePlatforms ?? [])
      .filter((platform) => platform.phase === "collapsed")
      .map((platform) => platform.id)
  );
  const stablePlatforms = state.world.platforms.filter((platform) => (
    !platform.id || !collapsedIds.has(platform.id)
  ));
  return [...stablePlatforms, ...bridges, ...rotating];
}

function overlaps(left, right) {
  return left.x < right.x + right.width
    && left.x + left.width > right.x
    && left.y < right.y + right.height
    && left.y + left.height > right.y;
}

function resolveHorizontal(player, platforms, previousX) {
  for (const platform of platforms) {
    if (!overlaps(player, platform)) continue;
    if (player.vx > 0 && previousX + player.width <= platform.x + 1) {
      player.x = platform.x - player.width;
    } else if (player.vx < 0 && previousX >= platform.x + platform.width - 1) {
      player.x = platform.x + platform.width;
    }
  }
}

function resolveVertical(player, platforms, previousY) {
  player.grounded = false;
  for (const platform of platforms) {
    if (!overlaps(player, platform)) continue;
    if (player.vy >= 0 && previousY + player.height <= platform.y + 1) {
      player.y = platform.y - player.height;
      player.vy = 0;
      player.grounded = true;
    } else if (player.vy < 0 && previousY >= platform.y + platform.height - 1) {
      player.y = platform.y + platform.height;
      player.vy = 0;
    }
  }
}

export function updatePlayer(state, delta) {
  const { player, input, world } = state;
  const previousX = player.x;
  const previousY = player.y;
  const direction = Number(input.right) - Number(input.left);
  const platforms = getPlatforms(state);

  player.vx = direction * RUN_SPEED * (player.movementFactor ?? 1);
  player.x += player.vx * delta;
  resolveHorizontal(player, platforms, previousX);
  player.x = Math.max(0, Math.min(world.width - player.width, player.x));

  if (input.jumpPressed && player.grounded) {
    player.vy = -JUMP_SPEED;
    player.grounded = false;
  }
  input.jumpPressed = false;
  player.vy = Math.min(player.vy + GRAVITY * delta, 900);
  player.y += player.vy * delta;
  resolveVertical(player, platforms, previousY);

  if (player.y > world.height + 40) {
    const carriedBlock = world.blocks.find(({ id }) => id === state.carriedBlockId);
    if (carriedBlock) {
      carriedBlock.x = world.spawn.x;
      carriedBlock.y = world.floorY - carriedBlock.height;
    }
    state.carriedBlockId = null;
    player.x = world.spawn.x;
    player.y = world.spawn.y;
    player.vx = 0;
    player.vy = 0;
    player.health = Math.max(0, player.health - 1);
    player.invulnerability = 1.25;
    state.lastMessage = player.health === 0
      ? "The lava swallowed you. Survey over. Restart the level to try again."
      : "The lava swallowed you. Return to the survey point.";
    if (player.health === 0) state.screen = "gameOver";
  }
}
