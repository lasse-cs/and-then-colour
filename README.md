# and then, *colour.*

Start a local server in this directory with `python3 -m http.server 3000`, then open `http://localhost:3000`. The game uses Canvas 2D and Web Audio with local assets and no build step. For direct offline play, open the standalone `and-then-colour.html` in a browser.

Walk with WASD, the arrow keys, or a click or tap on the ground. Hold and drag to steer. Walk through a puddle to tint your scarf, then follow the trail to the roots of a bare tree. There are ten trees. Change paint at any time, even after every tree has leaves.

Use **Esc** or **P** to pause, **M** to toggle sound. Sound begins with your first interaction. The pause menu has separate music and effects sliders. Your browser remembers the levels when local storage is available. Progress lasts for the open session. Reloading the page clears the garden.

## Where to edit

- `game.js` sets the map, input, camera, colour pickup, growth and game state. The opening clearing is arranged for portrait or landscape, then stays fixed once the player moves.
- `pen.js` draws the paper, the three-bladed grass doodle, the paint pools and the ink strokes. Edit `palette` to tune the colours.
- `wood.js` holds the tree drawings. Each tree has pen paths, a list of twigs and a list of tips where leaves grow.
- `girl.js` draws the girl. Her boots, shadow and upper body share the same step cycle. The game leaves a print on each lift and plays the sound of the opposite foot landing.
- `sound.js` mixes the piano loop and sound effects. The first three seconds of `assets/touch.mp3` hold six steps spaced half a second apart. The three paint dips start at 3, 4 and 5 seconds. The bloom starts at 6 seconds.
- `index.html` and `game.css` provide the title, pause menu and controls.

The original piano track and sound effects were generated with Sound. The piano was edited for looping and the effects were trimmed, filtered and mixed for the game. Caveat SemiBold is distributed under the SIL Open Font License in `assets/Caveat-LICENSE.txt`.
