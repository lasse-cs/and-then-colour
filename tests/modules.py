"""Install test bindings only in Playwright, outside the deployed game."""


def load_game(page, url):
    page.goto(url)
    page.evaluate("""async () => {
      for (const path of [
  "src/state.js",
  "src/world/objects.js",
  "src/viewport.js",
  "src/sound.js",
  "src/gameplay/motion.js",
  "src/doodles.js",
  "src/main.js",
  "src/okapi.js",
  "src/math.js",
  "src/world/garden.js"
]) {
        const module = await import('./' + path);
        for (const name of Object.keys(module)) {
          Object.defineProperty(window,name,{get:()=>module[name], configurable:true});
        }
      }
    }""")
