# and then, *colour.*

![An okapi nuzzles the girl on a swing amid colourful footprints, flowers and paint puddles.](assets/images/garden.webp)

**[Play in your browser](https://and-then-colour.lasse.co.uk/)**

## How to play

- **Walk** with WASD or the arrow keys. You can also click or tap the ground, or hold and drag to steer.
- **Press Space** to interact with the nearest swing, dandelion or okapi within reach. You can also click or tap them. Move to leave a swing.
- **Pause** with Esc or P. Press M to mute, or adjust music and sound effects separately in the pause menu. The menu also shows your paint colour and how many trees are in bloom.

## Credits

The piano tracks and sound effects were generated with Sound. Caveat SemiBold is distributed under the [SIL Open Font License](assets/fonts/Caveat-LICENSE.txt).

## Development

Run `python3 -m http.server 3000` from the repository root and open
[localhost:3000](http://localhost:3000/). The browser loads native modules over HTTP.
Only the GitHub Pages deployment needs a build (`npm run build`).

Use Node 24 for development checks. With the server running, run these commands
in another terminal, preferably in a Python virtual environment.

```sh
npm ci
npm run check
python3 -m pip install -r tests/requirements.txt
python3 -m playwright install chromium
python3 tests/garden.py
```

For rendering changes, run `python3 tests/benchmark.py` manually and check
the artwork in landscape, square and portrait windows.

See [the architecture guide](docs/architecture.md) for code ownership, tuning
and test conventions, and [the doodle guide](AGENTS.md) for adding artwork.
