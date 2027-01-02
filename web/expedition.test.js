import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createRun,
  route,
  actions,
  move,
  pick,
  botChoice,
  battle,
  cardType,
  library,
} from "./expedition.js";
function start() {
  const s = createRun(0, 123);
  route(s, "Pip");
  return s;
}
function play(s, id, target) {
  s.players[0].hand = [{ id }];
  s.players[0].energy = 8;
  return move(s, { type: "play", index: 0, target });
}
function combat(s) {
  return move(s, { type: "combat" });
}
function endTurn(s) {
  return move(s, { type: "end" });
}
test("Warrior plays cards and powers before combat, then attacks and ends the turn", () => {
  let s = start();
  delete s.combat; // Existing saved fights start in the card play step.
  s.players[0].charge = 5;
  s = play(s, 18);
  assert.ok(actions(s).some((a) => a.type === "power"));
  assert.ok(!actions(s).some((a) => a.type === "attack"));
  assert.equal(endTurn(s), s);
  assert.equal(move(s, { type: "attack", index: "you", target: "boss" }), s);
  s = combat(s);
  assert.equal(s.combat, "attack");
  assert.ok(!actions(s).some((a) => ["play", "power", "combat"].includes(a.type)));
  assert.equal(move(s, { type: "power", index: 0, target: "boss" }), s);
  s = move(s, { type: "attack", index: "you", target: "boss" });
  assert.equal(s.players[1].hp, 14);
  s = endTurn(s);
  assert.equal(s.turn, 2);
  assert.equal(s.combat, "play");
  assert.ok(s.players[1].hand.length || s.log.some((x) => x.startsWith("Boss ·")));
});
test("Other classes retain mixed play and attacks, including Rush", () => {
  for (const build of [3, 4]) {
    let s = createRun(build, 123);
    battle(s, 0);
    s.players[1].board = [{ id: 12, uid: 23, hp: 1, attack: 1 }];
    s = play(s, 2);
    assert.ok(actions(s).some((a) => a.type === "attack"));
    assert.ok(!actions(s).some((a) => a.type === "combat"));
    assert.equal(combat(s), s);
    assert.notEqual(endTurn(s), s);
  }
});
test("Card types distinguish minions, spells and weapons without changing IDs", () => {
  assert.equal(cardType(library[0]), "Minion");
  assert.equal(cardType(library[16]), "Spell");
  assert.equal(cardType(library[18]), "Weapon");
});
test("Seed replays, summons sleep, board cap and Guard restrict choices", () => {
  let s = start();
  assert.deepEqual(s, start());
  for (let i = 0; i < 5; i++) s = play(s, 0);
  assert.equal(s.players[0].board.length, 5);
  assert.equal(
    actions(s).some((x) => x.type === "attack"),
    false,
  );
  assert.equal(play(s, 0).players[0].board.length, 5);
  s.players[0].board[0].ready = true;
  s.players[1].board = [{ id: 1, uid: 9, hp: 3, attack: 2 }];
  s = combat(s);
  const attacks = actions(s).filter((a) => a.type === "attack");
  assert.equal(attacks.length, 1);
  assert.equal(attacks[0].target, 9);
  const frames = [];
  s = move(s, attacks[0], frames);
  assert.equal(s.players[0].board.length, 4);
  assert.equal(s.players[1].board[0].hp, 2);
  assert.deepEqual(frames[0].motion.dead, [1]);
});
test("Rush trades immediately and death triggers resolve", () => {
  let s = start();
  s.players[1].board = [{ id: 10, uid: 23, hp: 1, attack: 2 }];
  s = play(s, 2);
  s = combat(s);
  const attacks = actions(s).filter((a) => a.type === "attack");
  assert.equal(attacks.length, 1);
  s = move(s, attacks[0]);
  assert.equal(s.hp, 31);
  assert.equal(s.players[1].board.length, 0);
});
test("Weapon attacks once per turn and relic adds durability", () => {
  let s = start();
  s.relics = [3];
  s = play(s, 18);
  s = combat(s);
  s = move(s, { type: "attack", index: "you", target: "boss" });
  assert.equal(s.players[0].weapon.uses, 2);
  assert.equal(s.players[1].hp, 14);
  assert.ok(!actions(s).some((a) => a.type === "attack"));
});
test("Pip's workers reward charge and can unlock a Warrior power", () => {
  let s = start();
  s = endTurn(combat(s));
  s = endTurn(combat(s));
  const worker = s.players[1].board.find((u) => u.id === 12);
  assert.ok(worker, "Dig Crew or Pip's deck supplies a worker");
  s.players[0].charge = 3;
  s.players[0].hand = [{ id: 16 }];
  s.players[0].energy = 1;
  s = move(s, { type: "play", index: 0, target: worker.uid });
  assert.equal(s.players[0].charge, 5);
  assert.ok(s.log.includes("Tunnel Worker · +1 charge"));
  assert.ok(actions(s).some((a) => a.type === "power"));
});
test("worker charge is capped and only applies in the Pip encounter", () => {
  for (const foe of [0, 1]) {
    let s = createRun(0, 123);
    battle(s, foe);
    s.players[0].charge = 3;
    s.players[0].hand = [{ id: 22 }];
    s.players[0].energy = 4;
    s.players[1].board = [1, 2].map((n) => ({
      id: 12, uid: ++s.serial, hp: 1, max: 1, attack: 1,
    }));
    s = move(s, { type: "play", index: 0 });
    assert.equal(s.players[0].charge, foe === 0 ? 5 : 4);
    assert.equal(
      s.log.filter((x) => x === "Tunnel Worker · +1 charge").length,
      foe === 0 ? 1 : 0,
    );
    assert.equal(s.players[1].board.length, 0);
  }
});
test("Camp upgrades one card, shop spends once and spring costs health", () => {
  const s = createRun();
  s.stage = 1;
  route(s, "Camp");
  pick(s, 1);
  assert.equal(s.deck[1].plus, true);
  route(s, "Trail");
  assert.equal(s.stage, 3);
  s.stage = 4;
  route(s, "Shop");
  const id = s.offers[0];
  pick(s, id);
  pick(s, id);
  assert.equal(s.gold, 0);
  assert.equal(s.deck.length, 13);
  s.stage = 1;
  s.phase = "map";
  route(s, "Spring");
  pick(s, "trade");
  assert.equal(s.hp, 27);
});
test("Every encounter awards three choices and progresses through both elites", () => {
  const s = createRun();
  for (const name of [
    "Pip",
    "Camp",
    "Elite",
    "Quartzclaw",
    "Spring",
    "Elite",
    "Vorr",
  ]) {
    route(s, name);
    if (name === "Camp") {
      pick(s, "rest");
      continue;
    }
    if (name === "Spring") {
      pick(s, "drink");
      continue;
    }
    s.players[1].hp = 1;
    Object.assign(s, play(s, 16, "boss"));
    assert.equal(new Set(s.offers).size, 3);
    pick(s, s.offers[0]);
    if (s.phase === "relic") pick(s, s.offers[0]);
  }
  assert.equal(s.phase, "won");
  assert.equal(s.relics.length, 3);
});
test("All class builds can complete a deterministic fight", () => {
  for (let i = 0; i < 5; i++) {
    let s = createRun(i, i);
    battle(s, 0);
    for (let n = 0; n < 250 && s.phase === "fight"; n++)
      s = move(s, botChoice(s, 0) || { type: "end" });
    assert.ok(["reward", "lost"].includes(s.phase));
  }
});
test("every starter power has the right target, effect and cooldown", () => {
  for (let build = 0; build < 5; build++) {
    let s = createRun(build);
    battle(s, 0);
    s.players[0].charge = 5;
    s.players[0].armor = 2;
    for (const p of s.players)
      p.board = [{ uid: ++s.serial, id: 1, hp: 3, max: 3, attack: 2 }];
    const power = actions(s).find((a) => a.type === "power");
    assert.equal(power.target, build < 2 ? "boss" : undefined);
    s = move(s, power);
    assert.equal(s.players[1].hp, [11, 13, 15, 17, 17][build]);
    assert.equal(s.players[1].board[0].hp, build === 3 ? 1 : 3);
    assert.equal(s.players[0].board[0].attack, build === 4 ? 3 : 2);
    assert.equal(s.players[0].energy, build === 2 ? 2 : 1);
    assert.ok(!actions(s).some((a) => a.type === "power"));
  }
});

test("Warrior enemy turn is visible in frames and never persisted", () => {
  let s = combat(start());
  const frames = [];
  s = move(s, { type: "end" }, frames);
  assert.ok(frames.some((frame) => frame.enemyTurn === true));
  assert.equal(s.enemyTurn, undefined);
  assert.equal(s.combat, "play");
  assert.ok(frames.some((frame) => frame.combat === "play"));
});
