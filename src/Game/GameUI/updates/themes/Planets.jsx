/*! Open Historia — the Space update's notice © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Two pages, each with one moving picture made of what the game itself draws (Space/globes.js): a rocket going up from Scotland into the ring of satellites
// round the Earth; and the planets in their order, with a gold ship on its way from one to the next.
import React, { useEffect, useRef } from "react";

import { AIR, LEAN, TURNS, ballOf, glowOf, skinOf } from "../../../Space/globes.js";
import { landMasks } from "../../../Space/skins.js";
import { FeatureCards, Plate, Reveal, noticeDate, useNarrow, useStill } from "../updateKit.jsx";

const GOLD = "#d6a54b", INK = "#f4f1ea", SOFT = "#bfc5cb", NIGHT = "#07090c", TAU = Math.PI * 2;
const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const sheet = (size, data) => { const canvas = document.createElement("canvas"); canvas.width = canvas.height = size; canvas.getContext("2d").putImageData(new ImageData(data, size, size), 0, 0); return canvas; };
const stars = (g, w, h) => { for (let n = 0; n < 150; n += 1) { const b = hash(n + 40) ** 5; g.fillStyle = `rgba(236,240,248,${0.15 + b * 0.7})`; g.beginPath(); g.arc(hash(n) * w, hash(n + 500) * h, 0.5 + b * 0.9, 0, TAU); g.fill(); } };
const light = (g, glow, x, y, r, alpha = 1) => { g.globalAlpha = alpha; g.drawImage(glow, x - r * 5, y - r * 5, r * 10, r * 10); g.fillStyle = "#fff3da"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1; };

// The Earth, low in the picture; its satellites; and a rocket every seven seconds, which leaves one more of them behind it.
const launch = (make) => {
  let earth = make.ball("earth", 1, 0.03), r = 0;
  void landMasks().then((land) => { if (land) { make.skins.set("earth", skinOf("earth", { w: 256, h: 128, land: halved(land.fine) })); earth = null; } });
  return (g, w, h, t, glow) => {
    const size = Math.min(w * 0.4, 230), x = w / 2, y = h + size * 0.34, ring = (n, turn, front) => { const tilt = 0.16 + hash(n) * 0.2, node = -0.35 + hash(n + 5) * 0.7, out = size * (1.1 + hash(n + 9) * 0.16), px = Math.cos(turn) * out, py = Math.sin(turn) * out * tilt; return { x: x + px * Math.cos(node) - py * Math.sin(node), y: y - size * 0.42 + px * Math.sin(node) + py * Math.cos(node), shown: (Math.sin(turn) > 0) === front }; };
    if (!earth || r !== size) { r = size; earth = make.ball("earth", size, 0.03); }
    const sats = (front) => { for (let n = 0; n < 9; n += 1) { const p = ring(n, hash(n + 30) * TAU + (t / 1000 / (24 + hash(n + 2) * 14)) * TAU, front); if (p.shown) light(g, glow, p.x, p.y, 1.7, front ? 1 : 0.6); } };
    sats(false); g.drawImage(earth.canvas, x - earth.size / 2, y - earth.size / 2, earth.size, earth.size); sats(true);
    const k = make.still ? 0.62 : Math.min(1, (t % 7000) / 5200), from = { x: x - size * 0.06, y: y - size * 0.9 }, at = (s) => ({ x: from.x + size * 0.95 * s ** 2.6, y: from.y - h * 0.62 * s ** 1.5 }), fade = make.still ? 1 : 1 - Math.max(0, (t % 7000) - 5200) / 1300;
    if (fade > 0) { g.lineCap = "round"; for (let n = 0; n < 40; n += 1) { const a = at(Math.max(0, k * (n / 40))), b = at(Math.max(0, k * ((n + 1) / 40))); g.strokeStyle = `rgba(236,232,222,${fade * 0.5 * (n / 40)})`; g.lineWidth = 1 + 2.4 * (1 - n / 40); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } const head = at(k); light(g, glow, head.x, head.y, 2.6, fade); }
  };
};
const halved = (mask) => { const out = new Uint8Array(256 * 128); for (let row = 0; row < 128; row += 1) for (let col = 0; col < 256; col += 1) out[row * 256 + col] = (mask[(row * 2) * 512 + col * 2] + mask[(row * 2) * 512 + col * 2 + 1] + mask[(row * 2 + 1) * 512 + col * 2] + mask[(row * 2 + 1) * 512 + col * 2 + 1]) / 4; return out; };

// The planets in their order, and a ship going from the Earth out to each of the rest in turn.
const ROW = [["mercury", 0.13, 5], ["venus", 0.205, 9], ["earth", 0.285, 9.5], ["mars", 0.365, 7], ["jupiter", 0.5, 30], ["saturn", 0.665, 23], ["uranus", 0.8, 15], ["neptune", 0.885, 14.5], ["pluto", 0.955, 4]];
const journeys = (make) => {
  const sun = sheet(256, glowOf(256, [255, 206, 128], { fall: 2.6, strength: 0.9 }).data), core = sheet(256, glowOf(256, [255, 244, 214], { heart: 0.7, fall: 1.3 }).data), balls = new Map();
  return (g, w, h, t, glow) => {
    const y = h * 0.52, big = Math.min(1.5, w / 560), at = (key) => { const [, x, r] = ROW.find(([name]) => name === key); return { x: x * w, y, r: r * big }; };
    g.drawImage(sun, -h * 0.95, y - h * 0.95, h * 1.9, h * 1.9); g.drawImage(core, -h * 0.34, y - h * 0.34, h * 0.68, h * 0.68);
    for (const [key] of ROW) { const p = at(key); g.strokeStyle = "rgba(191,197,203,.13)"; g.lineWidth = 1; g.beginPath(); g.arc(0, y, p.x, -0.95, 0.95); g.stroke(); }
    for (const [key, , r] of ROW) {
      const p = at(key), turn = make.still ? 0 : Math.floor((t / 90000) * TURNS[key] * 300) / 300, id = `${p.r}:${turn}`; let had = balls.get(key);
      if (had?.id !== id) { had = { id, ...make.ball(key, p.r, turn + 0.1, had) }; balls.set(key, had); }
      const rings = (front) => { if (key !== "saturn") return; g.save(); g.translate(p.x, p.y); g.rotate(-0.24); g.beginPath(); g.rect(-r * 4, front ? 0 : -r * 4, r * 8, r * 4); g.clip(); for (const [out, wide, alpha] of [[1.4, 0.24, 0.4], [1.73, 0.38, 0.85], [2.12, 0.2, 0.65]]) { g.strokeStyle = `rgba(226,206,164,${alpha})`; g.lineWidth = wide * p.r; g.beginPath(); g.ellipse(0, 0, out * p.r, out * p.r * 0.28, 0, 0, TAU); g.stroke(); } g.restore(); };
      rings(false); g.drawImage(had.canvas, p.x - had.size / 2, p.y - had.size / 2, had.size, had.size); rings(true);
    }
    const stops = ["mars", "jupiter", "saturn", "neptune"], turn = Math.floor(t / 4200) % stops.length, k = make.still ? 0.6 : Math.min(1, (t % 4200) / 3300), a = at("earth"), b = at(make.still ? "saturn" : stops[turn]), bow = -h * 0.36, spot = (s) => ({ x: a.x + (b.x - a.x) * s, y: y + Math.sin(s * Math.PI) * bow }), eased = k * k * (3 - 2 * k);
    g.setLineDash([3, 5]); g.strokeStyle = "rgba(214,165,75,.4)"; g.lineWidth = 1; g.beginPath(); for (let n = 0; n <= 40; n += 1) { const p = spot(n / 40); if (n) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); } g.stroke(); g.setLineDash([]);
    g.strokeStyle = GOLD; g.lineWidth = 1.8; g.beginPath(); for (let n = 0; n <= 40; n += 1) { const p = spot((n / 40) * eased); if (n) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); } g.stroke();
    const head = spot(eased); light(g, glow, head.x, head.y, 2.6);
  };
};
const SCENES = { launch: [launch, "A rocket going up from Scotland to join the satellites round the Earth"], journeys: [journeys, "The planets in their order, and a gold ship going from the Earth to one after another"] };

function Picture({ scene, still, high }) {
  const canvas = useRef(null), [start, said] = SCENES[scene] || SCENES.launch;
  useEffect(() => {
    const own = canvas.current, g = own.getContext("2d"), ratio = Math.min(2, window.devicePixelRatio || 1), skins = new Map(), glow = sheet(256, glowOf(256, [236, 186, 98], { fall: 2.4, strength: 0.75 }).data);
    const ball = (key, r, spin, had) => { if (!skins.has(key)) skins.set(key, skinOf(key, { w: 192, h: 96 })); const made = ballOf(skins.get(key), r * ratio, { sun: scene === "launch" ? [-0.5, 0.75, 0.55] : [-0.72, 0.2, 0.62], spin, lean: LEAN[key] || 0, air: AIR[key] || null }, had?.data); return { canvas: sheet(made.size, made.data), data: made.data, size: made.size / ratio }; };
    const draw = start({ still, skins, ball });
    let frame = 0, last = -99;
    const tick = (stamp) => {
      frame = still ? 0 : requestAnimationFrame(tick);
      if (!still && stamp - last < 40) return;
      last = stamp;
      const { width: w } = own.getBoundingClientRect();
      if (!w) return;
      if (own.width !== Math.round(w * ratio)) { own.width = Math.round(w * ratio); own.height = Math.round(high * ratio); }
      g.setTransform(ratio, 0, 0, ratio, 0, 0); g.fillStyle = NIGHT; g.fillRect(0, 0, w, high); stars(g, w, high); draw(g, w, high, stamp, glow);
    };
    tick(performance.now());
    // (Its land arrives a moment later: the still picture is drawn once more with it.)
    const again = still ? window.setTimeout(() => tick(performance.now()), 1500) : 0;
    return () => { cancelAnimationFrame(frame); window.clearTimeout(again); };
  }, [start, scene, still, high]);
  return <canvas ref={canvas} role="img" aria-label={said} style={{ borderRadius: "14px", display: "block", height: `${high}px`, width: "100%" }} />;
}

export default function Planets({ banner, update }) {
  const still = useStill(), narrow = useNarrow();
  return (
    <Plate surface={{ background: "#0f1318", border: "1px solid rgba(244,241,234,0.12)", borderRadius: "18px", fontFamily: "Figtree, system-ui, sans-serif" }}>
      <div style={{ display: "grid", gap: narrow ? "1rem" : "1.25rem", padding: narrow ? "1rem" : "1.5rem 1.6rem 1.6rem" }}>
        <Reveal delay={80}><Picture scene={banner.scene} still={still} high={narrow ? 170 : 250} /></Reveal>
        <Reveal delay={220}>
          <div style={{ color: GOLD, fontSize: "0.9rem", fontWeight: 700 }}>{noticeDate(update.date)}</div>
          <div style={{ color: INK, fontSize: narrow ? "1.7rem" : "2.3rem", fontWeight: 800, lineHeight: 1.1, marginTop: "0.2rem" }}>{banner.title}</div>
          <div style={{ color: SOFT, fontSize: narrow ? "0.98rem" : "1.06rem", lineHeight: 1.5, marginTop: "0.55rem", maxWidth: "46rem" }}>{banner.lead}</div>
        </Reveal>
        <FeatureCards accent={GOLD} soft={SOFT} caps={false} delay={380} sections={banner.sections ?? []} />
      </div>
    </Plate>
  );
}
