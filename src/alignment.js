import { segmentIntersectsRectangle } from "./caldera.js";
import { angularError, MAX_ANGLE_ERROR } from "./theodolite.js";

const MAX_STAGE_ERROR = MAX_ANGLE_ERROR;

function stageHasObstruction(state, stage, scopes) {
  const [start, end] = scopes;
  const segment = { x: start.x, y: start.y };
  const target = { x: end.x, y: end.y };
  const blockedByVentObstruction = state.world.alignmentObstacles.some(
    (obstacle) => obstacle.blocking && segmentIntersectsRectangle(segment, target, obstacle),
  );
  const blockedByCrust = (state.world.temporaryCrust ?? []).some((crust) => (
    (crust.phase === "formed" || crust.phase === "crumbling")
    && segmentIntersectsRectangle(segment, target, crust)
  ));
  return blockedByVentObstruction || blockedByCrust;
}

export function updateAlignmentPuzzle(state) {
  const { world } = state;
  if (!world.alignmentStages?.length) return;

  const stage = world.alignmentStages.find(
    ({ order }) => order === world.alignmentProgress.nextOrder,
  );
  if (!stage) {
    state.alignment = 1;
    state.angleAligned = true;
    state.isAligned = true;
    return;
  }

  const scopes = stage.scopeIds.map((id) => world.theodolites.find((scope) => scope.id === id));
  if (scopes.length !== 2 || scopes.some((scope) => !scope)) {
    throw new Error(`Alignment stage ${stage.id} references an unknown theodolite.`);
  }
  const errors = scopes.map((scope) => angularError(scope.angle, scope.targetAngle));
  const error = errors.reduce((sum, item) => sum + item, 0) / errors.length;
  stage.angleAligned = errors.every((item) => item <= MAX_STAGE_ERROR);
  stage.alignment = stage.angleAligned ? 1 : Math.max(0, 1 - error / 0.35);
  stage.obstructed = stageHasObstruction(state, stage, scopes);
  stage.ready = stage.angleAligned && !stage.obstructed && stage.alignment >= 0.87;

  state.alignment = stage.alignment;
  state.angleAligned = stage.angleAligned;
  state.isAligned = stage.ready;
}
