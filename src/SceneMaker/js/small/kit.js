// What every small scene is made with: bodies laid or sat down once, and then only breathing, heads, hands and faces moving on top of that.
import * as THREE from "three";
// What they have on in bed, under the covers.
export const ABED = { him: { over: "none", top: "none", bottom: "none", shoes: "none" }, her: { over: "none", top: "none", bottom: "none", onepiece: "none", shoes: "none", under: "bra" } };
export const other = (w) => (w === "him" ? "her" : "him"), WHO = ["him", "her"];
// give: how far a body goes along to make it meet (0: only the arm reaches; a kiss needs about .5, or she can't rise to it).
export const link = (key, who, part, more = {}) => ({ key, who, ...(part ? { part } : {}), at: [0, 0], give: part ? 0 : .5, ...more });
export const REST = { out: .22, up: -.72, fwd: .30, elbow: 14, turn: 10, bend: 0, side: 0, shape: "relaxed" }, PROP = { out: .16, up: .34, fwd: .46, elbow: 40, turn: 0, bend: 10, side: 0, shape: "relaxed" };
// Lying in the bed (its head end is -z, its middle x 0, its pillows at x -.4 and .4, z -2.05): lean -90 on the back, roll 80 turned to +x, roll -80 to -x; yaw 180 lean 86 face down.
export const lie = (p, w, hips, chest = {}, head = {}) => { Object.assign(p[w].hips, { x: 0, z: -1.42, up: 0, yaw: 0, lean: -90, tilt: 0, roll: 0 }, hips); Object.assign(p[w].chest, { turn: 0, lean: 0, side: 0 }, chest); Object.assign(p[w].head, { turn: 0, nod: 12, tilt: 0, look: "eyes" }, head); };
export const legs = (p, w, x, z, long = .86, spread = .07, up = 0, more = {}) => { Object.assign(p[w].footL, { x: x + spread, z: z + long, up, turn: 8, lift: 0, knee: 6 }, more); Object.assign(p[w].footR, { x: x - spread, z: z + long, up, turn: -8, lift: 0, knee: 6 }, more); };
export const hands = (p, w, both = REST, more = {}) => { for (const h of ["handL", "handR"]) Object.assign(p[w][h], both, more[h] || {}); };
export const soft = (x) => { const u = x < 0 ? 0 : x > 1 ? 1 : x; return u * u * u * (u * (6 * u - 15) + 10); };
// Rows of [seconds, value, value, ...]: the values now, each row flowing into the next over `flow` seconds, round and round.
export const round = (rows, t, flow = 1.5) => { const whole = rows.reduce((a, r) => a + r[0], 0); let at = t % whole, i = 0; while (at > rows[i][0]) { at -= rows[i][0]; i = (i + 1) % rows.length; } const a = rows[(i + rows.length - 1) % rows.length], b = rows[i], u = soft(at / flow); return b.slice(1).map((v, k) => a[k + 1] + (v - a[k + 1]) * u); };
export const NECK = ["neck01", "neck02", "neck03", "head"], X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const Q = new THREE.Quaternion(), RAD = Math.PI / 180;
// alive(people, move) -> (t) => void. move({ t, add, neck, face, breath, blink }): add(who, bone, axis, degrees) turns a bone from how it was laid; neck(who, axis, degrees) spreads
// that over the whole neck (X +: nods forward); face(who, { smile, shut, open, round, press, browUp }) 0..1 each; breath[who] -1..1.
export const alive = (people, move) => {
  const base = {}; for (const w of WHO) { base[w] = {}; for (const [n, b] of Object.entries(people[w].bones)) base[w][n] = b.quaternion.clone(); }
  const add = (w, n, axis, deg) => { people[w].bones[n]?.quaternion.multiply(Q.setFromAxisAngle(axis, deg * RAD)); }, neck = (w, axis, deg) => { for (const n of NECK) add(w, n, axis, deg / 4); };
  return (t) => {
    for (const w of WHO) for (const n in base[w]) people[w].bones[n].quaternion.copy(base[w][n]);
    const breath = { him: Math.sin(t * 1.35), her: Math.sin(t * 1.5 + 1.1) }, blink = (w) => { const x = (t + (w === "her" ? 1.7 : 0)) % 4.3; return x < .16 ? Math.sin(x / .16 * Math.PI) : 0; };
    for (const w of WHO) { add(w, "spine02", X, breath[w] * -.55); add(w, "spine01", X, breath[w] * -.45); }
    const face = (w, f) => { const s = Math.max(f.shut ?? .12, blink(w)); people[w].setFace({ open: 0, wide: 0, round: 0, press: 0, tongue: 0, frown: 0, browUp: .1, smile: .2, lookX: 0, lookY: 0, ...f, blinkL: s, blinkR: s }); };
    move({ t, add, neck, face, breath, blink, people });
  };
};
// Kissing, drawing apart to look, now and then her brow to his lips. `up`: who is above or in front. `by`: how far the heads draw apart, in degrees.
export const kissing = (up, { rows = [[4.6, 1, 0, 0, 0], [3.4, 0, .5, 0, .7], [1.6, .45, .3, 0, .5], [3.0, 1, .8, 0, 0], [2.6, 0, -.6, 0, 1], [3.2, .72, -.2, 1, .3], [3.0, 0, 0, 0, .8]], by = [25, 10] } = {}) => ({ t, add, neck, face, breath }) => {
  const low = other(up), [near, lean, tuck, smile] = round(rows, t), away = 1 - near, drift = Math.sin(t * .53), slow = Math.sin(t * .31 + 1), beat = near * (.5 + .5 * Math.sin(t * 1.9)) * (.6 + .4 * Math.sin(t * .7));
  neck(up, X, -away * by[0] + breath[up] * .9 - beat * 3.6 - tuck * 9.6); neck(up, Z, lean * 12.8 + drift * 2); neck(up, Y, lean * 6.4 + slow * 1.6); neck(low, X, -away * by[1] + breath[low] * .8 + beat * 2.8 + tuck * 30); neck(low, Z, lean * 9.6 + slow * 2); neck(low, Y, -lean * 5.6 + drift * 1.6);
  for (const h of ["wrist.L", "wrist.R"]) { add(low, h, X, Math.sin(t * .9 + (h.endsWith("L") ? 0 : 2)) * 3.5); add(low, h, Z, slow * 2.5); }
  const kiss = soft((near - .55) / .45) * (1 - tuck); for (const w of WHO) { const m = w === up ? beat : near * (.5 + .5 * Math.sin(t * 1.9 + .9)), shut = Math.max(soft((near - .25) / .5), .14 + .1 * smile); face(w, { open: kiss * (.07 + .15 * m), round: Math.max(kiss * (.25 + .18 * (1 - m)), w === up ? tuck * .45 : 0), press: kiss * .35 * (1 - m) + (w === up ? tuck * .4 : 0), smile: (1 - kiss) * (.18 + .45 * smile), browUp: .1 + away * .08, shut }); }
};
// Lying quietly, awake or asleep.
export const quiet = ({ asleep = false, smile = .3 } = {}) => ({ t, neck, face, breath }) => { const a = Math.sin(t * .37), b = Math.sin(t * .29 + 2), k = asleep ? .25 : 1; for (const w of WHO) { neck(w, X, breath[w] * .8 + (w === "him" ? a : b) * 2.2 * k); neck(w, Z, (w === "him" ? b : a) * 2 * k); face(w, { smile: asleep ? .12 : smile + .15 * (w === "him" ? a : b), shut: asleep ? 1 : .16 }); } };
