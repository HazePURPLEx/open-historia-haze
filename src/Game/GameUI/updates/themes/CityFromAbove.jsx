/*! Open Historia — the notice of the city seen from above: blocks that rise out of a street plan, and pins that drop onto them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";

import { LIFE_ICONS } from "../../../Map/lifeIcons.js";
import { LOOKS } from "../../../PoliticalMap/places/looks.js";
import { FeatureCards, motion, noticeDate, Plate, Reveal, Rule, useNarrow, useStill } from "../updateKit.jsx";

const INK = "#14181f", AMBER = "#a85a10", SIDE = { top: "#dde1e5", left: "#a9b0b8", right: "#8d959e" };
// A spot on the ground, in squares along the two streets, as it lies on the picture.
const on = (x, y, up = 0) => [320 + (x - y) * 27, 40 + (x + y) * 13.5 - up], points = (...spots) => spots.map((spot) => spot.join()).join(" ");
// Each block: where it begins, how wide and how deep it is, and how high.
const BLOCKS = [[0, 0, 1.6, 1.6, 34], [2, 0, 1.6, 1.6, 20], [4, 0, 1.6, 1.6, 46], [6, 0, 1.6, 1.6, 18], [8, 0, 1.6, 1.6, 28], [0, 2, 1.6, 1.6, 18], [4, 2, 1.6, 1.6, 24], [6, 2, 1.6, 1.6, 62], [8, 2, 1.6, 1.6, 16], [0, 4, 1.6, 1.6, 26], [2, 4, 1.6, 1.6, 16], [6, 4, 1.6, 1.6, 20], [8, 4, 1.6, 1.6, 34], [0, 6, 1.6, 1.6, 14], [2, 6, 1.6, 1.6, 30], [4, 6, 1.6, 1.6, 16], [8, 6, 1.6, 1.6, 20]];
const PARKS = [[2, 2, 1.6, 1.6], [4, 4, 1.6, 1.6], [6, 6, 1.6, 1.6]];
const PINS = [[1, 4.9, 30, LOOKS.bar], [4.8, 0.9, 50, LOOKS.bank], [8.8, 2.8, 20, LOOKS.shop], [4.8, 6.8, 20, LOOKS.gym], [2.9, 2.9, 2, LIFE_ICONS.home], [8.8, 6.8, 24, LIFE_ICONS.job]];

const Flat = ({ at: [x, y, wide, deep], fill }) => <polygon points={points(on(x, y), on(x + wide, y), on(x + wide, y + deep), on(x, y + deep))} fill={fill} />;
const Block = ({ at: [x, y, wide, deep, high], style }) => <g style={style}>
  <polygon points={points(on(x, y + deep), on(x + wide, y + deep), on(x + wide, y + deep, high), on(x, y + deep, high))} fill={SIDE.left} />
  <polygon points={points(on(x + wide, y), on(x + wide, y + deep), on(x + wide, y + deep, high), on(x + wide, y, high))} fill={SIDE.right} />
  <polygon points={points(on(x, y, high), on(x + wide, y, high), on(x + wide, y + deep, high), on(x, y + deep, high))} fill={SIDE.top} />
</g>;
const Pin = ({ at: [x, y, up, { colour, paths }], own, style }) => { const [cx, foot] = on(x, y, up); return <g style={style}><path d={`M${cx - 5} ${foot - 11} ${cx} ${foot} ${cx + 5} ${foot - 11}z`} fill={INK} /><circle cx={cx} cy={foot - 21} r="13" fill={own ? INK : colour} stroke={own ? colour : INK} strokeWidth="2" /><g transform={`translate(${cx - 8.4} ${foot - 29.4}) scale(.7)`} fill="none" stroke={own ? "#fff" : INK} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">{paths.map((path) => <path key={path} d={path} />)}</g></g>; };

const CityFromAbove = ({ banner, update }) => {
  const still = useStill(), narrow = useNarrow();
  return <Plate surface={{ background: "#eef0f2", border: `2px solid ${INK}`, borderRadius: "18px", color: INK }}>
    <div style={{ padding: narrow ? "1.1rem" : "1.6rem 2rem 2rem" }}>
      <svg viewBox="40 0 590 300" role="img" aria-label="Blocks of a city from above, with pins on them" style={{ display: "block", maxHeight: narrow ? "190px" : "270px", width: "100%" }}>
        <Flat at={[-0.6, -0.6, 10.8, 8.8]} fill="#ffffff" />
        {PARKS.map((one) => <Flat key={one.join()} at={one} fill="#7fb874" />)}
        {[...BLOCKS].sort((a, b) => a[0] + a[1] - b[0] - b[1]).map((one) => <Block key={one.join()} at={one} style={motion(still, "ohUpdRise", 500, 150 + (one[0] + one[1]) * 45)} />)}
        {PINS.map((one, at) => <Pin key={one.slice(0, 2).join()} at={one} own={at > 3} style={motion(still, "ohUpdRise", 420, 950 + at * 130)} />)}
      </svg>
      <Reveal delay={200}>
        <div style={{ color: AMBER, fontWeight: 700 }}>{noticeDate(update.date)}</div>
        <h2 style={{ fontSize: narrow ? "1.7rem" : "2.3rem", fontWeight: 800, lineHeight: 1.1, margin: ".2rem 0 .5rem" }}>{banner.title}</h2>
        {banner.lead && <p style={{ color: "#3a424b", lineHeight: 1.5, margin: 0, maxWidth: "62ch" }}>{banner.lead}</p>}
      </Reveal>
      <Rule colour={INK} />
      <FeatureCards accent={AMBER} soft="#3a424b" caps={false} delay={500} card={{ background: "#ffffff", border: "1px solid #c9ced4", borderRadius: "12px" }} sections={banner.sections ?? []} />
    </div>
  </Plate>;
};

export default CityFromAbove;
