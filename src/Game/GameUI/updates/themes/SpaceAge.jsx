/*! Open Historia — the space age's notice © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One page for each big part of it, told apart by the banner's `scene`:
//   tree   the space tree itself, as the Space screen has it (Space/treeSpots.js): press one of four and the way to it lights up from the first
//          rocket on, a level at a time
//   colonies  a colony from above, as its own page draws it: press a size and it is that big
//   fleets  his ships between the Earth and Mars, and how fast they are with each engine: press one and they go at its pace
//   stars   the forty near stars where they stand (Space/stars/chart.js): press an engine and those he gets to within a year light up
// With Reduce motion the way is there at once. Flat shapes only: nothing is a gradient, nothing purple.
import React, { useEffect, useMemo, useState } from "react";

import { techNamed, TREE, wayTo } from "../../../../runtime/space/age/tree.js";
import { AGE_ENGINES, daysAcross, LIGHT_YEAR_KM } from "../../../../runtime/space/orbits.js";
import { STARS } from "../../../../runtime/space/age/stars.js";
import { onScreen, RINGS, spotOf } from "../../../Space/stars/chart.js";
import { GroundFlat } from "../../../Space/ground/GroundFlat.jsx";
import { HALF, LEVELS, ROADS, SPOTS } from "../../../Space/treeSpots.js";
import { FeatureCards, Plate, Reveal, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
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
      {TREE.map(({ name }) => { const { x, y } = SPOTS[name], mine = on(name), last = name === goal && mine; return <rect fill={mine ? AGE_GOLD : AGE_PANEL} height={h} key={name} rx="6" stroke={last ? AGE_INK : mine ? AGE_GOLD : AGE_LINE} strokeWidth={last ? 5 : 1.5} style={eased} width={w} x={x * WIDE - w / 2} y={y * high - h / 2} />; })}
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

const CITY = "homes park homes homes farm homes lab water works homes homes park homes farm farm lab port shipyard works homes homes homes park homes farm farm mine water garrison power power mine mine air air shipyard port".split(" ").map((what, at) => ({ at, what }));
const SIZES = [{ name: "Camp", plots: 3, says: "Six people." }, { name: "Outpost", plots: 7, says: "A hundred people." }, { name: "Town", plots: 19, says: "A thousand people, under glass." }, { name: "City", plots: 37, says: "Fifty thousand people, and towers in the middle." }];
const MARS = { air: 0.01, warmth: 0.3, water: 0.05, life: 0 };
const ColoniesPage = ({ narrow }) => {
  const [name, setName] = useState("Town"), one = SIZES.find((each) => each.name === name), plots = useMemo(() => CITY.slice(0, one.plots), [one]);
  return (
    <div style={{ alignItems: "center", display: "grid", gap: narrow ? "1rem" : "1.8rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "minmax(0, 1.35fr) minmax(0, 1fr)" }}>
      <div inert="" style={{ background: "#9c5630", borderRadius: "12px", height: narrow ? "15rem" : "clamp(14rem, 40vh, 24rem)", overflow: "hidden", position: "relative" }}><GroundFlat bars={MARS} label="A colony from above" place="mars" plots={plots} seed={7} /></div>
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
  const [engine, setEngine] = useState("warp1"), cam = { x: 0, y: 0, z: 0, turn: 0, tilt: 0.36, scale: narrow ? 13 : 14.5 }, mid = { x: 500, y: 262 }, flat = 0.352, tau = STARS.find((one) => one.key === "tau-ceti"), near = STARS.filter(({ ly }) => daysTo(engine, ly) <= 366).length;
  return (
    <div>
      <svg aria-label="The forty near stars" role="img" style={{ background: "#06080b", borderRadius: "12px", display: "block", width: "100%" }} viewBox={narrow ? "60 0 880 500" : "0 0 1000 500"}>
        {RINGS.map((ring) => <ellipse cx={mid.x} cy={mid.y} fill="none" key={ring} rx={ring * cam.scale} ry={ring * cam.scale * flat} stroke={AGE_LINE} strokeWidth="1" />)}
        {STARS.map(({ key, name, look, ly }) => { const spot = spotOf(key), { x, y } = onScreen(spot, cam, mid), foot = onScreen({ ...spot, z: 0 }, cam, mid), lit = daysTo(engine, ly) <= 366, left = x > 900; return <g key={key} opacity={lit ? 1 : 0.42} style={still ? undefined : { transition: `opacity 500ms ease ${Math.round(ly * 18)}ms` }}><path d={`M${x} ${y} L${x} ${foot.y}`} stroke={AGE_LINE} strokeWidth="1" /><circle cx={x} cy={y} fill={STAR_INK[look]} r={look === "white" ? 5.6 : look === "red" ? 3.6 : 4.8} />{lit && <circle cx={x} cy={y} fill="none" r="9" stroke={AGE_GOLD} strokeWidth="1.6" />}{BIG.has(name) && <text fill={lit ? AGE_INK : AGE_SOFT} fontSize={narrow ? 19 : 14} fontWeight="600" textAnchor={left ? "end" : "start"} x={x + (left ? -13 : 13)} y={y + 5}>{name}</text>}</g>; })}
        <circle cx={mid.x} cy={mid.y} fill="#ffeebe" r="7.5" /><circle cx={mid.x} cy={mid.y} fill="none" r="12" stroke={AGE_GOLD} strokeWidth="2" /><text fill={AGE_GOLD} fontSize={narrow ? 20 : 15} fontWeight="700" textAnchor="end" x={mid.x - 17} y={mid.y + 5}>The Sun</text>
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

const PAGES = { stars: StarsPage, tree: TreePage, colonies: ColoniesPage, fleets: FleetsPage };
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
