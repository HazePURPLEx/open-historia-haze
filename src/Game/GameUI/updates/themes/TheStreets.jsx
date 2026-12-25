/*! Open Historia — the Turf and Gangs update: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "carve up terriorrty which can show on the map" (HazePURPLEx, 2026-12-25). A map of London on a back room's green baize, every borough in
// its gang's colour, and one after another they turn to brass: his. With Reduce motion some are his already and nothing moves. Flat shapes
// only: nothing is a gradient, nothing purple, nothing flashes.
import React from "react";
import { CITIES } from "../../../../runtime/turf/areas.js";
import { cellsOf } from "../../../PoliticalMap/turfOver.js";
import { FeatureCards, ICONS, Plate, Reveal, Rule, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { STREETS_BAIZE, STREETS_BRASS, STREETS_CARD, STREETS_DARK, STREETS_FACE, STREETS_SOFT } from "./theStreetsChrome.js";

const LONDON = CITIES[0], COLOUR = new Map(LONDON.gangs.map((gang) => [gang.id, gang.colour]));
// In the order they fall: from Hackney outwards.
const FALL = ["hackney", "islington", "tower-hamlets", "camden", "city-of-london", "haringey", "newham", "westminster", "waltham-forest"];
// The town's edge: the outermost middles, joined and moved out a little.
const picture = () => {
  const cells = cellsOf(LONDON), points = cells.map(({ x, y }) => [x, y]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list) => list.reduce((hull, point) => { while (hull.length > 1) { const [a, b] = hull.slice(-2); if ((b[0] - a[0]) * (point[1] - a[1]) - (b[1] - a[1]) * (point[0] - a[0]) > 0) break; hull.pop(); } return [...hull, point]; }, []);
  const hull = [...half(points).slice(0, -1), ...half([...points].reverse()).slice(0, -1)], mx = hull.reduce((sum, [x]) => sum + x, 0) / hull.length, my = hull.reduce((sum, [, y]) => sum + y, 0) / hull.length;
  const edge = hull.map(([x, y]) => [mx + (x - mx) * 1.16, my + (y - my) * 1.2]), xs = edge.map(([x]) => x), ys = edge.map(([, y]) => y), said = (corners) => corners.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
  return { edge: said(edge), box: `${Math.min(...xs) - 2} ${Math.min(...ys) - 2} ${Math.max(...xs) - Math.min(...xs) + 4} ${Math.max(...ys) - Math.min(...ys) + 4}`, cells: cells.map((cell, n) => ({ id: cell.id, corners: said(cell.corners), colour: COLOUR.get(LONDON.areas[n].gang) })) };
};
let drawn = null;

const Town = ({ still }) => {
  const { edge, box, cells } = (drawn ??= picture());
  return <svg aria-hidden="true" className="oh-upd-svg" viewBox={box} width="100%" style={{ display: "block" }}>
    <defs><clipPath id="oh-streets-edge"><polygon points={edge} /></clipPath></defs>
    <g clipPath="url(#oh-streets-edge)" stroke={STREETS_DARK} strokeWidth="0.45">
      {cells.map((cell) => <polygon key={cell.id} points={cell.corners} fill={cell.colour} />)}
      {FALL.map((id, at) => { const cell = cells.find((one) => one.id === id); return (!still || at < 5) && <polygon key={id} points={cell.corners} fill={STREETS_BRASS} style={motion(still, "ohUpdFade", 1400, 1400 + at * 1100)} />; })}
    </g>
    <polygon points={edge} fill="none" stroke={STREETS_CARD} strokeWidth="0.7" />
  </svg>;
};

const TheStreets = ({ banner, update }) => {
  const still = useStill(), narrow = useNarrow();
  return (
    <Plate surface={{ background: STREETS_BAIZE, border: `2px solid ${STREETS_BRASS}`, borderRadius: "10px" }}>
      <div style={{ alignItems: "center", display: "flex", flexDirection: narrow ? "column" : "row", gap: narrow ? "1.2rem" : "2rem", padding: narrow ? "1.3rem 1.1rem 0.6rem" : "2rem 2rem 0.8rem" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Reveal delay={150}>
            <div style={{ color: STREETS_BRASS, fontFamily: STREETS_FACE, fontSize: "0.85rem", fontWeight: 700 }}>Major update{update.date ? <> · {noticeDate(update.date)}</> : null}</div>
            <div style={{ color: STREETS_CARD, fontFamily: STREETS_FACE, fontSize: narrow ? "2.2rem" : "clamp(2.4rem, 5vw, 3.2rem)", fontWeight: 900, lineHeight: 1.05, marginTop: "0.35rem" }}>{banner.title}</div>
            {banner.subtitle && <div style={{ color: STREETS_BRASS, fontSize: "1rem", marginTop: "0.5rem" }}>{banner.subtitle}</div>}
          </Reveal>
          {banner.lead && <Reveal delay={300}><p style={{ color: STREETS_SOFT, fontSize: "1rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p></Reveal>}
        </div>
        <Reveal delay={250} style={{ flex: "none", maxWidth: "100%", width: narrow ? "100%" : "24rem" }}><Town still={still} /></Reveal>
      </div>
      <div style={{ padding: narrow ? "0 1.1rem 1.3rem" : "0 2rem 1.7rem" }}>
        <Rule colour={STREETS_BRASS}><span style={{ color: STREETS_BRASS, display: "inline-flex" }}>{ICONS.swords(18)}</span></Rule>
        <FeatureCards accent={STREETS_BRASS} card={{ background: STREETS_DARK, border: "1px solid rgba(214,165,75,0.35)", borderRadius: "6px" }} delay={520} font={STREETS_FACE} sections={banner.sections ?? []} soft={STREETS_SOFT} />
      </div>
    </Plate>
  );
};
export default TheStreets;
