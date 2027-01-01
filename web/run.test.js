import test from "node:test";
import assert from "node:assert/strict";
import { act, begin, cards, foes, intent } from "./run.js";
test("armor blocks one attack and a new turn refreshes energy", () => {
  const s = begin();
  s.hand = [1, 2, 1];
  const a = act(act(s, 0), 0);
  assert.equal(a.enemy, 22);
  assert.equal(act(a, 0), a);
  const b = act(a, "end");
  assert.deepEqual([b.hp, b.armor, b.energy, b.hand.length], [32, 0, 3, 5]);
  assert.equal(s.hand.length, 3);
});
test("Heat persists and powers a free strike", () => {
  const s = begin();
  s.heat = 5;
  const b = act(act(s, "end"), "hammer");
  assert.deepEqual([b.enemy, b.energy, b.heat], [23, 3, 0]);
  assert.equal(act(b, "hammer"), b);
});
test("loss ends the run", () => {
  let s = begin();
  while (s.phase === "fight") s = act(s, "end");
  assert.equal(s.phase, "lost");
  assert.equal(act(s, 0), s);
});
test("rewards carry forward, health caps and last boss ends run", () => {
  let s = begin();
  for (const [i, foe] of foes.entries()) {
    assert.equal(s.enemy, foe[3]);
    s.enemy = 1;
    s.hand = [0];
    s = act(s, 0);
    if (i === 2) break;
    assert.equal(new Set(s.offers).size, 3);
    const pick = s.offers[0];
    s = act(s, pick);
    assert.equal(s.deck.at(-1), pick);
    assert.equal(s.hp, 32);
  }
  assert.equal(s.phase, "won");
});
