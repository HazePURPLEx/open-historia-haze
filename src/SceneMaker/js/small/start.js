// The small scenes as scenes to begin from: how the two are laid or sat, and two to four moments of how they move as poses, all of it his to change.
// The poses are read off the two themselves: the small scene is gone through on them, unseen, and wherever they stay a moment they are taken as they are then (move/like.js).
//   STARTERS: [{ key, label, place, covers, wear, view }]   sceneFrom(small, { people, mover, stage }) -> a move { name, words, loop, poses }; its `seen` says when each pose was taken and how near it came
import { LYING } from "./lying.js"; import { SITTING } from "./sitting.js"; import { ABED, WHO, alive, quiet } from "./kit.js"; import { blankPose } from "../move/pose.js"; import { seenNow } from "../move/like.js"; import { upOf } from "../stage/bed-covers.js";
const LONG = 22, STEP = .1, NEAR = .022, STAY = .9;   // (seconds that are looked at, how often; how far a face may stray, in metres, and still be staying, and for how long at least)
const far = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])), mean = (l, f) => l.reduce((s, m) => s + f(m), 0) / l.length;
/** Where they stay: [{ from, to, t }], two to four of them in their order, the first being where the scene begins and the others as unlike as they come. `seen`: [{ t, at }], at: numbers, in metres. */
export const stays = (seen) => {
  if (seen.length < 20) return []; const runs = []; let run = [seen[0]]; for (const m of seen.slice(1)) { const last = run.slice(-8); if (far(m.at, last[0].at.map((_, i) => mean(last, (o) => o.at[i]))) < NEAR) run.push(m); else { runs.push(run); run = [m]; } } runs.push(run);
  const all = runs.filter((l) => (l.length - 1) * STEP >= STAY).map((l) => { const m = l[Math.floor(l.length * .6)]; return { from: l[0].t, to: l.at(-1).t, t: m.t, at: m.at }; }); const out = all.slice(0, 1);
  while (out.length && out.length < 4) { let best = null, most = NEAR * 1.3; for (const s of all) { const d = Math.min(...out.map((o) => far(o.at, s.at))); if (d > most) { most = d; best = s; } } if (!best) break; out.push(best); } if (out.length > 1) return out.sort((a, b) => a.t - b.t);
  // It never stays, or never goes: the two moments that are most unlike each other.
  let two = [seen[0], seen.at(-1)], most = -1; for (let i = 0; i < seen.length; i += 4) for (let j = i + 25; j < seen.length; j += 4) { const d = far(seen[i].at, seen[j].at); if (d > most + 1e-4) { most = d; two = [seen[i], seen[j]]; } } return two.map((m) => ({ from: m.t, to: m.t, t: m.t, at: m.at }));
};
const faceOf = ({ smile, shut }, asleep) => (asleep ? ["asleep", 1] : shut > .66 ? ["closed", 1] : smile > .3 ? ["smile", Math.min(1, smile * 1.4)] : ["tender", .8]);
export const sceneFrom = (small, how) => { const work = sceneSteps(small, how); let step = work.next(); while (!step.done) step = work.next(); return step.value; };
/** The same a step at a time: next() until it is done. Nobody may be drawn or moved between the steps; return() puts them back where it is left early. */
export const sceneSteps = function* (small, { people, mover, stage = {} }) {
  const first = blankPose(); first.both = { x: 0, z: 0, yaw: 0 }; small.pose(first, { WHO }); const laid = JSON.parse(JSON.stringify(mover.pose(first).pose ?? mover.current())), all = { stage, scene: stage.scene, people }, V = people.him.root.position;
  // Gone through just as the small scene shows it (index.js). Seen without the swaying of the two as one, which is put into where they stand instead.
  const go = alive(people, small.move || quiet()), stand = () => { for (const w of WHO) people[w].root.updateMatrixWorld(true); }; go(0); stand(); small.start?.(all); go(1 / 60);
  const place = (w, at) => V.clone().set(...at).applyMatrix4(people[w].bones.head.matrixWorld).toArray(), seen = [], asleep = {}; try {
    for (let t = STEP; t < LONG; t += STEP) { yield; go(t); stand(); seen.push({ t, at: WHO.flatMap((w) => [...place(w, people[w].mouth.lips), ...place(w, people[w].eyes.left), ...place(w, people[w].eyes.right)]), f: Object.fromEntries(WHO.map((w) => { const f = people[w].face; return [w, { smile: f.smile, shut: Math.min(f.blinkL, f.blinkR), looks: Math.abs(f.lookX) + Math.abs(f.lookY) }]; })) }); }
    for (const w of WHO) asleep[w] = seen.every((m) => m.f[w].shut > .9 && m.f[w].smile < .45);
    const chosen = stays(seen), shots = chosen.map((s) => { go(s.t); const bones = seenNow(people); small.tick?.({ ...all, t: s.t, dt: 0 }); const r = people.him.root, sway = { yaw: r.rotation.y, at: V.clone().set(laid.both.x, 0, laid.both.z).applyEuler(r.rotation).add(r.position) }; const near = seen.filter((m) => Math.abs(m.t - s.t) < .5), f = Object.fromEntries(WHO.map((w) => [w, { smile: mean(near, (m) => m.f[w].smile), shut: mean(near, (m) => m.f[w].shut), looks: mean(near, (m) => m.f[w].looks) }])); return { s, bones, sway, f }; });
    small.end?.(all); for (const w of WHO) { people[w].root.rotation.set(0, 0, 0); people[w].root.position.set(0, 0, 0); }
    const off = [], poses = []; for (const [i, { s, bones, sway, f }] of shots.entries()) {
      yield;
      const { pose, off: o } = mover.like(laid, bones), next = shots[i + 1]?.s; off.push(o); if (small.tick) { pose.both.yaw += sway.yaw * 180 / Math.PI; pose.both.x = sway.at.x; pose.both.z = sway.at.z; }
      for (const w of WHO) { const [key, much] = faceOf(f[w], asleep[w]); pose[w].face = { key, much }; }
      pose.hold = Math.round(Math.min(5, Math.max(.6, s.to - s.from)) * 10) / 10; pose.time = Math.round(Math.min(3.5, Math.max(1.4, next ? next.from - s.to : 2)) * 10) / 10; poses.push(pose);
    }
    return Object.defineProperty({ v: 1, name: small.label, words: [], what: "", loop: true, poses }, "seen", { value: shots.map(({ s }, i) => ({ t: s.t, ...off[i] })) });   // (not kept with the move)
  } finally { small.end?.(all); small.forget?.(people); for (const w of WHO) { people[w].root.rotation.set(0, 0, 0); people[w].root.position.set(0, 0, 0); } }
};
export const STARTERS = [...LYING, ...SITTING].map((s) => ({ key: `small-${s.key}`, small: s.key, label: s.label, place: s.place || "bedroom", covers: s.covers ? { up: upOf(s.covers.edge), ...(SITTING.includes(s) && { arms: false }) } : null, wear: s.wear || (s.covers ? ABED : null), view: s.view ? [s.view[0], Math.round(s.view[1] * 125) / 100, s.view[2], s.view[3]] : null, from: s }));
