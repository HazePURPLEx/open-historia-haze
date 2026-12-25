// Somebody who sits keeps a seat when the place is changed: from the sofa to the café's bench, from the armchair to a chair. How they sit, how they are turned to each
// other and what they hold stay as they were. Only numbers: what stands where in each place is in stage/places.js.
import { PIECES, PLACES } from "../stage/places.js";
import { moveBody, turnBody } from "../move/ready.js";
import { worldOf, coupleOf } from "../move/pose.js";
const RAD = Math.PI / 180, turn = (x, z, yaw) => { const c = Math.cos(yaw * RAD), s = Math.sin(yaw * RAD); return [x * c + z * s, -x * s + z * c]; };
// What to look for in the new place, the best first: where two can sit side by side, and where one sits alone.
const TWO = ["sofa", "bench", "bed"], ONE = ["armchair", "chair", "officechair", "pouf", ...TWO];

/** Every piece that stands in a place, with whatever he has moved or put away (`furniture`, as a scene keeps it). */
export const standing = (id, furniture = null) => {
  const place = PLACES.find((p) => p.id === id); if (!place) return []; const own = new Map((furniture || []).map((f) => [f.id, f])), all = [...place.pieces.map(([k, x, z, yaw]) => ({ id: k, x, z, yaw, away: false })), ...(place.extra || []).map((k) => ({ id: k, x: 0, z: 0, yaw: 0, away: true }))];
  return all.map((p) => ({ ...p, ...own.get(p.id), what: PIECES[p.id] })).filter((p) => !p.away);
};
const seatsOf = (p) => p.what.spots.filter((s) => s.kind === "seat"), like = (p) => p.what.as || p.id;
/** The piece somebody sits on, if they do. */
const under = (list, x, z) => { let best = null, high = .2; for (const p of list) { const [a, b] = turn(x - p.x, z - p.z, -p.yaw); for (const [x0, x1, z0, z1, y] of p.what.top || []) if (a > x0 && a < x1 && b > z0 && b < z1 && y > high) { high = y; best = p; } } return best && seatsOf(best).length ? best : null; };
/** The seat of a piece that everything on it is measured from: its middle one, or the one nearest to where they are. */
const seat = (p, x, z) => { const list = seatsOf(p).map((s) => { const [a, b] = turn(s.at[0], s.at[2], p.yaw); return { id: s.id, x: p.x + a, z: p.z + b, yaw: p.yaw + s.yaw }; }); return list.find((s) => /middle|end$/.test(s.id)) || list.sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]; };

/** Changes the poses of a scene in place for the place it is taken to. `from`: { place, furniture } it was in. */
export const reseat = (scene, from) => {
  const old = standing(from.place, from.furniture), now = standing(scene.place, scene.furniture); if (!old.length || !now.length) return scene;
  for (const move of scene.moves) {
    const first = move.poses[0], ids = ["", ...Object.keys(first?.more || {})], taken = new Set();
    for (const id of ids) {
      const of = (p) => (id ? p.more?.[id] : p), people = id ? scene.more?.[id]?.people : scene.people, here = ["him", "her"].filter((w) => !people?.[w]?.away), sits = {};   // (who sits, on what, the first time they do)
      for (const pose of move.poses) { const p = of(pose); if (!p) continue; for (const w of here) { const h = p[w].hips; if (sits[w] || h.up > .3 || Math.abs(h.lean) > 60) continue; const [x, z] = worldOf(p.both, h.x, h.z), on = under(old, x, z); if (on) sits[w] = { on, x, z }; } }
      const who = Object.keys(sits); if (!who.length) continue; const same = who.length === 2 && sits.him.on === sits.her.on, find = (kinds, room) => { for (const k of kinds) { const q = now.find((p) => like(p) === k && !taken.has(p.id) && seatsOf(p).length >= room); if (q) return q; } return null; }, go = {};
      const way = (a, b) => ([x, z]) => { const [dx, dz] = turn(x - a.x, z - a.z, b.yaw - a.yaw); return [b.x + dx, b.z + dz, b.yaw - a.yaw]; };
      if (same || who.length === 1) { const s = sits[who[0]], x = same ? (sits.him.x + sits.her.x) / 2 : s.x, z = same ? (sits.him.z + sits.her.z) / 2 : s.z, kind = like(s.on), to = same ? find(TWO, 2) : find([kind, ...(TWO.includes(kind) ? TWO : ONE), ...ONE], 1); if (!to) continue; taken.add(to.id); go.him = go.her = way(seat(s.on, x, z), seat(to, x, z)); }
      else for (const w of who) { const s = sits[w], to = find([like(s.on), ...ONE], 1); if (!to) continue; taken.add(to.id); go[w] = way(seat(s.on, s.x, s.z), seat(to, s.x, s.z)); }
      for (const pose of move.poses) { const p = of(pose); if (p) for (const w of ["him", "her"]) if (go[w]) { const h = p[w].hips, [x, z, yaw] = go[w](worldOf(p.both, h.x, h.z)), [a, b] = coupleOf(p.both, x, z); turnBody(p[w], yaw); moveBody(p[w], a - h.x, b - h.z); } }
    }
  }
  return scene;
};
