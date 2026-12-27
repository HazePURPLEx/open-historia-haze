// A scene with somebody who truly lived in it is an ordinary one, whatever it is about: a speech, a handshake, a dinner, a walk. Everybody in it is dressed, on their feet
// or sitting, and nobody lies with, undresses or is all over anybody ("I want to use scenes for other content", HazePURPLEx, 2026-12-27; before that they were in no scene).
// It is told by what the scene holds (clothes, joins, how they are posed), never by its words. Pure.
import { blankPose } from "../move/pose.js"; import { moveBody } from "../move/ready.js"; import { WHO } from "./scene.js"; import { everybody, idsOf, inRoom, poseOf } from "./others.js"; import { PORTRAIT_WARDROBE, portraitPerson } from "./portrait.js";
// Ways of being joined that go with a scene like that (move/lists.js LINKS). Everything done with somebody's own hands does as well.
export const ORDINARY_LINKS = Object.freeze(["hold", "back", "shoulder", "arm", "elbow", "around", "side", "kisscheek", "kisshand"]);
const LEAN = 50, APART = { close: .4, facing: .5, other: .75 }, JOINED = .24;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const realIn = (scene, real) => { for (const { p } of scene ? everybody(scene) : []) { const known = real(p.npc) || real(p.name); if (known) return known; } return null; };

// Whoever truly lived has a face and everyday clothes, as in their portrait; anybody else is themselves, dressed.
const dressed = (w, p, known) => {
  const usual = portraitPerson({ who: w, shape: p.shape, look: p.look }); if (known) return { ...p, shape: usual.shape, look: usual.look };
  const { pieces, hide, show, ...look } = p.look || {}; void pieces; void hide; void show; const wear = { ...look.wear }, whole = PORTRAIT_WARDROBE[w].onepiece.some((r) => r.key === wear.onepiece && r.key !== "none");
  for (const kind of Object.keys(usual.look.wear)) if (!(whole && ["top", "bottom"].includes(kind) && wear[kind] === "none") && wear[kind] !== undefined && kind !== "under") wear[kind] = usual.look.wear[kind];
  for (const kind of ["top", "bottom"]) if (!whole && (wear[kind] ?? "none") === "none") wear[kind] = usual.look.wear[kind];
  return { ...p, look: { ...look, wear } };
};
const lies = (p) => Math.abs(p.hips.lean || 0) > LEAN || Math.abs(p.hips.roll || 0) > LEAN, stands = (p) => p.hips.up > .85, sits = (p) => p.hips.up < .45;
const standing = (p, w) => { const up = blankPose()[w], { x, z, yaw } = p.hips, dx = x - up.hips.x, dz = z - up.hips.z; moveBody(up, dx, dz); const turn = (yaw - up.hips.yaw) * Math.PI / 180, c = Math.cos(turn), s = Math.sin(turn); for (const f of [up.footL, up.footR]) { const a = f.x - x, b = f.z - z; f.x = x + a * c + b * s; f.z = z - a * s + b * c; } up.hips.yaw = yaw; return up; };
const roomOf = (pose, w) => { const [x, z] = inRoom(pose, w); return { x, z, yaw: pose[w].hips.yaw + (pose.both?.yaw || 0), p: pose[w] }; };
const needed = (a, b, joined) => {
  if (!(stands(a.p) && stands(b.p)) && !(sits(a.p) && sits(b.p))) return APART.other; if (joined) return JOINED;
  return Math.cos((a.yaw - b.yaw) * Math.PI / 180) < -.4 ? APART.facing : APART.close;
};
const shift = (pose, w, dx, dz) => { const r = (pose.both?.yaw || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); moveBody(pose[w], dx * c - dz * s, dz * c + dx * s); };

// Puts right whatever isn't ordinary in a scene that has somebody real in it. Says whether there was anything.
export const asOrdinary = (scene, real) => {
  if (!realIn(scene, real)) return false; let changed = false; const all = everybody(scene);
  for (const { w, p } of all) { const next = dressed(w, p, real(p.npc) || real(p.name)); if (!same([p.shape, p.look], [next.shape, next.look])) { p.shape = next.shape; p.look = next.look; changed = true; } if (p.clothes) delete p.clothes; }
  if (scene.covers) { delete scene.covers; changed = true; }
  for (const pose of scene.moves.flatMap((m) => m.poses)) {
    for (const id of idsOf(scene)) { const q = poseOf(scene, pose, id); if (!q) continue;
      const kept = (q.links || []).filter((l) => l.own || String(l.key).startsWith("own") || l.key === "rest" || ORDINARY_LINKS.includes(l.key)); if (kept.length !== (q.links || []).length) { q.links = kept; changed = true; }
      if (q.act?.key === "dance" && (q.act.holding !== "open" || q.act.between !== false)) { q.act = { ...q.act, holding: "open", between: false }; changed = true; }
      for (const w of WHO) if (all.some((o) => o.id === id && o.w === w) && lies(q[w])) { q[w] = standing(q[w], w); q.links = q.links.filter((l) => l.who !== w || l.own); changed = true; } }
    for (let i = 1; i < all.length; i += 1) for (let j = 0; j < i; j += 1) {
      const [A, B] = [all[j], all[i]], pa = poseOf(scene, pose, A.id), pb = poseOf(scene, pose, B.id); if (!pa || !pb) continue; const a = roomOf(pa, A.w), b = roomOf(pb, B.w), gap = Math.hypot(b.x - a.x, b.z - a.z), least = needed(a, b, A.id === B.id && pa.links.some((l) => ["side", "elbow", "around"].includes(l.key)));
      if (gap >= least - 1e-6) continue; const [ux, uz] = gap > .01 ? [(b.x - a.x) / gap, (b.z - a.z) / gap] : [1, 0]; shift(pb, B.w, ux * (least - gap), uz * (least - gap)); changed = true;
    }
  }
  return changed;
};
