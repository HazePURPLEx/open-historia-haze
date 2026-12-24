// In bed, under the covers. Each: { key, label, place, pose(p), move, covers: { edge }, wear, view: [point, how far, yaw, pitch] }.
import * as THREE from "three";
import { PROP, REST, X, Y, Z, hands, kissing, legs, lie, link, other, quiet, round, soft } from "./kit.js";
const above = (top) => (p) => {
  const low = other(top), x = -.36, z = -1.42; lie(p, low, { x, z }, {}, { nod: 16 }); legs(p, low, x, z, .86, .10, 0); for (const [f, k] of [["footL", 16], ["footR", -16]]) p[low][f].turn = k; lie(p, top, { x, z: z + .03, up: .03, yaw: 180, lean: 86 }, { lean: -12 }, { nod: -8 }); legs(p, top, x, z, .92, -.05, .02, { lift: 72, knee: 0, turn: 0 }); hands(p, top, PROP); hands(p, low, { ...REST, out: .3, up: -.6, fwd: .3, elbow: 20, turn: 0 });
  p.links = [link("kiss", top, null, { style: "slow", tilt: 1 }), ...(top === "him" ? [link("neck", low, "handL", { at: [.2, 0] }), link("neck", low, "handR", { at: [-.25, 0] })] : [link("shoulder", low, "handL", { side: "R" }), link("shoulder", low, "handR", { side: "L" })])];
};
// On their sides, face to face, on the pillow on the left: he turned to +x, she to -x. Their arms go down along them, but for the hands that are joined to something.
const DOWN = { out: .10, up: -.60, fwd: .30, elbow: 10, turn: 0 }, ALONG = { out: 0, up: -.80, fwd: .22, elbow: 0, turn: 0 }, ARMDOWN = { out: -.10, up: -.78, fwd: .34, elbow: -30, turn: 0 };
const facing = (links, { gap = .36, nod = [6, -4], top = ALONG } = {}) => (p) => {
  const z = -1.42, x = -.40; lie(p, "him", { x: x - gap / 2, z, roll: 80 }, { lean: 4 }, { nod: nod[0] }); lie(p, "her", { x: x + gap / 2, z: z + .02, roll: -80 }, { lean: 4 }, { nod: nod[1] }); legs(p, "him", x - gap / 2 + .02, z, .84, .02, .02); legs(p, "her", x + gap / 2 - .02, z, .80, .02, .02);
  hands(p, "him", REST, { handL: DOWN, handR: top }); hands(p, "her", REST, { handR: DOWN, handL: top }); p.links = links;
};
// Both turned to -x, he behind her, his arm over her and his hand on her shoulder.
const behind = (p) => {
  const z = -1.42, x = -.46; lie(p, "her", { x, z: z + .04, roll: -80 }, { lean: 8 }, { nod: 6 }); lie(p, "him", { x: x + .26, z, roll: -78 }, { lean: 6 }, { nod: 10, turn: -8 }); legs(p, "her", x - .02, z, .82, .02, .02); legs(p, "him", x + .26, z, .86, .02, .02);
  hands(p, "her", REST, { handR: { ...DOWN, up: -.8, fwd: .15 }, handL: ARMDOWN }); hands(p, "him", REST, { handR: { out: .1, up: -.85, fwd: .1 }, handL: { out: -.2, up: 0, fwd: .6, elbow: 20 } }); p.links = [link("shoulder", "him", "handL", { side: "L" })];
};
// He on his back, her head on his shoulder and her hand on his chest.
const chest = ({ turn = 16, nod = 20, her = {} } = {}) => (p) => {
  const z = -1.40, x = -.50; lie(p, "him", { x, z }, {}, { nod, turn }); lie(p, "her", { x: x + .31, z: z + .04, roll: -72 }, { lean: 6, side: 6 }, { nod: 4, ...her }); legs(p, "him", x, z, .88, .10); legs(p, "her", x + .27, z + .02, .80, .02, .04);
  hands(p, "him", { ...REST, out: .25, up: -.88, fwd: .06, elbow: 0 }); hands(p, "her", REST, { handR: { out: .1, up: -.8, fwd: .1 } }); p.links = [link("headshoulder", "her", null, { side: "L" }), link("chest", "her", "handL", { side: "R", at: [.5, 0] }), link("back", "him", "handL")];
};
// She more on her front than on her side, her face to -x; he on his side behind her, close enough to kiss her shoulder.
const shoulder = (p) => {
  const z = -1.42, x = -.46; lie(p, "her", { x, z, roll: -118 }, { lean: 4 }, { turn: 34, nod: 4 }); lie(p, "him", { x: x + .27, z: z + .13, roll: -76 }, { lean: 6, side: 8 }, { nod: 16 }); legs(p, "her", x, z, .84, .03, .02); legs(p, "him", x + .27, z + .13, .80, .02, .02);
  hands(p, "her", REST, { handL: ARMDOWN, handR: { out: .1, up: -.8, fwd: .05 } }); hands(p, "him", REST, { handR: { out: .1, up: -.8, fwd: .1 }, handL: ALONG }); p.links = [];
};
// She on her front, her face to -x; he lies on her back, his face by hers. `hand`: his over hers on the pillow.
const back = ({ hand = false, him = {} } = {}) => (p) => {
  const z = -1.42, x = -.42; lie(p, "her", { x, z, roll: -160 }, { lean: -4 }, { turn: 66, nod: 0 }); legs(p, "her", x, z, .84, -.05, .02, { lift: 60, knee: 0, turn: 0 }); lie(p, "him", { x: x + .06, z: z + .04, up: .10, yaw: 180, lean: 84 }, { lean: -4 }, { nod: 0, turn: 44, ...him }); legs(p, "him", x, z, .92, -.06, .02, { lift: 72, knee: 0, turn: 0 });
  const low = { out: .30, up: -.55, fwd: .35, elbow: 0 }; hands(p, "her", REST, { handL: hand ? { out: .34, up: .16, fwd: .36, elbow: -20 } : ARMDOWN, handR: { out: .2, up: -.8, fwd: .05 } }); hands(p, "him", REST, { handL: hand ? { out: .2, up: .38, fwd: .27, elbow: 40 } : low, handR: low }); p.links = [link("kisscheek", "him", null, { side: "L" })];
};
const nape = (p) => { shoulder(p); Object.assign(p.her.hips, { roll: -140 }); Object.assign(p.her.head, { turn: 50 }); Object.assign(p.him.chest, { side: -20, lean: 8 }); Object.assign(p.him.hips, { x: -.17, z: -1.38, roll: -88 }); Object.assign(p.him.handR, { out: .2, up: -.1, fwd: .3 }); p.links = [link("kisscheek", "him", null, { side: "L" })]; };
const tight = (p) => { above("him")(p); Object.assign(p.him.hips, { x: -.31 }); Object.assign(p.him.head, { turn: 6 }); Object.assign(p.her.head, { turn: -22, nod: 8 }); Object.assign(p.him.handL, { out: .34, up: -.35, fwd: .45, elbow: 0 }); p.links = [link("cheeks", "him", null, { side: "L", give: .9 }), link("neck", "her", "handL"), link("back", "her", "handR", { at: [.6, 0] })]; };
// The one above bends to the side of the other's neck, the other's head turned away from it. `s`: 1 turned to +x, -1 to -x.
const necks = (top, s) => (p) => { const low = other(top); above(top)(p); Object.assign(p[top].hips, { x: -.36 - s * .03, z: -1.36 }); Object.assign(p[top].chest, { lean: 0 }); Object.assign(p[top].head, { turn: -s * 14, nod: 0 }); Object.assign(p[low].head, { turn: s * 40, tilt: 0, nod: 4 }); Object.assign(p[top][s > 0 ? "handR" : "handL"], { out: .30, up: -.50, fwd: .38, elbow: 0 }); Object.assign(p[low][s > 0 ? "handL" : "handR"], { out: .14, up: -.86, fwd: .04, elbow: 0 }); p.links = [link("kisscheek", top, null, { side: s > 0 ? "R" : "L", give: 1 }), link("neck", low, s > 0 ? "handR" : "handL")]; };
// ── how they move ──
const lips = (k) => ({ round: k * .42, press: k * .25 }), shutFor = (k) => .14 + soft(k * 1.4) * .86;
// He bends to her now and then, a kiss, and back to look at her; she smiles and closes her eyes at it. `by`: how far his neck goes, forward and sideways.
const kissNow = ({ by = [12, 0], her = [3, 0] } = {}) => ({ t, neck, face, breath }) => {
  const [k, s] = round([[3.4, 0, .3], [2.4, 1, .6], [1.6, .55, .8], [1.8, 1, .8], [5.2, 0, 1], [4.2, .1, .4]], t, 1.6), a = Math.sin(t * .37), b = Math.sin(t * .29 + 2), touch = soft((k - .6) / .4);
  neck("him", X, k * by[0] + breath.him * .7 + a * 1.2); neck("him", Z, k * by[1] + b * 1.4); neck("her", X, -s * her[0] + breath.her * .7 + b * 1.2); neck("her", Z, k * her[1] + a * 1.6);
  face("him", { ...lips(touch), smile: (1 - touch) * (.2 + .3 * s), shut: shutFor(k * .8) }); face("her", { smile: .25 + .5 * s, shut: Math.max(.14, soft(k * 1.2 - .1) * .95), browUp: .1 + .1 * s });
};
// Talking low, in turns, a word now and then; the other listens and smiles.
const talk = ({ t, neck, face, breath }) => {
  const [him, her, near] = round([[4.2, 1, 0, 0], [1.4, 0, 0, .4], [3.8, 0, 1, .6], [1.8, 0, 0, 1], [3.0, 1, 0, .5], [3.8, 0, 0, 1]], t, .9), a = Math.sin(t * .37), b = Math.sin(t * .29 + 2), word = (p) => Math.max(0, Math.sin(t * 8.3 + p) * .6 + Math.sin(t * 5.1 + p * 2) * .5) * (.55 + .45 * Math.sin(t * 1.7 + p));
  neck("him", X, near * 4 + him * Math.sin(t * 2.3) * 1.2 + breath.him * .7); neck("him", Y, near * 5 + a * 2); neck("him", Z, b * 1.6); neck("her", X, -her * 3 - near * 2 + her * Math.sin(t * 2.6) * 1.2 + breath.her * .7); neck("her", Y, a * 1.5); neck("her", Z, b * 1.4);
  face("him", { open: him * word(0) * .34, round: him * (.5 + .5 * Math.sin(t * 3.1)) * .2, smile: .22 + .35 * (1 - him) * near, browUp: .1 + him * .15, shut: .16 + near * .1 }); face("her", { open: her * word(2) * .32, round: her * (.5 + .5 * Math.sin(t * 2.7 + 1)) * .2, smile: .3 + .35 * him, browUp: .1 + her * .15, shut: .16 });
};
// Foreheads together: eyes closing and opening, a slow brush of noses.
const brows = ({ t, neck, face, breath }) => {
  const [him, her, s, n] = round([[3.6, 1, 1, .2, 0], [2.6, 0, 1, .4, .6], [3.4, 0, 0, .9, -.4], [2.8, 1, 0, .6, 0], [3.4, 1, 1, .5, .8], [3.2, 0, 0, 1, 0]], t, 1.4), a = Math.sin(t * .41);
  neck("him", X, breath.him * .5 - Math.abs(n) * 1.2); neck("her", X, breath.her * .5 - Math.abs(n) * 1.2); neck("him", Y, n * 3); neck("her", Y, -n * 3); neck("him", Z, a * 1.4 + n * 2); neck("her", Z, -a * 1.4 + n * 2);
  face("him", { smile: .16 + .4 * s, shut: .15 + .85 * him }); face("her", { smile: .2 + .45 * s, shut: .15 + .85 * her });
};
// Fingers together, a thumb going slowly to and fro over the other's hand.
const thumb = ({ t, add, neck, face, breath }) => {
  const [go, s] = round([[7.5, 1, .4], [3.0, 0, .9], [6.0, 1, .7], [2.5, 0, .3]], t, 1.6), u = go * Math.sin(t * 1.7), a = Math.sin(t * .37), b = Math.sin(t * .29 + 2);
  add("him", "finger1-1.L", X, u * 9); add("him", "finger1-2.L", X, u * 7); add("him", "finger1-1.L", Z, u * 8); for (const f of [2, 3, 4, 5]) { add("him", `finger${f}-1.L`, X, a * 1.5); add("her", `finger${f}-1.R`, X, b * 2 + (1 - go) * 3); }
  neck("him", X, a * 1.6 + breath.him * .6); neck("her", X, b * 1.6 + breath.her * .6); face("him", { smile: .2 + .3 * s, shut: .28 }); face("her", { smile: .25 + .35 * s, shut: .28 + .3 * (1 - s) });
};
// Kissing the other's cheek or neck, then coming up to look, and down again. `at`: how the one's neck goes from where it was laid to the kiss (forward, turned, sideways, and the chest's part in it), `off`: to the look. `low`: how the
// other's head answers it. Found by trying which turns bring the lips to the skin.
const DOWNUP = [[3.6, 1, .5], [1.4, .72, .7], [3.0, 1, .8], [3.8, 0, 1], [2.6, 1, .4], [4.4, .08, .7]];
const kissSkin = (up, at, { off = [-14, 0, 0, 0], low = [2, 3, 2], rows = DOWNUP, eyes = [.55, .95], flow = 1.7, lift = 0 } = {}) => ({ t, add, neck, face, breath }) => {
  const you = other(up), [k, s] = round(rows, t, flow), a = Math.sin(t * .37), b = Math.sin(t * .29 + 2), touch = soft((k - .7) / .3), free = 1 - touch, go = (i) => off[i] + (at[i] - off[i]) * k;
  add(up, "spine01", X, go(3)); neck(up, X, go(0) - lift * 4 * k * (1 - k) + free * (a * 1.6 + breath[up] * .6)); neck(up, Z, go(2) + free * b * 1.6); neck(up, Y, go(1) + free * a * 1.5);
  neck(you, X, breath[you] * .4 - free * low[0] + b * .5); neck(you, Z, free * low[2] + a * .5); neck(you, Y, free * low[1] + b * .6);
  face(up, { ...lips(touch), smile: free * (.2 + .35 * s), shut: Math.max(.16, touch * .9) }); face(you, { smile: .3 + .3 * s, shut: eyes[0] * free * .6 + eyes[1] * touch, browUp: .1 + .08 * touch });
};
// ── the covers over their heads ── Both on their backs, faces to each other, their hair out at the top. The covers know no heads, so what they lie on there is told as rounds: [name, from, to, how thick], for each of them.
const hidden = (p) => { for (const [w, x, to, z] of [["him", -.58, 1, -1.43], ["her", -.17, -1, -1.50]]) { lie(p, w, { x, z }, {}, { nod: 10, turn: to * 38 }); legs(p, w, x, z, .86, .07); hands(p, w, { ...REST, out: .12, up: -.92, fwd: .06, elbow: 0 }); } p.links = []; };
const shape = (x, s) => { const rows = [["spine01", [x, .73, -2.06], [x + s * .01, .76, -2.17], .128], ["spine02", [x, .68, -1.90], [x, .71, -2.02], .085], ["shoulder01.L", [x - .19, .68, -1.86], [x + .19, .68, -1.86], .09], ["spine03", [x - .09, .73, -1.84], [x - .08, .72, -1.55], .17], ["spine04", [x + .09, .73, -1.84], [x + .08, .72, -1.55], .17], ["root", [x - .13, .74, -1.44], [x + .13, .74, -1.44], .18], ...[[-1, "L"], [1, "R"]].flatMap(([k, n]) => [[`upperarm01.${n}`, [x + k * .23, .67, -1.82], [x + k * .27, .65, -1.38], .075], [`upperleg01.${n}`, [x + k * .09, .73, -1.38], [x + k * .07, .65, -.95], .11], [`lowerleg01.${n}`, [x + k * .07, .63, -.95], [x + k * .07, .61, -.55], .07]])], q = { bones: {}, rest: {}, radii: {}, from: {} }; for (const [n, a, b, r] of rows) { const o = q.bones[n] = new THREE.Object3D(); o.position.set(...a); o.updateMatrixWorld(true); q.from[n] = a; q.rest[n] = { head: a, tail: b }; q.radii[n] = r; } return q; };
const UNDER = [shape(-.58, 1), shape(-.17, -1)];
const stir = ({ t }) => UNDER.forEach((q, i) => { const [go] = round([[2.6, 0], [2.8, 1], [3.4, .2], [3.6, .9], [4.6, 0]], t + i * .5, 1.2), w = i ? -1 : 1, put = (n, x, y, z) => { const a = q.from[n], o = q.bones[n]; o.position.set(a[0] + x, a[1] + y, a[2] + z); o.updateMatrixWorld(true); }, a = Math.sin(t * 1.3 + i * 2), b = Math.sin(t * 3.1 + i); put("spine01", w * go * (.018 + .010 * a), go * (.014 + .012 * b), go * .012 * a); put("spine02", w * go * .010, go * .008 * b, 0); put("shoulder01.L", 0, go * .010 * b + .003 * a, 0); });
export const LYING = [
  { key: "above-him", label: "Close, him above", place: "bedroom", pose: above("him"), move: kissing("him"), covers: { edge: -1.79 }, view: [[-.34, .86, -1.90], 1.55, 92, 13] },
  { key: "above-her", label: "Close, her above", place: "bedroom", pose: above("her"), move: kissing("her"), covers: { edge: -1.79 }, view: [[-.34, .84, -1.92], 1.5, 92, 13] },
  { key: "facing", label: "Face to face", place: "bedroom", pose: facing([link("kiss", "him", null, { style: "slow", tilt: .4 }), link("waist", "him", "handR", { side: "L" }), link("cheek", "her", "handL", { side: "R" })]), move: kissing("him", { by: [9, 9], rows: [[4.4, 1, 0, 0, 0], [4.6, 0, .3, 0, .7], [2.2, .35, .1, 0, .6], [3.6, 1, .4, 0, 0], [5.2, 0, -.3, 0, 1]] }), covers: { edge: -1.83 }, view: [[-.38, .72, -1.97], 1.4, 0, 58] },
  { key: "behind", label: "He holds her from behind", place: "bedroom", pose: behind, move: kissNow({ by: [9, 0], her: [4, 2] }), covers: { edge: -1.77 }, view: [[-.44, .76, -1.97], 1.4, -50, 48] },
  { key: "chest", label: "Her head on his shoulder", place: "bedroom", pose: chest(), move: talk, covers: { edge: -1.74 }, view: [[-.38, .72, -1.95], 1.35, -10, 60] },
  { key: "asleep", label: "Asleep", place: "bedroom", pose: chest({ turn: 26, nod: 24, her: { nod: 12 } }), move: quiet({ asleep: true }), covers: { edge: -1.76 }, light: .55, view: [[-.40, .72, -1.96], 1.35, -24, 62] },
  { key: "brow", label: "Foreheads together", place: "bedroom", pose: facing([link("brows", "him")]), move: brows, covers: { edge: -1.84 }, view: [[-.39, .74, -2.03], 1.0, 0, 62] },
  { key: "shoulder", label: "A kiss on her shoulder", place: "bedroom", pose: shoulder, move: kissNow({ by: [22, 0], her: [2, 1] }), covers: { edge: -1.755 }, view: [[-.46, .74, -1.95], 1.35, -56, 38] },
  { key: "over", label: "Under the covers", place: "bedroom", pose: hidden, move: (m) => { quiet({ smile: .6 })(m); stir(m); }, covers: { edge: -2.12, people: UNDER }, view: [[-.38, .74, -2.08], 1.45, 8, 58] },
  { key: "fingers", label: "Fingers together", place: "bedroom", pose: facing([link("hold", "him", "handL", { side: "R", style: "palm", mid: [.04, -.08, -.24] })], { gap: .54 }), move: thumb, covers: { edge: -1.80 }, view: [[-.37, .71, -2.01], .86, 0, 62] },
  { key: "back", label: "Lying on her back", place: "bedroom", pose: back(), move: kissSkin("him", [0, 0, 0, 0], { off: [-6, 8, 0, 0], low: [0, 0, 0], eyes: [.7, .6] }), covers: { edge: -1.80 }, view: [[-.42, .82, -1.98], 1.3, -70, 18] },
  { key: "back-near", label: "His hand over hers", place: "bedroom", pose: back({ hand: true }), move: kissSkin("him", [0, 0, 0, 0], { off: [2, -10, -4, 0], low: [0, 0, 0], eyes: [1.6, 1], rows: [[7.5, 0, .4], [3.4, 1, .9], [5.5, .1, .6], [2.8, 1, .7]], flow: 2.2 }), covers: { edge: -1.80 }, view: [[-.50, .80, -1.99], 1.22, -62, 50] },
  { key: "nape", label: "A kiss on the back of her neck", place: "bedroom", pose: nape, move: kissSkin("him", [-1, -24, 0, 0], { off: [-14, 4, 0, 0], low: [0, 0, 2], eyes: [.4, .95] }), covers: { edge: -1.80 }, view: [[-.42, .78, -1.96], 1.2, -74, 22] },
  { key: "tight", label: "Holding each other tight", place: "bedroom", pose: tight, move: kissSkin("him", [-34, 40, -12, 0], { off: [0, 0, 0, 0], low: [0, 0, 0], eyes: [1.6, .9], rows: [[5.4, 0, .5], [3.6, 1, .9], [4.6, 0, .8], [2.4, 1, .6], [1.4, .85, .8], [2.6, 1, .9]], flow: 2.2, lift: 6 }), covers: { edge: -1.87 }, view: [[-.38, .84, -1.95], 1.15, -98, 30] },
  { key: "her-kisses", label: "She kisses his neck", place: "bedroom", pose: necks("her", 1), move: kissSkin("her", [0, 12, -13.5, 8], { off: [-16, 0, 0, 0], eyes: [.35, .9] }), covers: { edge: -1.84 }, view: [[-.36, .80, -1.92], 1.25, 102, 15] },
  { key: "his-kisses", label: "He kisses her neck", place: "bedroom", pose: necks("him", -1), move: kissSkin("him", [-4, -4, -7, 8], { off: [-14, 0, 0, 0], low: [2, -3, -2], eyes: [.4, .95] }), covers: { edge: -1.80 }, view: [[-.36, .82, -1.95], 1.2, -76, 18] },
];
