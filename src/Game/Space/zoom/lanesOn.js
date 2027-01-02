/*! Open Historia — the lanes between the stars, on the one zoom © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Thin lines from star to star (runtime/space/map/lanes.js), on a flat canvas of their own under the ships. Only what he knows of is there (sight.js): a lane with both its ends known goes all
// the way, and one that leads on to a star nobody of his has seen begins, dotted, and is lost. Those of the first map are seen from among the near stars; further out the old roads between the
// stars of the regions, from as near as a region fills the picture, and none over the whole galaxy. Drawn again only when he moves the picture or has learnt of more.
import { lanesFrom } from "../../../runtime/space/map/lanes.js";
import { clamp, ln, smooth } from "./levels.js";

// (How far a line keeps from the middle of a star, and how long the beginning of one is that leads into the dark, in points of the picture.)
const OFF = 11, BEGINS = 46, INK = "150,172,190", LIT = "#dfe7ec";
/** The lanes he knows of: [[from, to, near, whole]], `near` in the first map, `whole` false for one whose other end is dark. `stars`: the keys of all he knows. */
export const lanesKnown = (stars, near) => { const has = new Set(stars), rows = []; for (const from of has) for (const { to } of lanesFrom(from)) if (!has.has(to)) rows.push([from, to, near.has(from) && near.has(to), false]); else if (from < to) rows.push([from, to, near.has(from) && near.has(to), true]); return rows; };
/** Whether these are the same stars. */
export const sameStars = (a, b) => a === b || Boolean(a && b && a.size === b.size && [...a].every((key) => b.has(key)));
/** From `p` to `q` on the picture, clear of both their stars, or only its beginning; null where they are too close together for a line. */
export const lineOf = (p, q, whole) => { const dx = q.x - p.x, dy = q.y - p.y, long = Math.hypot(dx, dy), to = whole ? long - OFF : Math.min(long - OFF, OFF + BEGINS); return to - OFF < 3 ? null : [p.x + (dx / long) * OFF, p.y + (dy / long) * OFF, p.x + (dx / long) * to, p.y + (dy / long) * to]; };

export const createLanesOn = (canvas) => {
  const g = canvas.getContext("2d"); let rows = [], drawn = "", blank = true;
  return {
    /** All of them, each with where its two stars are: [{ from, to, a, b, near, whole }]. */
    show: (next) => { rows = next; drawn = ""; },
    draw: ({ view, W, H, R, l, lean, seenAt, over }) => {
      // (The first map's are out of sight where its stars run together, and the old roads where a region is no more than a patch.)
      const first = smooth(ln(0.6), ln(2.5), l) * (1 - smooth(ln(330), ln(700), l)), old = smooth(ln(40), ln(160), l) * (1 - smooth(ln(8600), ln(13500), l));
      const as = first + old < 0.01 || !rows.length ? "" : [view.x, view.y, view.far, W, H, R, lean, over].join(); if (as === drawn && (as || blank)) return; drawn = as;
      const wide = Math.round(W * R), high = Math.round(H * R); if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high; } else { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, wide, high); } blank = true; if (!as) return;
      g.setTransform(R, 0, 0, R, 0, 0); g.lineCap = "round"; blank = false; const reach = view.far * Math.max(1, W / H) * 1.1;
      for (const { from, to, a, b, near, whole } of rows) {
        const much = near ? first : old; if (much < 0.02 || Math.min(a.x, b.x) > view.x + reach || Math.max(a.x, b.x) < view.x - reach || Math.min(a.y, b.y) > view.y + reach || Math.max(a.y, b.y) < view.y - reach) continue;
        const p = seenAt(view, W, H, a.x, a.y), q = seenAt(view, W, H, b.x, b.y); if (p.deep < 0.15 || q.deep < 0.15) continue; const line = lineOf(p, q, whole); if (!line) continue;
        // (Of the star he points at, its own stand out. Tilted, those far off grow fainter.)
        const his = over && (from === over || (whole && to === over)), far = 1 - 0.7 * smooth(1.1, 1.5, Math.max(p.deep, q.deep)); g.globalAlpha = clamp(much * far * (his ? 0.95 : whole ? 0.42 : 0.75), 0, 1); g.strokeStyle = his ? LIT : `rgb(${INK})`; g.lineWidth = his ? 1.8 : 1.3; g.setLineDash(whole ? (near ? [] : [14, 6]) : [1, 6]);
        g.beginPath(); g.moveTo(line[0], line[1]); g.lineTo(line[2], line[3]); g.stroke();
      }
      g.globalAlpha = 1; g.setLineDash([]);
    },
  };
};
