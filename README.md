# Power Duel

[**Play Power Duel**](https://phansa.github.io/PowerDuel/) · [Development guide](web/README.md)

A fantasy card game with two ways to play. Take the Warrior into the mines of Emberdeep, or watch two heroes fight an automatic duel.

![Pip the Kobold guarding the entrance to Emberdeep](web/public/mine.webp)

## Emberdeep

Pip the Kobold has a pickaxe and a pocket full of dynamite. You have ten cards and a forge hammer.

Choose Warrior and pick a ten-card starter deck. Each card builds Heat. Spend it on your deck’s signature power once per turn, or keep it to strengthen Bellbreaker.

| Deck | Power | Heat | Effect |
| --- | --- | --- | --- |
| Embermaul | Forge Burst | 5 | Deal 12 damage |
| Ironclad | Rivet Slam | 4 | Deal 3 damage plus your armor |
| Quicksteel | Flash Step | 3 | Deal 4 damage, draw a card and gain 1 energy |

Read the boss’s next attack on the board before spending your three energy. Every third turn the boss also activates a power before attacking. Pip steals one Heat, Quartzclaw breaks four armor and Vorr heals five health.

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
