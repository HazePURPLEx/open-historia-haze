/*! Open Historia — the space age's notice © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One page for each big part of it, told apart by the banner's `scene`:
//   tree   the space tree itself, as the Space screen has it (Space/treeSpots.js): press one of four and the way to it lights up from the first
//          rocket on, a level at a time
//   earth   the five lines on Earth: press one of the thirty to read what it gives
//   above   his ships over a country: press what they do there, and it is seen
//   colonies  a colony from above, as its own page draws it: press a size and it is that big
//   green  Mars from space, drawn as its own page draws it: press how far it has got and it turns to that
//   lands   how far the countries have come, as the Space screen has it: press one and what he gives it takes it a step further
//   news    what he reads from his bases, a line a month: press where
//   you     a week of his own up there, day by day: press where, and it is that week
//   vault   the Vault's door under the Moon, as its own page draws it: put the ring on and it opens
//   fleets  his ships between the Earth and Mars, and how fast they are with each engine: press one and they go at its pace
//   stars   the forty near stars where they stand (Space/stars/chart.js): press an engine and those he gets to within a year light up
//   galaxy  the galaxy filling region by region by the game's own rules (Space/galaxy/NoticeGalaxy.jsx): press what they have found and it goes at that pace
//   tell    the galaxy's own chat (Space/NoticeTell.jsx): press something to say, and it is answered and done
// With Reduce motion the way is there at once. Flat shapes only: nothing is a gradient, nothing purple.
import React, { useEffect, useMemo, useState } from "react";

import { programmeOf, PROGRAMME_STEPS } from "../../../../runtime/space/age/programmes.js";
import { NEWS } from "../../../../runtime/space/age/newsRows.js";
import { EARTH_LINES, FIRST as THE65, techsOf } from "../../../../runtime/space/age/techs.js";
import { techNamed, wayTo } from "../../../../runtime/space/age/tree.js";
import { AGE_ENGINES, daysAcross, LIGHT_YEAR_KM } from "../../../../runtime/space/orbits.js";
import { STARS } from "../../../../runtime/space/age/stars.js";
import { namesPlaced, onScreen, RINGS, spotOf } from "../../../Space/stars/chart.js";
import { usePlayed } from "../../../Space/usePlayed.js";
import { VaultDoor } from "../../../Space/VaultCard.jsx";
import { WorldView } from "../../../Space/world/WorldView.jsx";
import { GroundFlat } from "../../../Space/ground/GroundFlat.jsx";
import { HALF, LEVELS, ROADS, SPOTS } from "../../../Space/treeSpots.js";
import { FeatureCards, Plate, Reveal, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { GalaxyPage } from "../../../Space/galaxy/NoticeGalaxy.jsx";
import { TellPage } from "../../../Space/NoticeTell.jsx";
import { AGE_GOLD, AGE_INK, AGE_LINE, AGE_NIGHT, AGE_PALE, AGE_PANEL, AGE_SOFT } from "./spaceAgeChrome.js";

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
const PACES = [{ name: "Fusion Engine", there: "2 months", trips: 4, every: 15 }, { name: "Torch Engine", there: "4 days", trips: 28, every: 5 }, { name: "Warp One", there: "the same day", trips: 52, every: 2.4 }];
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
        <p style={{ color: AGE_PALE, fontSize: "0.95rem", lineHeight: 1.45, margin: 0 }}><b style={{ color: AGE_GOLD }}>{pace.there === "the same day" ? "At Mars the same day." : `At Mars in ${pace.there}.`}</b> {`About ${pace.trips} trips there and back in a year.`}</p>
      </div>
    </div>
  );
};

// (What each order over a country does: aloft.js, wars.js, takeover.js. The ships stand where the order puts them, and the lines are what they do from there.)
const OVER = [
  { name: "Fight", says: "They count for the side that is at war with it. A Cruiser is worth 500 soldiers, and 10,000 once you find Star Lances.", hull: "#d2473d", ships: [[560, 70], [625, 98], [690, 70]], lines: [[560, 84, 540, 205], [625, 112, 640, 212], [690, 84, 725, 220]], land: "#a9554a" },
  { name: "Guard", says: "They fight for its own land, whoever comes for it. They wait there as long as you like, and go into nobody else's.", hull: "#4c8fd6", ships: [[505, 118], [625, 70], [745, 118]], lines: [], shield: true, land: "#5f9f8f" },
  { name: "Carry help", says: "Freighters land with doctors, food and tools. Hospitals, schools and safety rise while they are there.", hull: "#d6a54b", ships: [[540, 190], [630, 100], [715, 196]], lines: [], drops: true, land: "#5a9a58" },
  { name: "Sell power", says: "A station gathers sunlight and sends it down: £146m a month for you, and a country that runs on you.", hull: "", ships: [], lines: [], station: true, land: "#c9a552" },
];
const AbovePage = ({ still, narrow }) => {
  const [name, setName] = useState("Fight"), one = OVER.find((row) => row.name === name), eased = still ? undefined : { transition: "transform 600ms ease, fill 500ms ease" };
  return (
    <div>
      <svg aria-label={`Your ships over a country: ${name}`} role="img" style={{ background: AGE_PANEL, borderRadius: "12px", display: "block", width: "100%" }} viewBox={narrow ? "350 10 550 300" : "0 10 1000 300"}>
        {[[70, 60], [160, 130], [300, 40], [410, 110], [860, 60], [950, 130], [800, 34]].map(([x, y]) => <circle cx={x} cy={y} fill={AGE_SOFT} key={x} r="2" />)}
        <circle cx="560" cy="1180" fill="#2f6fae" r="980" />
        <path d="M60 330 L90 292 L170 262 L250 254 L300 268 L330 300 L320 330 Z M850 330 L842 296 L880 262 L940 270 L1000 292 L1000 330 Z" fill="#4f7f57" />
        <path d="M430 330 L440 262 L480 232 L560 214 L650 218 L740 230 L800 258 L790 330 Z" fill={one.land} stroke={AGE_INK} strokeWidth="2" style={eased} />
        {one.shield && <path d="M400 268 A 236 190 0 0 1 850 268" fill="none" stroke="#9fc6ea" strokeDasharray="16 9" strokeWidth="4" />}
        {one.lines.map(([x1, y1, x2, y2], n) => <line key={n} stroke="#f0ede4" strokeDasharray="14 12" strokeLinecap="round" strokeWidth="4" x1={x1} x2={x2} y1={y1} y2={y2}>{!still && <animate attributeName="stroke-dashoffset" dur="0.7s" from="26" repeatCount="indefinite" to="0" />}</line>)}
        {one.station && <g><path d="M625 104 L560 226 L690 226 Z" fill="#f0cd8b" opacity=".45" /><rect fill="#27435f" height="30" stroke={AGE_INK} strokeWidth="1.6" width="120" x="485" y="64" /><rect fill="#27435f" height="30" stroke={AGE_INK} strokeWidth="1.6" width="120" x="645" y="64" />{[525, 565, 685, 725].map((x) => <line key={x} stroke={AGE_INK} strokeWidth="1.2" x1={x} x2={x} y1="64" y2="94" />)}<circle cx="625" cy="80" fill={AGE_GOLD} r="22" stroke={AGE_INK} strokeWidth="2" /></g>}
        {one.drops && [[540, 224], [715, 232]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}>{[-24, 0, 24].map((dx) => <rect fill="#f0ede4" height="13" key={dx} stroke={AGE_NIGHT} strokeWidth="1.4" width="17" x={dx - 8} y="0" />)}</g>)}
        {one.ships.map(([x, y], n) => <g key={n} style={{ ...eased, transform: `translate(${x}px, ${y}px) scale(1.5)` }}><Hull colour={one.hull} /></g>)}
      </svg>
      <div style={{ display: "grid", gap: narrow ? "0.8rem" : "1.6rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "auto minmax(0, 1fr)", alignItems: "center", marginTop: "1rem" }}>
        <div aria-label="What your ships do there" role="group" style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>{OVER.map((row) => <button aria-pressed={name === row.name} key={row.name} onClick={() => setName(row.name)} style={{ background: name === row.name ? AGE_GOLD : "transparent", border: `1px solid ${name === row.name ? AGE_GOLD : AGE_LINE}`, borderRadius: "999px", color: name === row.name ? AGE_NIGHT : AGE_PALE, cursor: "pointer", font: "700 0.9rem Figtree, system-ui, sans-serif", minHeight: "2.4rem", padding: "0.3rem 1rem" }} type="button">{row.name}</button>)}</div>
        <p style={{ color: AGE_PALE, fontSize: "0.95rem", lineHeight: 1.45, margin: 0, minHeight: narrow ? "4.2em" : "2.9em" }}>{one.says}</p>
      </div>
    </div>
  );
};

const CITY = "homes park homes homes farm homes lab water works homes homes park homes farm farm lab port shipyard works homes homes homes park homes farm farm mine water garrison power power mine mine air air shipyard port".split(" ").map((what, at) => ({ at, what }));
const SIZES = [{ name: "Camp", plots: 3, says: "Six people." }, { name: "Outpost", plots: 7, says: "A hundred people." }, { name: "Town", plots: 19, says: "A thousand people, under glass." }, { name: "City", plots: 37, says: "Fifty thousand people, and towers in the middle." }];
const MARS = { air: 0.01, warmth: 0.3, water: 0.05, life: 0 };
const ColoniesPage = ({ narrow }) => {
  const [name, setName] = useState("Town"), one = SIZES.find((each) => each.name === name), plots = useMemo(() => CITY.slice(0, one.plots), [one]);
  return (
    <div style={{ alignItems: "center", display: "grid", gap: narrow ? "1rem" : "1.8rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "minmax(0, 1.35fr) minmax(0, 1fr)" }}>
      <div inert style={{ background: "#9c5630", borderRadius: "12px", height: narrow ? "15rem" : "clamp(14rem, 40vh, 24rem)", overflow: "hidden", position: "relative" }}><GroundFlat bars={MARS} label="A colony from above" place="mars" plots={plots} seed={7} /></div>
      <div style={{ display: "grid", gap: narrow ? "0.8rem" : "1.1rem" }}>
        <div aria-label="How large it is" role="group" style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
          {SIZES.map((each) => <button aria-pressed={name === each.name} key={each.name} onClick={() => setName(each.name)} style={{ background: name === each.name ? AGE_GOLD : "transparent", border: `1px solid ${name === each.name ? AGE_GOLD : AGE_LINE}`, borderRadius: "999px", color: name === each.name ? AGE_NIGHT : AGE_PALE, cursor: "pointer", font: "700 0.9rem Figtree, system-ui, sans-serif", minHeight: "2.4rem", padding: "0.3rem 1rem" }} type="button">{each.name}</button>)}
        </div>
        <p style={{ color: AGE_PALE, fontSize: "0.95rem", lineHeight: 1.45, margin: 0 }}><b style={{ color: AGE_GOLD }}>{one.says}</b><br />{`Room for ${Math.max(7, one.plots)} districts.`}</p>
      </div>
    </div>
  );
};

const STAR_INK = { red: "#e8744a", orange: "#f0a45c", yellow: "#ffdb86", white: "#cddeff", dead: "#eceff8" }, BIG = new Set(["Vega", "Sirius", "Tau Ceti", "TRAPPIST-1", "51 Pegasi", "Fomalhaut", "61 Virginis", "Alpha Centauri", "Epsilon Eridani", "82 Eridani", "Eta Cassiopeiae", "Kapteyn's Star", "Ross 128", "55 Cancri"]);
const daysTo = (engine, ly) => daysAcross(engine, ly * LIGHT_YEAR_KM), spanOf = (days) => (days > 800 ? `${Math.round(days / 365.25)} years` : days > 75 ? `${Math.round(days / 30.4)} months` : `${Math.round(days / 7)} weeks`);
const StarsPage = ({ still, narrow }) => {
  const [engine, setEngine] = useState("warp1"), cam = { x: 0, y: 0, z: 0, turn: 0, tilt: 0.45, scale: 12.6 }, mid = { x: 500, y: 268 }, flat = Math.sin(0.45), size = narrow ? 19 : 14, tau = STARS.find((one) => one.key === "tau-ceti"), near = STARS.filter(({ ly }) => daysTo(engine, ly) <= 366).length;
  // (Each name where it covers no other star: those that have no such place go without one.)
  const named = [{ key: "sun", name: "The Sun", big: true }, ...STARS.map(({ key, name }) => ({ key, name, big: BIG.has(name) }))].sort((a, b) => Number(b.big) - Number(a.big)).map((one) => ({ ...one, ...onScreen(spotOf(one.key), cam, mid), r: one.key === "sun" ? 13 : 9, wide: one.big ? one.name.length * size * 0.56 : 1e4, high: size * 1.25 })), seats = new Map(namesPlaced(named, [], [60, 0, 940, 500]).map((seat, n) => [named[n].key, seat && { ...seat, wide: named[n].wide }])), put = (key) => { const seat = seats.get(key); return { textAnchor: seat.side < 0 ? "end" : "start", x: seat.side < 0 ? seat.left + seat.wide : seat.left, y: seat.top + size }; };
  return (
    <div>
      <svg aria-label="The forty near stars" role="img" style={{ background: "#06080b", borderRadius: "12px", display: "block", width: "100%" }} viewBox={narrow ? "60 0 880 500" : "0 0 1000 500"}>
        {RINGS.map((ring) => <ellipse cx={mid.x} cy={mid.y} fill="none" key={ring} rx={ring * cam.scale} ry={ring * cam.scale * flat} stroke={AGE_LINE} strokeWidth="1" />)}
        {STARS.map(({ key, name, look, ly }) => { const spot = spotOf(key), { x, y } = onScreen(spot, cam, mid), foot = onScreen({ ...spot, z: 0 }, cam, mid), lit = daysTo(engine, ly) <= 366; return <g key={key} opacity={lit ? 1 : 0.42} style={still ? undefined : { transition: `opacity 500ms ease ${Math.round(ly * 18)}ms` }}><path d={`M${x} ${y} L${x} ${foot.y}`} stroke={AGE_LINE} strokeWidth="1" /><circle cx={x} cy={y} fill={STAR_INK[look]} r={look === "white" ? 5.6 : look === "red" ? 3.6 : 4.8} />{lit && <circle cx={x} cy={y} fill="none" r="9" stroke={AGE_GOLD} strokeWidth="1.6" />}{seats.get(key) && <text fill={lit ? AGE_INK : AGE_SOFT} fontSize={size} fontWeight="600" {...put(key)}>{name}</text>}</g>; })}
        <circle cx={mid.x} cy={mid.y} fill="#ffeebe" r="7.5" /><circle cx={mid.x} cy={mid.y} fill="none" r="12" stroke={AGE_GOLD} strokeWidth="2" />{seats.get("sun") && <text fill={AGE_GOLD} fontSize={size + 1} fontWeight="700" {...put("sun")}>The Sun</text>}
      </svg>
      <div style={{ display: "grid", gap: narrow ? "0.8rem" : "1.6rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "auto minmax(0, 1fr)", alignItems: "center", marginTop: "1rem" }}>
        <div aria-label="Which engine they have" role="group" style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
          {["antimatter", "warp1", "warp2"].map((key) => <button aria-pressed={engine === key} key={key} onClick={() => setEngine(key)} style={{ background: engine === key ? AGE_GOLD : "transparent", border: `1px solid ${engine === key ? AGE_GOLD : AGE_LINE}`, borderRadius: "999px", color: engine === key ? AGE_NIGHT : AGE_PALE, cursor: "pointer", font: "700 0.9rem Figtree, system-ui, sans-serif", minHeight: "2.4rem", padding: "0.3rem 1rem" }} type="button">{AGE_ENGINES[key].tech}</button>)}
        </div>
        <p style={{ color: AGE_PALE, fontSize: "0.95rem", lineHeight: 1.45, margin: 0 }}><b style={{ color: AGE_GOLD }}>{near === STARS.length ? "All forty within a year." : near ? `${near} of them within a year.` : "None of them within a year yet."}</b> {`Tau Ceti in ${spanOf(daysTo(engine, tau.ly))}.`}</p>
      </div>
    </div>
  );
};
const WAYS = [{ name: "Today", bars: MARS, says: "Red dust, and air too thin to breathe." }, { name: "Thin air", bars: { air: 0.24, warmth: 0.46, water: 0.18, life: 0.08 }, says: "Frost, and building there costs a quarter less." }, { name: "First rain", bars: { air: 0.5, warmth: 0.68, water: 0.45, life: 0.28 }, says: "The first sea. You name it." }, { name: "Green", bars: { air: 0.76, warmth: 0.86, water: 0.72, life: 0.64 }, says: "Twice the room for people." }, { name: "A second Earth", bars: { air: 0.98, warmth: 0.98, water: 0.95, life: 0.96 }, says: "Nobody needs a dome, and it costs nothing to keep." }];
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

const LANDS = ["United States", "China", "Japan", "France", "India", "United Kingdom", "Brazil", "Nigeria"], FIRST = Object.fromEntries(LANDS.map((name) => [name, programmeOf({}, name, "2016-01-06").step])), LAST = PROGRAMME_STEPS.length - 1;
const LandsPage = ({ narrow }) => {
  const [at, setAt] = useState(FIRST), [last, setLast] = useState(""), helped = last && at[last] > FIRST[last];
  const give = (name) => { setLast(name); setAt((was) => ({ ...was, [name]: Math.min(LAST, was[name] + 1) })); };
  return (
    <div>
      <div style={{ background: AGE_PANEL, borderRadius: "12px", display: "grid", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : `repeat(${LAST}, minmax(0, 1fr))`, overflow: "hidden" }}>
        {PROGRAMME_STEPS.slice(1).map((step, n) => (
          <section aria-label={step} key={step} style={{ borderLeft: !narrow && n ? `1px solid ${AGE_LINE}` : 0, borderTop: narrow && n ? `1px solid ${AGE_LINE}` : 0, minHeight: narrow ? "4.6rem" : "17rem", padding: "0.8rem 0.75rem" }}>
            <div style={{ color: AGE_SOFT, fontSize: "0.88rem", fontWeight: 600, lineHeight: 1.3, minHeight: narrow ? 0 : "2.6em" }}>{step}</div>
            <div style={{ display: "flex", flexDirection: narrow ? "row" : "column", flexWrap: narrow ? "wrap" : "nowrap", gap: "0.45rem", marginTop: "0.55rem" }}>
              {LANDS.filter((name) => at[name] === n + 1).map((name) => { const his = at[name] > FIRST[name]; return (
                <Reveal delay={0} key={`${name}:${at[name]}`} name="ohUpdFade">
                  <button data-no-translate="" onClick={() => give(name)} style={{ background: his ? AGE_GOLD : "transparent", border: `1px solid ${his ? AGE_GOLD : AGE_LINE}`, borderRadius: "8px", color: his ? AGE_NIGHT : AGE_INK, cursor: "pointer", font: "700 0.9rem Figtree, system-ui, sans-serif", minHeight: "2.5rem", padding: "0.3rem 0.7rem", textAlign: "left", width: narrow ? "auto" : "100%" }} type="button">{name}</button>
                </Reveal>
              ); })}
            </div>
          </section>
        ))}
      </div>
      <p style={{ color: AGE_PALE, fontSize: "0.95rem", lineHeight: 1.45, margin: "1rem 0 0", minHeight: "1.45em" }}>{helped ? <><b data-no-translate="" style={{ color: AGE_GOLD }}>{last}</b> {at[last] === LAST ? "has come as far as people on Mars, with your help." : "goes a step further within the year, with your help."}</> : "Where they stand as 2016 begins. Press one to help it."}</p>
    </div>
  );
};

const VaultPage = ({ still, narrow }) => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ background: AGE_PANEL, borderRadius: "12px", display: "grid", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "minmax(0, 1.7fr) minmax(0, 1fr)", overflow: "hidden" }}>
      <VaultDoor moves={!still} open={open} />
      <div style={{ alignContent: "center", display: "grid", gap: "0.8rem", padding: narrow ? "1rem" : "1.4rem" }}>
        <p style={{ color: AGE_PALE, fontSize: "1rem", lineHeight: 1.5, margin: 0, minHeight: narrow ? 0 : "6em" }}>{open ? "Bending Space and Warp One are yours that day, years before anyone could have worked them out." : "You stand at the door, under the pale swirl nobody on the Earth can explain. It stays shut to everybody else."}</p>
        <button onClick={() => setOpen(!open)} style={{ background: open ? "transparent" : AGE_GOLD, border: `1px solid ${AGE_GOLD}`, borderRadius: "8px", color: open ? AGE_INK : AGE_NIGHT, cursor: "pointer", font: "700 0.98rem Figtree, system-ui, sans-serif", justifySelf: "start", minHeight: "2.7rem", padding: "0.4rem 1rem" }} type="button">{open ? "Shut it again" : "Put the ring on"}</button>
      </div>
    </div>
  );
};

// (With Warp One he is there the same day: him.test.js holds the week to it.)
const WHERES = [
  { name: "The Moon", disc: "#b9b6ad", marks: "#97948b", at: "Shackleton Crater", dinner: "Dinner for two at the edge of the crater", walk: "A walk in a sixth of your weight" },
  { name: "Mars", disc: "#b5573a", marks: "#93422b", at: "Your colony", dinner: "Dinner for two under the dome", walk: "A walk along the old river" },
  { name: "Your flagship", disc: "#3f7fb4", marks: "#5f9a5b", at: "Over the Earth", dinner: "Dinner for two with the Earth below", walk: "Once round the world before lunch" },
];
const WEEK = [["Mon", () => "Off you go, and there the same day"], ["Tue", (one) => one.dinner], ["Wed", () => "Work, from there"], ["Thu", () => "A call home"], ["Fri", () => "The gym, as every Friday"], ["Sat", (one) => one.walk], ["Sun", () => "Home by the evening"]];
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
      <p style={{ color: AGE_PALE, fontSize: "0.95rem", lineHeight: 1.45, margin: "1rem 0 0" }}>With Warp One you are there the same day. With today&apos;s ships the Moon takes three days, and Mars some months.</p>
    </div>
  );
};

// Real news of the game's own (newsRows.js), four months of it from each.
const PAPERS = [
  { name: "The Moon", home: "Halley", disc: "#b9b6ad", marks: "#97948b", keys: ["salad", "football", "stone", "jump"] },
  { name: "Mars", home: "Ares", disc: "#b5573a", marks: "#93422b", keys: ["sunset", "potatoes", "clock", "beach"] },
  { name: "Over the Earth", home: "Lantern", disc: "#3f7fb4", marks: "#5f9a5b", keys: ["sunrise", "drop", "fish", "wave"] },
], MONTHS = ["March", "April", "May", "June"], LIFE = new Map(NEWS.map(({ key, says }) => [key, says]));
const NewsPage = ({ narrow }) => {
  const [name, setName] = useState("The Moon"), one = PAPERS.find((each) => each.name === name);
  return (
    <div>
      <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.9rem 1.2rem", marginBottom: "1rem" }}>
        <svg aria-hidden="true" height="64" viewBox="0 0 64 64" width="64"><circle cx="32" cy="32" fill={one.disc} r="30" /><g fill={one.marks}><circle cx="22" cy="22" r="7" /><circle cx="42" cy="36" r="9" /><circle cx="24" cy="46" r="5" /></g></svg>
        <div aria-label="Where the news is from" role="group" style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
          {PAPERS.map((each) => <button aria-pressed={name === each.name} key={each.name} onClick={() => setName(each.name)} style={{ background: name === each.name ? AGE_GOLD : "transparent", border: `1px solid ${name === each.name ? AGE_GOLD : AGE_LINE}`, borderRadius: "999px", color: name === each.name ? AGE_NIGHT : AGE_INK, cursor: "pointer", fontFamily: "inherit", fontSize: "0.95rem", fontWeight: 700, minHeight: "2.75rem", padding: "0.4rem 1rem" }}>{each.name}</button>)}
        </div>
      </div>
      <div style={{ background: AGE_PANEL, borderRadius: "12px", display: "grid", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "repeat(4, minmax(0, 1fr))", overflow: "hidden" }}>
        {one.keys.map((key, n) => <section key={MONTHS[n]} style={{ borderLeft: !narrow && n ? `1px solid ${AGE_LINE}` : 0, borderTop: narrow && n ? `1px solid ${AGE_LINE}` : 0, minHeight: narrow ? 0 : "10.5rem", padding: "0.9rem 1rem" }}>
          <div style={{ color: AGE_GOLD, fontSize: "0.9rem", fontWeight: 700 }}>{MONTHS[n]}</div>
          <Reveal delay={0} key={name} name="ohUpdFade" style={{ color: AGE_INK, fontSize: "1.02rem", fontWeight: 600, lineHeight: 1.4, marginTop: "0.4rem" }}>{`${LIFE.get(key).replace("{n}", one.home)}.`}</Reveal>
        </section>)}
      </div>
    </div>
  );
};

const PAGES = { earth: EarthPage, you: YouPage, news: NewsPage, galaxy: GalaxyPage, tell: TellPage, stars: StarsPage, tree: TreePage, fleets: FleetsPage, above: AbovePage, colonies: ColoniesPage, green: GreenPage, lands: LandsPage, vault: VaultPage };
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
