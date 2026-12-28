// A scene with somebody who truly lived in it is an ordinary one, whatever it is about: a speech, a handshake, a dinner, a walk. Everybody in it is dressed, on their feet
// or sitting, and nobody lies with, undresses or is all over anybody ("I want to use scenes for other content", HazePURPLEx, 2026-12-27; before that they were in no scene).
// It is told by what the scene holds (clothes, joins, how they are posed), never by its words. Pure.
import { blankPose } from "../move/pose.js"; import { moveBody, sitUpright, turnBody } from "../move/ready.js"; import { WHO } from "./scene.js"; import { everybody, idsOf, inRoom, poseOf } from "./others.js"; import { PORTRAIT_WARDROBE, portraitPerson } from "./portrait.js"; import { clearFloor, standing as furnished } from "./seats.js";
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
// On the other one's lap, whether they are joined there or not: higher than a seat, and over somebody who sits.
const onLap = (q, w) => { const a = q[w].hips, o = q[w === "him" ? "her" : "him"], b = o.hips; return a.up > .2 && a.up < .6 && b.up < .2 && Math.hypot(a.x - b.x, a.z - b.z) < .35; };
const standing = (p, w) => { const up = blankPose()[w], { x, z, yaw } = p.hips, dx = x - up.hips.x, dz = z - up.hips.z; moveBody(up, dx, dz); const turn = (yaw - up.hips.yaw) * Math.PI / 180, c = Math.cos(turn), s = Math.sin(turn); for (const f of [up.footL, up.footR]) { const a = f.x - x, b = f.z - z; f.x = x + a * c + b * s; f.z = z - a * s + b * c; } up.hips.yaw = yaw; return up; };
const roomOf = (pose, w) => { const [x, z] = inRoom(pose, w); return { x, z, yaw: pose[w].hips.yaw + (pose.both?.yaw || 0), p: pose[w] }; };
const needed = (a, b, joined) => {
  if (!(stands(a.p) && stands(b.p)) && !(sits(a.p) && sits(b.p))) return APART.other; if (joined) return JOINED;
  return Math.cos((a.yaw - b.yaw) * Math.PI / 180) < -.4 ? APART.facing : APART.close;
};
// What isn't ordinary in how two of them are posed: joins, a close dance, somebody who lies.
const kept = (l) => l.own || String(l.key).startsWith("own") || l.key === "rest" || ORDINARY_LINKS.includes(l.key), closeDance = (q) => q.act?.key === "dance" && (q.act.holding !== "open" || q.act.between !== false);
const eachPair = (scene, f) => { const all = everybody(scene); for (const pose of scene.moves.flatMap((m) => m.poses)) for (const id of idsOf(scene)) { const q = poseOf(scene, pose, id); if (q) f(q, WHO.filter((w) => all.some((o) => o.id === id && o.w === w)), pose, id); } };
const cast = (s) => JSON.stringify([everybody(s).map(({ id, w, p }) => [id, w, p.name || "", p.npc || ""]), s.moves.map((m) => m.poses.length)]);
/** Whether an edit has to be taken back whole: the same people in as many poses as before it (`was`), but somebody is now posed as nobody is in an ordinary scene. Taking off only the join would leave their bodies as it had put them.
 *  (Somebody newly put in, or a move that was added, has nothing to go back to: asOrdinary puts that right.) */
export const takenBack = (scene, was, real) => {
  if (!was || !realIn(scene, real) || cast(scene) !== cast(was)) return false; let odd = Boolean(scene.covers && !was.covers);
  eachPair(scene, (q, there) => { odd ||= (q.links || []).some((l) => !kept(l)) || closeDance(q) || there.some((w) => lies(q[w]) || there.length > 1 && onLap(q, w)); }); return odd;
};
// Whoever has been stood up stands on the floor, not on the sofa: the nearest place that is clear of everything and everybody (and of the feet of whoever sits), turned to the one they are with.
const onFloor = (scene, pose, id, w, all) => {
  const list = furnished(scene.place, scene.furniture), q = poseOf(scene, pose, id), others = all.filter((o) => o.id !== id || o.w !== w).map((o) => { const p = poseOf(scene, pose, o.id); return p && [...inRoom(p, o.w), sits(p[o.w]) ? .95 : APART.other]; }).filter(Boolean), [x, z] = inRoom(q, w), ok = (a, b) => clearFloor(list, a, b) && others.every((o) => Math.hypot(o[0] - a, o[1] - b) >= o[2]);
  if (ok(x, z)) return; let best = null; for (let far = .1; far < 6 && !best; far += .1) for (let d = 0; d < 360; d += 15) { const a = x + Math.sin(d * Math.PI / 180) * far, b = z + Math.cos(d * Math.PI / 180) * far, mid = Math.hypot(a, b - .4); if (ok(a, b) && (!best || mid < best.mid)) best = { a, b, mid }; }
  if (!best) return; shift(q, w, best.a - x, best.b - z); q.links = q.links.filter((l) => l.own || String(l.key).startsWith("own") || l.key === "rest"); /* (and out of each other's reach) */ const o = all.find((v) => v.id === id && v.w !== w); if (o) { const h = q[w].hips, t = q[o.w].hips; turnBody(q[w], Math.atan2(t.x - h.x, t.z - h.z) * 180 / Math.PI - h.yaw); }
};
const shift = (pose, w, dx, dz) => { const r = (pose.both?.yaw || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); moveBody(pose[w], dx * c - dz * s, dz * c + dx * s); };

// Puts right whatever isn't ordinary in a scene that has somebody real in it. Says whether there was anything.
export const asOrdinary = (scene, real) => {
  if (!realIn(scene, real)) return false; let changed = false; const all = everybody(scene);
  for (const { w, p } of all) { const next = dressed(w, p, real(p.npc) || real(p.name)); if (!same([p.shape, p.look], [next.shape, next.look])) { p.shape = next.shape; p.look = next.look; changed = true; } if (p.clothes) delete p.clothes; }
  if (scene.covers) { delete scene.covers; changed = true; }
  for (const pose of scene.moves.flatMap((m) => m.poses)) {
    const up = []; for (const id of idsOf(scene)) { const q = poseOf(scene, pose, id); if (!q) continue; const there = WHO.filter((w) => all.some((o) => o.id === id && o.w === w)), links = q.links || [], off = links.filter((l) => !kept(l)), down = there.filter((w) => lies(q[w])), rise = new Set([...down, ...there.filter((w) => there.length > 1 && onLap(q, w))]);
      // A join of their bodies, not only of a hand, has put both of them where they are: they stand or sit plainly again, and whoever was on a lap or in somebody's arms stands.
      const bodies = off.some((l) => !l.part), borne = off.filter((l) => l.key === "lap" || l.key === "carry").map((l) => l.who), close = closeDance(q); if (off.length) { q.links = links.filter(kept); changed = true; }
      if (bodies || close) for (const w of there) if (!sits(q[w]) || borne.includes(w) || close) rise.add(w); else if (!rise.has(w)) sitUpright(q[w]);
      if (close) { q.act = { ...q.act, holding: "open", between: false }; changed = true; }
      for (const w of rise) { q[w] = standing(q[w], w); q.links = q.links.filter((l) => l.who !== w || l.own || (!down.includes(w) && l.key !== "rest" && !String(l.key).startsWith("own"))); up.push([id, w]); changed = true; } }
    for (let i = 1; i < all.length; i += 1) for (let j = 0; j < i; j += 1) {
      const [A, B] = [all[j], all[i]], pa = poseOf(scene, pose, A.id), pb = poseOf(scene, pose, B.id); if (!pa || !pb) continue; const a = roomOf(pa, A.w), b = roomOf(pb, B.w), gap = Math.hypot(b.x - a.x, b.z - a.z), least = needed(a, b, A.id === B.id && pa.links.some((l) => ["side", "elbow", "around"].includes(l.key)));
      if (gap >= least - 1e-6) continue; const [ux, uz] = gap > .01 ? [(b.x - a.x) / gap, (b.z - a.z) / gap] : [1, 0]; shift(pb, B.w, ux * (least - gap), uz * (least - gap)); changed = true;
    }
    for (const [id, w] of up) onFloor(scene, pose, id, w, all);
  }
  return changed;
};
