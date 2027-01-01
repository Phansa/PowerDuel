import test from "node:test";
import assert from "node:assert/strict";
import { act, begin, starters, startRun, foes } from "./run.js";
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
  assert.deepEqual([b.enemy, b.energy, b.heat], [20, 3, 0]);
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
test("starter powers and one-of-three rewards survive progression", () => {
  for (const [i, d] of starters.entries()) {
    let s = startRun(i);
    assert.equal(s.deck.length, 10);
    s.heat = d.cost;
    s.armor = 6;
    let b = act(s, "hammer");
    assert.equal(b.enemy, 32 - [12, 9, 4][i]);
    assert.equal(b.energy, i === 2 ? 4 : 3);
    assert.equal(b.armor, 6);
    b.heat = 5;
    assert.equal(act(b, "hammer"), b);
    b.hand = [0];
    b.enemy = 1;
    const r = act(b, 0);
    assert.equal(new Set(r.offers).size, 3);
    assert.equal(act(r, 99), r);
    const next = act(r, r.offers[1]);
    assert.equal(next.starter, i);
    assert.deepEqual(next.deck, [...s.deck, r.offers[1]]);
  }
});
test("each third turn triggers the boss before its attack", () => {
  for (let i = 0; i < 3; i++) {
    const s = begin(i);
    Object.assign(s, { turn: 3, heat: 2, armor: 12, enemy: 10 });
    const b = act(s, "end");
    assert.equal(b.heat, i === 0 ? 1 : 2);
    assert.equal(b.hp, [32, 28, 30][i]);
    assert.equal(b.enemy, i === 2 ? 15 : 10);
  }
});
