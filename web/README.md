# Power Duel

From web/ with Node 22.12+ run `npm ci`, then `npm run dev`. Run `npm test` for engine tests or `npm run build` for production.

The React simulator runs independently of the C++ project. Both players automatically use powers after the opening turn. Guards attack every subsequent friendly turn. Totems attack on even rounds before new summons. Blades strike immediately. Blank cards can be played for free and have no effect. At ten cards, draws burn. Each failed draw increases fatigue damage by one.
