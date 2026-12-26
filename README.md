# and then, *colour.*

Start a local server in this directory with `python3 -m http.server 3000`, then open `http://localhost:3000`. The game uses Canvas 2D and Web Audio with local assets and no build step.

You start on a swing. Move to step off, or tap either swing to walk back and sit down. Walk with WASD, the arrow keys, or a click or tap on the ground. Hold and drag to steer. Walk through a puddle to tint your scarf, then follow the trail to the roots of a bare tree. Walk near ferns and dandelions to tint them, or beside a patterned cobble to colour the whole stone. Tap a dandelion head or brush past it to send three seeds drifting away. The head fills in again after three seconds. There are ten trees. Once all ten bloom, she jumps and splashes whenever she enters a puddle, even one that matches her scarf. The last tree’s colour fills her coat. Each new puddle colour adds a lasting splotch until you restart.

The okapi hides behind trees when you get close. As more trees bloom it gains a chestnut coat and leaves colourful hoofprints. Tap it to see how it responds. After the last bloom it follows you and comes over for a nuzzle when tapped.

Use **Esc** or **P** to pause, **M** to toggle sound. Sound begins with your first interaction. The pause menu has separate music and effects sliders. Your browser remembers the levels when local storage is available. Progress lasts for the open session. Reloading the page clears the garden.

## Adding a sketch

The reusable pen drawing and its placements live in `doodles.js`. The three-blade `sprout` shows how to add colour. The `cobble` helper keeps each pattern visible over a single wash. The `stones` show how to add plain scenery. See [the short art and code guide](AGENTS.md) for future changes.

## Where to edit

- `game.js` sets the map, input, camera, colour pickup, growth and game state. The opening clearing is arranged for portrait or landscape, then stays fixed once the player moves.
- `pen.js` draws the paper, the paint pools and the ink strokes. Edit `palette` to tune the colours.
- `wood.js` holds the tree drawings. Leaves grow at twig tips or in pairs along the feather tree’s curved fronds.
- `okapi.js` draws the okapi and controls its movement, trust and hoofprints.
- `girl.js` draws the girl. Her boots, shadow and upper body share the same step cycle. The game leaves a print on each lift and plays the sound of the opposite foot landing.
- `sound.js` mixes the piano loops and sound effects. Add the optional `assets/bloom.mp3` to crossfade from Snowlight to Bloom when all ten trees have leaves. Without it, Snowlight keeps playing. The first three seconds of `assets/touch.mp3` hold six steps spaced half a second apart. The three paint dips start at 3, 4 and 5 seconds. The bloom starts at 6 seconds.
- `index.html` and `game.css` provide the title, pause menu and controls.

## Gameplay check

With the same server and Playwright setup as the benchmark, run `python3 tests/garden.py` to check landscape and portrait play, reduced motion, completion, missing music and restart.

## Performance check

With a local server running on port 3000, run `python3 tests/benchmark.py`. Optionally pass another game URL as the first argument. This developer test uses Python Playwright and Chromium. Install them with `python3 -m pip install playwright` and `python3 -m playwright install chromium` if needed. The game itself has no package dependencies.

The benchmark moves the camera over an opening scene and a garden with ten blooming trees, 1,700 settled prints and 650 flowers. It then adds 1,500 tufts and 500 paintable sprouts and simulates nearby steps. The extra placements exist only in the test. It measures 120 frames after 25 warm-up frames at 1280 × 720, excluding setup. Compare results on the same machine. Test real phones separately.

## Credits

The piano tracks and sound effects were generated with Sound. The effects were trimmed, filtered and mixed for the game. Caveat SemiBold is distributed under the SIL Open Font License in `assets/Caveat-LICENSE.txt`.
