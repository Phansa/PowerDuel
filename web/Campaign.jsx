import Table from "./Table";
import React, { useState } from "react";
import {
  Swords,
  ChevronRight,
  ArrowLeft,
  Layers,
  BookOpen,
  X,
} from "lucide-react";
import {
  act,
  starters,
  startRun,
  bossPowers,
  powerDue,
  cards,
  foes,
  intent,
} from "./run";
import "./campaign.css";

function Card({ id, disabled, onClick }) {
  const [name, cost, description] = cards[id];
  return (
    <button className="runeCard" disabled={disabled} onClick={onClick}>
      <div
        className="painting"
        style={{
          backgroundPosition:
            (id % 3) * 50 + "% " + Math.floor(id / 3) * 50 + "%",
        }}
      >
        <b>{cost}</b>
      </div>
      <h4>{name}</h4>
      <div>{description}</div>
    </button>
  );
}
function glyph(id) {
  return {
    backgroundPosition: (id % 3) * 50 + "% " + Math.floor(id / 3) * 50 + "%",
  };
}
function Setup({ stage, advance, start }) {
  return (
    <div className="setup">
      <small>
        Emberdeep · {stage === "class" ? "1 · Class" : "2 · Starter deck"}
      </small>
      <h1>
        {stage === "class" ? "Choose your class" : "Choose your starter deck"}
      </h1>
      {stage === "class" ? (
        <button className="chooseClass" onClick={() => advance("decks")}>
          <div className="art" />
          <div>
            <h2>Warrior</h2>Build Heat with every card. Spend it on a signature
            power.<div className="pick">Choose Warrior →</div>
          </div>
        </button>
      ) : (
        <>
          <p>Warrior · 10 cards · 32 health · First opponent: Pip the Kobold</p>
          <div className="starterGrid">
            {starters.map((d, i) => (
              <button key={d.name} onClick={() => start(startRun(i))}>
                <div className="painting" style={glyph(d.icon)} />
                <h3>{d.name}</h3>
                <small>
                  {d.power} · {d.cost} Heat
                </small>
                <p>{d.description}</p>
                <div className="manifest">
                  {[...new Set(d.deck)].map((id) => (
                    <div key={id}>
                      {d.deck.filter((c) => c === id).length} × {cards[id][0]}
                    </div>
                  ))}
                </div>
                <div className="pick">Battle Pip →</div>
              </button>
            ))}
          </div>
          <button onClick={() => advance("class")}>← Classes</button>
        </>
      )}
    </div>
  );
}
function Duel({ s, play }) {
  const [name, zone, image, max] = foes[s.level];
  const [move, hit] = intent(s);
  const deck = starters[s.starter ?? 0],
    boss = bossPowers[s.level];
  const ready = !s.usedPower && s.heat >= deck.cost;
  return (
    <>
      <Table mode="manual">
        <div className="fighter north">
          <div className="identity">
            <small>{zone}</small>
            <h3>{name}</h3>
            <div>
              {s.enemy} / {max} HP
            </div>
          </div>
          <div className="medallion" key={s.enemy}>
            <div
              className="art foe"
              style={{
                backgroundImage:
                  "url(" + import.meta.env.BASE_URL + image + ".webp)",
              }}
            />
            <div className="hp">{s.enemy}</div>
          </div>
          <div className={"ability " + (powerDue(s) ? "lit" : "")}>
            <div className="sigil" style={glyph(boss.icon)} />
            {boss.name}
            <div>
              {boss.text} ·{" "}
              {powerDue(s) ? "Now" : "T" + (s.turn + 3 - (s.turn % 3))}
            </div>
          </div>
        </div>
        <div className="forecast">
          <Swords size={16} />
          {move} · {hit} damage
        </div>
        <div className="report" key={s.moves} aria-live="polite">
          {s.message}
        </div>
        <div className="turnTag">Turn {s.turn}</div>
        <button className="gold end" onClick={() => play("end")}>
          End turn
        </button>
        <div className="fighter south">
          <div className="identity">
            <small>Warrior</small>
            <h3>{deck.name}</h3>
            <div>◆ {s.energy} energy</div>
          </div>
          <div className="medallion" key={s.hp}>
            <div className="art" />
            <div className="hp" title="Health">
              {s.hp}
            </div>
            <div className="armor" title="Armor">
              {s.armor}
            </div>
          </div>
          <button
            className={"ability " + (ready ? "lit" : "")}
            disabled={!ready}
            title={deck.description}
            onClick={() => play("hammer")}
          >
            <div className="sigil" style={glyph(deck.icon)} />
            {deck.power}
            <div>{s.usedPower ? "Used" : deck.cost + " Heat"}</div>
          </button>
        </div>
        <div className="pile friendly">
          {Array.from({ length: Math.ceil(s.pile.length / 5) }, (_, i) => (
            <div className="back" key={i} style={{ bottom: i * 4 }}>
              ✧
            </div>
          ))}
          <div className="back deal" key={s.turn}>
            ✧
          </div>
          <output>Draw {s.pile.length}</output>
        </div>
      </Table>
      <div className="rail">
        <small>Discard {s.discard.length}</small>
        <b>◆ {s.energy} energy</b>
        <div>🔥 {s.heat}/5 Heat</div>
      </div>
      <div className="cardRow">
        {s.hand.map((id, i) => (
          <Card
            key={i + "-" + id}
            id={id}
            onClick={() => play(i)}
            disabled={cards[id][1] > s.energy}
          />
        ))}
      </div>
      <p>
        {deck.power} · {deck.cost} Heat · {deck.description}
      </p>
    </>
  );
}
const saveKey = "powerduel-forge-1";
function restore() {
  try {
    return JSON.parse(localStorage.getItem(saveKey));
  } catch {
    return null;
  }
}
export default function Campaign({ simulate }) {
  const [s, set] = useState(restore),
    [home, menu] = useState(true),
    [panel, open] = useState("");
  const active = s && ["fight", "reward"].includes(s.phase);
  function update(next) {
    try {
      localStorage.setItem(saveKey, JSON.stringify(next));
    } catch {}
    set(next);
    menu(false);
    open("");
  }
  function play(action) {
    update(act(s, action));
  }
  const [name] = foes[s?.level || 0];

  const fighting = s?.phase === "fight";
  return (
    <>
      <header>
        <strong>
          <img
            width="42"
            alt=""
            src={import.meta.env.BASE_URL + "power-duel.png"}
          />
          Power Duel
        </strong>
        {home === true ? (
          <button onClick={() => open("rules")}>
            <BookOpen />
            How to play
          </button>
        ) : (
          <button onClick={() => menu(true)}>
            <ArrowLeft />
            Modes
          </button>
        )}
      </header>
      <main className="campaign">
        {typeof home === "string" ? (
          <Setup
            stage={home}
            advance={menu}
            start={(next) => {
              if (
                !active ||
                window.confirm("Replace your saved run with this deck?")
              )
                update(next);
            }}
          />
        ) : home ? (
          <>
            <div className="cover">
              <small>Single player · Warrior</small>
              <h1>Emberdeep</h1>
              <p>
                Three gates stand between you and the Last Forge. Build Heat,
                claim new cards and survive the descent.
              </p>
              <button
                className="gold"
                onClick={() => (active ? update(s) : menu("class"))}
              >
                {active ? "Continue · Level " + (s.level + 1) : "Start run"}
                <ChevronRight />
              </button>
              {active && (
                <button style={{ marginTop: 12 }} onClick={() => menu("class")}>
                  New run
                </button>
              )}
            </div>
            <button className="simLink" onClick={simulate}>
              <Swords />
              <div>
                <h3>Power Simulator</h3>Auto battle · Nine heroes
              </div>
              <ChevronRight />
            </button>
          </>
        ) : (
          <>
            <div className="rail">
              <small>Emberdeep · {s.level + 1} / 3</small>
              <button onClick={() => open("deck")}>
                <Layers />
                Deck · {s.deck.length}
              </button>
              <button onClick={() => open("rules")}>
                <BookOpen />
                Rules
              </button>
            </div>
            {fighting ? (
              <Duel s={s} play={play} />
            ) : s.phase === "reward" ? (
              <>
                <h2>{name} defeated</h2>
                <p>
                  Add one of three cards to your deck. Heal up to 6 and enter{" "}
                  {foes[s.level + 1][1]}.
                </p>
                <div className="cardRow">
                  {s.offers.map((id) => (
                    <Card key={id} id={id} onClick={() => play(id)} />
                  ))}
                </div>
              </>
            ) : (
              <>
                <h2>
                  {s.phase === "won"
                    ? "The forge is yours"
                    : "Your fire went out"}
                </h2>
                <p>
                  {s.phase === "won"
                    ? "All three gates cleared."
                    : name + " ended your run."}{" "}
                  · {s.deck.length} cards
                </p>
                <button className="gold restart" onClick={() => menu("class")}>
                  New run
                </button>
              </>
            )}
          </>
        )}
        {panel && (
          <div className="overlay" onClick={() => open("")}>
            <aside
              role="dialog"
              aria-label={panel}
              onClick={(e) => e.stopPropagation()}
            >
              <button autoFocus onClick={() => open("")}>
                <X />
                Close
              </button>
              {panel === "deck" ? (
                <>
                  <h2>Run deck</h2>
                  {[...new Set(s.deck)].map((id) => (
                    <p key={id}>
                      <b>
                        {s.deck.filter((n) => n === id).length} × {cards[id][0]}{" "}
                        · {cards[id][1]} energy
                      </b>
                      <br />
                      {cards[id][2]}
                    </p>
                  ))}
                </>
              ) : (
                <>
                  <h2>Emberdeep</h2>
                  <p>
                    Play cards by tapping them. The blue gem shows energy cost.
                    You get 3 energy each turn. The enemy attacks when you end
                    your turn. Armor absorbs damage first, then expires.
                  </p>
                  <p>
                    Unused cards are discarded. Draw five each turn and
                    reshuffle when empty. Enemy damage rises every three turns.
                  </p>
                  <p>
                    Each card adds Heat, up to 5. Tap your deck’s power once per
                    turn when you have enough Heat. Every third turn the boss
                    uses its power before attacking.
                  </p>
                  <p>
                    Choose a card and heal 6 between fights. Losing resets the
                    run. Power Simulator has separate automatic rules.
                  </p>
                </>
              )}
            </aside>
          </div>
        )}
      </main>
    </>
  );
}
