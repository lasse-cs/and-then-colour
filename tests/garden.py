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
    missing_track = width > height
    if missing_track:
        page.route('**/bloom.mp3', lambda route: route.fulfill(status=404))
    load_game(page, url)
    page.wait_for_function('game.time > 0')
    assert page.evaluate('player.swing === openingSwing')
    seat = page.evaluate('player.x')
    page.keyboard.down('d')
    page.wait_for_function('game.firstStep && !player.swing')
    page.keyboard.up('d')
    page.evaluate('x => player.x = x + 25', seat)
    page.keyboard.press('Space')
    page.wait_for_function('player.swing === openingSwing', timeout=3000)
    page.focus('#pause')
    page.keyboard.press('Space')
    assert page.locator('#menu').is_visible()
    page.keyboard.press('Space')
    assert not page.locator('#menu').is_visible()
    page.evaluate('''() => {
      // Check the exact boundary before the okapi can move between frames.
      const press = () => el('world').dispatchEvent(new KeyboardEvent('keydown', {key: ' ', bubbles: true}));
      Object.assign(okapi, {x: player.x + INTERACTION_RADIUS + 1, y: player.y, friendly: true});
      press();
      if (okapi.greeting !== -Infinity) throw Error('out-of-range greeting');
      okapi.x -= 1;
      press();
      if (okapi.greeting !== game.time) throw Error('interaction boundary');
      okapi.greeting = -Infinity;
      const d = dandelions[0];
      Object.assign(player, {x: d.x, y: d.y, swing: null});
      Object.assign(okapi, {x: d.x + 90, y: d.y, friendly: true});
    }''')
    page.keyboard.press('Space')
    assert page.evaluate('reduced ? dandelions[0].released === -Infinity : dandelions[0].released >= 0')
    if motion != 'reduce':
        assert page.evaluate('okapi.greeting === -Infinity')
        # A spent dandelion should no longer take priority over the okapi.
        page.keyboard.press('Space')
    assert page.evaluate('okapi.greeting >= 0')
    page.evaluate('resetOkapi(); dandelions[0].released = -Infinity')
    page.wait_for_function('piano === openingScore && foley && !piano.audio.paused')
    page.evaluate("""() => {
      // Advance the clock manually so a slow frame cannot skip a landing.
      game.paused = true;
      const check = (ok, label) => { if (!ok) throw Error(label); };
      const d = dandelions[0];
      const start = {...camera};
      paintScene();
      const original = el('world').toDataURL();
      camera.x = 1030;
      camera.y = 640;
      paintScene();
      Object.assign(camera, start);
      paintScene();
      check(el('world').toDataURL() === original, 'revisited ground');
      check(dandelions[0] === d, 'preserved doodle state');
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
      check(el('message').textContent === 'Blue paint', 'announce changed paint');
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
    page.evaluate('game.paused = false')
    page.keyboard.press('ArrowRight')
    if missing_track:
        page.wait_for_function('bloomScore && bloomScore.audio.error')
        assert page.evaluate('piano === openingScore && !piano.audio.paused && el("audioHelp").hidden')
    else:
        page.wait_for_function('piano === bloomScore && piano.audio.currentTime > 0')
    page.keyboard.press('m')
    page.wait_for_function('piano.audio.paused')
    page.keyboard.press('m')
    page.wait_for_function('!piano.audio.paused')
    page.evaluate('window.originalPaper = view.sheet')
    opening = page.evaluate('openingSwing.x')
    page.set_viewport_size(dict(width=height, height=width))
    page.wait_for_function('view.width === innerWidth')
    assert page.evaluate('view.sheet === originalPaper')
    assert page.evaluate('openingSwing.x') == opening
    page.keyboard.press('Escape')
    assert 'paint' in page.locator('#progress').inner_text()
    assert page.locator('#splotch').is_visible()
    assert page.locator('#desktop kbd').count() == 9
    page.locator('#restart').click()
    page.locator('#clear').click()
    assert page.get_by_role('status').text_content() == ''
    page.wait_for_function('piano === openingScore && !piano.audio.paused')
    assert page.evaluate('openingSwing.x') != opening
    assert page.evaluate('''player.swing === openingSwing && !game.bloomCount && !player.coatColors.length
        && !game.prints.length && !game.flowers.length && !okapi.friendly && !paintedDoodles.size && !game.rings.length
        && dandelions.every(d => d.released === -Infinity)''')
    page.keyboard.press('Tab')
    sound = page.get_by_role('button', name='Sound', exact=True)
    assert sound.evaluate("button => button === document.activeElement")
    page.keyboard.press('Space')
    assert sound.get_attribute('aria-pressed') == 'false'
    page.keyboard.press('Space')
    assert sound.get_attribute('aria-pressed') == 'true'
    page.keyboard.press('Tab')
    page.keyboard.press('Enter')
    assert page.evaluate("document.activeElement === el('resume')")
    assert 'No paint yet' in page.locator('#progress').inner_text()
    assert page.locator('#splotch').is_hidden()
    page.keyboard.press('Tab')
    page.keyboard.press('Enter')
    assert page.evaluate("document.activeElement === el('keep')")
    page.keyboard.press('Escape')
    assert page.evaluate("document.activeElement === el('restart')")
    page.keyboard.press('Escape')
    assert page.evaluate("document.activeElement === el('world')")
    assert not errors, errors
    page.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    exercise(browser, 1280, 720, 'no-preference')
    exercise(browser, 390, 844, 'reduce')
    browser.close()
