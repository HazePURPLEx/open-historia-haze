/*! Open Historia — a colony's ground as a plan from above © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the page falls back to where there is no 3D, and what he can choose instead: the same land (flat.js), the plots with what stands on them, and
// the same presses. It costs a computer next to nothing: it is drawn when something changes, and then stands still.
import "./ground.css";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { cornersOf, middleOf, plotNear } from "../../../runtime/space/age/plots.js";
import { GLASS } from "../../../runtime/space/age/glassWorld.js";
import { NOVA } from "../../../runtime/space/age/novaWorld.js";
import { districtOf } from "../../../runtime/space/age/districts.js";
import { DOMED } from "./kinds.js";
import { FLAT, flatTrees, MIDDLE, SIZE } from "./flat.js";
import { domeOf, hash, landNet, ringsOf, treeSpots } from "./land.js";
import { flatDrawn } from "./laidOut.js";
import { SHORES } from "./novaLand.js";
import { landOf } from "./soils.js";

const MANY = 256, kept = new Map();
// (The land of a colony changes only where a city makes room for itself, so it is worked out once: about a tenth of a second, a little at a time.)
const laidOut = (seed, place, shore, near, rings) => { const key = `${shore || (place === NOVA || place === GLASS ? place : "")}:${seed}:${near}:${rings}`; if (!kept.has(key)) { if (kept.size > 5) kept.delete(kept.keys().next().value); kept.set(key, (async () => { const work = landNet(MANY, seed, landOf(place, shore, near, rings)); let last = performance.now(); for (;;) { const now = work.next(); if (now.done) return { net: now.value, spots: treeSpots(now.value, seed, 9.7).sort((a, b) => a.luck - b.luck) }; if (performance.now() - last > 12) { await new Promise((done) => setTimeout(done)); last = performance.now(); } } })()); } return kept.get(key); };
const spot = (at) => { const mid = middleOf(at, SIZE); return { x: mid.x + MIDDLE.x, y: mid.y + MIDDLE.y }; };
const HEX = (size) => cornersOf(SIZE * size).map((one) => `${one.x.toFixed(3)},${one.y.toFixed(3)}`).join(" "), WHOLE = HEX(0.97), LINE = HEX(0.94);

const C = { white: "#e6e6e2", stone: "#cdb08a", dark: "#59626b", pool: "#2b8390", crop: "#5c8a34", ripe: "#b9ab45", panel: "#1f4a86", grass: "#5f7f3c", pit: "#7c4128", deep: "#4a2618", tar: "#3c4248", gold: "#e0ac4e", tree: "#33582b", red: "#b3503a" };
const box = (x, y, w, h, fill, key) => <rect key={key} x={x - w} y={y - h} width={2 * w} height={2 * h} fill={fill} />, ball = (x, y, r, fill, key, more) => <circle key={key} cx={x} cy={y} r={r} fill={fill} {...more} />;
const range = (n) => Array.from({ length: n }, (_, at) => at);
// Each as it looks from straight above, in parts of a plot.
const FROM_ABOVE = {
  homes: (at) => range(25).map((n) => { const i = n % 5, j = Math.floor(n / 5), x = (i + 0.5) * 0.272 - 0.68, y = (j + 0.5) * 0.272 - 0.68, a = hash(i + at * 17, j + at * 31, 3); return Math.hypot(x, y) > 0.72 || a < 0.1 ? null : box(x, y, 0.09, 0.075 + 0.02 * a, a > 0.5 ? C.white : C.stone, n); }),
  farm: (at) => range(11).map((n) => { const y = -0.58 + (n + 0.5) * 0.1055; return box(0, y, Math.min(0.66, 0.86 - Math.abs(y) * 0.5), 0.04, hash(n >> 1, at, 2) > 0.62 ? C.ripe : C.crop, n); }),
  water: () => [ball(0, 0, 0.6, C.white, 1), ball(0, 0, 0.54, C.pool, 2), ball(-0.62, -0.42, 0.13, C.white, 3), ball(0.62, -0.42, 0.13, C.white, 4)],
  power: () => range(20).map((n) => { const x = -0.51 + (n % 4) * 0.34, y = -0.52 + Math.floor(n / 4) * 0.26; return Math.abs(x) + Math.abs(y) * 0.58 > 0.86 ? null : box(x, y, 0.15, 0.095, C.panel, n); }),
  mine: () => [0.7, 0.55, 0.42, 0.29, 0.16].map((r, n) => ball(0, 0, r, n % 2 ? C.deep : C.pit, n)),
  works: () => [box(-0.2, 0.05, 0.4, 0.3, C.dark, 1), ...range(5).map((n) => box(-0.52 + n * 0.16, 0.05, 0.03, 0.3, C.white, `r${n}`)), box(0.46, -0.05, 0.16, 0.36, C.stone, 2), ball(-0.35, -0.46, 0.09, C.white, 3), ball(-0.08, -0.5, 0.09, C.white, 4)],
  lab: () => [box(-0.28, 0.08, 0.3, 0.22, C.white, 1), box(-0.28, 0.08, 0.14, 0.1, C.dark, 2), ball(0.34, -0.1, 0.31, C.white, 3), ball(0.34, -0.1, 0.2, "#cfd3d1", 4), ball(-0.3, -0.48, 0.1, C.stone, 5)],
  shipyard: () => [box(0, 0, 0.62, 0.2, C.dark, 1), <ellipse key="2" cx="0" cy="0" rx="0.55" ry="0.12" fill={C.white} />, box(-0.45, -0.2, 0.045, 0.24, C.gold, 3), box(0.45, -0.2, 0.045, 0.24, C.gold, 4), box(0, 0.5, 0.36, 0.1, C.stone, 5)],
  port: () => [ball(0, 0, 0.72, C.tar, 1), ball(0, 0, 0.54, "none", 2, { stroke: C.gold, strokeWidth: 0.06 }), <ellipse key="3" cx="0" cy="0" rx="0.44" ry="0.13" fill={C.white} />],
  garrison: () => [...range(6).map((n) => ball(Math.cos((n * Math.PI) / 3) * 0.76, Math.sin((n * Math.PI) / 3) * 0.76, 0.09, C.dark, `t${n}`)), ...[-0.36, -0.12, 0.12].map((y) => box(-0.22, y, 0.3, 0.08, C.stone, y)), box(0.34, -0.12, 0.16, 0.3, C.dark, "h"), box(0.1, 0.44, 0.09, 0.05, C.red, "f")],
  park: (at) => [<ellipse key="p" cx="0.2" cy="-0.1" rx="0.37" ry="0.29" fill={C.pool} />, ...range(26).map((n) => { const t = hash(n, at, 21) * Math.PI * 2, r = Math.sqrt(hash(n, at, 22)) * 0.76, x = Math.cos(t) * r, y = Math.sin(t) * r; return Math.hypot((x - 0.2) / 1.25, y + 0.1) < 0.36 ? null : ball(x, y, 0.09, C.tree, n); })],
  site: () => [box(-0.1, 0.05, 0.34, 0.26, C.stone, 1), ...[-0.42, -0.1, 0.22].map((x) => box(x, 0.05, 0.025, 0.26, C.dark, x)), box(0.26, -0.1, 0.44, 0.035, C.gold, 2), box(0.45, 0.5, 0.14, 0.08, C.white, 3), box(-0.4, -0.55, 0.16, 0.07, C.stone, 4)],
  camp: () => [ball(0.36, -0.26, 0.23, C.white, 1), ball(0.36, -0.26, 0.09, C.dark, 2), box(-0.33, 0.08, 0.05, 0.2, C.stone, 3), box(-0.08, 0.38, 0.18, 0.05, C.stone, 4), ball(-0.36, -0.2, 0.22, C.white, 5), ball(-0.3, 0.34, 0.19, C.white, 6), ball(0.14, 0.42, 0.17, C.white, 7), box(0.56, 0.18, 0.12, 0.09, C.panel, 8), box(0.56, 0.42, 0.12, 0.09, C.panel, 9)],
  air: () => [-0.33, 0.33].flatMap((x) => [ball(x, 0.02, 0.3, C.white, x), ball(x, 0.02, 0.19, C.tar, `${x}i`)]).concat(box(0, 0.56, 0.5, 0.1, C.dark, "b")),
};
const FLOOR = { park: C.grass, garrison: "#7d7f5e" };

export function GroundFlat({ place = "mars", seed = 0, near = "", shore = "", home = "", plots = [], free = [], pick = -1, bars, onPick, label = "The colony from above" }) {
  const canvas = useRef(null), [land, setLand] = useState(null), { air = 0, warmth = 0, water = 0, life = 0 } = bars || {};
  const rings = ringsOf(plots || [], free || []);
  useEffect(() => { let gone = false; void laidOut(seed, place, shore, near, rings).then((it) => { if (!gone) setLand(it); }); return () => { gone = true; }; }, [seed, place, shore, near, rings]);
  const now = useMemo(() => ({ air, warmth, water, life }), [air, warmth, water, life]);
  useEffect(() => { const own = canvas.current?.getContext("2d"); if (!own || !land) return undefined; let gone = false; void flatDrawn({ net: land.net, bars: now, place, w: own.canvas.width, h: own.canvas.height, near, seed, home }).then((picture) => { if (!gone) own.putImageData(new ImageData(picture.data, picture.w, picture.h), 0, 0); }); return () => { gone = true; }; }, [land, now, place, near, seed, home]);
  const trees = useMemo(() => { if (!land) return null; const taken = new Set(plots.map((one) => one.at)); return flatTrees(land.spots, now, (x, y) => taken.has(plotNear(x, y, SIZE))); }, [land, now, plots]);
  const glass = domeOf(now), press = (at) => ({ onClick: () => onPick?.(at), onKeyDown: (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onPick?.(at); } }, role: "button", tabIndex: 0, "aria-pressed": at === pick });
  // The picture fills the page whatever its shape, and the plots stay where they are on it.
  return <div className="oh-ground-flat">
    <canvas ref={canvas} width="1152" height="876" aria-hidden="true" />
    <svg viewBox={`${FLAT.x} ${FLAT.y} ${FLAT.w} ${FLAT.h}`} preserveAspectRatio="xMidYMid slice" role="group" aria-label={label}>
      <g>{trees?.map((one, n) => <circle key={n} cx={one.x} cy={one.y} r={one.r} fill={one.dark ? "#2b4f30" : "#446d34"} />)}</g>
      {SHORES[shore] && <circle cx={SHORES[shore].mark[0]} cy={SHORES[shore].mark[1]} r="0.3" fill={C.white} stroke={C.gold} strokeWidth="0.09" />}
      {free.map((at) => { const mid = spot(at); return <g key={`f${at}`} className="oh-ground-free" transform={`translate(${mid.x} ${mid.y})`} aria-label={`A free plot, number ${at + 1}`} {...press(at)}><polygon points={LINE} />{at === pick && <path d="M-.16 0H.16M0-.16V.16" />}</g>; })}
      {plots.map(({ at, what }) => { const mid = spot(at); return <g key={at} className="oh-ground-plot" transform={`translate(${mid.x} ${mid.y})`} aria-label={districtOf(what)?.name || (what === "camp" ? "Where they landed" : "Being built")} {...press(at)}><polygon points={WHOLE} fill={FLOOR[what] || "#a58d74"} /><g transform={`scale(${SIZE})`}>{FROM_ABOVE[what]?.(at)}</g>{glass > 0.02 && DOMED.includes(what) && <circle className="oh-ground-dome" r={SIZE * 0.8} opacity={glass} />}<polygon className="oh-ground-edge" points={WHOLE} /></g>; })}
    </svg>
  </div>;
}
export default GroundFlat;
