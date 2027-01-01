import test from "node:test";
import assert from "node:assert/strict";
import { start, step, heroes } from "./game.js";
test("all distinct matchups end and remain finished", () => {
  for (const i of heroes.keys())
    for (const j of heroes.keys()) {
      if (i === j) continue;
      let g = start(i, j);
      while (!g.result && g.turn < 100) g = step(g);
      assert.ok(g.result);
      assert.equal(step(g), g);
    }
});
test("opening and automatic power", () => {
  let g = step(start(1, 1));
  assert.equal(g.players[1].hp, 30);
  assert.equal(g.players[0].hand, 4);
  assert.equal(step(g).players[0].hp, 28);
});
test("mill and escalating fatigue through armor", () => {
  let g = start(0, 4);
  Object.assign(g.players[0], { deck: 1, hand: 10, armor: 2 });
  g = step(g);
  assert.equal(g.players[0].hand, 10);
  assert.equal(g.players[0].deck, 0);
  g = step(step(g));
  assert.equal(g.players[0].armor, 3);
  assert.equal(g.players[0].hp, 30);
  while (!g.result) g = step(g);
  assert.match(g.log[0].text, /Fatigue/);
});
test("only powers actually cast trigger animation cues", () => {
  for (let id = 0; id < heroes.length; id++) {
    const first = step(start((id + 1) % 9, id));
    assert.equal(first.log[0].power, null);
    assert.equal(step(first).log[0].power, id);
    first.players[1].deck = 0;
    first.players[1].hp = 1;
    assert.equal(step(first).log[0].power, null);
  }
});
test("guards wait one friendly turn before attacking", () => {
  let g = step(step(start(0, 3)));
  assert.equal(g.players[1].units, 1);
  assert.equal(g.log[0].attacks, 0);
  g = step(step(g));
  assert.equal(g.players[1].units, 2);
  assert.equal(g.log[0].attacks, 1);
});
test("deck animation counts actual cards including extra draws", () => {
  const g = step(start(0, 7));
  assert.equal(g.log[0].drawn, 1);
  assert.equal(step(g).log[0].drawn, 2);
  g.players[1].deck = 0;
  assert.equal(step(g).log[0].drawn, 0);
});
