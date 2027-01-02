/*! Open Historia — the notice of the lanes between the stars © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The change in one picture: a chart of stars that begins with the one in the middle and is drawn outwards, lane by lane, until the last of them run into the dark. Each star has a ring in the
// colour of whoever lives there, and two fleets are on their way along the lanes. Flat shapes; still, all of it is drawn and the fleets stand on their ways.
import React from "react";

import { FeatureCards, Plate, Reveal, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";

const INK = "#eef2f4", SOFT = "#bcc8d0", LINE = "#9fc3d8", NIGHT = "#070b0f", CARD = "#0a1016", HIS = "#e6b64a", RED = "#d2604f", GREEN = "#47a38d", BLUE = "#6c9bd2";
// [x, y, how big, whose, how many lanes from the middle]
const STARS = [[400, 152, 7, HIS, 0], [318, 116, 4.5, HIS, 1], [472, 92, 4, "", 1], [486, 196, 5, RED, 1], [336, 214, 4, "", 1], [232, 148, 5, GREEN, 2], [252, 66, 3.5, "", 2], [560, 124, 5.5, BLUE, 2], [574, 232, 4, RED, 2], [248, 246, 4, "", 2], [406, 262, 3.5, "", 2], [396, 38, 3.5, "", 2], [148, 104, 4, GREEN, 3], [644, 70, 4, "", 3], [668, 176, 4.5, BLUE, 3], [150, 214, 3.5, "", 3]];
const LANES = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [1, 6], [2, 11], [2, 7], [3, 7], [3, 8], [4, 9], [4, 10], [5, 12], [5, 15], [7, 13], [7, 14], [8, 14], [9, 15], [6, 12]];
// What runs on into the dark, where nobody of his has been.
const ON = [[12, 92, 66], [12, 84, 128], [13, 712, 34], [14, 738, 160], [14, 728, 226], [15, 88, 250], [8, 622, 284], [11, 432, -4], [6, 214, 12]];
const FAR = Array.from({ length: 90 }, (_, n) => { const at = (k) => { const v = Math.sin(n * 71.7 + k) * 43758.5453; return v - Math.floor(v); }; return [at(1) * 800, at(2) * 300, 0.4 + at(3) * 0.8]; });
const WAYS = [["M574 232L486 196L400 152", RED, 10000, "62%"], ["M232 148L318 116L400 152", HIS, 8000, "30%"]];
const STYLE = `
@keyframes oh-lanes-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes oh-lanes-lit { from { opacity: 0; } to { opacity: 1; } }
@keyframes oh-lanes-goes { from { offset-distance: 0%; } to { offset-distance: 100%; } }
@keyframes oh-lanes-runs { to { stroke-dashoffset: -16; } }
`;
const EASE = "cubic-bezier(.3,.6,.3,1)", STEP = 520;

function Picture({ still, high }) {
  const once = (name, ms, delay) => motion(still, name, ms, delay, EASE), on = (name, ms) => forever(still, name, ms, 0, "linear");
  return <svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ background: NIGHT, display: "block", height: high, width: "100%" }}>
    <style>{STYLE}</style>
    {FAR.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={INK} opacity={0.16 + r * 0.14} />)}
    {LANES.map(([a, b]) => { const [x1, y1, , , from] = STARS[a], [x2, y2] = STARS[b]; return <path key={`${a}-${b}`} d={`M${x1} ${y1}L${x2} ${y2}`} pathLength="1" strokeDasharray="1" stroke={LINE} strokeWidth="1.4" opacity="0.75" style={once("oh-lanes-draw", STEP, 200 + from * STEP)} />; })}
    {ON.map(([a, x, y]) => <path key={`${x}:${y}`} d={`M${STARS[a][0]} ${STARS[a][1]}L${x} ${y}`} stroke={LINE} strokeWidth="1.3" strokeDasharray="2 6" opacity="0.5" style={once("oh-lanes-lit", 600, 300 + 3 * STEP)} />)}
    {STARS.map(([x, y, r, whose, from]) => <g key={`${x}:${y}`} style={once("oh-lanes-lit", 350, 100 + from * STEP)}><circle cx={x} cy={y} r={r} fill={INK} />{whose && <circle cx={x} cy={y} r={r + 6} fill="none" stroke={whose} strokeWidth="2.2" />}</g>)}
    {WAYS.map(([way, ink, ms, stands]) => <g key={way} style={once("oh-lanes-lit", 500, 300 + 3 * STEP)}>
      <path d={way} fill="none" stroke={ink} strokeWidth="2" strokeDasharray="3 5" style={on("oh-lanes-runs", 1600)} />
      <g style={{ ...(still ? { offsetDistance: stands } : on("oh-lanes-goes", ms)), offsetPath: `path("${way}")`, offsetRotate: "auto" }}>{[[9, 0], [-6, -8], [-6, 8]].map(([x, y]) => <path key={y} d={`M${x + 7} ${y}l-12 -5 3 5 -3 5z`} fill={ink} stroke={NIGHT} strokeWidth="1" />)}</g>
    </g>)}
  </svg>;
}

export default function StarLanes({ banner, update }) {
  const still = useStill(), narrow = useNarrow();
  return <Plate surface={{ background: CARD }}>
    <Picture still={still} high={narrow ? 170 : 300} />
    <div style={{ borderTop: `1px solid ${LINE}`, padding: narrow ? "1.1rem" : "1.5rem 2rem 1.8rem" }}>
      <Reveal delay={150}>
        <div style={{ color: LINE, fontSize: "0.85rem", fontWeight: 600 }}>{noticeDate(update.date)}</div>
        <div style={{ color: INK, fontSize: narrow ? "1.7rem" : "2.2rem", fontWeight: 700, lineHeight: 1.15 }}>{banner.title}</div>
        <p style={{ color: SOFT, fontSize: "1.05rem", lineHeight: 1.5, margin: "0.5rem 0 1.1rem", maxWidth: "46rem" }}>{banner.lead}</p>
      </Reveal>
      <FeatureCards accent={LINE} delay={400} sections={banner.sections ?? []} columns={narrow ? "1fr" : "repeat(2, minmax(0, 1fr))"} />
    </div>
  </Plate>;
}
