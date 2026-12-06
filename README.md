# Magma Theodolite

A lightweight, single-screen volcanic engineering puzzle built with HTML, CSS, vanilla JavaScript, and Canvas. No game engine or runtime dependencies are required.

## Run locally

On Windows, double-click `run-game.bat`. It starts a local server and opens the game in your browser. Close the server window when you are finished.

Alternatively, serve this folder over HTTP so the browser can load JavaScript modules:

```powershell
python -m http.server 8000
```

Open `http://localhost:8000` in a browser.

## Controls

- **A / D**: move
- **W / Space**: jump
- **E**: pick up a nearby polarity block, carry it by walking, and press E near its opposite to pair; operate a nearby theodolite
- **Left / Right Arrow**: aim the active theodolite
- **Q**: switch between theodolites while operating one
- Click a theodolite on the scene to select it directly, even from a distance
- **F**: restore health and set a checkpoint while in a marked safe zone
- **Esc / P**: pause or resume
- Click the game scene after starting or resuming if the keyboard controls do not respond

When health reaches zero, restart the level from the game-over screen.

## Progression

Complete each level to unlock the next. The Alignment Chamber introduces aiming, opposite-polarity pairing, and stable viaducts. The Volcanic Crossing adds multiple bridges and moving vents. The Shattered Caldera adds rotating crust, timed laser obstructions, safe-zone checkpoints, and three connected crossings.

Run the focused mechanics checks with `npm test`.
