// Makes src/Game/Space/arms/handCage.js: the right hand of the scene maker's own man, as a coarse net with its bones, to be put in a glove (arms/handShape.js).
//   node scripts/space-age/arms/hand.mjs
import fs from "node:fs"; import { gunzipSync } from "node:zlib";
import { openPack } from "../../../src/SceneMaker/js/people/data.js"; import { handsOf, longer, placed } from "../../../src/SceneMaker/js/people/hands.js";
const here = new URL("../../../", import.meta.url), real = globalThis.fetch; globalThis.fetch = async () => new Response(gunzipSync(fs.readFileSync(new URL("public/scene-maker/assets/people/him.bin", here)))); const d = longer(await openPack("him.bin"), "him"); globalThis.fetch = real;
const fine = handsOf(d, "him"), B = d.meta.bones, J = d.handRest.joints, { pos } = d.handRest, LONG = 192; // millimetres from the wrist to the end of the middle finger, as a grown man's
const sub = (a, b) => a.map((v, k) => v - b[k]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, joint = (n, end = 0) => { const o = B.indexOf(`${n}.R`) * 6 + end * 3; return [J[o], J[o + 1], J[o + 2]]; };
// Its own frame: 0 is the wrist, x to the little finger, y out of the back of it, z back towards the elbow; the fingers go to -z.
const w = joint("wrist"), F = unit(sub(joint("finger3-1"), w)), wide = sub(joint("finger5-1"), joint("finger2-1")), X = unit(sub(wide, F.map((v) => v * dot(wide, F)))), Z = F.map((v) => -v), Y = cross(Z, X), size = LONG / dot(sub(joint("finger3-3", 1), w), F), own = (p) => { const q = sub(p, w); return [dot(q, X) * size, dot(q, Y) * size, dot(q, Z) * size]; };
const out = placed(fine, pos, new Float32Array(fine.n * 3)), at = (i) => own([out[i * 3], out[i * 3 + 1], out[i * 3 + 2]]);
// The coarse net: the body's own triangles of that hand. (The first points of the finer one are the body's own, moved to where they lie on it.)
const { bodyV: V, bodyI: I } = d, first = new Map(); { let n = 0; for (const t of fine.gone) for (let k = 0; k < 3; k += 1) { const v = V[I[t * 3 + k]]; if (!first.has(v)) first.set(v, n++); } }
const BONES = ["arm", "wrist", ...[1, 2, 3, 4, 5].flatMap((f) => [1, 2, 3].map((k) => `finger${f}-${k}`))], tris = [], points = [], ids = new Map(), put = (v) => { if (!ids.has(v)) { ids.set(v, points.length); points.push(v); } return ids.get(v); };
for (const t of fine.gone) { const l = [0, 1, 2].map((k) => V[I[t * 3 + k]]); if (own([pos[l[0] * 3], pos[l[0] * 3 + 1], pos[l[0] * 3 + 2]])[0] === undefined || !l.every((v) => Math.hypot(...own([pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]])) < 260)) continue; tris.push(...l.map(put)); }
const P = points.map((v) => at(first.get(v))), W = points.map((v) => { const m = new Map(); for (let j = 0; j < 4; j += 1) { const k = d.sw[v * 4 + j]; if (!k) continue; const name = B[d.si[v * 4 + j]].replace(/\.R$/, ""), b = BONES.indexOf(/^finger|^wrist/.test(name) ? name : "arm"); m.set(b, (m.get(b) || 0) + k); } const l = [...m].sort((a, b) => b[1] - a[1]).slice(0, 3), all = l.reduce((s, x) => s + x[1], 0); while (l.length < 3) l.push([0, 0]); return l.map(([b, k]) => [b, Math.round((k / all) * 255)]); });
const bytes = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString("base64"), joints = BONES.map((n) => (n === "arm" ? [[0, 0, 100], [0, 0, 0]] : [own(joint(n)), own(joint(n, 1))]).map((p) => p.map((v) => +v.toFixed(2))));
fs.writeFileSync(new URL("src/Game/Space/arms/handCage.js", here), `/*! Open Historia — a man's right hand as a coarse net, out of our own scene maker's man (made by scripts/space-age/arms/hand.mjs) © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Millimetres: 0 the wrist, x to the little finger, y out of its back, z to the elbow. \`joints\`: where each bone begins and ends. \`points\` are twentieths of a millimetre; \`bones\` and \`weights\`: three for each point.
export const CAGE = Object.freeze({ bones: ${JSON.stringify(BONES)}, joints: ${JSON.stringify(joints)},
  points: "${bytes(Int16Array.from(P.flat(), (v) => Math.round(v * 20)))}",
  on: "${bytes(Uint8Array.from(W.flatMap((l) => l.map((x) => x[0]))))}",
  much: "${bytes(Uint8Array.from(W.flatMap((l) => l.map((x) => x[1]))))}",
  tris: "${bytes(Uint16Array.from(tris))}" });
`); console.log(points.length, "points", tris.length / 3, "triangles", fs.statSync(new URL("src/Game/Space/arms/handCage.js", here)).size, "bytes"); console.log(joints.map((j, n) => `${BONES[n]} ${j.join(" | ")}`).join("\n")); const box = [0, 1, 2].map((k) => [Math.min(...P.map((p) => p[k])), Math.max(...P.map((p) => p[k]))].map(Math.round)); console.log(box);
