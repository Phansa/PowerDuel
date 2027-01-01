import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Swords,
  BookOpen,
  Shield,
  Crosshair,
  Snowflake,
  Sun,
  Sparkles,
  Sword,
  Zap,
  Skull,
  Leaf,
  Check,
  Heart,
  Pause,
  Play,
  StepForward,
  X,
  Shuffle,
} from "lucide-react";
import { heroes, start, step } from "./game";
import "@fontsource/cinzel/latin-700.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-600.css";
import "./style.css";
const icons = [
  Shield,
  Crosshair,
  Snowflake,
  Sun,
  Sparkles,
  Sword,
  Zap,
  Skull,
  Leaf,
];
function art(i) {
  return {
    backgroundPosition: (i % 3) * 50 + "% " + Math.floor(i / 3) * 50 + "%",
  };
}
function Arena({ game, set, speed }) {
  const event = game.log[0];
  const cast = event?.power;
  const Rune = icons[cast];
  return (
    <div className="arena" style={{ "--duration": 1.12 / speed + "s" }}>
      {game.players.map((p, i) => {
        const Power = icons[p.id];
        return (
          <React.Fragment key={i}>
            <div
              className={
                "fighter " +
                (i ? "north" : "south") +
                (event?.side === i ? " acting" : "")
              }
            >
              <div className="identity">
                <small>{i ? "Opponent" : "You"}</small>
                <h3>{heroes[p.id][0]}</h3>
                <div className="counts">Hand {p.hand}/10</div>
                {p.fatigue > 0 && <em>Fatigue {p.fatigue}</em>}
              </div>
              <div className="medallion">
                <div className="art" style={art(p.id)} />
                <div className="hp" title="Health">
                  {p.hp}
                </div>
                <div className="armor" title="Armor">
                  {p.armor}
                </div>
              </div>
              <div className="ability" title={heroes[p.id][2]}>
                <Power />
                {heroes[p.id][1]}
              </div>
            </div>
            <div
              className={"pile " + (i ? "enemy" : "friendly")}
              aria-label={
                (i ? "Opponent" : "Your") + " deck: " + p.deck + " cards"
              }
            >
              {Array.from({ length: Math.ceil(p.deck / 5) }, (_, j) => (
                <div className="back" key={j} style={{ bottom: j * 4 }}>
                  ✧
                </div>
              ))}
              {event?.side === i &&
                Array.from({ length: event.drawn }, (_, j) => (
                  <div
                    key={event.turn + "-" + j}
                    className="back deal"
                    style={{ animationDelay: (j * 0.16) / speed + "s" }}
                  >
                    ✧
                  </div>
                ))}
              <output>Deck {p.deck}</output>
            </div>
            <div className={"lane " + (i ? "enemy" : "friendly")}>
              {Array.from({ length: p.units }, (_, j) => {
                const attacking = event?.side === i && j < event.attacks;
                const name = p.id === 3 ? "Guard" : "Storm Totem";
                return (
                  <div className="arrival" key={j} title={name + " · 1 attack"}>
                    <div
                      key={attacking ? event.turn : "idle"}
                      className={
                        "minion " +
                        (p.id === 6 ? "totem " : "") +
                        (attacking ? "strike" : "")
                      }
                      role="img"
                      aria-label={name + " · 1 attack"}
                    >
                      <strong>1</strong>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className={"fan " + (i ? "top" : "bottom")}>
              {Array.from({ length: p.hand }, (_, j) => {
                const n = j - (p.hand - 1) / 2;
                return (
                  <button
                    key={j}
                    disabled={!!i || !!game.result}
                    style={{
                      "--angle": n * 4 + "deg",
                      "--lift": (i ? -1 : 1) * n * n + "px",
                    }}
                    title={i ? "Opponent card" : "Play blank card · 0 cost"}
                    onClick={() =>
                      set((g) => ({
                        ...g,
                        players: [
                          { ...g.players[0], hand: g.players[0].hand - 1 },
                          g.players[1],
                        ],
                      }))
                    }
                  >
                    {i ? "✧" : "0"}
                  </button>
                );
              })}
            </div>
          </React.Fragment>
        );
      })}
      <div className="turnTag">Turn {game.turn}</div>
      <div className="event" key={game.turn}>
        {game.result ||
          (Rune ? heroes[cast][1] : event?.text || "Battle begins")}
      </div>
      {Rune && (
        <div
          key={"cast" + game.turn}
          className={"spell spell" + cast}
          style={{ "--origin": event.side ? "-28%" : "28%" }}
        >
          <div className="bolt">
            <Rune />
          </div>
          {Array.from({ length: 12 }, (_, j) => (
            <i key={j} style={{ "--ray": 30 * j + "deg" }} />
          ))}
        </div>
      )}
    </div>
  );
}
function App() {
  const [speed, pace] = useState(1);
  const [id, pick] = useState(0),
    [game, set] = useState(null),
    [running, run] = useState(false),
    [rules, show] = useState(false);
  const Icon = icons[id];
  function fight() {
    set(start(id, (id + 1 + Math.floor(Math.random() * 8)) % 9));
    run(true);
  }
  useEffect(() => {
    if (!game || game.result || !running || rules) return;
    const timer = setTimeout(() => set(step), 1450 / speed);
    return () => clearTimeout(timer);
  }, [game, running, rules, speed]);
  return (
    <>
      <header>
        <strong>
          <img
            src={import.meta.env.BASE_URL + "power-duel.png"}
            width="42"
            height="42"
            alt=""
          />
          Power Duel
        </strong>
        <button onClick={() => show(true)}>
          <BookOpen />
          How to play
        </button>
      </header>
      <main className={game ? "duel" : ""}>
        <h1>
          {game ? game.result || "Turn " + game.turn : "Choose your hero"}
        </h1>
        <p>
          {game
            ? game.result
              ? "The duel ended on turn " + game.turn
              : running
                ? "Auto battle in progress"
                : "Battle paused"
            : "Select one of nine heroes to battle an AI opponent."}
        </p>
        {!game ? (
          <section>
            <div className="grid">
              {heroes.map(([name], i) => {
                const Symbol = icons[i];
                return (
                  <button
                    key={name}
                    style={art(i)}
                    className="art tile"
                    aria-pressed={id === i}
                    onClick={() => pick(i)}
                  >
                    {id === i && (
                      <b>
                        <Check size={16} strokeWidth={3} />
                      </b>
                    )}
                    <span>
                      <Symbol />
                      {name}
                    </span>
                  </button>
                );
              })}
            </div>
            <aside>
              <div className="art portrait" style={art(id)}>
                <h2>{heroes[id][0]}</h2>
              </div>
              <div className="power">
                <Icon size={26} />
                <div>
                  <small>Hero power</small>
                  <h3>{heroes[id][1]}</h3>
                </div>
              </div>
              <p>{heroes[id][2]}</p>
              <button className="gold" onClick={fight}>
                <Swords />
                Start battle
              </button>
              <div className="note">
                <Shuffle size={15} />
                Random AI opponent
              </div>
            </aside>
          </section>
        ) : (
          <article>
            <Arena game={game} set={set} speed={speed} />
            <div className="controls">
              {game.result ? (
                <button className="gold" onClick={fight}>
                  New battle
                </button>
              ) : (
                <>
                  <button className="gold" onClick={() => run(!running)}>
                    {running ? <Pause /> : <Play />}
                    {running ? "Pause" : "Resume"}
                  </button>
                  <button
                    onClick={() => {
                      run(false);
                      set(step);
                    }}
                  >
                    <StepForward />
                    Next turn
                  </button>
                  <button
                    onClick={() => pace(speed === 1 ? 2 : 1)}
                    aria-label="Change battle speed"
                  >
                    {speed}×
                  </button>
                </>
              )}
              <button onClick={() => set(null)}>Change hero</button>
            </div>
            <small>Battle log</small>
            <div className="log">
              {game.log.map((e) => (
                <p key={e.turn}>
                  {e.turn} · {e.side ? "AI" : "You"} — {e.text}
                </p>
              ))}
            </div>
          </article>
        )}
      </main>
      {rules && (
        <div className="overlay" onClick={() => show(false)}>
          <aside
            role="dialog"
            aria-label="How to play"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Escape") show(false);
              }}
              onClick={() => show(false)}
            >
              <X />
              Close
            </button>
            <h2>How to play</h2>
            <p>
              Choose a hero and start a duel against a random AI. Both heroes
              start with 30 Health and 30 cards. You draw three cards and go
              first. The AI draws four.
            </p>
            <p>
              Each turn draws a card. After the first turn, both sides
              automatically use their power whenever possible. Armor absorbs
              damage before Health.
            </p>
            <p>
              All cards cost 0 and do nothing. Click yours to discard them. At
              10 cards, further draws burn. Drawing from an empty deck deals 1
              damage, then 2, then 3 and so on. Last hero standing wins.
            </p>
          </aside>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
