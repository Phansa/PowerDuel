import React, { useState, useRef, useEffect } from "react";
import Campaign from "./Campaign";
import Table from "./Table";
import {
  library,
  cardType,
  builds,
  classes,
  regions,
  foes,
  relics,
  createRun,
  move,
  actions,
  pick,
  route,
  routes,
  zone,
  cost,
} from "./expedition";
import "./expedition.css";
const key = "ember-path-v2";
function read(k, fallback = null) {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
}
function sprite(id) {
  const n = id < 16 ? 4 : 3,
    i = id < 16 ? id : id - 16;
  return {
    backgroundImage:
      "url(" +
      import.meta.env.BASE_URL +
      (n === 4 ? "crew" : "relics") +
      ".webp)",
    backgroundSize: n * 100 + "% " + n * 100 + "%",
    backgroundPosition:
      ((i % n) * 100) / (n - 1) +
      "% " +
      (Math.floor(i / n) * 100) / (n - 1) +
      "%",
  };
}
function TypeMark({ type }) {
  const paths = {
    Minion: <><path d="M5 18V9l3-5 4-2 4 2 3 5v9l-4 4v-7H9v7z"/><path d="M7 10h10M10 12h4" fill="none"/></>,
    Spell: <path d="M13 2c2 5-1 7 2 10 1-2 3-3 4-4 3 7 0 13-7 14-6-1-9-5-7-10 1-3 4-5 5-8 0 4 1 5 2 6 2-3 2-5 1-8z"/>,
    Weapon: <><path d="M19 2l-1 7-8 9-4-4 9-9z"/><path d="M4 12l8 8M3 22l5-6" fill="none"/></>,
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="typeMark" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">{paths[type]}</svg>;
}

function Card({ c, player, click, selected, disabled, distinguish = false }) {
  const d = library[c.id],
    bonus = Number(!!c.plus),
    type = cardType(d),
    energy = cost(c, player || { charge: 0 }),
    short = player && energy > player.energy;
  return (
    <button
      className={"piece " + (selected ? "chosen" : "") + (distinguish ? " typedCard type-" + type.toLowerCase() : "")}
      onClick={click}
      disabled={disabled}
      aria-pressed={selected}
    >
      <div className="illustration" style={sprite(c.id)}>
        <b>{distinguish ? energy + " ⚡" : energy}</b>
      </div>
      <h4>
        {d.name}
        {c.plus ? " +" : ""}
      </h4>
      {distinguish && (
        <span className="cardType"><TypeMark type={type} />{type}</span>
      )}
      <small>
        {d.hp
          ? d.attack + bonus + " ⚔  " + (d.hp + bonus) + " ♥"
          : d.weapon
            ? "Weapon"
            : "Spell"}
      </small>
      <div>{d.text || "Minion"}</div>
      {distinguish && (
        <span className={"cardEnergy " + (short ? "short" : "")}>
          {energy} energy{player ? " · " + player.energy + " available" : ""}{short ? " · Need " + (energy - player.energy) + " more" : ""}
        </span>
      )}
    </button>
  );
}
function Match({ s, send, busy, show }) {
  const [selected, select] = useState(null);
  const [p, q] = s.players,
    foe = foes[s.foe],
    build = builds[s.build],
    cls = classes[s.build < 3 ? 0 : s.build - 2];
  const legal = actions(s);
  const phased = s.build < 3;
  const combat = s.combat === "attack";
  React.useLayoutEffect(() => {
    const m = s.motion;
    if (!m) return;
    const find = (id) => document.querySelector('[data-pawn="' + id + '"]');
    const actor =
      m.type === "power"
        ? find("orb" + m.side)
        : m.type === "attack"
          ? find(m.index)
          : null;
    const target = find(m.target);
    if (actor?.animate) {
      if (m.type === "attack" && target) {
        const from = actor.getBoundingClientRect(),
          to = target.getBoundingClientRect();
        const x = to.x + to.width / 2 - from.x - from.width / 2,
          y = to.y + to.height / 2 - from.y - from.height / 2;
        actor.animate(
          [
            { transform: "none" },
            { transform: "translate(" + x + "px," + y + "px)", offset: 0.52 },
            { transform: "none" },
          ],
          320,
        );
      } else
        actor.animate(
          [
            { filter: "brightness(1)" },
            { filter: "brightness(3)", scale: 1.25 },
            { filter: "brightness(1)" },
          ],
          340,
        );
    }
    for (const id of m.dead)
      find(id)?.animate?.(
        [{ opacity: 1 }, { opacity: 0, scale: 0.2, rotate: "25deg" }],
        { delay: 185, duration: 190, fill: "forwards" },
      );
  }, [s.motion]);
  function choices(type, index) {
    return legal.filter((a) => a.type === type && a.index === index);
  }
  const pending = selected ? choices(...selected) : [];
  function commit(a) {
    select(null);
    send(a);
  }
  function use(type, index) {
    const list = choices(type, index);
    if (list.length && !list[0].target && list[0].target !== 0) commit(list[0]);
    else
      select(
        selected?.[0] === type && selected[1] === index ? null : [type, index],
      );
  }
  function target(uid) {
    return pending.find((a) => a.target === uid);
  }
  function interact(u) {
    if (target(u.uid)) commit(target(u.uid));
    else if (choices("attack", u.uid).length) use("attack", u.uid);
    else if (u.id != null) show(u.id);
  }
  function highlight(u) {
    return target(u.uid)
      ? "valid"
      : selected?.[0] === "attack" && selected[1] === u.uid
        ? "chosen"
        : choices("attack", u.uid).length
          ? "ready"
          : "";
  }
  return (
    <fieldset disabled={busy} className={phased ? "warriorBattle" : undefined}>
      {phased && (
        <section className="warriorSteps" aria-label="Combat phase" aria-live="polite">
          <div className="stepLabels">
            <span className={!combat && !s.enemyTurn ? "current" : ""}>1 · Play cards</span>
            <span className={combat && !s.enemyTurn ? "current" : ""}>2 · Combat</span>
            <span className={s.enemyTurn ? "current" : ""}>3 · Enemy turn</span>
          </div>
          <p>{s.enemyTurn ? foe[0] + " is taking a turn." : combat
            ? "Select a ready minion or armed hero, then a highlighted enemy. End turn when finished."
            : "Play cards or use your deck power. Begin combat when ready."}</p>
        </section>
      )}
      <Table mode="skirmish">
        {[q, p].map((hero, i) => {
          const mine = i === 1;
          return (
            <React.Fragment key={hero.uid}>
              <div className={"fighter " + (mine ? "south" : "north")}>
                <div className="identity">
                  <small>
                    {mine ? build[0] : "Boss · " + hero.hand.length + " held"}
                  </small>
                  <h3>{mine ? cls[0] : foe[0]}</h3>
                  {hero.weapon && (
                    <div className="blade">
                      ⚔ {hero.weapon.attack} · {hero.weapon.uses} uses
                    </div>
                  )}
                </div>
                <button
                  data-pawn={hero.uid}
                  className={"medallion " + highlight(hero)}
                  aria-label={mine ? "Your hero" : "Enemy hero"}
                  onClick={() => interact(hero)}
                >
                  <div
                    className={"art " + (mine ? cls[2] : "")}
                    style={
                      mine
                        ? {}
                        : foe[1].startsWith("crew")
                          ? sprite(+foe[1].slice(4))
                          : {
                              backgroundImage:
                                "url(" +
                                import.meta.env.BASE_URL +
                                foe[1] +
                                ".webp)",
                              backgroundSize: "cover",
                              backgroundPosition: "85% center",
                            }
                    }
                  />
                  <div className="hp" key={hero.hp}>
                    {hero.hp}
                  </div>
                  <div className="armor">{hero.armor}</div>
                </button>
                <button
                  data-pawn={mine ? "orb0" : "orb1"}
                  className="ability"
                  disabled={!mine || !choices("power", 0).length}
                  title={mine ? build[3] : foe[4]}
                  onClick={() => use("power", 0)}
                >
                  <div
                    className="sigil"
                    style={sprite(
                      mine
                        ? [18, 17, 20, 7, 8][s.build]
                        : [12, 14, 15, 13, 14, 15][s.foe],
                    )}
                  />
                  {mine ? build[1] : foe[3]}
                  <div>
                    {mine
                      ? p.used
                        ? "Used"
                        : p.charge + "/" + build[2] + " " + cls[1]
                      : s.turn % 2
                        ? "Next round"
                        : "This round"}
                  </div>
                </button>
              </div>
              <div className={"lane " + (mine ? "friendly" : "enemy")}>
                {hero.board.map((u) => {
                  const d = library[u.id];
                  const chargeReward =
                    !mine && s.foe === 0 && u.id === 12 && !u.echo;
                  return (
                    <button
                      key={u.uid}
                      data-pawn={u.uid}
                      aria-label={
                        d.name + " " + u.attack + "/" + u.hp +
                        (chargeReward ? " · Defeat for 1 charge" : "")
                      }
                      title={
                        chargeReward ? d.name + " · Defeat for 1 charge" : d.name + " · " + d.text
                      }
                      onClick={() => interact(u)}
                      style={sprite(u.id)}
                      className={
                        "minion " +
                        highlight(u) +
                        (d.guard && !u.echo ? " wall" : "") +
                        (u.shield ? " bubble" : "")
                      }
                    >
                      {mine && !u.ready && <i>z</i>}
                      <strong>{u.attack}</strong>
                      <strong className="life" key={u.hp}>
                        {u.hp}
                      </strong>
                    </button>
                  );
                })}
              </div>
              <div className={"pile " + (mine ? "friendly" : "enemy")}>
                {Array.from(
                  { length: Math.ceil(hero.pile.length / 5) },
                  (_, i) => (
                    <div key={i} className="back" style={{ bottom: i * 4 }}>
                      ✧
                    </div>
                  ),
                )}
                <output>Draw {hero.pile.length}</output>
              </div>
            </React.Fragment>
          );
        })}
        <div className="turnTag">T{s.turn}</div>
        <button className="gold finish" onClick={() => commit({ type: phased && !combat ? "combat" : "end" })}>
          {phased && !combat ? "Begin combat" : "End turn"}
        </button>
        <button
          className="notice"
          onClick={() => (selected ? select(null) : show("Log"))}
          aria-live="polite"
        >
          {busy
            ? s.log[0]
            : selected
              ? "Choose a glowing target · Cancel"
              : s.log[0]}
        </button>
      </Table>
      <div className="rail">
        <small>
          ◆ {p.energy} / {Math.min(8, s.turn)} energy
        </small>
        <div>
          {foe[3]} · {foe[4]}
        </div>
      </div>
      <div className="row handRow">
        {p.hand.map((c, i) => (
          <Card
            c={c}
            key={i + "-" + c.id}
            player={p}
            distinguish={s.build < 3}
            selected={selected?.[0] === "play" && selected[1] === i}
            disabled={!choices("play", i).length}
            click={() => use("play", i)}
          />
        ))}
      </div>
      <p>
        {build[1]} · {build[3]} Select a ready minion or equipped hero, then a
        glowing target.
      </p>
    </fieldset>
  );
}
const explanations = {
  Pip: "Defeat the kobold to open the mines.",
  Camp: "Rest or upgrade one card.",
  Shop: "Buy cards for 30 gold each.",
  Spring: "Heal or exchange health for gold.",
  Elite: "Fight for a card, gold and a relic.",
  Trail: "Avoid the elite and heal 4.",
  Quartzclaw: "Defeat the warden for a relic.",
  Vorr: "Defeat the final boss.",
};
export default function Expedition({ simulate }) {
  const [s, set] = useState(() => read(key)),
    [view, screen] = useState("home"),
    [panel, show] = useState(null),
    [cls, choose] = useState(0),
    [mode, difficulty] = useState("Normal"),
    [seed, seedSet] = useState("" + Math.floor(Date.now() % 1000000)),
    [busy, lock] = useState(false),
    [wins, win] = useState(() => read("forge-wins", 0));
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const active = s && !["won", "lost"].includes(s.phase);
  function update(next) {
    if (next.phase === "won") {
      save("forge-wins", wins + 1);
      win(wins + 1);
    }
    save(key, next);
    set(next);
    screen("run");
  }
  function advance(fn, arg) {
    const next = structuredClone(s);
    fn(next, arg);
    update(next);
  }
  function send(action) {
    const frames = [];
    const next = move(s, action, frames);
    save(key, next);
    if (
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ||
      frames.length <= 1
    ) {
      set(next);
      return;
    }
    lock(true);
    function tick() {
      if (frames.length <= 1) {
        lock(false);
        set(next);
        return;
      }
      set(frames.shift());
      timer.current = setTimeout(tick, 390);
    }
    tick();
  }
  if (view === "classic") return <Campaign simulate={() => screen("home")} />;
  const run = view === "run";
  const cards = (list, fn) => (
    <div className="row">
      {list.map((c, i) => (
        <Card key={i} c={c} distinguish={s?.build < 3} click={() => (fn ? fn(c, i) : show(c.id))} />
      ))}
    </div>
  );
  const title = (
    <>
      <small>
        {regions[zone(s || { stage: 0 })]} · {s?.gold} gold · {s?.hp} HP
      </small>
    </>
  );
  return (
    <div className="exp">
      <header>
        <strong>
          <img
            width="38"
            src={import.meta.env.BASE_URL + "power-duel.png"}
            alt=""
          />
          Power Duel
        </strong>
        <button
          disabled={busy}
          onClick={() => (view === "home" ? show("Rules") : screen("home"))}
        >
          {view === "home" ? "How to play" : "Modes"}
        </button>
      </header>
      <main className="campaign">
        {view === "home" && (
          <>
            <div className="cover">
              <small>Deckbuilding campaign · 3 regions</small>
              <h1>Emberdeep</h1>
              <p>
                Command a crew, trade blows with the kobolds and reclaim the
                Last Forge.
              </p>
              <div className="options">
                {active && (
                  <button className="gold" onClick={() => screen("run")}>
                    Continue · {regions[zone(s)]}
                  </button>
                )}
                <button
                  className={active ? "" : "gold"}
                  onClick={() => screen("class")}
                >
                  {active ? "New run" : "Start run"}
                </button>
              </div>
            </div>
            <div className="options">
              <button onClick={simulate}>Power Simulator</button>
              <button onClick={() => show("Collection")}>
                Card collection · {library.length}
              </button>
              <button onClick={() => screen("classic")}>
                Classic Emberdeep
              </button>
            </div>
          </>
        )}
        {view === "class" && (
          <>
            <h1>Choose your class</h1>
            <div className="row">
              {classes.map(([name, resource, art], i) => (
                <button
                  className="classPick"
                  key={name}
                  onClick={() => {
                    choose(i);
                    screen("deck");
                  }}
                >
                  <div className={"art " + art} />
                  <h3>{name}</h3>
                  {resource}
                </button>
              ))}
            </div>
            <div className="options">
              {["Normal", "Hard", "Daily"].map((m) => (
                <button
                  key={m}
                  className={mode === m ? "gold" : ""}
                  onClick={() => difficulty(m)}
                >
                  {m}
                </button>
              ))}
            </div>
            <p>
              {mode === "Daily"
                ? "Daily challenge · same seed today, start at 24 health"
                : mode === "Hard"
                  ? "Enemies have 9 extra health."
                  : "Standard encounters."}{" "}
              · {wins} clears
            </p>
            {mode !== "Daily" && (
              <label>
                Run seed{" "}
                <input
                  type="number"
                  value={seed}
                  onChange={(e) => seedSet(e.target.value)}
                />
              </label>
            )}
          </>
        )}
        {view === "deck" && (
          <>
            <h1>{classes[cls][0]} decks</h1>
            <div className="row">
              {builds.map(
                (b, i) =>
                  (i < 3 ? 0 : i - 2) === cls && (
                    <button
                      className="build"
                      key={i}
                      onClick={() => {
                        if (active && !confirm("Replace the saved expedition?"))
                          return;
                        const next = createRun(
                          i,
                          mode === "Daily"
                            ? Number(
                                new Date()
                                  .toISOString()
                                  .slice(0, 10)
                                  .replaceAll("-", ""),
                              )
                            : Number(seed) >>> 0,
                          mode,
                        );
                        if (mode === "Daily") next.hp = 24;
                        if (wins) next.gold += 10;
                        route(next, "Pip");
                        update(next);
                      }}
                    >
                      <div
                        className="illustration"
                        style={sprite([6, 1, 2, 7, 8][i])}
                      />
                      <h3>{b[0]}</h3>
                      <small>
                        {b[1]} · {b[2]}
                      </small>
                      {b[3]}
                      <div>
                        {b[4].map((id) => library[id].name).join(" · ")}
                      </div>
                      <strong>Battle Pip →</strong>
                    </button>
                  ),
              )}
            </div>
            <button onClick={() => screen("class")}>Classes</button>
          </>
        )}
        {run && (
          <>
            <div className="rail">
              {title}
              {["Deck", "Log", "Rules"].map((k) => (
                <button disabled={busy} key={k} onClick={() => show(k)}>
                  {k}
                </button>
              ))}
            </div>
            {s.phase === "fight" ? (
              <Match key={s.stage} s={s} send={send} busy={busy} show={show} />
            ) : (
              <>
                <h1>
                  {
                    {
                      map: "Choose your path",
                      reward: "Claim one card",
                      relic: "Choose a relic",
                      shop: "The brass market",
                      camp: "Campfire",
                      event: "The silver spring",
                      won: "The forge is yours",
                      lost: "The fire went out",
                    }[s.phase]
                  }
                </h1>
                {s.phase === "map" && (
                  <>
                    <div className="path">
                      {routes.map((r, i) => (
                        <div className={i === s.stage ? "here" : ""} key={i}>
                          {i < s.stage ? "✓ " : ""}
                          {r.join(" / ")}
                        </div>
                      ))}
                    </div>
                    <div className="row">
                      {routes[s.stage].map((x) => (
                        <button
                          className="pathChoice"
                          key={x}
                          onClick={() => advance(route, x)}
                        >
                          <h3>{x}</h3>
                          {explanations[x]}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {["shop", "reward"].includes(s.phase) && (
                  <>
                    <p>
                      {s.phase === "reward"
                        ? foes[s.foe][0] +
                          " defeated · Choose one card and heal 6."
                        : "30 gold per card"}
                    </p>
                    <div className="row">
                      {s.offers.map((id) => (
                        <Card
                          key={id}
                          c={{ id }}
                          distinguish={s.build < 3}
                          disabled={s.phase === "shop" && s.gold < 30}
                          click={() => advance(pick, id)}
                        />
                      ))}
                    </div>
                    {s.phase === "shop" && (
                      <button onClick={() => advance(pick, "leave")}>
                        Leave shop
                      </button>
                    )}
                  </>
                )}
                {s.phase === "camp" && (
                  <>
                    <button onClick={() => advance(pick, "rest")}>
                      Rest · Heal 12
                    </button>
                    <p>
                      Or upgrade a minion by +1/+1 or lower a spell or weapon
                      cost by 1.
                    </p>
                    {cards(s.deck, (c, i) => {
                      if (!c.plus && (library[c.id].hp || library[c.id].cost))
                        advance(pick, i);
                    })}
                  </>
                )}
                {s.phase === "event" && (
                  <div className="row">
                    <button onClick={() => advance(pick, "drink")}>
                      Drink · Heal 7
                    </button>
                    <button
                      disabled={s.hp <= 5}
                      onClick={() => advance(pick, "trade")}
                    >
                      Sacrifice 5 HP for 45 gold
                    </button>
                  </div>
                )}
                {s.phase === "relic" && (
                  <div className="row">
                    {s.offers.map((i) => (
                      <button
                        className="pathChoice"
                        key={i}
                        onClick={() => advance(pick, i)}
                      >
                        <h3>{relics[i][0]}</h3>
                        {relics[i][1]}
                      </button>
                    ))}
                  </div>
                )}
                {!active && (
                  <>
                    <p>
                      {s.phase === "won"
                        ? "Unlocked · Start future runs with 10 extra gold."
                        : "Try another deck or replay this seed."}{" "}
                      Seed {s.seed}
                    </p>
                    <button
                      className="gold"
                      onClick={() => {
                        seedSet(s.seed);
                        screen("class");
                      }}
                    >
                      New run
                    </button>
                  </>
                )}
              </>
            )}
            <p>
              {s.relics.map((i) => relics[i][0]).join(" · ")} · {s.mode} · Seed{" "}
              {s.seed}
            </p>
          </>
        )}
        {panel !== null && (
          <div className="overlay" onClick={() => show(null)}>
            <aside role="dialog" onClick={(e) => e.stopPropagation()}>
              <button autoFocus onClick={() => show(null)}>
                Close
              </button>
              {typeof panel === "number" ? (
                cards([{ id: panel }])
              ) : (
                <>
                  <h2>{panel}</h2>
                  {panel === "Deck" && (
                    <>
                      {s.relics.map((i) => (
                        <p key={i}>{relics[i].join(" · ")}</p>
                      ))}
                      {cards(s.deck)}
                    </>
                  )}
                  {panel === "Collection" &&
                    cards(library.map((_, id) => ({ id })))}
                  {panel === "Log" && s.log?.map((t, i) => <p key={i}>{t}</p>)}
                  {panel === "Rules" && (
                    <>
                      <p>
                        Play cards with energy. Start at 1, refill with one more
                        each round up to 8. Both sides draw two cards each
                        round, up to eight in hand. Discards reshuffle. Later
                        opponents have one extra energy up to the cap. After
                        round 15 both heroes take increasing damage.
                      </p>
                      <p>
                        Summon up to five minions. Select a ready ally and a
                        glowing enemy to attack. Both deal their attack
                        simultaneously. Guard must be attacked first. New allies
                        wait one turn unless they have Rush, which allows
                        immediate attacks on minions.
                      </p>
                      <p>
                        Equip a weapon and select your hero to attack. Every
                        card adds a charge, up to five. Use your deck power once
                        per turn. Boss powers fire every even round. End turn to
                        let the boss act.
                      </p>
                      <p>
                        Win cards, shop, rest or risk elite fights for relics.
                        The first victory unlocks a 10 gold starting bonus.
                        Progress saves on this device.
                      </p>
                    </>
                  )}
                </>
              )}
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
