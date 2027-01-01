import { createRun, battle, move, botChoice } from "./expedition.js";
const n = Number(process.argv[2] || 1000);
let byFoe = [0, 0, 0, 0, 0, 0];
let wins = 0,
  turns = 0;
for (let i = 0; i < n; i++) {
  let s = createRun(i % 5, i + 1);
  battle(s, Math.floor(i / 5) % 6);
  while (s.phase === "fight") {
    s = move(s, botChoice(s, 0) || { type: "end" });
    if (s.turn > 100) throw Error("stalled");
  }
  wins += Number(s.phase === "reward");
  byFoe[s.foe] += Number(s.phase === "reward");
  turns += s.turn;
}
console.log({ matches: n, wins, byFoe, averageTurns: turns / n });
