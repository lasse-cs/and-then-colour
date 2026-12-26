"""Exercise the garden in Chromium against the same server as benchmark.py."""
import shutil
import sys

from playwright.sync_api import sync_playwright
from modules import load_game

url = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3000/'


def exercise(browser, width, height, motion):
    page = browser.new_page(viewport=dict(width=width, height=height), reduced_motion=motion)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    # Exercise the missing-track fallback even if the optional file is installed.
    page.route('**/bloom.mp3', lambda route: route.fulfill(status=404))
    load_game(page, url)
    page.wait_for_function('game.time > 0')
    assert page.evaluate('player.swing === openingSwing')
    page.keyboard.down('d')
    page.wait_for_function('game.firstStep && !player.swing')
    page.keyboard.up('d')
    page.wait_for_function('openingScore && foley')
    page.evaluate("""() => {
      // Advance the clock manually so a slow frame cannot skip a landing.
      game.paused = true;
      const check = (ok, label) => { if (!ok) throw Error(label); };
      const d = dandelions[0];
      Object.assign(player, {x: d.x, y: d.y});
      stepNearDoodles(player, game.time);
      check(d.color === -1, 'unpainted step');
      releaseSeeds(d, game.time);
      check(reduced ? d.released === -Infinity : d.released === game.time, 'seed motion');
      for (const pool of puddles.slice(0, 2)) {
        Object.assign(player, {x: pool.x, y: pool.y});
        enterPuddle(player);
        stepNearDoodles({...player, x: d.x, y: d.y}, game.time);
        check(d.color === pool.id && player.jumpStart === null, 'paint pickup');
      }
      woods.forEach(tree => bloom(tree, 0));
      bloom(woods[0], 1);
      check(isComplete() && player.coatColors.join() === '0', 'one completion');
      for (let i = 0; i < 120; i++) {
        game.time += 1 / 60;
        moveOkapi(1 / 60);
      }
      check(okapi.friendly, 'okapi trust');
      const pool = puddles[2];
      for (let i = 0; i < 2; i++) {
        player.x = 0;
        player.y = 0;
        enterPuddle(player);
        Object.assign(player, {x: pool.x, y: pool.y});
        enterPuddle(player);
        check(player.jumpStart === game.time, 'puddle re-entry');
        game.time += jumpDuration + 0.01;
        walk(0);
        check(player.jumpStart === null && game.rings.at(-1).splash, 'landing');
      }
      // Steering along the rim must not trigger another jump.
      player.x = pool.x + pool.size * (PUDDLE.enterRadius + PUDDLE.exitRadius) / 2;
      enterPuddle(player);
      check(player.puddle === pool && player.jumpStart === null, 'puddle rim');
      check(player.coatColors.join() === '0,2', 'unique coat colours');
      expireEffects();
      paintScene();
      const random = Math.random;
      try {
        Math.random = () => 0.6;
        for (let i = 0; i <= Math.max(TRAILS.prints, TRAILS.flowers); i++) {
          step({x: 3000 + i * 100, y: 0, color: 0}, 1, 0, 1, 0);
        }
        check(game.prints.length === TRAILS.prints, 'print limit');
        check(game.flowers.length === TRAILS.flowers, 'flower limit');
      } finally {
        Math.random = random;
      }
    }""")
    page.evaluate('bloomRequest')
    assert page.evaluate('piano.source.buffer === openingScore && el("audioHelp").hidden')
    opening = page.evaluate('openingSwing.x')
    page.set_viewport_size(dict(width=height, height=width))
    page.wait_for_function('view.width === innerWidth')
    assert page.evaluate('openingSwing.x') == opening
    page.evaluate('restart()')
    assert page.evaluate('openingSwing.x') != opening
    assert page.evaluate('''player.swing === openingSwing && !game.bloomCount && !player.coatColors.length
        && !game.prints.length && !game.flowers.length && !okapi.friendly && !paintedDoodles.size && !game.rings.length
        && dandelions.every(d => d.released === -Infinity)''')
    assert not errors, errors
    page.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    exercise(browser, 1280, 720, 'no-preference')
    exercise(browser, 390, 844, 'reduce')
    browser.close()
