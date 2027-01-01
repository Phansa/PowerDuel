# Power Duel

[**Play Power Duel**](https://phansa.github.io/PowerDuel/) · [Development guide](web/README.md)

A fantasy card game with two ways to play. Take the Warrior into the mines of Emberdeep, or watch two heroes fight an automatic duel.

![Pip the Kobold guarding the entrance to Emberdeep](web/public/mine.webp)

## Emberdeep

Pip the Kobold has a pickaxe and a pocket full of dynamite. You have ten cards and a forge hammer.

Each turn, read the enemy’s next attack and spend three energy on offense or armor. Every card builds Heat. At five Heat you can unleash a free nine-damage burst, or keep the forge hot to make Bellbreaker hit harder.

Beat Pip, Quartzclaw and Vorr in one run. After each of the first two fights, choose one of three cards and recover up to six health. Your current run saves in this browser. Defeat sends you back to the first gate.

## Power Simulator

Choose from nine heroes and watch a duel decided by powers, summons and fatigue. Pause, step through individual turns or double the speed. The battle log records each turn.

## Development

The playable game lives in [web](web/). With Node 24 and npm installed, run the following from the repository root.

```sh
cd web
npm ci
npm test
npm run dev
```

The [Pages workflow](.github/workflows/pages.yml) tests and publishes the game after pushes to master. The [original C++ simulator](https://github.com/Phansa/PowerDuel/tree/archive/cpp) is archived separately.

[MIT license](LICENSE)
