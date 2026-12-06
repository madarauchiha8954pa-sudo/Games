# Magma Theodolite

A lightweight, single-screen volcanic engineering puzzle built with HTML, CSS, vanilla JavaScript, and Canvas. No game engine or runtime dependencies are required.

## Run locally

Serve this folder over HTTP so the browser can load JavaScript modules:

```powershell
python -m http.server 8000
```

Open `http://localhost:8000` in a browser.

## Controls

- **A / D**: move
- **W / Space**: jump
- **E**: pick up, pair, or position a polarity block; operate a nearby theodolite
- **Left / Right Arrow**: aim the active theodolite
- **Q**: switch between theodolites while operating one
- **F**: restore health and set a checkpoint while in a marked safe zone

## Progression

Complete each level to unlock the next. The Alignment Chamber introduces aiming, opposite-polarity pairing, and stable viaducts. The Volcanic Crossing adds multiple bridges and moving vents. The Shattered Caldera adds rotating crust, timed laser obstructions, safe-zone checkpoints, and three connected crossings.

Run the focused mechanics checks with `npm test`.
