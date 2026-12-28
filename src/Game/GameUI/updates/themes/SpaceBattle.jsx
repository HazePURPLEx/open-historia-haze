/*! Open Historia — the notice of the battles in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One moving picture over the whole width: two Cruisers on the left and a pirate warship on the right, beams between them, and the small ships of both going round
// in the middle, where one of theirs breaks up now and then. Flat shapes and lines, drawn on a canvas; still, it is one moment of the same fight.
import React, { useEffect, useRef } from "react";

import { FeatureCards, Plate, Reveal, noticeDate, useNarrow, useStill } from "../updateKit.jsx";

const EMBER = "#e0683c", BLUE = "#8fc7e8", INK = "#f4f1ea", SOFT = "#c3c0ba", NIGHT = "#06080b", TAU = Math.PI * 2;
const hash = (n) => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
// Hulls seen from the side, their bow at the right: [colour, points in hundredths of their length].
const CRUISER = [["#59626c", [-50, -4, -40, -9, 4, -8, 18, -4, 50, 1, 20, 7, -38, 9, -50, 5]], ["#8b949d", [-40, -9, 4, -8, 18, -4, 50, 1, 10, 0, -44, -1]], ["#3b424a", [-26, -9, -20, -17, -6, -17, -1, -9]], ["#aab2ba", [-20, -17, -6, -17, -8, -14, -19, -14]], ["#e4b25a", [-36, 2, 8, 2, 8, 3.4, -36, 3.4]]];
const PIRATE = [["#4a3a35", [-50, -8, -30, -12, 10, -10, 50, -2, 34, 3, 44, 9, 6, 8, -40, 12, -50, 6]], ["#77584c", [-50, -8, -30, -12, 10, -10, 50, -2, 6, -1, -46, -2]], ["#2f2624", [-22, -11, -26, -22, -14, -14, -8, -21, -4, -11]], ["#d9553f", [-38, 3, -8, 3, -12, 5, -40, 5]]];
const DART = [6, 0, -4, -3.4, -2, 0, -4, 3.4];
const shape = (g, points, by) => { g.beginPath(); for (let n = 0; n < points.length; n += 2) { if (n) g.lineTo(points[n] * by, points[n + 1] * by); else g.moveTo(points[0] * by, points[1] * by); } g.closePath(); g.fill(); };
const hull = (g, x, y, long, parts, way, flame, t) => {
  g.save(); g.translate(x, y); g.scale(way, 1);
  g.fillStyle = flame; g.globalAlpha = 0.75 + 0.25 * Math.sin(t / 45); for (const at of [-3, 3]) shape(g, [-50, at - 1.6, -50, at + 1.6, -63 - 3 * Math.sin(t / 60 + at), at], long / 100); g.globalAlpha = 1;
  for (const [colour, points] of parts) { g.fillStyle = colour; shape(g, points, long / 100); }
  g.restore();
};
const line = (g, a, b, colour, wide, alpha) => { g.globalAlpha = alpha; g.strokeStyle = colour; g.lineWidth = wide; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.globalAlpha = 1; };
// Where a shield is struck: a piece of its shell lights up.
const flare = (g, x, y, r, toward, colour, alpha) => { g.strokeStyle = colour; for (const [out, wide, much] of [[1, 2.2, 1], [1.05, 5, 0.3]]) { g.globalAlpha = alpha * much; g.lineWidth = wide; g.beginPath(); g.ellipse(x, y, r * out, r * out * 0.42, 0, toward - 0.55, toward + 0.55); g.stroke(); } g.globalAlpha = 1; };
const burst = (g, x, y, k, seed) => {
  g.globalAlpha = (1 - k) ** 1.5; g.fillStyle = "#ffe0a6"; g.beginPath(); g.arc(x, y, 3 + 12 * Math.sqrt(k), 0, TAU); g.fill(); g.strokeStyle = EMBER; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 6 + 26 * Math.sqrt(k), 0, TAU); g.stroke();
  for (let n = 0; n < 9; n += 1) { const turn = hash(seed + n) * TAU, out = (12 + 34 * hash(seed + n + 40)) * k; g.fillStyle = n % 2 ? EMBER : "#f3c27a"; g.fillRect(x + Math.cos(turn) * out, y + Math.sin(turn) * out, 2.4, 2.4); }
  g.globalAlpha = 1;
};
const LOST_MS = 5200;
const draw = (g, w, h, t) => {
  g.fillStyle = NIGHT; g.fillRect(0, 0, w, h);
  for (let n = 0; n < 130; n += 1) { const bright = hash(n + 60) ** 4; g.fillStyle = `rgba(236,240,248,${0.14 + bright * 0.7})`; g.fillRect((hash(n) * (w + 20) + w - ((t / 1000) * (0.6 + bright * 2)) % (w + 20)) % (w + 20) - 10, hash(n + 300) * h, 0.8 + bright, 0.8 + bright); }
  // (A dark world low behind them, its edge lit.)
  g.fillStyle = "#12100f"; g.beginPath(); g.arc(w * 0.5, h * 3.35, h * 2.55, 0, TAU); g.fill(); g.strokeStyle = "#8a4a30"; g.lineWidth = 1.4; g.stroke();
  const long = Math.min(w * 0.3, 250), near = { x: w * 0.17, y: h * 0.62 + 3 * Math.sin(t / 1500) }, far = { x: w * 0.27, y: h * 0.27 + 2 * Math.sin(t / 1300 + 2) }, foe = { x: w * 0.82, y: h * 0.42 + 3 * Math.sin(t / 1700 + 1) };
  hull(g, far.x, far.y, long * 0.62, CRUISER, 1, BLUE, t); hull(g, foe.x, foe.y, long * 1.12, PIRATE, -1, "#f08a4a", t); hull(g, near.x, near.y, long, CRUISER, 1, BLUE, t + 300);
  // Beams of the big ships, each in its own beat.
  const fires = [[near, foe, BLUE, 2600, 0, long * 0.5], [far, foe, BLUE, 3100, 1200, long * 0.31], [foe, near, "#f0603a", 2900, 700, -long * 0.56]];
  for (const [from, to, colour, every, late, bow] of fires) {
    const k = ((t + late) % every) / 700; if (k > 1) continue;
    const alpha = Math.sin(k * Math.PI), side = Math.sign(from.x - to.x), r = long * 0.66, end = { x: to.x + side * r, y: to.y + 4 }; line(g, { x: from.x + bow, y: from.y }, end, colour, 5, alpha * 0.28); line(g, { x: from.x + bow, y: from.y }, end, INK, 1.4, alpha); flare(g, to.x, to.y, r, side > 0 ? 0 : Math.PI, colour, alpha);
  }
  // The small ones, going round one another. Every few seconds one of theirs is caught.
  const round = (n, at) => { const s = at / 1000, own = 0.55 + hash(n) * 0.5, turn = s * own + hash(n + 9) * TAU; return { x: w * 0.52 + Math.cos(turn) * w * (0.1 + hash(n + 3) * 0.13) + Math.sin(s * 0.7 + n) * 14, y: h * 0.46 + Math.sin(turn * 1.6 + n) * h * (0.14 + hash(n + 5) * 0.18) }; };
  const beat = Math.floor(t / LOST_MS), gone = beat % 5, since = (t % LOST_MS) / LOST_MS;
  for (let n = 0; n < 11; n += 1) {
    const his = n >= 5, at = round(n, t), next = round(n, t + 60), way = Math.atan2(next.y - at.y, next.x - at.x), lost = !his && n === gone && since > 0.5; if (lost && since > 0.72) continue;
    if (lost) { burst(g, at.x, at.y, (since - 0.5) / 0.22, beat * 10); continue; }
    const behind = round(n, t - 260); line(g, behind, at, his ? BLUE : "#f08a4a", 1.3, 0.4);
    g.save(); g.translate(at.x, at.y); g.rotate(way); g.fillStyle = his ? "#dfe8ee" : EMBER; shape(g, DART, 1.05); g.restore();
    const shoots = (t + n * 370) % 1500; if (shoots < 360) { const reach = 14 + shoots * 0.24; line(g, { x: at.x + Math.cos(way) * reach, y: at.y + Math.sin(way) * reach }, { x: at.x + Math.cos(way) * (reach + 12), y: at.y + Math.sin(way) * (reach + 12) }, his ? BLUE : "#ffb070", 1.6, 1 - shoots / 420); }
  }
};
const STILL_AT = LOST_MS * 2 + 3000;

function Picture({ still, high }) {
  const canvas = useRef(null);
  useEffect(() => {
    const own = canvas.current, g = own.getContext("2d"), ratio = Math.min(2, window.devicePixelRatio || 1);
    let frame = 0, last = -99;
    const tick = (stamp) => {
      frame = still ? 0 : requestAnimationFrame(tick); if (!still && stamp - last < 30) return; last = stamp;
      const { width: w } = own.getBoundingClientRect(); if (!w) return;
      if (own.width !== Math.round(w * ratio)) { own.width = Math.round(w * ratio); own.height = Math.round(high * ratio); }
      g.setTransform(ratio, 0, 0, ratio, 0, 0); draw(g, w, high, still ? STILL_AT : stamp);
    };
    tick(performance.now());
    return () => cancelAnimationFrame(frame);
  }, [still, high]);
  return <canvas ref={canvas} role="img" aria-label="Two Cruisers and their fighters against a pirate warship and its raiders" style={{ display: "block", height: `${high}px`, width: "100%" }} />;
}

export default function SpaceBattle({ banner, update }) {
  const still = useStill(), narrow = useNarrow(), pad = narrow ? "1rem" : "1.6rem";
  return (
    <Plate surface={{ background: "#101317", border: "1px solid #6b4a3c", borderRadius: "10px", fontFamily: "Figtree, system-ui, sans-serif", overflow: "hidden" }}>
      <Reveal delay={60}><Picture still={still} high={narrow ? 170 : 260} /></Reveal>
      <div style={{ background: EMBER, height: "3px" }} />
      <div style={{ display: "grid", gap: narrow ? "1rem" : "1.25rem", padding: pad }}>
        <Reveal delay={220}>
          <div style={{ color: EMBER, fontSize: "0.9rem", fontWeight: 700 }}>{noticeDate(update.date)}</div>
          <div style={{ color: INK, fontSize: narrow ? "1.75rem" : "2.5rem", fontWeight: 800, letterSpacing: "-0.01em", lineHeight: 1.1, marginTop: "0.2rem" }}>{banner.title}</div>
          <div style={{ color: SOFT, fontSize: narrow ? "0.98rem" : "1.06rem", lineHeight: 1.5, marginTop: "0.55rem", maxWidth: "46rem" }}>{banner.lead}</div>
        </Reveal>
        <FeatureCards accent={EMBER} soft={SOFT} caps={false} columns="repeat(auto-fit, minmax(min(100%, 24rem), 1fr))" delay={380} sections={banner.sections ?? []} />
      </div>
    </Plate>
  );
}
