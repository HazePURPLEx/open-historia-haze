/*! Open Historia — the space age's notice © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One page for each big part of it, told apart by the banner's `scene`:
//   tree   the space tree itself, as the Space screen has it (Space/treeSpots.js): press one of four and the way to it lights up from the first
//          rocket on, a level at a time
// With Reduce motion the way is there at once. Flat shapes only: nothing is a gradient, nothing purple.
import React, { useEffect, useMemo, useState } from "react";

import { techNamed, TREE, wayTo } from "../../../../runtime/space/age/tree.js";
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

const PAGES = { tree: TreePage };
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
