// Indices are stable save-file and illustration IDs.
function unit(name, cost, attack, hp, text = "", rules = {}) {
  return { name, cost, attack, hp, text, ...rules };
}
function spell(name, cost, text, effect, aim) {
  return { name, cost, text, effect, aim };
}
export const library = [
  unit("Forge Apprentice", 1, 1, 2, "Gain 1 extra charge.", {
    effect: ["charge", 1],
  }),
  unit("Rustwall Defender", 2, 2, 3, "Guard", { guard: true }),
  unit("Ash Hound", 2, 3, 1, "Rush · Attack a minion immediately.", {
    rush: true,
  }),
  unit("Ironbell Captain", 3, 3, 3, "Give another ally +1/+1 if possible.", {
    effect: ["buff", 1],
    aim: "ally",
  }),
  unit("Living Furnace", 4, 3, 5, "Gain 1 charge when a minion dies.", {
    deathWatch: true,
  }),
  unit("Chainbreaker", 5, 5, 4, "Deal 2 to an enemy.", {
    effect: ["hit", 2],
    aim: "enemy",
  }),
  unit("Molten Colossus", 7, 7, 8, "Costs 1 less per 2 charges.", {
    discount: true,
  }),
  unit("Frost Weaver", 3, 2, 4, "Deal 1 to all enemy minions.", {
    effect: ["area", 1],
  }),
  unit("Briar Scout", 2, 2, 2, "Draw a card.", { effect: ["draw", 1] }),
  unit("Sun Medic", 3, 2, 4, "At turn start, heal your hero 2.", {
    dawn: ["heal", 2],
  }),
  unit("Gloom Bat", 1, 2, 1, "On death, hit the enemy hero for 1.", {
    death: ["face", 1],
  }),
  unit("Stone Owl", 4, 2, 6, "Guard · Draw on death.", {
    guard: true,
    death: ["draw", 1],
  }),
  unit("Tunnel Worker", 1, 1, 1),
  unit("Fuse Runner", 2, 2, 1, "On death, deal 2 to a random enemy.", {
    death: ["random", 2],
  }),
  unit("Prism Beetle", 3, 1, 5, "Guard · Shield blocks one hit.", {
    guard: true,
    shield: true,
  }),
  unit("Coal Drake", 4, 4, 4, "Deal 2 to all enemy minions.", {
    effect: ["area", 2],
  }),
  spell("Splitgrain", 1, "Deal 3 to an enemy.", ["hit", 3], "enemy"),
  spell("Rivet Guard", 1, "Gain 5 armor.", ["armor", 5]),
  {
    ...spell("Bellbreaker", 2, "Equip a 3 attack, 2 durability hammer.", [
      "weapon",
      3,
    ]),
    weapon: true,
  },
  spell("Stoke", 0, "Gain 2 extra charges. Draw 1.", ["stoke", 2]),
  spell(
    "Twin Teeth",
    2,
    "Deal 3 to a minion and 1 to its neighbors.",
    ["cleave", 3],
    "unit",
  ),
  spell("Moss Tonic", 2, "Heal your hero 6.", ["heal", 6]),
  spell("Ashwing", 4, "Deal 3 to all enemy minions.", ["area", 3]),
  spell("Cold Front", 2, "Give an ally +2/+2.", ["buff", 2], "ally"),
  spell("Arc Lance", 3, "Deal 5 to an enemy.", ["hit", 5], "enemy"),
];
export function cardType(card) {
  return card.hp ? "Minion" : card.weapon ? "Weapon" : "Spell";
}
export const classes = [
  ["Warrior", "Heat", "hero0", 0],
  ["Mage", "Frost", "hero2", 7],
  ["Hunter", "Focus", "hero1", 8],
];
export const builds = [
  [
    "Embermaul",
    "Forge Burst",
    5,
    "Deal 6 to an enemy.",
    [0, 0, 1, 2, 3, 4, 5, 6, 16, 17, 18, 19],
    ["hit", 6],
    "enemy",
  ],
  [
    "Ironclad",
    "Rivet Slam",
    4,
    "Deal 2 plus your armor to an enemy.",
    [0, 1, 1, 3, 4, 6, 11, 16, 17, 17, 18, 23],
    ["slam", 2],
    "enemy",
  ],
  [
    "Quicksteel",
    "Flash Step",
    3,
    "Draw 1, gain 1 energy and deal 2 to the boss.",
    [0, 2, 2, 3, 5, 8, 10, 16, 18, 19, 20, 23],
    ["flash", 2],
  ],
  [
    "Whiteout",
    "Icefall",
    4,
    "Deal 2 to all enemy minions.",
    [0, 1, 7, 7, 8, 9, 10, 16, 19, 21, 23, 24],
    ["area", 2],
  ],
  [
    "Thornpack",
    "Wild Hunt",
    4,
    "Give your minions +1/+1.",
    [0, 1, 2, 2, 3, 8, 8, 10, 11, 16, 20, 23],
    ["pack", 1],
  ],
];
export const relics = [
  ["Cracked Anvil", "First ally each fight gains 2 health."],
  ["Ember Crown", "Begin each fight with 3 charges."],
  ["Twinned Bell", "Every fifth summon creates a 1/1 echo if space permits."],
  ["Hungry Scabbard", "Weapons gain 1 durability."],
  ["Last Lantern", "Survive lethal damage once per run."],
];
export const foes = [
  [
    "Pip the Kobold",
    "mine",
    17,
    "Dig Crew",
    "Summon a Tunnel Worker. Defeating a Tunnel Worker grants 1 charge.",
    [12, 12, 13, 13, 16, 12, 1, 17, 20, 10],
  ],
  [
    "Quartzclaw",
    "crab",
    26,
    "Crystal Shell",
    "Gain 3 armor and shield the first ally.",
    [0, 1, 14, 14, 17, 11, 16, 8, 3, 20],
  ],
  [
    "Vorr the Kiln",
    "forge",
    34,
    "Cinder Rain",
    "Hit all enemies for 1. Below half health, hit for 2.",
    [0, 2, 10, 15, 15, 13, 16, 18, 22, 5, 6],
  ],
  [
    "Fuse Chief",
    "crew13",
    20,
    "Short Fuse",
    "Summon a Fuse Runner.",
    [12, 13, 10, 16, 2, 13, 18, 12],
  ],
  [
    "Opal Warden",
    "crew14",
    24,
    "Prism Guard",
    "Summon a Prism Beetle.",
    [14, 11, 8, 0, 1, 16, 3, 23],
  ],
  [
    "Ash Regent",
    "crew15",
    28,
    "Scorch",
    "Deal 3 to the hero.",
    [15, 13, 10, 2, 0, 16, 18, 5],
  ],
];
export const regions = ["Lantern Cut", "Glasswater", "The Last Forge"];
export function random(s, n) {
  s.rng = (Math.imul(s.rng, 1664525) + 1013904223) >>> 0;
  return Math.floor((s.rng / 4294967296) * n);
}
function shuffle(s, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = random(s, i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export const routes = [
  ["Pip"],
  ["Camp", "Shop", "Spring"],
  ["Elite", "Trail"],
  ["Quartzclaw"],
  ["Camp", "Shop", "Spring"],
  ["Elite", "Trail"],
  ["Vorr"],
];
export function createRun(build = 0, seed = 1, mode = "Normal") {
  const s = {
    build,
    seed,
    rng: seed >>> 0,
    mode,
    deck: builds[build][4].map((id) => ({ id })),
    hp: 32,
    gold: 30,
    relics: [],
    stage: 0,
    phase: "map",
    serial: 0,
  };
  return s;
}
export function zone(s) {
  return s.stage < 2 ? 0 : s.stage < 4 ? 1 : 2;
}
function offer(s) {
  return shuffle(
    s,
    library.map((_, id) => id).filter((id) => id !== 12),
  ).slice(0, 3);
}
export function route(s, choice) {
  if (s.phase !== "map" || !routes[s.stage]?.includes(choice)) return;
  if (choice === "Camp") {
    s.phase = "camp";
    return;
  }
  if (choice === "Shop") {
    s.phase = "shop";
    s.offers = offer(s);
    return;
  }
  if (choice === "Spring") {
    s.phase = "event";
    return;
  }
  if (choice === "Trail") {
    s.hp = Math.min(32, s.hp + 4);
    s.stage++;
    return;
  }
  battle(s, choice === "Elite" ? zone(s) + 2 : zone(s));
}
export function pick(s, i) {
  if (s.phase === "reward" && s.offers.includes(i)) {
    s.deck.push({ id: i });
    s.hp = Math.min(32, s.hp + 6);
    if (s.elite || s.stage === 3) {
      s.offers = shuffle(
        s,
        relics.map((_, j) => j).filter((j) => !s.relics.includes(j)),
      ).slice(0, 3);
      s.phase = "relic";
      return;
    }
  } else if (s.phase === "relic" && s.offers.includes(i)) s.relics.push(i);
  else if (s.phase === "camp") {
    if (i === "rest") s.hp = Math.min(32, s.hp + 12);
    else if (s.deck[i] && !s.deck[i].plus) s.deck[i].plus = true;
    else return;
  } else if (s.phase === "event") {
    if (i === "drink") s.hp = Math.min(32, s.hp + 7);
    else if (i === "trade" && s.hp > 5) {
      s.hp -= 5;
      s.gold += 45;
    } else return;
  } else if (s.phase === "shop") {
    if (i !== "leave") {
      if (!s.offers.includes(i) || s.gold < 30) return;
      s.gold -= 30;
      s.deck.push({ id: i });
      s.offers = s.offers.filter((n) => n !== i);
      return;
    }
  } else return;
  s.stage++;
  s.phase = s.stage === routes.length ? "won" : "map";
}
function hero(uid, hp, pile) {
  return {
    uid,
    hp,
    max: hp,
    armor: 0,
    board: [],
    pile,
    hand: [],
    discard: [],
    charge: 0,
    energy: 1,
    summons: 0,
  };
}
function draw(s, p, n) {
  while (n-- && p.hand.length < 8) {
    if (!p.pile.length) {
      p.pile = shuffle(s, p.discard);
      p.discard = [];
    }
    if (p.pile.length) p.hand.push(p.pile.pop());
  }
}
export function battle(s, id) {
  s.phase = "fight";
  if (s.build < 3) s.combat = "play";
  s.foe = id;
  s.elite = id > 2;
  s.turn = 1;
  const me = hero("you", s.hp, shuffle(s, s.deck)),
    bot = hero(
      "boss",
      foes[id][2] + (s.mode === "Hard" ? 9 : 0),
      shuffle(
        s,
        foes[id][5].map((id) => ({ id })),
      ),
    );
  me.max = 32;
  s.players = [me, bot];
  me.charge = s.relics.includes(1) ? 3 : 0;
  draw(s, me, 5);
  draw(s, bot, 4);
  // Ensure the opening hand has an affordable summon.
  for (const p of s.players) {
    const cheap = (c) => library[c.id].hp && library[c.id].cost === 1;
    const j = p.pile.findIndex(cheap);
    if (!p.hand.some(cheap) && j >= 0)
      [p.hand[0], p.pile[j]] = [p.pile[j], p.hand[0]];
  }
  s.log = [foes[id][0] + " enters the arena"];
}
export function cost(c, p) {
  const d = library[c.id];
  return Math.max(
    0,
    d.cost -
      (d.discount ? Math.floor(p.charge / 2) : 0) -
      (c.plus && !d.hp ? 1 : 0),
  );
}
function charge(p, n) {
  p.charge = Math.min(5, p.charge + n);
}
function hurt(t, n) {
  if (!n) return;
  if (t.shield) {
    t.shield = false;
    return;
  }
  const blocked = Math.min(t.armor || 0, n);
  if (blocked) t.armor -= blocked;
  t.hp = Math.max(0, t.hp - n + blocked);
}
function buff(u, n) {
  u.hp += n;
  u.max += n;
  u.attack += n;
}
function log(s, text) {
  s.log = [text, ...s.log].slice(0, 25);
}
function effect(s, side, rule, target) {
  if (!rule) return;
  const [kind, n] = rule,
    p = s.players[side],
    q = s.players[1 - side];
  switch (kind) {
    case "face":
      hurt(q, n);
      break;
    case "hit":
      hurt(target, n);
      break;
    case "slam":
      hurt(target, n + p.armor);
      break;
    case "random":
      hurt([q, ...q.board][random(s, q.board.length + 1)], n);
      break;
    case "area":
      q.board.forEach((u) => hurt(u, n));
      break;
    case "charge":
      charge(p, n);
      break;
    case "draw":
      draw(s, p, n);
      break;
    case "buff":
      if (target) buff(target, n);
      break;
    case "heal":
      p.hp = Math.min(p.max, p.hp + n);
      break;
    case "armor":
      p.armor += n;
      break;
    case "weapon":
      p.weapon = { attack: n, uses: 2 + Number(!side && s.relics.includes(3)) };
      break;
    case "stoke":
      charge(p, n);
      draw(s, p, 1);
      break;
    case "flash":
      hurt(q, n);
      draw(s, p, 1);
      p.energy++;
      break;
    case "pack":
      p.board.forEach((u) => buff(u, n));
      break;
    case "cleave":
      q.board.forEach((u, i) => {
        const offset = Math.abs(i - q.board.indexOf(target));
        if (offset < 2) hurt(u, offset ? 1 : n);
      });
      break;
  }
}
function summon(s, side, c) {
  const p = s.players[side],
    d = library[c.id];
  if (p.board.length >= 5) return;
  const bonus = Number(!!c.plus);
  const hp =
    d.hp + bonus + (!side && !p.summons && s.relics.includes(0) ? 2 : 0);
  const u = {
    id: c.id,
    uid: ++s.serial,
    hp,
    max: hp,
    attack: d.attack + bonus,
    shield: d.shield,
    ready: d.rush ? "rush" : false,
  };
  p.board.push(u);
  p.summons++;
  if (
    !side &&
    s.relics.includes(2) &&
    p.summons % 5 === 0 &&
    p.board.length < 5
  )
    p.board.push({
      ...u,
      uid: ++s.serial,
      hp: 1,
      max: 1,
      attack: 1,
      echo: true,
      shield: false,
      ready: false,
    });
}
function settle(s) {
  const [me, bot] = s.players;
  while (s.players.some((p) => p.board.some((u) => !u.hp))) {
    const dead = [];
    s.players.forEach((p, i) => {
      for (const u of p.board) if (!u.hp) dead.push([i, u]);
      p.board = p.board.filter((u) => u.hp);
    });
    for (const [i, u] of dead) {
      log(s, library[u.id].name + " fell");
      if (
        s.foe === 0 && i === 1 && u.id === 12 && !u.echo && me.charge < 5
      ) {
        charge(me, 1);
        log(s, "Tunnel Worker · +1 charge");
      }
      for (const p of s.players)
        for (const a of p.board)
          if (!a.echo && library[a.id].deathWatch) charge(p, 1);
      if (!u.echo) effect(s, i, library[u.id].death);
    }
  }
  if (!me.hp && s.relics.includes(4) && !s.spent) {
    s.spent = true;
    me.hp = 1;
    log(s, "Last Lantern saved you");
  }
  s.hp = me.hp;
  if (!me.hp) s.phase = "lost";
  else if (!bot.hp) {
    s.gold += s.elite ? 45 : 30;
    s.phase = "reward";
    s.offers = offer(s);
  }
}
function targets(aim, p, q) {
  if (aim === "ally") return p.board;
  if (aim === "unit") return q.board;
  if (aim === "enemy") return [q, ...q.board];
  return [];
}
// Both players use the same legal action list, including Guard and Rush.
export function actions(s, side = 0) {
  if (s.phase !== "fight") return [];
  const p = s.players[side],
    q = s.players[1 - side],
    out = [];
  const phased = !side && s.build < 3;
  const attacking = phased && s.combat === "attack";
  function add(type, index, aim, optional = false) {
    const list = targets(aim, p, q);
    if (!aim || (!list.length && optional)) out.push({ type, index });
    else for (const u of list) out.push({ type, index, target: u.uid });
  }
  if (!attacking) {
    p.hand.forEach((c, i) => {
      const d = library[c.id];
      if (cost(c, p) <= p.energy && (!d.hp || p.board.length < 5))
        add("play", i, d.aim, !!d.hp);
    });
    const b = builds[s.build];
    if (!side && !p.used && p.charge >= b[2]) add("power", 0, b[6]);
    if (phased) return [...out, { type: "combat" }];
  }
  const guards = q.board.filter((u) => library[u.id].guard && !u.echo);
  for (const a of [...p.board, p])
    if (a === p ? p.weapon && !p.swung : a.ready) {
      for (const t of guards.length ? guards : [...q.board, q]) {
        if (t === q && a.ready === "rush") continue;
        out.push({ type: "attack", index: a.uid, target: t.uid });
      }
    }
  return out;
}
function apply(s, side, a) {
  const p = s.players[side],
    q = s.players[1 - side],
    all = [p, q, ...p.board, ...q.board];
  const t = all.find((x) => x.uid === a.target);
  const label = (u) =>
    u.uid === "boss"
      ? foes[s.foe][0]
      : u.uid === "you"
        ? "You"
        : library[u.id].name;
  if (a.type === "attack") {
    const u = all.find((x) => x.uid === a.index);
    const n = u === p ? p.weapon.attack : u.attack;
    hurt(t, n);
    if (t !== q) hurt(u, t.attack);
    if (u === p) {
      p.swung = true;
      if (!--p.weapon.uses) p.weapon = null;
    } else u.ready = false;
    log(s, label(u) + " → " + label(t) + " · " + n);
  } else if (a.type === "power") {
    const b = builds[s.build];
    p.charge -= b[2];
    p.used = true;
    effect(s, side, b[5], t);
    log(s, b[1]);
  } else {
    const [c] = p.hand.splice(a.index, 1),
      d = library[c.id];
    p.energy -= cost(c, p);
    if (d.hp) summon(s, side, c);
    effect(s, side, d.effect, t);
    charge(p, 1);
    p.discard.push(c);
    log(s, (side ? "Boss · " : "You · ") + d.name);
  }
  settle(s);
}
function dawn(s, side) {
  const p = s.players[side];
  p.energy = Math.min(8, s.turn + Number(side === 1 && s.foe !== 0));
  p.used = false;
  p.swung = false;
  draw(s, p, 2);
  for (const u of p.board) {
    u.ready = true;
    if (!u.echo) effect(s, side, library[u.id].dawn);
  }
}
function enemyPower(s) {
  const [me, bot] = s.players;
  const id = s.foe;
  if (id === 0 || id === 3 || id === 4)
    summon(s, 1, { id: id === 0 ? 12 : id === 3 ? 13 : 14 });
  if (id === 1) {
    bot.armor += 3;
    if (bot.board.length) bot.board[0].shield = true;
  }
  if (id === 2)
    for (const t of [me, ...me.board]) hurt(t, bot.hp * 2 <= bot.max ? 2 : 1);
  if (id === 5) hurt(me, 3);
  log(s, foes[id][3]);
  settle(s);
}
export function botChoice(s, side) {
  const p = s.players[side],
    q = s.players[1 - side];
  function score(a) {
    if (a.type === "combat") return 0;
    if (a.type === "power") return a.target === q.uid ? 42 : 40;
    if (a.type === "play") {
      const d = library[p.hand[a.index].id];
      return 20 + d.cost + (d.hp ? 2 : 0) + (a.target === q.uid ? 1 : 0);
    }
    const u = p.board.find((x) => x.uid === a.index) || p.weapon;
    const t = q.board.find((x) => x.uid === a.target);
    if (!t) return u.attack >= q.hp + q.armor ? 100 : 10;
    return t.hp <= u.attack && !t.shield ? 14 + t.attack : 6;
  }
  return actions(s, side).sort((a, b) => score(b) - score(a))[0];
}
export function move(state, a, frames) {
  if (state.phase !== "fight") return state;
  const s = structuredClone(state);
  function frame() {
    if (frames) frames.push(structuredClone(s));
  }
  function animate(action, side, fn) {
    const before = frames && structuredClone(s);
    fn();
    if (!before) return;
    const survivors = new Set(
      s.players.flatMap((p) => p.board.map((u) => u.uid)),
    );
    const dead = before.players
      .flatMap((p) => p.board)
      .filter((u) => !survivors.has(u.uid))
      .map((u) => u.uid);
    if (dead.length || action.type === "attack" || action.type === "power") {
      before.motion = { ...action, side, dead };
      before.log = s.log;
      frames.push(before);
    }
    frame();
  }
  if (a.type !== "end") {
    const legal = actions(s).find(
      (x) => x.type === a.type && x.index === a.index && x.target === a.target,
    );
    if (!legal) return state;
    if (legal.type === "combat") {
      s.combat = "attack";
      log(s, "Combat begins");
      return s;
    }
    animate(legal, 0, () => apply(s, 0, legal));
    return s;
  }
  if (s.build < 3 && s.combat !== "attack") return state;
  if (s.build < 3) s.enemyTurn = true;
  dawn(s, 1);
  if (s.build < 3) frame();
  if (s.turn % 2 === 0) {
    animate({ type: "power" }, 1, () => enemyPower(s));
  }
  while (s.phase === "fight") {
    const next = botChoice(s, 1);
    if (!next) break;
    animate(next, 1, () => apply(s, 1, next));
  }
  delete s.enemyTurn;
  if (s.phase === "fight") {
    s.turn++;
    if (s.build < 3) s.combat = "play";
    dawn(s, 0);
    if (s.turn > 15) {
      hurt(s.players[0], s.turn - 15);
      hurt(s.players[1], s.turn - 15);
      settle(s);
    }
    frame();
  }
  return s;
}
