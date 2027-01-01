# Power Duel

The React app has two modes. `Campaign.jsx` and `run.js` implement Emberdeep, a three-fight deckbuilding run. `main.jsx` and `game.js` implement the automatic simulator.


From web/ with Node 22.12+ run `npm ci`, then `npm run dev`. Run `npm test` for engine tests or `npm run build` for production.

The React simulator runs independently of the C++ project. Both players automatically use powers after the opening turn. Guards attack every subsequent friendly turn. Totem Call randomly selects a missing type. Granite intercepts attacks, Grove heals friendly minions, Ember attacks, and Tempest only boosts spells. Hero powers are not spells. Blades strike immediately. Blank cards can be played for free and have no effect. At ten cards, draws burn. Each failed draw increases fatigue damage by one.

## GitHub Pages

[Play Power Duel](https://phansa.github.io/PowerDuel/)

Push to `master` or run **Publish React to Pages** manually on that branch. The [workflow](../.github/workflows/pages.yml) tests the app and builds with the repository path as the Vite base. The generated `gh-pages` branch is replaced on each changed build. Keep source files on `master`. Under Settings → Pages, use **Deploy from a branch**, **gh-pages**, **/ (root)**.

Check both the publish workflow and the subsequent Pages deployment in Actions. To reproduce the production paths locally, run `npm run build -- --base=/PowerDuel/` from this directory.
