# and then, colour.

## Adding a scanned doodle

Keep the character of the original pen strokes. The supplied scan can be a full sheet. Use the silhouette, uneven curves, gaps and a few retraced lines. Leave out the paper colour, ruling, shadow and scanner edges. The three blades of grass in `src/art/doodles.js` are the reference for line weight and simplicity. Preserve the quiet empty areas around the girl.

For a small object, draw one named entry in `sketches` in `src/art/doodles.js`. Use `nib` for the main line and `stroke` for light details. Draw around the ground contact at (0, 0) with the top at negative y. Add placements in `src/world/garden.js` to `decorative` and check `portraitDoodles` for the phone composition. Reuse the same drawing with scale and direction changes. Keep reference scans outside the published game files.

- Plain scenery needs only `ink(c)`. It is drawn into the ground once per layout.
- Add `wash(c, col)` for areas that pick up paint. See `sprout`.
- For a specific interaction, use `onStep(item, girl, time)` on that sketch. It runs on each nearby footfall, including before the girl finds paint. Keep per-copy state on `item`, use `reset(item)` for custom fields and guard one-shot events.
- Keep static linework out of the frame loop. Use the existing drawing helpers, bounded trail caches and local step checks. The game runs as static files without a build step.

Check the new drawing at gameplay scale in landscape and portrait. Walk past before and after picking up paint, switch colours and restart.

## Local checks

Run `python3 -m http.server 3000` from the repository root and open [localhost:3000](http://localhost:3000). With the server running, use `python3 tests/garden.py` for gameplay checks. For rendering changes, compare `python3 tests/benchmark.py` before and after in the same browser and viewport. Both tests use Python Playwright and Chromium.

## Conventions

Read [the architecture guide](docs/architecture.md) before changing system boundaries.
Keep native module imports explicit. Run `npm run check` and the browser checks
in the [README](README.md#development). Check artwork and layout changes manually at gameplay scale.
