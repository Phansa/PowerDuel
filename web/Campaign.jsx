import React, { useState } from "react";
import {
  Swords,
  ChevronRight,
  ArrowLeft,
  Shield,
  Flame,
  Heart,
  Layers,
  BookOpen,
  X,
} from "lucide-react";
import { act, begin, cards, foes, intent } from "./run";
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
  const [name, zone, image, max] = foes[s?.level || 0];
  const [move, hit] = s ? intent(s) : [];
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
        {home ? (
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
        {home ? (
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
                onClick={() => update(active ? s : begin())}
              >
                {active ? "Continue · Level " + (s.level + 1) : "Start run"}
                <ChevronRight />
              </button>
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
            <div
              className="encounter"
              style={{
                backgroundImage:
                  "linear-gradient(90deg,#080a12ed,transparent 80%),url(" +
                  import.meta.env.BASE_URL +
                  image +
                  ".webp)",
              }}
            >
              <small>
                Level {s.level + 1} · {zone}
              </small>
              <h2>{name}</h2>
              <div className="health">
                <progress value={s.enemy} max={max} />
                {s.enemy} / {max}
              </div>
              {fighting && (
                <div className="intent">
                  <Swords size={17} /> {move} · {hit} damage next
                </div>
              )}
              <div key={s.moves} className="feedback">
                {s.message}
              </div>
            </div>
            {fighting ? (
              <>
                <div className="dashboard">
                  <div className="champ" />
                  <div>
                    <small>Warrior</small>
                    <div className="numbers">
                      <Heart fill="#d14444" />
                      {s.hp}/32 <Shield />
                      {s.armor}
                    </div>
                  </div>
                  <button
                    className="heat"
                    disabled={s.heat < 5}
                    onClick={() => play("hammer")}
                  >
                    <Flame />
                    {s.heat === 5 ? "Burst · 9 dmg" : "Heat " + s.heat + "/5"}
                  </button>
                  <button className="gold" onClick={() => play("end")}>
                    End turn
                    <ChevronRight />
                  </button>
                </div>
                <div className="rail">
                  <small>Turn {s.turn}</small>
                  <b>◆ {s.energy} / 3 energy</b>
                  <div>
                    Draw {s.pile.length} · Discard {s.discard.length}
                  </div>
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
                  Each card adds 1 Heat. At 5, unleash a free burst or keep the
                  Heat for Bellbreaker.
                </p>
              </>
            ) : s.phase === "reward" ? (
              <>
                <h2>Claim a card</h2>
                <p>
                  Choose one to keep. Recover 6 health and enter{" "}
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
                <button
                  className="gold restart"
                  onClick={() => update(begin())}
                >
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
                    Each card adds Heat after it resolves. At 5 Heat, tap Burst
                    to spend it for 9 damage. Heat lasts until the fight ends.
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
