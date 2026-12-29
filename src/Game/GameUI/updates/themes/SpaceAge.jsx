/*! Open Historia — the space age's notice © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One page for each big part of it, told apart by the banner's `scene`:
//   map     the five levels of the one map, in pictures of the game's own (public/space-age/): press one and it is come down to, or drawn back to
//   green   Mars from space, as the map draws it: press how far it has got and it turns to that
//   tree    the space tree itself (Space/treeSpots.js): press one of four and the way to it lights up from the first rocket on, a level at a time
//   earth   the five lines on Earth: press one of the thirty to read what it gives
//   fleets  his ships between the Earth and Mars, and how fast they are with each engine: press one and they go at its pace
//   you     a week of his own up there, day by day: press where, and it is that week
//   galaxy  the galaxy filling region by region by the game's own rules (Space/galaxy/NoticeGalaxy.jsx): press what they have found and it goes at that pace
//   theirs  who else is up there: press who asks, and what he says to them
//   vault   the Vault's door under the Moon, as its own card draws it: put the ring on and it opens
//   weapons the two superweapons, as they look on their cards
//   tenWeapons the ten that came after them, each with its name
//   design  three ships out of the designer (Space/Designer.jsx)
//   people  three who offer to lead a fleet, with the faces the game draws: press one and that one leads it
//   stands  she wants his job, and seven colonies: press what he does for them, and see who stands with whom
//   legend  a monument for a great day, as the game draws it: press another kind and that one stands there
//   jobs    the four kinds of job as they are flown, in pictures of the game's own: press one to read what it asks
//   stations  coming in to a station, its harbour and its street, in pictures of the game's own: press one
// With Reduce motion the way, and a level, is there at once. Flat shapes only: nothing is a gradient, nothing purple.
import React, { useEffect, useMemo, useState } from "react";

import { FACTION_DIALS } from "../../../../runtime/space/age/dials.js";
import { EARTH_LINES, FIRST as THE65, techsOf } from "../../../../runtime/space/age/techs.js";
import { techNamed, wayTo } from "../../../../runtime/space/age/tree.js";
import { FactionFlag } from "../../../Space/FactionFlag.jsx";
import { usePlayed } from "../../../Space/usePlayed.js";
import { VaultDoor } from "../../../Space/VaultCard.jsx";
import { WorldView } from "../../../Space/world/WorldView.jsx";
import { HALF, LEVELS, ROADS, SPOTS } from "../../../Space/treeSpots.js";
import { FeatureCards, Plate, Reveal, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { GalaxyPage } from "../../../Space/galaxy/NoticeGalaxy.jsx";
import { AGE_GOLD, AGE_INK, AGE_LINE, AGE_NIGHT, AGE_PALE, AGE_PANEL, AGE_SOFT } from "./spaceAgeChrome.js";

// The five levels, from the ground out, as the map's own bar has them.
const LEVELS_SEEN = [
  { name: "Ground", file: "map-ground", says: "Your city, on its own ground. Press a plot and build." },
  { name: "Planet", file: "map-planet", says: "Mars and its 32 regions. The gold one is yours." },
  { name: "Its star", file: "map-star", says: "The planets where they are today, and your fleets among them." },
  { name: "Near stars", file: "map-stars", says: "Real stars, where they really stand. Each has worlds of its own." },
  { name: "Galaxy", file: "map-galaxy", says: "All of it, in 480 regions. The gold ring is you." },
];
const MapPage = ({ still, narrow }) => {
  const [at, setAt] = useState(1), one = LEVELS_SEEN[at];
  return (
    <div>
      <div aria-label={`The map of space: ${one.name}`} role="img" style={{ height: narrow ? "13.5rem" : "min(24rem, 32vh)", background: AGE_NIGHT, borderRadius: "12px", overflow: "hidden", position: "relative" }}>
        {LEVELS_SEEN.map(({ name, file }, n) => <img alt="" key={name} src={`/space-age/${file}.webp`} style={{ height: "100%", inset: 0, objectFit: n === 1 && !narrow ? "contain" : "cover", opacity: n === at ? 1 : 0, position: "absolute", transform: still || n === at ? "none" : `scale(${n < at ? 0.35 : 2.6})`, transition: still ? "none" : "opacity 600ms ease, transform 900ms cubic-bezier(.3,.1,.2,1)", width: "100%" }} />)}
      </div>
      <div style={{ display: "grid", gap: narrow ? "0.8rem" : "1.6rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "auto minmax(0, 1fr)", alignItems: "center", marginTop: "1rem" }}>
        <div aria-label="How far off" role="group" style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
          {LEVELS_SEEN.map(({ name }, n) => <button aria-pressed={n === at} key={name} onClick={() => setAt(n)} style={{ background: n === at ? AGE_GOLD : "transparent", border: `1px solid ${n === at ? AGE_GOLD : AGE_LINE}`, borderRadius: "999px", color: n === at ? AGE_NIGHT : AGE_INK, cursor: "pointer", font: "700 0.9rem Figtree, system-ui, sans-serif", minHeight: "2.75rem", padding: "0 1.05rem" }} type="button">{name}</button>)}
        </div>
        <p style={{ color: AGE_PALE, fontSize: "0.95rem", lineHeight: 1.45, margin: 0, minHeight: narrow ? "2.9em" : "1.45em" }}>{one.says}</p>
      </div>
    </div>
  );
};

const GOALS = ["Lift Engine", "Warp One", "Star Gates", "A Thousand Doors"], WIDE = 1000;

function Tree({ goal, still, high }) {
  const way = useMemo(() => new Set(wayTo({}, goal).map((one) => one.name)), [goal]), end = techNamed(goal).level, [lit, setLit] = useState(still ? LEVELS : 0);
  useEffect(() => {
    if (still || lit >= end) return undefined;
    const wait = window.setTimeout(() => setLit((was) => was + 1), lit ? 190 : 500);
    return () => window.clearTimeout(wait);
  }, [still, lit, end]);
  const on = (name) => way.has(name) && techNamed(name).level <= lit, eased = still ? undefined : { transition: ["fill", "stroke", "opacity"].map((one) => `${one} 380ms ease`).join() };
  const w = HALF.x * 2 * WIDE, h = HALF.y * 2 * high;
  return (
    <svg aria-label={`The space tree, and the way to ${goal}`} role="img" style={{ display: "block", width: "100%" }} viewBox={`0 0 ${WIDE} ${high}`}>
      <g transform={`scale(1 ${high / 1000})`}>{ROADS.map(({ from, to, path }) => <path d={path} fill="none" key={`${from}>${to}`} opacity={on(to) ? 1 : 0.55} stroke={on(to) ? AGE_GOLD : AGE_LINE} strokeWidth={on(to) ? 2.4 : 1.3} style={eased} vectorEffect="non-scaling-stroke" />)}</g>
      {THE65.map(({ name }) => { const { x, y } = SPOTS[name], mine = on(name), last = name === goal && mine; return <rect fill={mine ? AGE_GOLD : AGE_PANEL} height={h} key={name} rx="6" stroke={last ? AGE_INK : mine ? AGE_GOLD : AGE_LINE} strokeWidth={last ? 5 : 1.5} style={eased} width={w} x={x * WIDE - w / 2} y={y * high - h / 2} />; })}
    </svg>
  );
}

const TreePage = ({ still, narrow }) => {
  const [goal, setGoal] = useState("Warp One"), one = techNamed(goal), count = wayTo({}, goal).length;
  return (
    <div>
      <Tree goal={goal} high={narrow ? 620 : 330} key={goal} still={still} />
      <div style={{ display: "grid", gap: narrow ? "0.8rem" : "1.6rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "auto minmax(0, 1fr)", alignItems: "center", marginTop: "1rem" }}>
        <div aria-label="Which one you are after" role="group" style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
          {GOALS.map((name) => <button aria-pressed={goal === name} key={name} onClick={() => setGoal(name)} style={{ background: goal === name ? AGE_GOLD : "transparent", border: `1px solid ${goal === name ? AGE_GOLD : AGE_LINE}`, borderRadius: "999px", color: goal === name ? AGE_NIGHT : AGE_INK, cursor: "pointer", font: "inherit", fontSize: "0.9rem", fontWeight: 700, minHeight: "2.75rem", padding: "0 1.05rem" }} type="button">{name}</button>)}
        </div>
        <p style={{ color: AGE_PALE, fontSize: "0.95rem", lineHeight: 1.45, margin: 0, minHeight: narrow ? "4.2em" : "2.9em" }}><b style={{ color: AGE_GOLD }}>{`${count} to find.`}</b> {one.gives}</p>
      </div>
    </div>
  );
};

// (What fleets.js comes to, near and far years alike: fleets.test.js holds it to these.)
const PACES = [{ name: "Nuclear Engine", there: "5 months", every: 34 }, { name: "Fusion Engine", there: "2 months", trips: 4, every: 15 }, { name: "Torch Engine", there: "4 days", trips: 28, every: 4 }];
const HULLS = [["#d2473d", 0], ["#d2473d", 0.045], ["#d2473d", 0.09], ["#4c8fd6", 0.42], ["#4c8fd6", 0.465], ["#d6a54b", 0.7]];
const OUT = "M168 172 C 340 40, 660 40, 836 150", HOME = "M836 178 C 660 300, 340 300, 168 200";
const Hull = ({ colour }) => <g><path d="M20 0 L4 -7 L-16 -7 L-16 7 L4 7 Z" fill={colour} stroke={AGE_INK} strokeWidth="1.4" /><rect fill={AGE_NIGHT} height="4" rx="1" width="7" x="2" y="-2" /><path d="M-16 -4 L-27 0 L-16 4 Z" fill={AGE_INK} /></g>;
const FleetsPage = ({ still, narrow }) => {
  const [name, setName] = useState("Fusion Engine"), pace = PACES.find((one) => one.name === name), at = [[330, 92, -20], [430, 72, -8], [560, 71, 6], [700, 268, 170], [590, 283, 176], [330, 262, 198]];
  return (
    <div>
      <svg aria-label="Your fleets between the Earth and Mars" role="img" style={{ background: AGE_PANEL, borderRadius: "12px", display: "block", width: "100%" }} viewBox="0 22 1000 296">
        {[OUT, HOME].map((road) => <path d={road} fill="none" key={road} stroke={AGE_LINE} strokeDasharray="3 9" strokeLinecap="round" strokeWidth="2.4" />)}
        <circle cx="110" cy="185" fill="#2f6fae" r="66" /><path d="M66 150 q22 -28 48 -18 q14 22 -8 32 q-30 8 -40 -14 Z M118 190 q28 -8 40 12 q-6 32 -30 34 q-18 -18 -10 -46 Z" fill="#4f9a5b" />
        <circle cx="888" cy="165" fill="#b4552f" r="46" /><path d="M856 150 q22 -14 40 0 q-14 14 -40 0 Z M888 182 q18 -8 30 4 q-14 14 -30 -4 Z" fill="#8f3f22" />
        <text fill={AGE_SOFT} fontSize="19" fontWeight="600" textAnchor="middle" x="110" y="284">Earth</text><text fill={AGE_SOFT} fontSize="19" fontWeight="600" textAnchor="middle" x="888" y="244">Mars</text>
        {HULLS.map(([colour, behind], n) => (still ? <g key={n} transform={`translate(${at[n][0]} ${at[n][1]}) rotate(${at[n][2]})`}><Hull colour={colour} /></g>
          : <g key={`${name}:${n}`}><Hull colour={colour} /><animateMotion begin={`${-behind * pace.every}s`} dur={`${pace.every}s`} path={`${OUT} L836 178 ${HOME.replace("M836 178 ", "")} Z`} repeatCount="indefinite" rotate="auto" /></g>))}
      </svg>
      <div style={{ display: "grid", gap: narrow ? "0.8rem" : "1.6rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "auto minmax(0, 1fr)", alignItems: "center", marginTop: "1rem" }}>
        <div aria-label="Which engine they have" role="group" style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
          {PACES.map((one) => <button aria-pressed={name === one.name} key={one.name} onClick={() => setName(one.name)} style={{ background: name === one.name ? AGE_GOLD : "transparent", border: `1px solid ${name === one.name ? AGE_GOLD : AGE_LINE}`, borderRadius: "999px", color: name === one.name ? AGE_NIGHT : AGE_PALE, cursor: "pointer", font: "700 0.9rem Figtree, system-ui, sans-serif", minHeight: "2.4rem", padding: "0.3rem 1rem" }} type="button">{one.name}</button>)}
        </div>
        <p style={{ color: AGE_PALE, fontSize: "0.95rem", lineHeight: 1.45, margin: 0 }}><b style={{ color: AGE_GOLD }}>{`At Mars in ${pace.there}.`}</b> {pace.trips ? `About ${pace.trips} trips there and back in a year.` : "And it has to wait until the planets line up."}</p>
      </div>
    </div>
  );
};

const MARS = { air: 0.01, warmth: 0.3, water: 0.05, life: 0 };
const WAYS = [{ name: "Today", bars: MARS, says: "Red dust, and air too thin to breathe." }, { name: "Thin air", bars: { air: 0.24, warmth: 0.46, water: 0.18, life: 0.08 }, says: "Frost, and building there costs a quarter less." }, { name: "First rain", bars: { air: 0.5, warmth: 0.68, water: 0.45, life: 0.28 }, says: "The first sea. You name it." }, { name: "Green", bars: { air: 0.76, warmth: 0.86, water: 0.72, life: 0.64 }, says: "Twice the room for people and twice the food, but a third of the metal." }, { name: "A second Earth", bars: { air: 0.98, warmth: 0.98, water: 0.95, life: 0.96 }, says: "Nobody needs a dome, and it costs nothing to keep." }];
const NOBODY = [];
const GreenPage = ({ narrow }) => {
  const [name, setName] = useState("Green"), one = WAYS.find((each) => each.name === name), [ready, setReady] = useState(false), { shown } = usePlayed("notice", one.bars, MARS, ready);
  return (
    <div style={{ alignItems: "center", display: "grid", gap: narrow ? "1rem" : "1.8rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "minmax(0, 1.35fr) minmax(0, 1fr)" }}>
      <div style={{ borderRadius: "12px", height: narrow ? "17rem" : "clamp(15rem, 44vh, 27rem)", overflow: "hidden", position: "relative" }}><WorldView bars={shown} inPage label="Mars from space" mirrors={name !== "Today"} onReady={() => setReady(true)} place="mars" towns={NOBODY} /></div>
      <div style={{ display: "grid", gap: narrow ? "0.8rem" : "1.1rem" }}>
        <div aria-label="How far it has got" role="group" style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
          {WAYS.map((each) => <button aria-pressed={name === each.name} key={each.name} onClick={() => setName(each.name)} style={{ background: name === each.name ? AGE_GOLD : "transparent", border: `1px solid ${name === each.name ? AGE_GOLD : AGE_LINE}`, borderRadius: "999px", color: name === each.name ? AGE_NIGHT : AGE_PALE, cursor: "pointer", font: "700 0.9rem Figtree, system-ui, sans-serif", minHeight: "2.4rem", padding: "0.3rem 1rem" }} type="button">{each.name}</button>)}
        </div>
        <p style={{ color: AGE_PALE, fontSize: "0.95rem", lineHeight: 1.45, margin: 0 }}><b style={{ color: AGE_GOLD }}>{one.name}.</b> {one.says}</p>
      </div>
    </div>
  );
};

const EarthPage = ({ narrow }) => {
  const [name, setName] = useState("No More Ageing"), one = techNamed(name);
  return (
    <div>
      {EARTH_LINES.map((line) => (
        <section aria-label={line} key={line} style={{ alignItems: "center", display: "grid", gap: "0.4rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "8rem minmax(0, 1fr)", marginBottom: narrow ? "0.8rem" : "0.4rem" }}>
          <b style={{ color: AGE_GOLD, fontSize: "0.95rem" }}>{line}</b>
          <div style={{ display: "grid", gap: "0.4rem", gridTemplateColumns: `repeat(${narrow ? 2 : 6}, minmax(0, 1fr))` }}>
            {techsOf(line).map((each) => <button aria-pressed={name === each.name} key={each.name} onClick={() => setName(each.name)} style={{ background: name === each.name ? AGE_GOLD : AGE_PANEL, border: `1px solid ${name === each.name ? AGE_GOLD : AGE_LINE}`, borderRadius: "8px", color: name === each.name ? AGE_NIGHT : AGE_INK, cursor: "pointer", font: "600 0.86rem/1.25 Figtree, system-ui, sans-serif", minHeight: narrow ? "2.75rem" : "3.1rem", padding: "0.3rem 0.4rem" }} type="button">{each.name}</button>)}
          </div>
        </section>
      ))}
      <p style={{ color: AGE_PALE, fontSize: "0.98rem", lineHeight: 1.45, margin: "1rem 0 0", minHeight: narrow ? "4.4em" : "2.9em" }}><b style={{ color: AGE_GOLD }}>{one.name}.</b> {one.gives}</p>
    </div>
  );
};

const VaultPage = ({ still, narrow }) => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ background: AGE_PANEL, borderRadius: "12px", display: "grid", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "minmax(0, 1.7fr) minmax(0, 1fr)", overflow: "hidden" }}>
      <VaultDoor moves={!still} open={open} />
      <div style={{ alignContent: "center", display: "grid", gap: "0.8rem", padding: narrow ? "1rem" : "1.4rem" }}>
        <p style={{ color: AGE_PALE, fontSize: "1rem", lineHeight: 1.5, margin: 0, minHeight: narrow ? 0 : "6em" }}>{open ? "Bending Space is yours that day, years before anyone could have worked it out. Warp One is next, and you find it yourself." : "You stand at the door, under the pale swirl nobody on the Earth can explain. It stays shut to everybody else."}</p>
        <button onClick={() => setOpen(!open)} style={{ background: open ? "transparent" : AGE_GOLD, border: `1px solid ${AGE_GOLD}`, borderRadius: "8px", color: open ? AGE_INK : AGE_NIGHT, cursor: "pointer", font: "700 0.98rem Figtree, system-ui, sans-serif", justifySelf: "start", minHeight: "2.7rem", padding: "0.4rem 1rem" }} type="button">{open ? "Shut it again" : "Put the ring on"}</button>
      </div>
    </div>
  );
};

// (A week of a longer stay.)
const WHERES = [
  { name: "The Moon", disc: "#b9b6ad", marks: "#97948b", at: "Shackleton Crater", dinner: "Dinner for two at the edge of the crater", walk: "A walk in a sixth of your weight" },
  { name: "Mars", disc: "#b5573a", marks: "#93422b", at: "Your colony", dinner: "Dinner for two under the dome", walk: "A walk along the old river" },
  { name: "Your flagship", disc: "#3f7fb4", marks: "#5f9a5b", at: "Over the Earth", dinner: "Dinner for two with the Earth below", walk: "Once round the world before lunch" },
];
const WEEK = [["Mon", () => "You wake up there"], ["Tue", (one) => one.dinner], ["Wed", () => "Work, from there"], ["Thu", () => "A call home"], ["Fri", () => "The gym, as every Friday"], ["Sat", (one) => one.walk], ["Sun", () => "One more look, then the way home"]];
const YouPage = ({ narrow }) => {
  const [name, setName] = useState("Mars"), one = WHERES.find((each) => each.name === name);
  return (
    <div>
      <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.9rem 1.2rem", marginBottom: "1rem" }}>
        <svg aria-hidden="true" height="64" viewBox="0 0 64 64" width="64"><circle cx="32" cy="32" fill={one.disc} r="30" /><g fill={one.marks}><circle cx="22" cy="22" r="7" /><circle cx="42" cy="36" r="9" /><circle cx="24" cy="45" r="4" /><circle cx="44" cy="17" r="3" /></g></svg>
        <div aria-label="Where you go" role="group" style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
          {WHERES.map((each) => <button aria-pressed={name === each.name} key={each.name} onClick={() => setName(each.name)} style={{ background: name === each.name ? AGE_GOLD : "transparent", border: `1px solid ${name === each.name ? AGE_GOLD : AGE_LINE}`, borderRadius: "999px", color: name === each.name ? AGE_NIGHT : AGE_PALE, cursor: "pointer", font: "700 0.95rem Figtree, system-ui, sans-serif", minHeight: "2.75rem", padding: "0.3rem 1.15rem" }} type="button">{each.name}</button>)}
        </div>
        <b style={{ color: AGE_INK, fontSize: "1.15rem" }}>{one.at}</b>
      </div>
      <div style={{ background: AGE_PANEL, borderRadius: "12px", display: "grid", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "repeat(7, minmax(0, 1fr))", overflow: "hidden" }}>
        {WEEK.map(([day, what], n) => <section key={day} style={{ alignItems: "baseline", borderLeft: !narrow && n ? `1px solid ${AGE_LINE}` : 0, borderTop: narrow && n ? `1px solid ${AGE_LINE}` : 0, display: narrow ? "flex" : "block", gap: "0.9rem", minHeight: narrow ? 0 : "8.5rem", padding: narrow ? "0.6rem 0.8rem" : "0.8rem 0.75rem" }}>
          <div style={{ color: AGE_SOFT, fontSize: "0.88rem", fontWeight: 600, minWidth: narrow ? "2.4rem" : 0 }}>{day}</div>
          <Reveal delay={0} key={name} name="ohUpdFade" style={{ color: AGE_INK, fontSize: "0.98rem", fontWeight: 600, lineHeight: 1.35, marginTop: narrow ? 0 : "0.4rem" }}>{what(one)}</Reveal>
        </section>)}
      </div>
      <p style={{ color: AGE_PALE, fontSize: "0.95rem", lineHeight: 1.45, margin: "1rem 0 0" }}>With today&apos;s ships the Moon takes three days, and Mars some months. With a Torch Engine the Moon is there the same day, and Mars in four.</p>
    </div>
  );
};

// Who asks, for what, and what each of his three answers does to how they feel (runtime/space/age/dials.js FACTION_DIALS).
const PEOPLES = [{ kind: "company", name: "A company", asks: "They want fuel for their freighters." }, { kind: "countries", name: "Four countries", asks: "They want metal for their bases on the Moon." }, { kind: "city", name: "A city on Mars", asks: "They want a council of their own." }, { kind: "stars", name: "A people of the stars", asks: "They want to see the Earth, which none of them ever has." }];
const ANSWERS = [["Give it", FACTION_DIALS.gives], ["Trade it", FACTION_DIALS.trades], ["Refuse", -FACTION_DIALS.refuses]];
const TheirsPage = ({ still, narrow }) => {
  const [kind, setKind] = useState("city"), [said, setSaid] = useState(0), one = PEOPLES.find((each) => each.kind === kind), [name, by] = ANSWERS[said], mood = FACTION_DIALS.start + by;
  return (
    <div style={{ display: "grid", gap: narrow ? "1rem" : "1.6rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "minmax(0, 1fr) minmax(0, 1.2fr)" }}>
      <div aria-label="Who asks" role="group" style={{ display: "grid", gap: "0.5rem", gridTemplateColumns: narrow ? "minmax(0, 1fr) minmax(0, 1fr)" : "minmax(0, 1fr)" }}>
        {PEOPLES.map((each, n) => <button aria-pressed={kind === each.kind} key={each.kind} onClick={() => setKind(each.kind)} style={{ alignItems: "center", background: AGE_PANEL, border: `2px solid ${kind === each.kind ? AGE_GOLD : AGE_LINE}`, borderRadius: "10px", color: AGE_INK, cursor: "pointer", display: "flex", font: "700 1rem Figtree, system-ui, sans-serif", gap: "0.8rem", minHeight: "3.4rem", padding: "0.4rem 0.9rem", textAlign: "left" }} type="button"><FactionFlag one={{ id: `faction-${n + 1}`, kind: each.kind }} />{each.name}</button>)}
      </div>
      <div style={{ background: AGE_PANEL, borderRadius: "12px", display: "grid", alignContent: "center", gap: "1rem", padding: narrow ? "1rem" : "1.4rem 1.6rem" }}>
        <p style={{ color: AGE_INK, fontSize: "1.25rem", fontWeight: 700, lineHeight: 1.3, margin: 0 }}>{one.asks}</p>
        <div aria-label="What you say" role="group" style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
          {ANSWERS.map(([each], n) => <button aria-pressed={said === n} key={each} onClick={() => setSaid(n)} style={{ background: said === n ? AGE_GOLD : "transparent", border: `1px solid ${said === n ? AGE_GOLD : AGE_LINE}`, borderRadius: "999px", color: said === n ? AGE_NIGHT : AGE_INK, cursor: "pointer", font: "700 0.95rem Figtree, system-ui, sans-serif", minHeight: "2.75rem", padding: "0 1.15rem" }} type="button">{each}</button>)}
        </div>
        <div aria-label={`What they think of you: ${mood} of 100`} role="img" style={{ background: AGE_LINE, borderRadius: "999px", height: "10px", overflow: "hidden" }}><div style={{ background: by < 0 ? "#d2473d" : AGE_GOLD, borderRadius: "999px", height: "100%", transition: still ? "none" : ["width", "background-color"].map((each) => `${each} 500ms ease`).join(), width: `${mood}%` }} /></div>
        <p style={{ color: AGE_PALE, fontSize: "0.98rem", lineHeight: 1.45, margin: 0 }}>{name === "Refuse" ? "They remember it for ten years. Enough of those and they stop work for a season." : name === "Give it" ? "They think a good deal better of you, and bring you more." : "You get something for it, and they think a little better of you."}</p>
      </div>
    </div>
  );
};

// The two superweapons, as they look on their cards (works/WorkPicture.jsx has the same pictures).
const WeaponsPage = ({ narrow }) => (
  <div style={{ display: "grid", gap: narrow ? "0.7rem" : "1rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "minmax(0, 1fr) minmax(0, 1fr)" }}>
    {[["The Sunderer", "sunderer"], ["The Errant Moon", "moon"]].map(([name, file]) => <img alt={name} key={file} src={`${import.meta.env?.BASE_URL || "/"}space-age/works/${file}.webp`} style={{ aspectRatio: "736 / 336", borderRadius: "12px", display: "block", objectFit: "cover", width: "100%" }} />)}
  </div>
);

// The ten that came after them.
const TEN = [["The Rookery", "rookery"], ["The Long Winter", "winter"], ["The Falling Legion", "legion"], ["The Comet Rain", "comets"], ["The Long Stone", "stone"], ["The Flare Hook", "flare"], ["The Listening Dark", "dark"], ["The Core Thief", "thief"], ["The Mirror Shore", "shore"], ["The Black Seed", "seed"]];
const TenWeaponsPage = ({ narrow }) => (
  <div style={{ display: "grid", gap: narrow ? "0.5rem" : "0.7rem", gridTemplateColumns: `repeat(${narrow ? 2 : 5}, minmax(0, 1fr))` }}>
    {TEN.map(([name, file]) => <figure key={file} style={{ margin: 0 }}>
      <img alt="" src={`${import.meta.env?.BASE_URL || "/"}space-age/works/${file}.webp`} style={{ aspectRatio: "736 / 480", borderRadius: "10px", display: "block", objectFit: "cover", width: "100%" }} />
      <figcaption style={{ color: AGE_PALE, fontSize: "0.85rem", marginTop: "0.3rem" }}>{name}</figcaption>
    </figure>)}
  </div>
);

// Three designs of his, in pictures of the game's own.
const DesignPage = () => (
  <div style={{ display: "grid", gap: "0.7rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 12rem), 1fr))" }}>
    {[["Kestrel with the big gun", "kestrel"], ["Bastion with the beam", "bastion"], ["Splinter with missiles", "splinter"]].map(([name, file]) => <figure key={file} style={{ margin: 0 }}><img alt="" src={`${import.meta.env?.BASE_URL || "/"}space-age/designs/${file}.webp`} style={{ aspectRatio: "3 / 2", borderRadius: "12px", display: "block", objectFit: "cover", width: "100%" }} /><figcaption style={{ color: AGE_SOFT, fontSize: "0.95rem", marginTop: "0.4rem" }}>{name}</figcaption></figure>)}
  </div>
);

// Three who offer: the game's own faces (public/space-age/people/), as they are drawn on the People page.
const OFFER = [
  { file: "sami", name: "Sami Farah, 41", good: "Gets everywhere 15% sooner", wants: "Wants your job" },
  { file: "yara", name: "Yara Hansen, 38", good: "Crews and fuel cost 15% less", wants: "Wants the best for home" },
  { file: "jamal", name: "Jamal Tanaka, 41", good: "Help counts for 15% more", wants: "Wants glory in battle" },
];
const PeoplePage = ({ narrow, still }) => {
  const [leads, setLeads] = useState("");
  return <div style={{ display: "grid", gap: "0.7rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "repeat(3, minmax(0, 1fr))" }}>
    {OFFER.map((one) => { const on = leads === one.file; return <button type="button" key={one.file} aria-pressed={on} onClick={() => setLeads(on ? "" : one.file)} style={{ alignItems: "center", background: on ? "#2a2416" : AGE_PANEL, border: `1px solid ${on ? AGE_GOLD : AGE_LINE}`, borderRadius: "12px", color: AGE_INK, cursor: "pointer", display: "grid", font: "inherit", gap: "0.9rem", gridTemplateColumns: "auto minmax(0, 1fr)", padding: "0.8rem", textAlign: "left", transition: still ? "none" : "background .25s, border-color .25s" }}>
      <img alt="" src={`${import.meta.env?.BASE_URL || "/"}space-age/people/${one.file}.webp`} style={{ borderRadius: "10px", display: "block", height: narrow ? "5rem" : "7rem", width: narrow ? "5rem" : "7rem" }} />
      <span style={{ display: "grid", gap: "0.2rem", lineHeight: 1.35 }}><b data-no-translate="" style={{ fontSize: "1.05rem" }}>{one.name}</b><span style={{ color: AGE_SOFT, fontSize: "0.92rem" }}>{one.good}</span><span style={{ color: AGE_GOLD, fontSize: "0.92rem" }}>{one.wants}</span><b style={{ color: AGE_PALE, fontSize: "0.9rem", minHeight: "1.25rem" }}>{on ? "Leads your First Fleet" : ""}</b></span>
    </button>; })}
  </div>;
};

// The six kinds of monument, drawn by the game itself (public/space-age/legend/), each for a great day.
const STAND = [
  { file: "statue", name: "Statue", day: "The first ship at Tau Ceti", kept: "Hansen Day, every 9 September" },
  { file: "column", name: "Column", day: "Mars turned green", kept: "First Leaf Day, every 25 September" },
  { file: "arch", name: "Arch", day: "The first people on the Moon", kept: "Landing Day, every 3 January" },
  { file: "garden", name: "Garden", day: "Mars became a second Earth", kept: "Blue Sky Day, every 21 July" },
  { file: "ship", name: "Ship", day: "The first ship at Tau Ceti", kept: "New Star Day, every 9 September" },
  { file: "flame", name: "Flame", day: "Europa is no more", kept: "Remembrance Day, every 12 May" },
];
const LegendPage = ({ narrow, still }) => {
  const [at, setAt] = useState("statue"), one = STAND.find(({ file }) => file === at);
  return <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "minmax(0, 17rem) minmax(0, 1fr)" }}>
    <div style={{ aspectRatio: "4 / 5", background: AGE_PANEL, border: `1px solid ${AGE_LINE}`, borderRadius: "14px", overflow: "hidden", position: "relative" }}>{STAND.map(({ file }) => <img alt="" key={file} src={`${import.meta.env?.BASE_URL || "/"}space-age/legend/${file}.webp`} style={{ height: "100%", inset: 0, objectFit: "cover", opacity: file === at ? 1 : 0, position: "absolute", transition: still ? "none" : "opacity .5s", width: "100%" }} />)}</div>
    <div style={{ alignContent: "center", display: "grid", gap: "0.7rem" }}>
      <div style={{ display: "grid", gap: "0.5rem", gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>{STAND.map(({ file, name }) => <button type="button" key={file} aria-pressed={file === at} onClick={() => setAt(file)} style={{ background: file === at ? "#2a2416" : AGE_PANEL, border: `1px solid ${file === at ? AGE_GOLD : AGE_LINE}`, borderRadius: "10px", color: AGE_INK, cursor: "pointer", font: "inherit", fontWeight: 700, minHeight: "2.9rem" }}>{name}</button>)}</div>
      <p style={{ color: AGE_INK, fontSize: "1.1rem", fontWeight: 700, margin: 0 }}>{one.day}</p>
      <p style={{ color: AGE_GOLD, margin: 0 }}>{one.kept}</p>
    </div>
  </div>;
};

// Yara wants his job. Each colony starts with one of the two, or with nobody, and each thing he does for them wins some of them over.
const SEVEN = [["Mars Base", 6], ["Tycho", 1], ["Marineris", 1], ["Ahuna", -2], ["Tau Ceti I", -7], ["Wolf 359 I", -7], ["Barnard's Star d", -12]];
const DOES = [["Visit them", 9], ["Give them a holiday", 5], ["Put up a monument", 5]], SURE = 5;
const StandsPage = ({ narrow, still }) => {
  const [done, setDone] = useState([]), more = done.reduce((sum, n) => sum + DOES[n][1], 0), sides = SEVEN.map(([name, sum]) => ({ name, side: sum + more >= SURE ? "you" : sum + more <= -SURE ? "her" : "none" }));
  const look = { you: [AGE_GOLD, AGE_NIGHT], none: [AGE_PANEL, AGE_SOFT], her: ["#8f3b30", AGE_INK] }, many = (side) => sides.filter((one) => one.side === side).length;
  return <div style={{ display: "grid", gap: narrow ? "1rem" : "1.4rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "minmax(0, 13rem) minmax(0, 1fr)" }}>
    <div style={{ alignItems: "center", display: narrow ? "flex" : "grid", gap: "0.8rem" }}>
      <img alt="" src={`${import.meta.env?.BASE_URL || "/"}space-age/people/yara.webp`} style={{ borderRadius: "12px", display: "block", width: narrow ? "5.5rem" : "100%" }} />
      <p style={{ color: AGE_INK, fontSize: "1.05rem", fontWeight: 700, lineHeight: 1.35, margin: 0 }}>Yara Hansen wants your job</p>
    </div>
    <div style={{ alignContent: "center", display: "grid", gap: "0.9rem" }}>
      <div style={{ display: "grid", gap: "0.6rem", gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>{[["you", "stand with you"], ["none", "have not decided"], ["her", "stand with her"]].map(([side, says]) => <div key={side} style={{ background: AGE_PANEL, border: `1px solid ${AGE_LINE}`, borderRadius: "12px", color: AGE_SOFT, fontSize: "0.92rem", lineHeight: 1.3, padding: "0.6rem 0.4rem", textAlign: "center" }}><b style={{ color: AGE_INK, display: "block", fontSize: "1.7rem" }}>{many(side)}</b>{says}</div>)}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>{sides.map(({ name, side }) => <span data-no-translate="" key={name} style={{ background: look[side][0], border: `1px solid ${side === "none" ? AGE_LINE : look[side][0]}`, borderRadius: "999px", color: look[side][1], fontSize: "0.92rem", fontWeight: 700, padding: "0.35rem 0.85rem", transition: still ? "none" : "background .4s, color .4s" }}>{name}</span>)}</div>
      <div aria-label="What you do for them" role="group" style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>{DOES.map(([name], n) => { const on = done.includes(n); return <button type="button" key={name} aria-pressed={on} onClick={() => setDone(on ? done.filter((one) => one !== n) : [...done, n])} style={{ background: on ? "#2a2416" : "transparent", border: `1px solid ${on ? AGE_GOLD : AGE_LINE}`, borderRadius: "10px", color: AGE_INK, cursor: "pointer", font: "inherit", fontWeight: 700, minHeight: "2.9rem", padding: "0 1rem" }}>{name}</button>; })}</div>
    </div>
  </div>;
};

const JOBS_SEEN = [
  { name: "Delivery", file: "job-delivery", says: "Ten loads through a field of rocks, in time. A hard knock costs you one." },
  { name: "Smuggling", file: "job-smuggling", says: "Past the patrols with what is banned there. The faster you go, the further off they see you." },
  { name: "Rescue", file: "job-rescue", says: "A ship without power, and its air is running out. Stay close until everybody is across." },
  { name: "Bounty", file: "job-bounty", says: "Somebody hides among the rocks and runs once you find them. Bring them down." },
];
const STATIONS_SEEN = [
  { name: "Coming in", file: "stations/coming-in", says: "Fly up to a station and press E. Your ship docks by itself." },
  { name: "The harbour", file: "stations/harbour", says: "Get out beside your ship. A lift takes you down to the street." },
  { name: "The street", file: "stations/street", says: "A bar, a workshop, a market, rooms and a job board. The street goes up in front of you, because it runs round the inside of the wheel." },
  { name: "Any world", file: "stations/saturn", says: "Build one round any world you have reached." },
];
// (Pictures one can press through.)
const HIDEOUT_SEEN = [
  { name: "The way in", file: "pirates/way-in", says: "A mouth of rusty plates, and a tunnel through the rock." },
  { name: "The deck", file: "pirates/deck", says: "Your ship lands here. The job board is beside it." },
  { name: "The market", file: "pirates/market", says: "Weapons, drink, tools and loads, with the houses hanging on the walls above." },
  { name: "A seat", file: "pirates/seat", says: "At the far end of the market is the seat of whoever leads them." },
];
const picturesPage = (seen, label) => ({ still, narrow }) => {
  const [at, setAt] = useState(0), one = seen[at];
  return (
    <div>
      <div aria-label={one.name} role="img" style={{ height: narrow ? "13.5rem" : "min(26rem, 36vh)", background: AGE_NIGHT, borderRadius: "12px", overflow: "hidden", position: "relative" }}>
        {seen.map(({ name, file }, n) => <img alt="" key={name} src={`/space-age/${file}.webp`} style={{ height: "100%", inset: 0, objectFit: "cover", opacity: n === at ? 1 : 0, position: "absolute", transform: still || n === at ? "none" : "scale(1.25)", transition: still ? "none" : "opacity 500ms ease, transform 900ms cubic-bezier(.3,.1,.2,1)", width: "100%" }} />)}
      </div>
      <div style={{ display: "grid", gap: narrow ? "0.8rem" : "1.6rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "auto minmax(0, 1fr)", alignItems: "center", marginTop: "1rem" }}>
        <div aria-label={label} role="group" style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
          {seen.map(({ name }, n) => <button aria-pressed={n === at} key={name} onClick={() => setAt(n)} style={{ background: n === at ? AGE_GOLD : "transparent", border: `1px solid ${n === at ? AGE_GOLD : AGE_LINE}`, borderRadius: "999px", color: n === at ? AGE_NIGHT : AGE_INK, cursor: "pointer", font: "700 0.9rem Figtree, system-ui, sans-serif", minHeight: "2.75rem", padding: "0 1.05rem" }} type="button">{name}</button>)}
        </div>
        <p style={{ color: AGE_PALE, fontSize: "0.95rem", lineHeight: 1.45, margin: 0, minHeight: narrow ? "2.9em" : "1.45em" }}>{one.says}</p>
      </div>
    </div>
  );
};
const JobsPage = picturesPage(JOBS_SEEN, "Which job"), StationsPage = picturesPage(STATIONS_SEEN, "Which picture"), HideoutPage = picturesPage(HIDEOUT_SEEN, "Which picture");

const PAGES = { jobs: JobsPage, stations: StationsPage, hideout: HideoutPage, map: MapPage, tree: TreePage, earth: EarthPage, fleets: FleetsPage, green: GreenPage, you: YouPage, galaxy: GalaxyPage, theirs: TheirsPage, vault: VaultPage, weapons: WeaponsPage, tenWeapons: TenWeaponsPage, design: DesignPage, people: PeoplePage, legend: LegendPage, stands: StandsPage };
export default function SpaceAge({ banner, update }) {
  const still = useStill(), narrow = useNarrow(820), Page = PAGES[banner.scene] || TreePage;
  return (
    <Plate surface={{ background: AGE_NIGHT, border: `1px solid ${AGE_LINE}`, borderRadius: "18px", fontFamily: "Figtree, system-ui, sans-serif" }}>
      <div style={{ display: "grid", gap: narrow ? "1rem" : "1.35rem", padding: narrow ? "1.1rem 1rem" : "1.6rem 1.8rem 1.8rem" }}>
        <Reveal delay={80} style={{ display: "grid", columnGap: "2.4rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "auto minmax(0, 1fr)", alignItems: "end" }}>
          <div>
            <div style={{ color: AGE_GOLD, fontSize: "0.9rem", fontWeight: 700 }}>{noticeDate(update.date)}</div>
            <div style={{ color: AGE_INK, fontSize: narrow ? "2rem" : "2.9rem", fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.05, marginTop: "0.2rem" }}>{banner.title}</div>
          </div>
          <div style={{ color: AGE_SOFT, fontSize: narrow ? "0.98rem" : "1.04rem", lineHeight: 1.5, marginTop: narrow ? "0.55rem" : 0 }}>{banner.lead}</div>
        </Reveal>
        <Reveal delay={240} name="ohUpdFade"><Page key={banner.scene} narrow={narrow} still={still} /></Reveal>
        <FeatureCards accent={AGE_GOLD} caps={false} card={{ background: AGE_PANEL, border: `1px solid ${AGE_LINE}`, borderRadius: "12px" }} columns={narrow ? "minmax(0, 1fr)" : `repeat(${(banner.sections ?? []).length}, minmax(0, 1fr))`} delay={420} sections={banner.sections ?? []} soft={AGE_SOFT} />
      </div>
    </Plate>
  );
}
