// Sitting and standing together, dressed. Each as in lying.js, without covers (or with them up to their chests).
import { MADE } from "../move/made.js"; import { copyPose } from "../move/pose.js";
import { REST, WHO, X, Y, Z, hands, kissing, legs, lie, link, round, soft } from "./kit.js";
// One pose of a finished start, stood at x, z and turned by `yaw`.
const from = (key, i, both = {}, more) => (p) => { Object.assign(p, copyPose(MADE[key].poses[i])); Object.assign(p.both, both); p.act = null; more?.(p); };
const nearer = (p, w, x) => { for (const k of ["hips", "footL", "footR"]) p[w][k].x += x; };
// Sitting on the edge of something, feet on the floor, turned by `yaw`; `to`: how the chest goes on turning.
const sit = (p, w, x, z, yaw, to, lean = 4) => { Object.assign(p[w].hips, { x, z, up: 0, yaw, lean: -2, tilt: 0, roll: 0 }); Object.assign(p[w].chest, { turn: to, lean, side: 0 }); Object.assign(p[w].head, { turn: 0, nod: 0, tilt: 0, look: "lips" }); legs(p, w, x + Math.sin(yaw * Math.PI / 180) * .42, z, .5, .06, 0, { knee: 0 }); };
const hand = (key, who, part, side, more = {}) => link(key, who, part, { side, ...more });
// Leaning in and out from the waist as well as the neck, for two who are upright.
const leaning = (rows, by, back, lead = "him") => { const kiss = kissing(lead, { rows, by }); return (m) => { const away = 1 - round(rows, m.t)[0]; for (const w of WHO) for (const b of ["spine02", "spine01"]) m.add(w, b, X, -away * back[w === "him" ? 0 : 1]); kiss(m); }; };
// The two of them as one, swaying over their feet about x, z and turning a little.
const swayed = (x, z, size, turn, pace) => ({ people, t }) => { const a = Math.sin(t * pace), lean = a * size, y = Math.sin(t * pace * .5) * turn; for (const w of WHO) { const r = people[w].root; r.rotation.set(0, y, lean, "ZYX"); r.position.set(x, 0, z).sub(P.set(x, 0, z).applyEuler(r.rotation)); } };
const P = X.clone(), stay = (x, z) => ({ start: ({ people }) => { still = people; }, end: () => { for (const w of WHO) { still?.[w].root.rotation.set(0, 0, 0); still?.[w].root.position.set(0, 0, 0); } still = null; } }); let still = null;
// Talking in turns: [seconds, him talking, her talking, him laughing, her laughing, how far in they lean].
const TALK = [[4.2, 1, 0, .1, .2, 0], [2.6, .3, 0, .6, 1, .6], [3.8, 0, 1, .3, .1, .3], [2.8, 0, .2, 1, .7, 1], [3.2, .8, 0, .2, .3, .2]];
const talking = ({ t, add, neck, face, breath }) => { const [him, her, lh, lw, near] = round(TALK, t, 1.1); for (const [w, talk, laugh, k] of [["him", him, lh, 0], ["her", her, lw, 2.1]]) { const s = Math.abs(Math.sin(t * 5.1 + k)) * (.45 + .55 * Math.sin(t * 2.3 + k) ** 2), ha = .5 + .5 * Math.sin(t * 11 + k); add(w, "spine01", X, near * 3 - laugh * 3 + laugh * ha * .5); neck(w, X, breath[w] * .8 + talk * Math.sin(t * 2.1 + k) * 2.6 - laugh * 6 + laugh * ha * 1.2); neck(w, Z, Math.sin(t * .6 + k) * 3 + laugh * 4); neck(w, Y, talk * Math.sin(t * 1.1 + k) * 3); face(w, { smile: .35 + .6 * laugh - .15 * talk, open: Math.max(talk * s * .4, laugh * (.22 + .1 * ha)), wide: Math.max(laugh * .3, talk * .15 * Math.sin(t * 3.7 + k) ** 2), round: talk * .3 * Math.max(0, Math.sin(t * 2.9 + k)), browUp: .1 + talk * .25 * Math.sin(t * 1.3 + k) ** 2, shut: .1 + .35 * laugh }); } };
// Held close with nothing said: eyes shut or nearly, heads settling.
const resting = ({ him = {}, her = {}, much = 1 } = {}) => ({ t, neck, face, breath }) => { for (const [w, f, k] of [["him", him, 0], ["her", her, 2]]) { const a = Math.sin(t * .42 + k), b = Math.sin(t * .31 + k * 1.7), peep = f.peep ? soft((Math.sin(t * .4 + k) - .1) / .6) : 0; neck(w, X, breath[w] * .7 + a * 1.6 * much); neck(w, Z, b * 1.5 * much); face(w, { smile: (f.smile ?? .4) + .12 * b, shut: 1 - peep * .8 }); } };
export const SITTING = [
  { key: "edge", label: "On the edge of the bed", place: "bedroom", view: [[0, 1.26, -.62], 1.5, 14, 5],
    pose: (p) => { sit(p, "him", -.25, -.72, 34, 26); sit(p, "her", .25, -.72, -34, -26); p.links = [link("kiss", "him", null, { style: "slow", tilt: 1 }), hand("cheek", "him", "handR", "L", { at: [-1, .4] }), hand("back", "him", "handL", "R"), hand("chest", "her", "handR", "L"), hand("arm", "her", "handL", "R")]; },
    move: leaning([[5, 1, 0, 0, 0], [3.2, 0, .4, 0, .7], [3.8, 1, .6, 0, 0], [2.6, .3, -.4, 0, .9], [4.2, 1, -.2, 0, .1]], [9, 7], [2.5, 2]) },
  { key: "wall", label: "By the curtain", place: "bedroom", view: [[1.98, 1.58, -2.2], 1.4, 74, 3],
    pose: from("kiss", 2, { x: 1.98, z: -2.18, yaw: 90 }, (p) => { p.links = [link("kiss", "him", null, { style: "slow", tilt: 1 }), hand("waist", "him", "handR", "L"), hand("back", "him", "handL"), hand("neck", "her", "handL", "", { at: [.2, 0] }), hand("neck", "her", "handR", "", { at: [-.2, 0] })]; }),
    move: leaning([[5.4, 1, 0, 0, 0], [3, 0, .5, 0, .8], [4.4, 1, .7, 0, 0], [2.8, .2, -.4, 0, 1], [4, 1, -.3, 0, 0]], [9, 9], [2, 1.5]) },
  { key: "lap", label: "Under the covers together", place: "bedroom", view: [[-.03, 1.12, -2.0], 1.5, 14, 9], covers: { edge: -1.88 }, wear: { him: {}, her: {} },
    pose: (p) => { lie(p, "him", { x: -.21, z: -1.78, lean: -46 }, { lean: 14 }, { nod: 24, tilt: 0, turn: 8, look: "ahead" }); lie(p, "her", { x: .17, z: -1.78, lean: -46, roll: -10 }, { lean: 12, side: 0 }, { nod: 8, look: "ahead" }); legs(p, "him", -.26, -1.78, .84, .08); legs(p, "her", .12, -1.78, .80, .06); hands(p, "him", { ...REST, out: .1 }); hands(p, "her", { ...REST, out: .1 }); p.links = [link("headshoulder", "her", null, { side: "L" }), hand("chest", "her", "handL", "L")]; },
    move: resting({ him: { peep: true, smile: .45 }, her: { peep: true, smile: .4 } }) },
  { key: "sofa", label: "Talking on the sofa", place: "living", view: [[.05, 1.1, -1.5], 2.1, -20, 5], pose: from("talk", 0, {}, (p) => { nearer(p, "him", .07); nearer(p, "her", -.17); p.him.handL.up = -.24; }), move: talking },
  { key: "dance", label: "A slow dance", place: "living", view: [[-.03, 1.46, -.34], 1.8, -20, 4],
    pose: from("hug", 1, { x: 0, z: -.35, yaw: 38 }, (p) => { p.links = [...p.links.filter((l) => !l.part), hand("back", "him", "handR", "", { at: [-.5, 0] }), hand("waist", "her", "handL", "R", { at: [1, 0] }), hand("hold", "him", "handL", "R", { style: "dance", mid: [.0, -.02, -.62] })]; }), move: resting({ him: { smile: .4, peep: true }, her: { smile: .4 }, much: .7 }), ...stay(), tick: swayed(0, -.35, .024, .14, .9) },
  { key: "first-kiss", label: "A first kiss", place: "living", view: [[0, 1.57, .0], 1.35, 8, 3], pose: from("kiss", 1, { x: 0, z: 0, yaw: 0 }),
    move: leaning([[2.6, 0, 0, 0, .7], [2.4, .72, .3, 0, .35], [1.7, .66, .3, 0, .6], [5.2, 1, .4, 0, 0], [1.8, .6, .2, 0, .5], [2.6, 0, 0, 0, 1]], [10, 12], [3.4, 3.4]) },
  { key: "hug", label: "A long hug", place: "living", view: [[0, 1.5, .1], 1.5, -58, 4], pose: from("hug", 1, { x: 0, z: 0, yaw: 0 }, (p) => { p.links = p.links.filter((l) => l.who === "him" || !l.part); p.links.push(hand("waist", "her", "handL", "R", { at: [1, 0] }), hand("neck", "her", "handR", "")); }), move: resting({ him: { smile: .25 }, her: { smile: .45 } }), ...stay(), tick: swayed(0, .05, .014, .05, .7) },
];
