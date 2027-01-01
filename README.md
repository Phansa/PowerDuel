# Power Duel

[Play Power Duel](https://phansa.github.io/PowerDuel/) · [Development guide](web/README.md)

![Pip the Kobold guarding the entrance to Emberdeep](web/public/mine.webp)

## Emberdeep

Lead a crew through Lantern Cut, Glasswater and the Last Forge. Start with a Warrior, Mage or Hunter deck. Your first opponent is Pip the Kobold.

* Spend energy to summon up to five minions, cast spells and equip weapons. Each round refills your energy and raises the cap by one, up to eight.
* Select an attacker and a highlighted target. Guard blocks attacks on other targets. Rush lets new minions attack other minions immediately.
* Each card builds charge for your deck's special power. Bosses activate theirs every even round.
* Claim one of three cards after each fight. Choose between shops, camps, springs and risky elite battles. Collect relics and unlock a starting gold bonus by clearing the forge.

Use a run seed to replay a route, try Hard for tougher enemies or take on the daily challenge. Progress saves locally. Classic Emberdeep keeps the earlier campaign and its saves available.

## Power Simulator

Choose from nine heroes and watch a duel decided by powers, summons and fatigue. Pause, step through individual turns or double the speed.

## Development

With Node 24 and npm installed, run the following from the repository root.

```sh
cd web
npm ci
npm test
node simulate.js 2000
npm run dev
```

The [Pages workflow](.github/workflows/pages.yml) tests and publishes the game after pushes to master. The [original C++ simulator](https://github.com/Phansa/PowerDuel/tree/archive/cpp) is archived separately.

[MIT license](LICENSE)
