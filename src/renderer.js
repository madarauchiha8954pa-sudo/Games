export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 540;

export function drawScene(context, state) {
  context.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const sky = context.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  sky.addColorStop(0, "#241923");
  sky.addColorStop(0.7, "#54251f");
  sky.addColorStop(1, "#b94c24");
  context.fillStyle = sky;
  context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  context.fillStyle = "#2c2427";
  context.fillRect(0, 440, CANVAS_WIDTH, 100);
  context.fillStyle = "#59453e";
  context.fillRect(0, 430, CANVAS_WIDTH, 10);
  context.fillStyle = "#f3a342";
  context.font = "bold 18px Segoe UI, sans-serif";
  context.fillText("MAGMA THEODOLITE", 28, 42);
  context.fillStyle = "#ecd7be";
  context.font = "14px Segoe UI, sans-serif";
  context.fillText(`Chamber initialized · Level ${state.levelIndex + 1}`, 28, 66);
}
