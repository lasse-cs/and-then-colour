# Working on the garden

The browser runs one garden per page. The only entry point is `src/main.js`.
It connects controls, advances the simulation, expires effects and paints the scene.
A pause stops simulation time. The browser can still request a repaint on resize.

| Change | Start in |
| --- | --- |
| Move a tree, puddle or doodle | `src/world/garden.js` |
| Change how a resize affects framing | `src/world/layout.js` |
| Adjust stride, foot spacing or jump length in seconds | `src/gameplay/motion.js` |
| Change paint pickup, flowers or blooming | `src/gameplay/paint.js` |
| Adjust the camera or animal behaviour | `src/gameplay/camera.js` or `src/gameplay/okapi.js` |
| Change linework or colours | `src/art/` and `src/rendering/pen.js` |
| Change layering or trail caching | `src/rendering/scene.js` or `src/rendering/trails.js` |
| Adjust controls, menus or sound | `src/input.js`, `src/ui.js` or `src/sound.js` |

## State and restart

Put transient session fields in `createGameState()`. Restart copies the defaults
onto the shared game object. Fresh trail arrays invalidate the tile caches on
their next draw. Keep canvas resources and audio outside that reset. Music streams
through the two HTML audio elements into Web Audio. Only the short effects track
is decoded into a buffer for precise timing.

Layout registers static ink once with `addGroundInk` in `src/rendering/ground.js`.
The radius must cover the entire drawing. Resolve random choices before
registration so the same stroke looks identical across tiles and on revisits.
Ground and trail tiles release distant bitmaps while keeping their drawing
instructions. The paper pattern stays fixed in screen space across resizes.

Characters, trees and doodles retain their own identities. Initialise new
per-object fields in their reset functions too. Test the second playthrough.
Keep gameplay mutations in the update step. Drawing may populate rendering caches.

## Numbers and artwork

Use seconds for simulation time, radians for angles and world units for positions.
`view.width` and `view.height` are CSS pixels. `view.viewW` and `view.viewH` are
the visible world dimensions. Convert pointer coordinates in `input.js`.

Use camelCase for functions and fields. Group related tuning values in named
constants with their owner. A fading print and its cache share one duration.
Leave local Bézier coordinates, pen widths and individual pose details with the art.
The Canvas drawings are source artwork. Keep the static audio, fonts and README
illustration in `assets/`. See [adding a doodle](../AGENTS.md).

Give trees and pools unique keys within their group. A pool's numeric id selects
its pigment. Preserve tree seeds when rearranging the map so the leaves stay put.
Apply portrait and square overrides before the first step. A later rotation
changes the viewport while preserving the map under existing trails.

## Verification

Run the [development checks](../README.md#development). ESLint, Prettier, TypeScript
with checkJs and Node tests run under `npm run check`. Add JSDoc for new data
contracts. The Playwright adapter in `tests/modules.py` exposes selected exports
only inside test pages. Pages publishes the Vite build in `_site/`, checked separately by `tests/production.py`.

For artwork or layout changes, check the opening in landscape, square and
portrait windows at gameplay scale. Walk through paint, colour a tree, release
dandelion seeds and complete the garden. Rotate during a walk and check that
the trails stay put. Pause and restart to check the opening again.

Compare the benchmark in the same browser and viewport on an idle machine.
Record opening, full trail and dense scenery separately. Frame timings vary
with host load, so repeat surprising results before drawing conclusions.
