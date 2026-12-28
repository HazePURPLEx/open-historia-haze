/*! Open Historia — the religions update's banner © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A floor of small tiles, one colour beside another as on the map, and here and there a tile slowly turning into its neighbour's colour. No sign of
// any religion is on it, so that none stands above the rest. What it says is notes.js's.
import React from "react";

import { FeatureCards, Plate, Reveal, Rule, forever, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { MOSAIC_FONT, MOSAIC_GROUND, MOSAIC_MORTAR, MOSAIC_PALE, MOSAIC_SAND } from "./mosaicChrome.js";

const SOFT = "rgba(246,243,236,0.78)";
const COLOURS = ["#4d86c6", "#3f9a6a", "#a9b0b5", "#d9843b", "#d8b638", "#6f9a93", "#7fc4dd"];
const SIZE = 20, ROWS = 6, COLUMNS = 21;
// (Which colour a tile is: patches that meet, the same every time it is drawn.)
const patch = (x, y) => Math.abs(Math.round(Math.sin(x * 0.42 + y * 0.31) * 2.2 + Math.cos(y * 0.9 - x * 0.23) * 1.6 + x / 5)) % COLOURS.length;
const TILES = Array.from({ length: ROWS * COLUMNS }, (_, index) => {
  const x = index % COLUMNS, y = Math.floor(index / COLUMNS), own = patch(x, y), next = patch(x + 1, y);
  return { x: x * SIZE - 10, y: y * SIZE - 5, own, next: next === own ? patch(x, y + 1) : next, turn: (x * 7 + y * 5) % 4 };
});

const Mosaic = ({ banner, update }) => {
  const still = useStill(), narrow = useNarrow();
  return (
    <Plate surface={{ background: MOSAIC_GROUND, border: "1px solid rgba(236,217,176,0.35)", borderRadius: "8px" }}>
      <Reveal delay={120} style={{ background: MOSAIC_MORTAR, borderBottom: `3px solid ${MOSAIC_SAND}`, overflow: "hidden" }}>
        <svg aria-hidden="true" className="oh-upd-svg" style={{ display: "block", height: narrow ? "6rem" : "8rem", width: "100%" }} viewBox="0 0 400 110" preserveAspectRatio="xMidYMid slice">
          {TILES.map(({ x, y, own, next, turn }) => (
            <g key={`${x}:${y}`}>
              <rect x={x + 1} y={y + 1} width={SIZE - 2} height={SIZE - 2} rx="1.5" fill={COLOURS[own]} />
              {next !== own && <rect x={x + 1} y={y + 1} width={SIZE - 2} height={SIZE - 2} rx="1.5" fill={COLOURS[next]} opacity={still ? 0 : undefined} style={forever(still, "ohUpdPulse", 7000, turn * 1700, "ease-in-out")} />}
            </g>
          ))}
        </svg>
      </Reveal>
      <div style={{ padding: narrow ? "1.2rem 1.1rem 1.3rem" : "1.6rem 2rem 1.7rem" }}>
        <Reveal delay={260}>
          <div style={{ color: MOSAIC_SAND, fontFamily: MOSAIC_FONT, fontSize: "0.85rem", letterSpacing: "0.08em" }}>
            Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
          </div>
          <div style={{ color: MOSAIC_PALE, fontFamily: MOSAIC_FONT, fontSize: narrow ? "2rem" : "clamp(2.2rem, 5vw, 3rem)", fontWeight: 700, lineHeight: 1.05, marginTop: "0.25rem" }}>{banner.title}</div>
        </Reveal>
        {banner.lead && (
          <Reveal delay={380}>
            <p style={{ color: SOFT, fontFamily: MOSAIC_FONT, fontSize: "1.05rem", lineHeight: 1.6, margin: "0.9rem 0 0", maxWidth: "46rem" }}>{banner.lead}</p>
          </Reveal>
        )}
      </div>
      <div style={{ padding: narrow ? "0 1.1rem 1.3rem" : "0 2rem 1.7rem" }}>
        <Rule colour={MOSAIC_SAND}>
          <svg aria-hidden="true" width="30" height="10" viewBox="0 0 30 10">{[COLOURS[0], COLOURS[4], COLOURS[1]].map((colour, index) => <rect key={colour} x={index * 10 + 1} y="1" width="8" height="8" fill={colour} />)}</svg>
        </Rule>
        <FeatureCards
          accent={MOSAIC_SAND}
          caps={false}
          card={{ background: "rgba(246,243,236,0.05)", border: "1px solid rgba(236,217,176,0.24)", borderRadius: "4px" }}
          delay={500}
          font={MOSAIC_FONT}
          sections={banner.sections ?? []}
          soft={SOFT}
        />
      </div>
    </Plate>
  );
};

export default Mosaic;
