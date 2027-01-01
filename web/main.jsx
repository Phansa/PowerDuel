import Campaign from "./Campaign";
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
import { heroes, start, step, totems } from "./game";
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
function PowerIcon({ id }) {
  return (
    <div
      className="powerIcon"
      style={art(id)}
      role="img"
      aria-label={heroes[id][1]}
    />
  );
}
function useCast(board, event, speed) {
  React.useLayoutEffect(() => {
    if (
      event?.power == null ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const root = board.current;
    const actor = root.querySelector(".acting");
    const orb = actor.querySelector(".socket .powerIcon");
    const hero = actor.querySelector(".medallion");
    const enemy = root.querySelector(".fighter:not(.acting) .medallion");
    const target = event.target
      ? root.querySelector('[data-unit="' + event.target + '"]')
      : [1, 2, 5, 8].includes(event.power)
        ? enemy
        : hero;
    const center = (e) => {
      const r = e.getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2];
    };
    const [x, y] = center(target || enemy);
    const offset = (e) => {
      const [a, b] = center(e);
      return "translate(" + (x - a) + "px," + (y - b) + "px)";
    };
    const time = 1100 / speed;
    const spell = root.querySelector(".spell");
    const rect = root.getBoundingClientRect();
    spell.style.left = x - rect.x + "px";
    spell.style.top = y - rect.y + "px";
    const fx = [];
    fx.push(
      orb.animate(
        [
          { filter: "brightness(1)" },
          {
            filter: "brightness(2.6)",
            transform: "scale(1.25)",
            boxShadow: "0 0 26px #ffe58c",
          },
          { filter: "brightness(1)" },
        ],
        time * 0.45,
      ),
    );
    const missile = actor.querySelector(".missile");
    const travel = event.power === 5 || event.power === 8 ? hero : target;
    const [tx, ty] = center(travel || enemy),
      [ox, oy] = center(orb);
    fx.push(
      missile.animate(
        [
          { opacity: 0, transform: "scale(.4)" },
          { opacity: 1, offset: 0.28 },
          {
            transform:
              "translate(" + (tx - ox) + "px," + (ty - oy) + "px) scale(.55)",
            opacity: 0,
          },
        ],
        time * (travel === hero ? 0.34 : 0.62),
      ),
    );
    if (event.power === 5 || event.power === 8) {
      fx.push(
        hero.animate(
          [
            { transform: "none" },
            { transform: "scale(1.1)", offset: 0.3 },
            { transform: offset(hero) + " scale(.86)", offset: 0.58 },
            { transform: "none" },
          ],
          { duration: time, easing: "ease-in-out" },
        ),
      );
    }
    return () => fx.forEach((f) => f.cancel());
  }, [event, board]);
}
function Arena({ game, set, speed }) {
  const event = game.log[0];
  const board = React.useRef(null);
  useCast(board, event, speed);
  const cast = event?.power;
  const Rune = icons[cast];
  return (
    <div
      ref={board}
      className="arena"
      style={{ "--duration": 1.12 / speed + "s" }}
    >
      {game.players.map((p, i) => {
        const units = [...p.units];
        if (event && event.side !== i)
          for (const dead of [...event.fallen].reverse())
            units.splice(dead.index, 0, dead);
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
                <div className={"art hero" + p.id} style={art(p.id)} />
                {p.blade > 0 && (
                  <div
                    className="weapon"
                    title="1 attack · 1 durability remaining"
                  >
                    <PowerIcon id={5} />
                    <label>1 / {p.blade}</label>
                  </div>
                )}
                <div className="hp" title="Health">
                  {p.hp}
                </div>
                <div className="armor" title="Armor">
                  {p.armor}
                </div>
              </div>
              <div className="ability" title={heroes[p.id][2]}>
                <div className="socket">
                  <PowerIcon id={p.id} />
                  <div className="missile" style={art(p.id)} />
                </div>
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
              {units.map((u) => {
                const attacking =
                  event?.side === i && event.attacking.includes(u.key);
                const title =
                  u.name +
                  " · " +
                  u.attack +
                  " attack · " +
                  u.hp +
                  " health · " +
                  u.trait;
                return (
                  <div
                    key={u.key}
                    data-unit={u.key}
                    className={"arrival " + (!u.hp ? "fallen" : "")}
                    title={title}
                  >
                    <div
                      key={attacking ? event.turn : "idle"}
                      className={
                        "minion " +
                        (u.type >= 0 ? "totem t" + u.type : "") +
                        (attacking ? " strike" : "")
                      }
                      role="img"
                      aria-label={title}
                    >
                      <strong>{u.attack}</strong>
                      <strong className="life">{u.hp}</strong>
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
function Simulator({ back }) {
  const [speed, pace] = useState(1);
  const [id, pick] = useState(0),
    [game, set] = useState(null),
    [running, run] = useState(false),
    [rules, show] = useState(false);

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
        <button onClick={back}>Modes</button>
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
                    className={"art tile hero" + i}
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
              <div className={"art portrait hero" + id} style={art(id)}>
                <h2>{heroes[id][0]}</h2>
              </div>
              <div className="power">
                <PowerIcon id={id} />
                <div>
                  <small>Hero power</small>
                  <h3>{heroes[id][1]}</h3>
                </div>
              </div>
              <p>{heroes[id][2]}</p>
              {id === 6 && (
                <div className="traits">
                  {totems.map((t, i) => (
                    <div key={t.name}>
                      <div className={"minion totem t" + i} />
                      <div>
                        <strong>
                          {t.name} {t.attack}/{t.hp}
                        </strong>
                        {t.trait}
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
function App() {
  const [auto, choose] = useState(false);
  return auto ? (
    <Simulator back={() => choose(false)} />
  ) : (
    <Campaign simulate={() => choose(true)} />
  );
}
createRoot(document.getElementById("root")).render(<App />);
