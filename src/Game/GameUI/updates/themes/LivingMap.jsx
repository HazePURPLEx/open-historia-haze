/*! Open Historia — the notice of the living map: the flat map with faces on it, planes under way and the night going over © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";

import { LIFE_ICONS } from "../../../Map/lifeIcons.js";
import { FeatureCards, forever, motion, noticeDate, Plate, Reveal, Rule, useNarrow, useStill } from "../updateKit.jsx";
// The land of the Earth, much simplified, as a Mercator map 640 wide (Natural Earth, public domain).
import LAND from "./livingMapShapes.json";

const SEA = "#10161b", INK = "#f3f1ea", SOFT = "#b3bac0", GOLD = "#ffc04a", FACE = "#39434c";
const FACES = [["#ffc04a", 320, 81], ["#6ba7ea", 188, 108], ["#d9d4c8", 326, 176], ["#e8574a", 418, 142], ["#6ba7ea", 568, 120], ["#62c795", 244, 230]];
const THINGS = [[LIFE_ICONS.business, 212, 128], [LIFE_ICONS.home, 350, 98], [LIFE_ICONS.business, 592, 138]];
const WAYS = ["M320 81Q250 44 188 108", "M418 142Q500 70 568 120", "M244 230Q300 220 326 176", "M320 81Q390 78 418 142"];
const LIGHTS = [[188, 108], [205, 102], [150, 112], [158, 90], [320, 81], [330, 86], [345, 82], [372, 74], [326, 176], [418, 142], [452, 150], [456, 132], [505, 128], [528, 124], [568, 120], [244, 230], [236, 222], [588, 252], [370, 246]];

const Face = ({ at: [colour, x, y], style }) => <g style={style}>
  <path d={`M${x - 4} ${y - 9} ${x} ${y} ${x + 4} ${y - 9}z`} fill={colour} />
  <circle cx={x} cy={y - 19} r="11.5" fill={FACE} stroke={colour} strokeWidth="2.6" />
  <circle cx={x} cy={y - 22} r="3.6" fill={INK} /><path d={`M${x - 6.4} ${y - 12.4}a6.4 6 0 0 1 12.8 0z`} fill={INK} />
</g>;
const Thing = ({ at: [{ paths }, x, y], style }) => <g style={style}>
  <circle cx={x} cy={y} r="9" fill={SEA} stroke={GOLD} strokeWidth="1.8" />
  <g transform={`translate(${x - 6} ${y - 6}) scale(.5)`} fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">{paths.map((d) => <path key={d} d={d} />)}</g>
</g>;
const Plane = ({ way, still, n }) => <g><path d={way} fill="none" stroke={INK} strokeOpacity=".28" strokeDasharray="2 5" />
  {!still && <path d="M6 0L-4 -5 -2 0 -4 5z" fill={INK}><animateMotion dur={`${9 + n * 2}s`} begin={`${n * -3}s`} repeatCount="indefinite" rotate="auto" path={way} /></path>}
</g>;

const LivingMap = ({ banner, update }) => {
  const still = useStill(), narrow = useNarrow();
  return <Plate surface={{ background: SEA, color: INK }}>
    <svg viewBox="20 6 600 290" role="img" aria-label="The flat map of the Earth with faces on it, planes on their way and the night going over" style={{ display: "block", width: "100%" }}>
      {LAND.map((d) => <path key={d.slice(0, 24)} d={d} fill="#3f8a80" stroke={SEA} strokeWidth=".8" />)}
      <g style={forever(still, "ohUpdDrift", 24000)}><g transform="translate(-20)">
        <rect x="-60" y="0" width="210" height="330" fill={SEA} opacity=".34" /><rect x="-30" y="0" width="150" height="330" fill={SEA} opacity=".4" />
      </g></g>
      {LIGHTS.map(([x, y], n) => <circle key={`${x}:${y}`} cx={x + 5} cy={y + 4} r="1.7" fill="#ffd78a" style={forever(still, "ohUpdTwinkle", 5200, n * 230, "ease-in-out")} />)}
      {WAYS.map((way, n) => <Plane key={way} way={way} still={still} n={n} />)}
      {THINGS.map((one, n) => <Thing key={`${one[1]}`} at={one} style={motion(still, "ohUpdRise", 420, 1200 + n * 140)} />)}
      {FACES.map((one, n) => <Face key={`${one[1]}`} at={one} style={motion(still, "ohUpdRise", 420, 350 + n * 140)} />)}
    </svg>
    <div style={{ padding: narrow ? "1rem" : "1.2rem 2rem 2rem" }}>
      <Reveal delay={200}>
        <div style={{ color: GOLD, fontWeight: 700 }}>{noticeDate(update.date)}</div>
        <h2 style={{ fontSize: narrow ? "1.7rem" : "2.4rem", fontWeight: 800, lineHeight: 1.1, margin: ".2rem 0 .5rem" }}>{banner.title}</h2>
        {banner.lead && <p style={{ color: SOFT, lineHeight: 1.5, margin: 0, maxWidth: "62ch" }}>{banner.lead}</p>}
      </Reveal>
      <Rule colour={GOLD} />
      <FeatureCards accent={GOLD} soft={SOFT} caps={false} delay={500} card={{ background: "#1a2128", border: "1px solid #333d46", borderRadius: "12px" }} sections={banner.sections ?? []} />
    </div>
  </Plate>;
};

export default LivingMap;
