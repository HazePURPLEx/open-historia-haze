// The small scenes as scenes to begin from: how the two are laid or sat, and two to four poses that give the same quiet movement, all of it his to change.
// The poses are read out of the scene's own `move`: it is watched for a while, and wherever it stays a moment becomes a pose.
//   STARTERS: [{ key, label, place, covers, wear, view }]   sceneFrom(small, settle) -> a move { name, words, loop, poses }   (settle(pose): as the mover lays them; mover.settled)
import { LYING } from "./lying.js"; import { SITTING } from "./sitting.js"; import { ABED, WHO, X, Y, Z } from "./kit.js"; import { blankPose, copyPose, mend } from "../move/pose.js"; import { upOf } from "../stage/bed-covers.js";
const HEADS = /^(kiss|kisscheek|kissbrow|brows|cheeks)$/, STEP = .1, STAY = 5.5;   // (what holds two heads together; how often it is looked at; how far a neck may stray and still be staying, in degrees)

// What `move` does to necks, chests and faces, moment by moment, as numbers: for each of them [nod, turn, tilt, lean], and beside those { smile, shut, open }.
export const watch = (move, long = 36) => {
  const seen = []; for (let t = 0; t < long; t += STEP) {
    const v = { him: [0, 0, 0, 0], her: [0, 0, 0, 0] }, f = { him: {}, her: {} }, on = (axis) => (axis === X ? 0 : axis === Y ? 1 : 2);
    try { move({ t, breath: { him: 0, her: 0 }, blink: () => 0, neck: (w, axis, deg) => { v[w][on(axis)] += deg; }, add: (w, bone, axis, deg) => { if (axis === X && /^spine0/.test(bone)) v[w][3] += deg; else if (/^(neck0|head)/.test(bone)) v[w][on(axis)] += deg; }, face: (w, o) => { f[w] = o; } }); } catch { return []; }
    const at = [...v.him, ...v.her]; if (!at.every(Number.isFinite)) return []; seen.push({ t, at, f });
  } return seen;
};
const far = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])), mean = (l) => l[0].at.map((_, i) => l.reduce((s, m) => s + m.at[i], 0) / l.length), feel = (l, w, k) => l.reduce((s, m) => s + (Number(m.f[w][k]) || 0), 0) / l.length;
/** Where it stays: [{ from, to, at, him: { smile, shut }, her: … }], two to four of them, one after the other. */
export const stays = (seen) => {
  if (seen.length < 20) return []; const made = (l) => ({ from: l[0].t, to: l.at(-1).t, at: mean(l), ...Object.fromEntries(WHO.map((w) => [w, { smile: feel(l, w, "smile"), shut: feel(l, w, "shut") }])) }), runs = []; let run = [seen[0]];
  for (const m of seen.slice(1)) { if (far(m.at, mean(run.slice(-12))) < STAY) run.push(m); else { runs.push(run); run = [m]; } } runs.push(run); const out = [];
  for (const l of runs) { if (l.length * STEP < 1.2) continue; const s = made(l), last = out.at(-1); if (last && far(last.at, s.at) < STAY + 1) { last.to = s.to; continue; } if (out.length > 1 && far(out[0].at, s.at) < STAY) break; out.push(s); if (out.length === 4) break; } if (out.length > 1) return out;
  // It never stays, or never goes: the two moments that are most unlike each other.
  let best = [seen[0], seen.at(-1)], most = -1; for (let i = 0; i < seen.length; i += 4) for (let j = i + 25; j < seen.length; j += 4) { const d = far(seen[i].at, seen[j].at); if (d > most + .05) { most = d; best = [seen[i], seen[j]]; } } return best.map((m) => made([m]));
};
const faceOf = ({ smile, shut }, asleep) => (asleep ? ["asleep", 1] : shut > .72 ? ["closed", 1] : smile > .34 ? ["smile", Math.min(1, smile * 1.4)] : ["tender", .8]);
const STAND = { nod: 0, turn: 1, tilt: 2 };
export const sceneFrom = (small, settle = (p) => p) => {
  const first = blankPose(); first.both = { x: 0, z: 0, yaw: 0 }; first.hold = 2; small.pose(first, { WHO }); const laid = settle(mend(first)), all = stays(watch(small.move || (() => {}))), near = laid.links.some((l) => HEADS.test(l.key)), heads = (s) => Math.hypot(...[0, 1, 4, 5].map((i) => s.at[i])) + Math.abs(s.at[3]) + Math.abs(s.at[7]);
  const least = Math.min(...all.map(heads)), poses = (all.length ? all : [null]).map((s, i) => {
    const q = copyPose(laid); if (!s) return q; const next = all[i + 1], apart = near && heads(s) > Math.max(7, least + 4); if (apart) q.links = q.links.filter((l) => !HEADS.test(l.key));
    WHO.forEach((w, k) => { const v = s.at.slice(k * 4, k * 4 + 4); if (!near || apart) { for (const [n, j] of Object.entries(STAND)) q[w].head[n] += v[j]; q[w].chest.lean += v[3]; } const [key, much] = faceOf(s[w], !near && all.every((o) => o[w].shut > .95 && o[w].smile < .2)); q[w].face = { key, much }; });
    const long = s.to - s.from; q.hold = Math.round(Math.min(6, Math.max(.4, long)) * 10) / 10; q.time = Math.round(Math.min(6, Math.max(1.2, next && next.from - s.to > .3 ? next.from - s.to : long < .1 ? 4.5 : 1.8)) * 10) / 10; return q;
  });
  // Two who stand and sway go on swaying.
  if (small.tick && !small.covers) for (const q of poses) { q.act = { key: "sway", size: .3, tempo: 10 }; q.hold = Math.max(q.hold, 5); }
  return { v: 1, name: small.label, words: [], what: "", loop: true, poses: poses.map(mend) };
};
// (Where a scene has its covers over their heads, they go right up.)
export const STARTERS = [...LYING, ...SITTING].map((s) => ({ key: `small-${s.key}`, small: s.key, label: s.label, place: s.place || "bedroom", covers: s.covers ? { up: s.covers.people ? 1 : upOf(s.covers.edge) } : null, wear: s.wear || (s.covers ? ABED : null), view: s.view ? [s.view[0], Math.round(s.view[1] * 125) / 100, s.view[2], s.view[3]] : null, from: s }));
