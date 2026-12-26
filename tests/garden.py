"""Exercise the garden in Chromium against the same server as benchmark.py."""
import shutil
import sys

from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3000/'


def exercise(browser, width, height, motion):
    page = browser.new_page(viewport=dict(width=width, height=height), reduced_motion=motion)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    # Exercise the missing-track fallback even if the optional file is installed.
    page.route('**/bloom.mp3', lambda route: route.fulfill(status=404))
    page.goto(url)
    page.wait_for_function('time > 0')
    assert page.evaluate('player.swing === woods[0]')
    page.keyboard.down('d')
    page.wait_for_function('firstStep && !player.swing')
    page.keyboard.up('d')
    page.wait_for_function('openingScore && foley')
    page.evaluate("""() => {
      // Advance the clock manually so a slow frame cannot skip a landing.
      paused = true;
      const check = (ok, label) => { if (!ok) throw Error(label); };
      const d = dandelions[0];
      Object.assign(player, {x: d.x, y: d.y});
      stepNearDoodles(player, time);
      check(d.color === -1, 'unpainted step');
      releaseSeeds(d, time);
      check(reduced ? d.released === -Infinity : d.released === time, 'seed motion');
      for (const pool of puddles.slice(0, 2)) {
        Object.assign(player, {x: pool.x, y: pool.y});
        enterPuddle(player);
        stepNearDoodles({...player, x: d.x, y: d.y}, time);
        check(d.color === pool.id && player.jumpStart === null, 'paint pickup');
      }
      woods.forEach(tree => bloom(tree, 0));
      bloom(woods[0], 1);
      check(isComplete() && player.coatColors.join() === '0', 'one completion');
      for (let i = 0; i < 120; i++) {
        time += 1 / 60;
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
        check(player.jumpStart === time, 'puddle re-entry');
        time += jumpDuration + 0.01;
        walk(0);
        check(player.jumpStart === null && rings.at(-1).splash, 'landing');
      }
      check(player.coatColors.join() === '0,2', 'unique coat colours');
      paintScene();
    }""")
    page.evaluate('bloomRequest')
    assert page.evaluate('piano.source.buffer === openingScore && el("audioHelp").hidden')
    page.evaluate('restart()')
    assert page.evaluate('''player.swing === woods[0] && !bloomCount && !player.coatColors.length
        && !okapi.friendly && !paintedDoodles.size && !rings.length
        && dandelions.every(d => d.released === -Infinity)''')
    assert not errors, errors
    page.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    exercise(browser, 1280, 720, 'no-preference')
    exercise(browser, 390, 844, 'reduce')
    browser.close()
