/*! Open Historia — the regions of a world, drawn on its globe © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Like the Earth's own map: every region with its border, in the colour of whoever holds it, and the one under the pointer lighter. They lie on the globe
// itself, so they turn with it and grow as he comes closer, until one of them fills the window. A region is { id, edge: [[lng, lat], ...], colour, his, others }.
import { onBall } from "../world/worldLook.js";

const HIS = "#d6a54b", THEIRS = "#8d9aa6";
export const createLandsOn = (canvas) => {
  const g = canvas.getContext("2d"); let W = 1, H = 1, ratio = 1, shown = [], blank = true;
  // (What is round the back is brought to the rim, so that a region half out of sight is cut off there.)
  const outline = (edge, { x, y, size, lon, tilt }) => {
    let front = false; const path = new Path2D(); edge.forEach(([lng, lat], n) => { const at = onBall(lng, lat, lon, tilt); if (at.z > 0) front = true; const far = at.z > 0 ? 1 : 1 / Math.max(1e-6, Math.hypot(at.x, at.y)), px = x + at.x * far * size, py = y - at.y * far * size; if (n) path.lineTo(px, py); else path.moveTo(px, py); });
    path.closePath(); return front ? path : null;
  };
  return {
    resize: (w, h, r) => { W = w; H = h; ratio = r; canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); },
    // `look`: { x, y (its middle on the window), size (its radius), lon, tilt, much, over, pick }.
    draw: (all, look) => {
      const rows = all.filter((one) => one.edge); if (!rows.length) { if (!blank) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); blank = true; } shown = []; return; }
      blank = false; g.setTransform(ratio, 0, 0, ratio, 0, 0); g.clearRect(0, 0, W, H); shown = rows.map((one) => ({ one, path: outline(one.edge, look) })).filter(({ path }) => path);
      for (const { one, path } of shown) { const held = one.colour || (one.his ? HIS : one.others ? THEIRS : ""), lit = one.id === look.over || one.id === look.pick; if (!held && !lit) continue; g.globalAlpha = look.much * (held ? (lit ? 0.62 : 0.46) : 0.16); g.fillStyle = held || "#ffffff"; g.fill(path); }
      g.lineJoin = "round"; g.globalAlpha = look.much * 0.75; g.lineWidth = Math.min(2, 0.8 + look.size / 900); g.strokeStyle = "rgba(12,10,9,.85)"; for (const { path } of shown) g.stroke(path);
      const picked = shown.find(({ one }) => one.id === look.pick); if (picked) { g.globalAlpha = look.much; g.lineWidth = 2.5; g.strokeStyle = "#ffd98a"; g.stroke(picked.path); } g.globalAlpha = 1;
    },
    // The region under a point of the window, or null.
    at: (px, py) => { if (!shown.length) return null; g.setTransform(1, 0, 0, 1, 0, 0); return shown.find(({ path }) => g.isPointInPath(path, px, py))?.one || null; },
  };
};
