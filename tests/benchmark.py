"""Reproduce the moving-camera stress test against a served copy of the game."""

import shutil
import sys
from playwright.sync_api import sync_playwright
from modules import load_game

url = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3000/'


measure = """async () => {
  const cpu = [], intervals = [];
  let last = await new Promise(requestAnimationFrame);
  for (let i = 0; i < 145; i++) {
    const now = await new Promise(requestAnimationFrame);
    game.time += 1 / 60;
    camera.x = 180 * Math.sin(game.time * .8);
    camera.y = 50 * Math.cos(game.time * .7);
    const start = performance.now();
    if (typeof stepNearDoodles==='function' && i%15===0)
      stepNearDoodles({x:camera.x,y:camera.y,color:1}, game.time);
    paintScene();
    if (i >= 25) {
      cpu.push(performance.now() - start);
      intervals.push(now - last);
    }
    last = now;
  }
  function p95(values) {
    return Number(values.sort((a,b) => a-b)[Math.floor(values.length * .95)].toFixed(1));
  }
  return {
    fps: Math.round(1000 * intervals.length / intervals.reduce((a,b) => a+b)),
    p95IntervalMs: p95(intervals),
    p95ScriptMs: p95(cpu),
  };
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(viewport={'width': 1280, 'height': 720})
    load_game(page, url)
    page.wait_for_function('game.time > 0.2')
    page.evaluate('game.paused=true; window.rng=random(311);')
    print('Opening', page.evaluate(measure), flush=True)
    page.evaluate('''() => {
      for (const tree of woods) {
        tree.color = tree.seed % 3;
        tree.start = -3;
      }
      for (let i = 0; i < 1700; i++) {
        const mark = {
          x: (rng()-.5)*2060, y: (rng()-.5)*1280, id: i%3,
          seed: rng(), side: i%2 ? 1 : -1, start: -6, angle: rng()*tau,
        };
        game.prints.push(mark);
        if (i < 650) game.flowers.push({...mark});
      }
    }''')
    print('Full trail', page.evaluate(measure), flush=True)
    if page.evaluate("typeof placeDoodle === 'function'"):
        page.evaluate('''() => {
          for (let i=0; i<2000; i++) {
            decorative.push([(rng()-.5)*2050,(rng()-.5)*1260,.5,
                             i%4 === 0 ? 'sprout' : 'tuft',1]);
          }
          prepareGround();
        }''')
        print('Full trail + 2,000 placements', page.evaluate(measure))
    browser.close()
