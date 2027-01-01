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
  Layers,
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
const icons = [Shield, Crosshair, Snowflake, Sun, Sparkles, Sword, Zap, Skull, Leaf];
function art(i) {
  return {
    backgroundPosition: (i % 3) * 50 + "% " + Math.floor(i / 3) * 50 + "%",
  };
}
function App() {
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
    const timer = setTimeout(() => set(step), 850);
    return () => clearTimeout(timer);
  }, [game, running, rules]);
  return (
    <>
      <header>
        <strong>
          <Swords size={29} />
          Power Duel
        </strong>
        <button onClick={() => show(true)}>
          <BookOpen />
          How to play
        </button>
      </header>
      <main>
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
            <div className="pair">
              {game.players.map((p, i) => (
                <aside
                  key={i}
                  className={game.turn && game.turn % 2 !== i ? "active" : ""}
                >
                  <div className="art" style={art(p.id)} />
                  <small>{i ? "AI opponent" : "You"}</small>
                  <h3>{heroes[p.id][0]}</h3>
                  <div className="stats">
                    <Heart color="#ff8484" />
                    {p.hp}
                    <Shield />
                    {p.armor}
                    <Layers />
                    {p.deck}
                  </div>
                  <p>
                    Hand {p.hand}/10 · Fatigue {p.fatigue}
                    {p.units ? " · Summons " + p.units : ""}
                  </p>
                  {!i && (
                    <div className="hand">
                      {Array.from({ length: p.hand }, (_, j) => (
                        <button
                          key={j}
                          disabled={!!game.result}
                          title="Play blank card (0 cost, no effect)"
                          onClick={() =>
                            set((g) => ({
                              ...g,
                              players: [
                                {
                                  ...g.players[0],
                                  hand: g.players[0].hand - 1,
                                },
                                g.players[1],
                              ],
                            }))
                          }
                        >
                          0
                        </button>
                      ))}
                    </div>
                  )}
                </aside>
              ))}
            </div>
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
