export const heroes = [
  ["Warrior", "Iron Guard", "Gain 2 Armor."],
  ["Hunter", "Piercing Shot", "Deal 2 damage to the enemy hero."],
  [
    "Mage",
    "Frost Spark",
    "Deal 1 damage. Finish a lethal hit or remove a threatening minion first.",
  ],
  [
    "Paladin",
    "Call the Guard",
    "Summon a guard that deals 1 damage each turn starting next turn. Max 7.",
  ],
  ["Priest", "Radiance", "Restore 2 Health, up to 30."],
  [
    "Rogue",
    "Hidden Blade",
    "Equip a 1-attack dagger with 2 durability. Attack once this turn.",
  ],
  [
    "Shaman",
    "Totem Call",
    "Summon a random missing totem. One of each type can be in play.",
  ],
  ["Warlock", "Dark Pact", "Take 2 damage and draw an extra card."],
  ["Druid", "Wild Form", "Gain 1 Armor and deal 1 damage."],
];
function fighter(id, hand) {
  return {
    id,
    hand,
    deck: 30 - hand,
    hp: 30,
    armor: 0,
    fatigue: 0,
    units: [],
    blade: 0,
  };
}
export function start(id, ai) {
  return {
    players: [fighter(id, 3), fighter(ai, 4)],
    turn: 0,
    log: [],
    result: "",
  };
}
function hit(p, n) {
  const block = Math.min(n, p.armor);
  p.armor -= block;
  p.hp = Math.max(0, p.hp - n + block);
}
function draw(p, events) {
  if (!p.deck) {
    hit(p, ++p.fatigue);
    events.push("Fatigue −" + p.fatigue);
  } else {
    p.deck--;
    if (p.hand < 10) {
      p.hand++;
      events.push("Drew a card");
    } else events.push("Card burned");
  }
}
export const totems = [
  { name: "Ember", attack: 1, hp: 1, trait: "Attacks each turn" },
  { name: "Granite", attack: 0, hp: 2, trait: "Taunt" },
  {
    name: "Grove",
    attack: 0,
    hp: 2,
    trait: "Restore 1 Health to friendly minions at end of turn",
  },
  {
    name: "Tempest",
    attack: 0,
    hp: 2,
    trait: "Spell Damage +1 (no spells in this mode)",
  },
];
const guard = { name: "Guard", attack: 1, hp: 1, trait: "Attacks each turn" };
function target(enemy, kind) {
  const wall = enemy.units.find((u) => u.trait === "Taunt");
  if (kind !== "ping" && wall) return wall;
  if (enemy.hp + enemy.armor <= 1 || kind === "minion") return null;
  return enemy.units.find((u) => u.attack && u.hp === 1) ?? null;
}
export function step(game, random = Math.random) {
  if (game.result) return game;
  const players = game.players.map((p) => ({
    ...p,
    units: p.units.map((u) => ({ ...u })),
  }));
  const side = game.turn % 2,
    turn = game.turn + 1;
  const p = players[side],
    enemy = players[1 - side],
    events = [];
  const entry = {
    turn,
    side,
    power: null,
    attacks: 0,
    attacking: [],
    fallen: [],
    target: null,
  };
  const before = p.deck;
  function strike(kind, attacker) {
    const unit = target(enemy, kind);
    if (!unit) {
      hit(enemy, 1);
      return;
    }
    if (!attacker) entry.target = unit.key;
    events.push("Hit " + unit.name);
    unit.hp--;
    if (kind === "melee") hit(p, unit.attack);
    if (attacker) attacker.hp -= unit.attack;
    if (!unit.hp) {
      entry.fallen.push({ ...unit, index: enemy.units.indexOf(unit) });
      enemy.units = enemy.units.filter((u) => u.hp);
    }
  }
  function summon(type) {
    const stats = type === -1 ? guard : totems[type];
    p.units.push({ ...stats, type, key: turn, max: stats.hp });
    entry.target = turn;
    events.push(stats.name + " summoned");
  }
  draw(p, events);
  if (p.hp && turn > 1) {
    for (const unit of p.units) {
      if (!unit.attack || !enemy.hp) continue;
      entry.attacking.push(unit.key);
      strike("minion", unit);
    }
    p.units = p.units.filter((u) => u.hp);
    entry.attacks = entry.attacking.length;
    if (entry.attacks) events.push("Summons attacked ×" + entry.attacks);
    const missing = totems
      .map((_, i) => i)
      .filter((i) => !p.units.some((u) => u.type === i));
    if (enemy.hp && p.units.length < 7 && (p.id !== 6 || missing.length)) {
      entry.power = p.id;
      events.push(heroes[p.id][1]);
      switch (p.id) {
        case 0:
          p.armor += 2;
          break;
        case 1:
          hit(enemy, 2);
          break;
        case 2:
          strike("ping");
          break;
        case 3:
          summon(-1);
          break;
        case 4:
          p.hp = Math.min(30, p.hp + 2);
          break;
        case 5:
          p.blade = 2;
          strike("melee");
          p.blade--;
          break;
        case 6:
          summon(missing[Math.floor(random() * missing.length)]);
          break;
        case 7:
          hit(p, 2);
          if (p.hp) draw(p, events);
          break;
        case 8:
          p.armor++;
          strike("melee");
          break;
      }
    }
    if (p.units.some((u) => u.type === 2)) {
      for (const u of p.units)
        if (u.hp < u.max) {
          u.hp++;
          events.push("Grove healed " + u.name);
        }
    }
  }
  entry.drawn = before - p.deck;
  entry.text = events.join(" · ");
  return {
    turn,
    players,
    log: [entry, ...game.log],
    result: !players[0].hp ? "Defeat" : !players[1].hp ? "Victory" : "",
  };
}
