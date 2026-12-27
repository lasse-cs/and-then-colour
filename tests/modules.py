"""Install test bindings only in Playwright, outside the deployed game."""


def load_game(page, url):
    page.goto(url)
    page.evaluate("""async () => {
      const bindings = {
        state: 'game player camera',
        input: 'INTERACTION_RADIUS',
        'gameplay/effects': 'expireEffects',
        'world/objects': 'woods puddles openingSwing isComplete',
        viewport: 'view reduced el',
        sound: 'openingScore foley piano bloomRequest',
        'gameplay/motion': 'jumpDuration',
        'world/scenery': 'dandelions stepNearDoodles paintedDoodles placeDoodle',
        'art/doodles': 'releaseSeeds',
        'gameplay/paint': 'enterPuddle bloom PUDDLE step',
        'gameplay/okapi': 'okapi moveOkapi resetOkapi',
        'gameplay/player': 'walk',
        'rendering/scene': 'paintScene',
        'rendering/trails': 'TRAILS',
        main: 'restart',
        math: 'random tau',
        'world/garden': 'decorative',
        'world/layout': 'prepareGround',
      };
      for (const [path, names] of Object.entries(bindings)) {
        const module = await import('./src/' + path + '.js');
        for (const name of names.split(' ')) {
          if (!(name in module)) throw Error('Missing test binding ' + name);
          Object.defineProperty(window,name,{get:()=>module[name], configurable:true});
        }
      }
    }""")
