export const cards = [
  ["Splitgrain", 1, "Deal 5 damage."],
  ["Rivet Guard", 1, "Gain 6 armor."],
  ["Bellbreaker", 2, "Deal 8 damage plus 2 per Heat."],
  ["Stoke", 0, "Gain 2 extra Heat and draw a card."],
  ["Twin Teeth", 1, "Deal 3 damage. Draw a card."],
  ["Moss Tonic", 1, "Heal 5 and gain 3 armor."],
  ["Ashwing", 2, "Deal 13 damage. Heal 3."],
  ["Cold Front", 1, "Gain 9 armor. Draw a card."],
  ["Arc Lance", 2, "Deal 10 damage plus your armor."],
];
export const foes = [
  [
    "Pip the Kobold",
    "Lantern Cut",
    "mine",
    32,
    [
      ["Pick swing", 5],
      ["Pocket sand", 3],
      ["Dynamite", 10],
    ],
  ],
  [
    "Quartzclaw",
    "Glasswater",
    "crab",
    62,
    [
      ["Pincer", 7],
      ["Shell bash", 8],
      ["Shard storm", 12],
    ],
  ],
  [
    "Vorr the Kiln",
    "The Last Forge",
    "forge",
    88,
    [
      ["Cinder spit", 9],
      ["Molten jaws", 10],
      ["Eruption", 14],
    ],
  ],
];
function shuffle(items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function draw(s, n) {
  while (n-- && s.hand.length < 7) {
    if (!s.pile.length) {
      s.pile = shuffle(s.discard);
      s.discard = [];
    }
    if (!s.pile.length) break;
    s.hand.push(s.pile.pop());
  }
}
export const starters = [
  {
    name: "Embermaul",
    icon: 2,
    deck: [0, 0, 0, 1, 1, 2, 2, 2, 3, 4],
    power: "Forge Burst",
    cost: 5,
    description:
      "Deal 12 damage. Stoke the forge or save Heat for Bellbreaker.",
  },
  {
    name: "Ironclad",
    icon: 1,
    deck: [0, 0, 1, 1, 1, 1, 2, 2, 3, 4],
    power: "Rivet Slam",
    cost: 4,
    description: "Deal 3 damage plus your armor. Keep the armor.",
  },
  {
    name: "Quicksteel",
    icon: 4,
    deck: [0, 0, 1, 1, 2, 3, 3, 4, 4, 4],
    power: "Flash Step",
    cost: 3,
    description: "Deal 4 damage, draw a card and gain 1 energy.",
  },
];
export function startRun(index) {
  return begin(0, [...starters[index].deck], 32, index);
}
export function begin(
  level = 0,
  deck = [0, 0, 0, 1, 1, 1, 2, 2, 3, 4],
  hp = 32,
  starter = 0,
) {
  const s = {
    starter,
    level,
    deck,
    hp,
    enemy: foes[level][3],
    armor: 0,
    heat: 0,
    energy: 3,
    turn: 1,
    phase: "fight",
    hand: [],
    pile: shuffle(deck),
    discard: [],
    message: "Play a card to build Heat.",
    moves: 0,
  };
  draw(s, 5);
  return s;
}
export function intent(s) {
  const cycle = foes[s.level][4];
  const [name, damage] = cycle[(s.turn - 1) % cycle.length];
  return [name, damage + Math.floor((s.turn - 1) / cycle.length) * 2];
}
export function act(state, action) {
  if (state.phase === "reward" && state.offers.includes(action))
    return begin(
      state.level + 1,
      [...state.deck, action],
      Math.min(32, state.hp + 6),
      state.starter,
    );
  if (state.phase !== "fight") return state;
  const s = structuredClone(state);
  s.moves++;
  let damage = 0;
  if (action === "end") {
    const [name, hit] = intent(s);
    const due = powerDue(s);
    if (due) {
      if (s.level === 0) s.heat = Math.max(0, s.heat - 1);
      if (s.level === 1) s.armor = Math.max(0, s.armor - 4);
      if (s.level === 2) s.enemy = Math.min(foes[2][3], s.enemy + 5);
    }
    const loss = Math.max(0, hit - s.armor);
    s.hp = Math.max(0, s.hp - loss);
    s.message = name + " · " + (loss ? loss + " health lost" : "Blocked");
    if (due) s.message = bossPowers[s.level].name + " · " + s.message;
    if (!s.hp) {
      s.phase = "lost";
      return s;
    }
    s.discard.push(...s.hand);
    s.hand = [];
    s.armor = 0;
    s.energy = 3;
    s.turn++;
    s.usedPower = false;
    draw(s, 5);
    return s;
  }
  if (action === "hammer") {
    const style = s.starter ?? 0;
    const ability = starters[style];
    if (s.heat < ability.cost || s.usedPower) return state;
    s.usedPower = true;
    s.heat -= ability.cost;
    s.message = ability.power;
    damage = [12, 3 + s.armor, 4][style];
    if (style === 2) {
      s.energy++;
      draw(s, 1);
    }
  } else {
    const id = s.hand[action];
    if (id === undefined || cards[id][1] > s.energy) return state;
    s.hand.splice(action, 1);
    s.message = cards[id][0];
    s.energy -= cards[id][1];
    switch (id) {
      case 0:
        damage = 5;
        break;
      case 1:
        s.armor += 6;
        break;
      case 2:
        damage = 8 + 2 * s.heat;
        break;
      case 3:
        s.heat += 2;
        draw(s, 1);
        break;
      case 4:
        damage = 3;
        draw(s, 1);
        break;
      case 5:
        s.hp = Math.min(32, s.hp + 5);
        s.armor += 3;
        break;
      case 6:
        damage = 13;
        s.hp = Math.min(32, s.hp + 3);
        break;
      case 7:
        s.armor += 9;
        draw(s, 1);
        break;
      case 8:
        damage = 10 + s.armor;
        break;
    }
    s.discard.push(id);
    s.heat = Math.min(5, s.heat + 1);
  }
  s.enemy = Math.max(0, s.enemy - damage);
  if (damage) s.message += " · " + damage + " damage";
  if (!s.enemy) {
    s.phase = s.level === foes.length - 1 ? "won" : "reward";
    s.offers = shuffle([5, 6, 7, 8].filter((id) => !s.deck.includes(id))).slice(
      0,
      3,
    );
  }
  return s;
}
export const bossPowers = [
  { name: "Pocket Ash", text: "Steals 1 Heat", icon: 3 },
  { name: "Fault Line", text: "Breaks 4 armor", icon: 7 },
  { name: "Kiln Heart", text: "Restores 5 health", icon: 6 },
];
export function powerDue(s) {
  return s.turn % 3 === 0;
}
