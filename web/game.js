export const heroes = [
  ["Warrior", "Iron Guard", "Gain 2 Armor."],
  ["Hunter", "Piercing Shot", "Deal 2 damage to the enemy hero."],
  ["Mage", "Frost Spark", "Deal 1 damage to the enemy hero."],
  [
    "Paladin",
    "Call the Guard",
    "Summon a guard that deals 1 damage each turn starting next turn. Max 7.",
  ],
  ["Priest", "Radiance", "Restore 2 Health, up to 30."],
  ["Rogue", "Hidden Blade", "Equip a blade and strike for 1 damage."],
  [
    "Shaman",
    "Storm Totem",
    "Summon a totem that deals 1 damage every other turn. Max 4.",
  ],
  ["Warlock", "Dark Pact", "Take 2 damage and draw an extra card."],
  ["Druid", "Wild Form", "Gain 1 Armor and deal 1 damage."],
];
function fighter(id, hand) {
  return { id, hand, deck: 30 - hand, hp: 30, armor: 0, fatigue: 0, units: 0 };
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
export function step(game) {
  if (game.result) return game;
  const players = game.players.map((p) => ({ ...p }));
  const side = game.turn % 2,
    turn = game.turn + 1;
  const p = players[side],
    enemy = players[1 - side];
  const events = [];
  let power = null,
    attacks = 0;
  const beforeDraw = p.deck;
  draw(p, events);
  if (p.hp && turn > 1) {
    const round = Math.ceil(turn / 2);
    attacks = p.id === 6 ? (round % 2 === 0 ? p.units : 0) : p.units;
    if (attacks) {
      hit(enemy, attacks);
      events.push("Summons −" + attacks);
    }
    if (
      enemy.hp &&
      !((p.id === 3 && p.units === 7) || (p.id === 6 && p.units === 4))
    ) {
      power = p.id;
      events.push(heroes[p.id][1]);
      switch (p.id) {
        case 0:
          p.armor += 2;
          break;
        case 1:
          hit(enemy, 2);
          break;
        case 2:
        case 5:
          hit(enemy, 1);
          break;
        case 3:
        case 6:
          p.units++;
          break;
        case 4:
          p.hp = Math.min(30, p.hp + 2);
          break;
        case 7:
          hit(p, 2);
          if (p.hp) draw(p, events);
          break;
        case 8:
          p.armor++;
          hit(enemy, 1);
          break;
      }
    }
  }
  return {
    turn,
    players,
    log: [
      {
        turn,
        side,
        power,
        attacks,
        drawn: beforeDraw - p.deck,
        text: events.join(" · "),
      },
      ...game.log,
    ],
    result: !players[0].hp ? "Defeat" : !players[1].hp ? "Victory" : "",
  };
}
