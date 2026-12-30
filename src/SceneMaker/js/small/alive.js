// The two of them moving together: one leads, the other follows. A scene has a few STATES (how far each neck and upper body has gone from where it was laid) and a score that goes from one to the next. Hips and legs stay where they lie.
//   ...tell({ long, states: { look: { him: { neck: [nod, turn, tilt], body: [lean, turn, side] }, her: … }, … }, score: [[at, state, over, { him: { … }, her: { … } }], …], late: { her: .4 }, slides: [{ who, k: "L", by: [x, y, z] | to: [bone, bone, part] }] })
//   goes into the scene itself: it gives its `move` and `start`. Where a hand lies it stays: on the bed, or on whom it holds, wherever that goes.
// Of each of them, in a beat: smile, shut, kiss (lips), eyes (0: at the other's eyes, 1: at their lips), hold (breath held), grip (hands close), slide (0..1 of the way), laugh, late (seconds after the beat).
import * as THREE from "three";
import { NECK, WHO, X, Y, Z, other } from "./kit.js";
const BACK = ["spine03", "spine02", "spine01"], RAD = Math.PI / 180, AT = [[0, X], [2, Z], [1, Y]], V = () => new THREE.Vector3(), QT = () => new THREE.Quaternion();
/** How a state is put on: the same here as where the states were looked for. */
export const bend = (add, w, { neck = [0, 0, 0], body = [0, 0, 0] }) => { for (const n of BACK) for (const [i, axis] of AT) if (body[i]) add(w, n, axis, body[i] / 3); for (const n of NECK) for (const [i, axis] of AT) if (neck[i]) add(w, n, axis, neck[i] / 4); };
const NONE = { neck: [0, 0, 0], body: [0, 0, 0] }, FACE = { smile: .3, shut: .16, kiss: 0, eyes: 0, hold: 0, grip: 0, slide: 0, laugh: 0, brow: .1 }, KEYS = Object.keys(FACE);
// What a state does to a face unless the beat says otherwise.
const USUAL = { look: { smile: .42 }, brink: { shut: .5, eyes: 1, hold: 1, smile: .12 }, kiss: { shut: .96, kiss: 1, smile: .12, grip: .6 }, kiss2: { shut: .96, kiss: 1, smile: .12, grip: .8 }, brush: { shut: .72, smile: .3 }, rest: {} };
const beats = (score, states, w, late) => score.map(([at, name, over, more = {}]) => { const base = name.split(">")[0], own = more[w] || {}, two = name.split(">"), a = states[two[0]]?.[w] || NONE, b = two[1] ? states[two[1]]?.[w] || NONE : a, k = Number(two[2] ?? 0), mix = (p) => [0, 1, 2].map((i) => (a[p]?.[i] || 0) + ((b[p]?.[i] || 0) - (a[p]?.[i] || 0)) * k); return { at: at + (own.late ?? late), over: own.over ?? over, v: [...mix("neck"), ...mix("body"), ...KEYS.map((f) => own[f] ?? more.both?.[f] ?? USUAL[more.as || (two[1] ? "brink" : base)]?.[f] ?? FACE[f])] }; }).sort((p, q) => p.at - q.at);
const ease = (u) => { const x = u < 0 ? 0 : u > 1 ? 1 : u; return x * x * (3 - 2 * x); };
// Every beat goes on from wherever the one before had come to, so nothing jumps, however close together they are.
const now = (list, t, long) => { const n = list.length, b0 = list[0]; let v = null; const T = ((t % long) + long) % long; for (let c = -1; c <= 0; c += 1) for (const b of list) { const at = b.at + c * long; if (at > T) break; const u = ease((T - at) / b.over); v = v ? v.map((x, i) => x + (b.v[i] - x) * u) : [...b.v]; } return v || (n ? b0.v : []); };
const hands = (people) => { // where each hand lies, and on what
  const all = [], p = V(), q = V(), d = V(), e = V(), ON = ["head", "neck02", "spine01", "spine02", "spine04", "root", ...["L", "R"].flatMap((s) => [`upperarm01.${s}`, `lowerarm01.${s}`, `wrist.${s}`])];
  for (const w of WHO) for (const k of ["L", "R"]) {
    const P = people[w], wrist = P.bones[`wrist.${k}`], you = people[other(w)]; p.setFromMatrixPosition(wrist.matrixWorld); let on = null, near = .17; for (const n of ON) { const b = you.bones[n], r = you.rest[n]; if (!b || !r) continue; q.setFromMatrixPosition(b.matrixWorld); e.set(r.tail[0] - r.head[0], r.tail[1] - r.head[1], r.tail[2] - r.head[2]).applyMatrix4(b.matrixWorld); d.copy(e).sub(q); const u = Math.min(1, Math.max(0, p.clone().sub(q).dot(d) / (d.lengthSq() || 1))), far = q.addScaledVector(d, u).distanceTo(p) - (n === "head" ? .07 : (you.radii[n] || .05)); if (far < near) { near = far; on = b; } }
    const r = P.rest, at = (n) => V().set(...r[n].head), hand = at(`finger3-1.${k}`).sub(at(`wrist.${k}`)).normalize(), palm = at(`finger2-1.${k}`).sub(at(`wrist.${k}`)).cross(at(`finger5-1.${k}`).sub(at(`wrist.${k}`))).normalize(); if ((k === "L" ? -palm.x : palm.x) - palm.y < 0) palm.negate();
    const m = on ? on.matrixWorld.clone().invert().multiply(wrist.matrixWorld) : wrist.matrixWorld.clone(); all.push({ w, k, on, m, curl: hand.clone().cross(palm).normalize(), close: at(`finger2-1.${k}`).sub(at(`finger5-1.${k}`)).cross(hand).normalize(), chain: ["upperarm01", "lowerarm01", "wrist"].map((n) => P.bones[`${n}.${k}`]) });
  } return all;
};
const S = V(), E = V(), W = V(), T = V(), A = V(), B = V(), N = V(), G = new THREE.Matrix4(), q1 = QT(), q2 = QT(), q3 = QT(), sc = V();
const turnWorld = (bone, r) => { bone.parent.getWorldQuaternion(q2); q3.copy(q2).invert().multiply(r).multiply(q2); bone.quaternion.premultiply(q3); bone.updateMatrixWorld(true); };
// The arm goes to where its hand lies: the elbow opens or closes, then the upper arm turns, then the hand is laid as it was.
const reach = (h, by) => {
  const [up, low, wrist] = h.chain; if (h.on) G.multiplyMatrices(h.on.matrixWorld, h.m); else G.copy(h.m); G.decompose(T, q1, sc); const lay = q1.clone(); if (by) T.add(by);
  S.setFromMatrixPosition(up.matrixWorld); E.setFromMatrixPosition(low.matrixWorld); W.setFromMatrixPosition(wrist.matrixWorld); const a = S.distanceTo(E), b = E.distanceTo(W), want = Math.min(S.distanceTo(T), (a + b) * .995); A.copy(S).sub(E); B.copy(W).sub(E); N.crossVectors(A, B); if (N.lengthSq() < 1e-9) return; N.normalize();
  const is = A.angleTo(B), be = Math.acos(Math.min(1, Math.max(-1, (a * a + b * b - want * want) / (2 * a * b)))); turnWorld(low, q1.setFromAxisAngle(N, be - is)); W.setFromMatrixPosition(wrist.matrixWorld); A.copy(W).sub(S).normalize(); B.copy(T).sub(S).normalize(); turnWorld(up, q1.setFromUnitVectors(A, B));
  wrist.parent.getWorldQuaternion(q2); wrist.quaternion.copy(q2.invert().multiply(lay)); wrist.updateMatrixWorld(true);
};
const mid = (p, w, o) => { p[w].eyeL.getWorldPosition(o); p[w].eyeR.getWorldPosition(A); return o.add(A).multiplyScalar(.5); }, seen = V(), from = V();
export const tell = ({ long, states = {}, score, late = {}, slides = [], breathe = 1, then = null, each = null, done = null }) => {
  const list = Object.fromEntries(WHO.map((w) => [w, beats(score, states, w, late[w] || 0)])), I = Object.fromEntries(KEYS.map((k, i) => [k, i + 6])); let people = null, all = null;
  const start = (o) => { people = o.people; for (const w of WHO) people[w].root.updateMatrixWorld(true); all = hands(people); for (const h of all) { const s = slides.find((x) => x.who === h.w && x.k === h.k); h.slide = null; if (!s) continue; if (s.on === null) { h.on = null; h.m = h.chain[2].matrixWorld.clone(); } h.slide = s.by ? V().set(...s.by) : null; if (s.to) { const you = people[other(h.w)].bones; h.slide = V().setFromMatrixPosition(you[s.to[1]].matrixWorld).sub(V().setFromMatrixPosition(you[s.to[0]].matrixWorld)).multiplyScalar(s.to[2]); } } then?.(o); };
  const move = ({ t, add, face, breath }) => {
    const v = Object.fromEntries(WHO.map((w) => [w, now(list[w], t, long)])), laid = t === 0; if (laid) people = all = null;
    for (const w of WHO) { const o = v[w], a = w === "him" ? 0 : 1.7, hold = o[I.hold], air = (breath[w] * .8 * (1 - hold) + hold * 1.1) * breathe, laugh = o[I.laugh] * (Math.sin(t * 17 + a) * .5 + Math.sin(t * 11.3 + a) * .5) * (.6 + .4 * Math.sin(t * 1.9 + a)), free = 1 - o[I.kiss], drift = [Math.sin(t * .47 + a) * .9, Math.sin(t * .33 + a * 2) * 1.1, Math.sin(t * .39 + a * 3) * .9];
      if (!laid) bend(add, w, { neck: [0, 1, 2].map((i) => o[i] + free * drift[i] + (i ? 0 : air * 1.1 + laugh * .9)), body: [o[3] - air * 1.1 + laugh * .8, o[4], o[5]] });
      const k = o[I.kiss], beat = .5 + .5 * Math.sin(t * 1.45 + a), said = { open: k * (.05 + .1 * beat) + o[I.laugh] * .28, round: k * (.24 + .16 * (1 - beat)), press: k * .3 * (1 - beat), smile: Math.min(1, o[I.smile] + o[I.laugh] * .35), browUp: o[I.brow] + (1 - o[I.shut]) * .05, shut: Math.max(o[I.shut], o[I.laugh] * .5) }; face(w, said); }
    if (!people || laid) return;
    for (const w of WHO) people[w].root.updateMatrixWorld(true);
    for (const h of all) { const o = v[h.w], s = o[I.slide], g = o[I.grip]; reach(h, h.slide && s ? N.copy(h.slide).multiplyScalar(s).clone() : null); if (h.on) for (const f of [2, 3, 4, 5]) { people[h.w].bones[`finger${f}-1.${h.k}`]?.quaternion.multiply(q1.setFromAxisAngle(h.close, (3.5 - f) * 4.5 * RAD)); for (const [j, c, soft] of [[1, 5, 1], [2, 13, 5], [3, 8, 4]]) people[h.w].bones[`finger${f}-${j}.${h.k}`]?.quaternion.multiply(q1.setFromAxisAngle(h.curl, (g * c + soft) * RAD)); } }   // (a hand that lies on somebody is a closed, soft one)
    each?.(Object.fromEntries(WHO.map((w) => [w, Object.fromEntries(KEYS.map((k) => [k, v[w][I[k]]]))])));
    for (const w of WHO) { const y = other(w), b = people[w].bones.head; G.copy(b.matrixWorld).invert(); mid(people, y, seen); T.set(...people[y].mouth.lips).applyMatrix4(people[y].bones.head.matrixWorld); seen.lerp(T, Math.min(1, Math.max(0, v[w][I.eyes]))).applyMatrix4(G); mid(people, w, from).applyMatrix4(G); seen.sub(from); people[w].setFace({ lookX: Math.min(1.25, Math.max(-1.25, Math.atan2(seen.x, Math.max(.02, seen.z)) / .5)), lookY: Math.min(1.1, Math.max(-1.1, Math.atan2(seen.y, Math.hypot(seen.x, seen.z)) / .38)) }); }
  };
  // Once these two are gone: a scene is there as long as the page is, and would hold on to the last two it was shown with, and to all their pictures. (Where it is shown with two others by now, it is theirs.)
  const forget = (whose) => { if (whose !== people) return; people = all = null; done?.(); };
  return { move, start, forget };
};
