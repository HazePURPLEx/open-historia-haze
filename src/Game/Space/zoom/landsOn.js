/*! Open Historia — the regions of a world, drawn on its globe © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Like the Earth's own map: every region with its border, in the colour of whoever holds it, and the one under the pointer lighter. They lie on the globe
// itself, so they turn with it and grow as he comes closer, until one of them fills the window. A region is { id, edge: [[lng, lat], ...], colour, others }.
import { onBall } from "../world/worldLook.js";

const THEIRS = "#8d9aa6";
// The part of the ball he sees where the Sun stands higher than `least` (its sine), as a shape on the window. (Row by row across the way to the Sun: from the first point that is lit so to the last.)
export const litPart = ({ x, y, size, sun }, least) => {
  const long = Math.hypot(...sun) || 1, [a, b, c] = sun.map((v) => v / long), flat = Math.hypot(a, b), [ux, uy] = flat > 1e-6 ? [a / flat, b / flat] : [1, 0], from = [], to = [];
  for (let row = -32; row <= 32; row += 1) { const v = Math.sin((row / 64) * Math.PI), half = Math.sqrt(Math.max(0, 1 - v * v)); let first = null, last = 0; for (let n = -30; n <= 30; n += 1) { const u = half * Math.sin((n / 60) * Math.PI); if (u * flat + Math.sqrt(Math.max(0, half * half - u * u)) * c > least) { first ??= u; last = u; } } if (first === null) continue; const at = (u) => [x + (u * ux - v * uy) * size, y - (u * uy + v * ux) * size]; from.push(at(first)); to.push(at(last)); }
  return [...from, ...to.reverse()];
};
// (The light over the land he has picked goes with the day, in as many thin steps: at night only its border is seen.)
const STEPS = Array.from({ length: 14 }, (_, n) => -0.08 + n * 0.034), WASH = 0.16;
export const createLandsOn = (canvas) => {
  const g = canvas.getContext("2d"); let W = 1, H = 1, ratio = 1, shown = [], blank = true;
  // (What is round the back is brought to the rim, so that a region half out of sight is cut off there; from one such place to the next it goes along the rim, and never straight across the ball. `line` is its border as far as he sees it: the rim itself is nobody's border.)
  const outline = (edge, { x, y, size, lon, tilt, sun }) => {
    let front = false, day = 0, seen = 0, rim = null; const long = sun ? Math.hypot(...sun) || 1 : 1; const path = new Path2D(), line = new Path2D(); let drawn = false; [...edge, edge[0]].forEach(([lng, lat], n) => { const at = onBall(lng, lat, lon, tilt); if (at.z > 0 && n < edge.length) { front = true; seen += 1; day += sun ? Math.min(1, Math.max(0, ((at.x * sun[0] + at.y * sun[1] + at.z * sun[2]) / long + 0.12) / 0.5)) : 1; } const far = at.z > 0 ? 1 : 1 / Math.max(1e-6, Math.hypot(at.x, at.y)), px = x + at.x * far * size, py = y - at.y * far * size; const turn = at.z > 0 ? null : Math.atan2(-at.y, at.x); if (n && turn !== null && rim !== null) path.arc(x, y, size, rim, turn, Math.sin(turn - rim) < 0); else if (n) path.lineTo(px, py); else path.moveTo(px, py); rim = turn; const seen_ = at.z > 0; if (seen_ && drawn) line.lineTo(px, py); else if (seen_) line.moveTo(px, py); else if (drawn) line.lineTo(px, py); drawn = seen_; });
    path.closePath(); return front ? { path, line, day: 0.3 + 0.7 * (day / seen) } : null;
  };
  return {
    resize: (w, h, r) => { W = w; H = h; ratio = r; canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); },
    // `look`: { x, y (its middle on the window), size (its radius), lon, tilt, much, over, pick }.
    draw: (all, look) => {
      const rows = all.filter((one) => one.edge); if (!rows.length) { if (!blank) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); blank = true; } shown = []; return; }
      blank = false; g.setTransform(ratio, 0, 0, ratio, 0, 0); g.clearRect(0, 0, W, H); shown = rows.map((one) => ({ one, ...outline(one.edge, look) })).filter(({ path }) => path);
      // (Its colour thins out as he comes closer, so that the ground is seen through it: from there its border says whose it is. On the night side it is as dark as the ground: `day`, how much light a region has.)
      const near = Math.min(1, Math.max(0, (look.size / Math.min(W, H) - 0.35) / 0.35)), fill = 0.38 - 0.28 * near;
      for (const { one, path, day } of shown) { const held = one.colour || (one.others ? THEIRS : ""), lit = one.id === look.over || one.id === look.pick; if (!held && !lit) continue; if (!held && look.sun) { g.fillStyle = "#ffffff"; g.globalAlpha = (look.much * WASH) / STEPS.length; for (const least of STEPS) { const part = litPart(look, least); if (part.length < 3) continue; const cut = new Path2D(); part.forEach(([px, py], n) => (n ? cut.lineTo(px, py) : cut.moveTo(px, py))); g.save(); g.clip(cut); g.fill(path); g.restore(); } continue; }
        g.globalAlpha = look.much * (held ? (fill + (one.id === look.over ? 0.08 : 0)) * day : WASH); g.fillStyle = held || "#ffffff"; g.fill(path); }
      g.lineJoin = "round"; g.globalAlpha = look.much * 0.75; g.lineWidth = Math.min(2, 0.8 + look.size / 900); g.strokeStyle = "rgba(12,10,9,.85)"; for (const { line } of shown) g.stroke(line);
      if (near > 0) for (const { one, path, line, day } of shown) { const held = one.colour || (one.others ? THEIRS : ""); if (!held) continue; g.save(); g.clip(path); g.globalAlpha = look.much * near * 0.75 * day; g.lineWidth = 9; g.strokeStyle = held; g.stroke(line); g.restore(); }
      const picked = shown.find(({ one }) => one.id === look.pick); if (picked) { g.globalAlpha = look.much; g.lineWidth = 2.5; g.strokeStyle = "#ffd98a"; g.stroke(picked.line); } g.globalAlpha = 1;
    },
    // The region under a point of the window, or null.
    at: (px, py) => { if (!shown.length) return null; g.setTransform(1, 0, 0, 1, 0, 0); return shown.find(({ path }) => g.isPointInPath(path, px, py))?.one || null; },
  };
};
