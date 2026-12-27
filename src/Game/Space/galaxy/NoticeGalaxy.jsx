/*! Open Historia — the galaxy's page of the space age's notice © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The galaxy filling from the Sun, by the game's own rules (runtime/space/age/galaxy.js): press what his people have found and it is gone through again,
// at that pace, with a region he opens himself every ten years, or every five by doors. With Reduce motion the button gives the year half of it is his, or how far they are at the end, standing still. One flat canvas: nothing is a gradient, nothing purple.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { addGameDays } from "../../../runtime/gameDates.js";
import { ageOf, withAge } from "../../../runtime/space/age/record.js";
import { GALAXY, GREAT_PLACES, regionsOf, REGION_COUNT, REGIONS } from "../../../runtime/space/age/galaxy.js";
import { EDGE, REGION_CORNERS, starsOf } from "../../../runtime/space/age/galaxyShape.js";
import { TREE } from "../../../runtime/space/age/tree.js";
import { AGE_GOLD, AGE_LINE, AGE_NIGHT, AGE_PALE } from "../../GameUI/updates/themes/spaceAgeChrome.js";

const FROM = "2040-01-01", STEP = 730, LONGEST = 600 * 365;
// What they have found, and how many years from one region he opens to the next.
const WAYS = Object.freeze([["Warp Three", ["The Far Door", "Seed Ships", "A Thousand Doors"], 10], ["The Far Door", ["Seed Ships", "A Thousand Doors"], 5], ["Seed Ships", ["A Thousand Doors"], 5]]);
const NEAREST = [...REGIONS].sort((a, b) => a.fromSun - b.fromSun);
const LAY = 0.57, PLAYS = 7000, WIDE = 1000, HIGH = 560, STARS = 9000, SCALE = (WIDE * 0.47) / EDGE;
const spot = (x, y) => [WIDE / 2 + x * SCALE, HIGH / 2 - y * SCALE * LAY];
// { steps: [[days from the first colony, [[region, how full]]]], end }: how it stands every two years, till it is all full or six centuries have gone.
const goneThrough = (without, every) => {
  let world = { hisSpace: { age: { tree: { found: TREE.filter(({ name }) => !without.includes(name)).map(({ name }) => ({ name, on: "2039-01-01" })) }, colonies: [{ id: "colony-1", name: "", place: "p:tau-ceti:3", since: "2039-12-31", people: 1 }] } } }, day = FROM, opened = 0; const steps = [];
  for (let days = STEP; days <= LONGEST; days += STEP) {
    const to = addGameDays(day, STEP); world = GALAXY.onDay(world, to, { from: day }).world; day = to;
    if (days / 365 >= (opened + 1) * every) { opened += 1; const one = NEAREST.find(({ n }) => !ageOf(world).regions[n]); if (one) world = withAge(world, ({ regions, galaxy }) => ({ regions: { ...regions, [one.n]: { begun: day, at: galaxy.grown, by: "door" } } })); }
    const rows = regionsOf(world); steps.push([days, rows.map(({ n, share }) => [n, share])]); if (rows.length === REGION_COUNT && rows.every((one) => one.full)) break;
  }
  return { steps, end: steps.at(-1)[0] };
};
const ago = (days) => `${Math.round(days / 365)} years`;

export function GalaxyPage({ still, narrow }) {
  const [way, setWay] = useState(2), [turn, setTurn] = useState(0), canvas = useRef(null), said = useRef(null), gone = useMemo(() => goneThrough(WAYS[way][1], WAYS[way][2]), [way]);
  useEffect(() => {
    const own = canvas.current, g = own.getContext("2d"), k = own.width / WIDE, back = document.createElement("canvas"); back.width = own.width; back.height = own.height;
    // What never changes, once: its stars and the lines of its regions.
    const b = back.getContext("2d"), { at, tint, big } = starsOf(STARS); b.setTransform(k, 0, 0, k, 0, 0); b.fillStyle = "#06080b"; b.fillRect(0, 0, WIDE, HIGH);
    for (let n = 0; n < STARS; n += 1) { const [x, y] = spot(at[n * 3], at[n * 3 + 1]); b.globalAlpha = 0.8; b.fillStyle = `rgb(${tint[n * 3]},${tint[n * 3 + 1]},${tint[n * 3 + 2]})`; b.fillRect(x, y, 1 + big[n] * 0.5, 1 + big[n] * 0.5); }
    const six = ({ x, y }, on) => { on.beginPath(); REGION_CORNERS.forEach((one, n) => { const [px, py] = spot(x + one.x * 0.97, y + one.y * 0.97); if (n) on.lineTo(px, py); else on.moveTo(px, py); }); on.closePath(); };
    b.globalAlpha = 0.5; b.strokeStyle = AGE_LINE; b.lineWidth = 0.7; for (const one of REGIONS) { six(one, b); b.stroke(); }
    const words = narrow ? 21 : 15;
    const draw = (days) => {
      let at_ = 0; while (at_ < gone.steps.length - 1 && gone.steps[at_ + 1][0] <= days) at_ += 1; const rows = gone.steps[at_][1], full = rows.filter(([, share]) => share >= 1).length;
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(back, 0, 0); g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = AGE_GOLD; g.strokeStyle = AGE_GOLD; g.lineWidth = 1.2;
      for (const [n, share] of rows) { six(REGIONS[n - 1], g); g.globalAlpha = 0.14 + 0.56 * share; g.fill(); g.globalAlpha = 0.55 + 0.4 * share; g.stroke(); }
      g.globalAlpha = 1; g.font = `600 ${words}px Figtree, system-ui, sans-serif`; g.lineJoin = "round"; g.textBaseline = "middle";
      for (const one of GREAT_PLACES) { const [x, y] = spot(one.x, one.y), side = ["eagle", "perseus"].includes(one.key) ? -1 : 1; g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fillStyle = one.key === "sun" ? "#ffeebe" : AGE_NIGHT; g.fill(); g.strokeStyle = "#f4f1ea"; g.lineWidth = 1.6; g.stroke(); g.textAlign = side < 0 ? "right" : "left"; g.lineWidth = 4; g.strokeStyle = "rgba(6,8,11,.9)"; g.strokeText(one.name, x + side * 9, y); g.fillStyle = "#f4f1ea"; g.fillText(one.name, x + side * 9, y); }
      if (said.current) said.current.textContent = `${ago(gone.steps[at_][0])}: ${rows.length === REGION_COUNT ? "every region" : `${rows.length} of ${REGION_COUNT} regions`}${full ? `, ${full === REGION_COUNT ? "all" : full} full` : ""}`;
    };
    if (still) { const half = gone.steps.find(([, rows]) => rows.reduce((sum, [, share]) => sum + share, 0) >= REGION_COUNT / 2); draw(half ? half[0] : gone.end); return undefined; }
    let frame = 0, start = 0; const step = (now) => { start ||= now; const part = Math.min(1, (now - start) / PLAYS); draw(part * gone.end); if (part < 1) frame = requestAnimationFrame(step); }; draw(0); frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [gone, turn, still, narrow]);
  return (
    <div>
      <canvas aria-label="The galaxy, filling with his people region by region" height={HIGH * 1.6} ref={canvas} role="img" style={{ background: "#06080b", borderRadius: "12px", display: "block", margin: "0 auto", maxWidth: "96vh", width: "100%" }} width={WIDE * 1.6} />
      <div style={{ alignItems: "center", display: "grid", gap: narrow ? "0.8rem" : "1.6rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "auto minmax(0, 1fr)", marginTop: "1rem" }}>
        <div aria-label="What they have found" role="group" style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
          {WAYS.map(([name], n) => <button aria-pressed={way === n} key={name} onClick={() => { setWay(n); setTurn(turn + 1); }} style={{ background: way === n ? AGE_GOLD : "transparent", border: `1px solid ${way === n ? AGE_GOLD : AGE_LINE}`, borderRadius: "999px", color: way === n ? AGE_NIGHT : AGE_PALE, cursor: "pointer", font: "700 0.9rem Figtree, system-ui, sans-serif", minHeight: "2.4rem", padding: "0.3rem 1rem" }} type="button">{name}</button>)}
        </div>
        <p style={{ color: AGE_GOLD, fontSize: "0.95rem", fontVariantNumeric: "tabular-nums", fontWeight: 700, margin: 0 }} ref={said} />
      </div>
    </div>
  );
}
