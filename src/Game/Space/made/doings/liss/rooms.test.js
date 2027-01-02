/*! Open Historia — made worlds: nothing in the rooms cuts into anything else. AGPL-3.0-or-later. */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { CylinderGeometry, Group, Matrix4, Triangle, Vector3 } from "three";
import { HOUSES, inside, VENUE_MARKS, VENUE_PLACES } from "./venues.js";
import city from "../../worlds/liss-city.js";
import { ARMS_SHOWN, FOOD_SHOWN, clubRoom, foodRoom } from "./rooms.js";
import { venueShapes } from "./fronts.js";
import { fillArms } from "../showArms.js";
import { openFile } from "../../inside/squeezed.js";

const EPS = 0.004;
/** The triangles of each thing: { name, tris: [[a, b, c]], low, high }. */
const bundle = (name, tris) => { const low = new Vector3(1e9, 1e9, 1e9), high = low.clone().multiplyScalar(-1); for (const t of tris) for (const p of t) { low.min(p); high.max(p); } return { name, tris, low, high }; };
const trisOf = (g, from = 0, to = g.index.count / 3, m = null) => { const p = g.attributes.position, out = []; for (let k = from; k < to; k += 1) { const t = [0, 1, 2].map((q) => { const v = new Vector3().fromBufferAttribute(p, g.index ? g.index.getX(k * 3 + q) : k * 3 + q); return m ? v.applyMatrix4(m) : v; }); if (new Triangle(...t).getArea() > 1e-9) out.push(t); } return out; };
const thingsOf = (...nets) => { const by = new Map(); for (const g of nets) if (g) for (const { name, from, to } of g.userData.things) by.set(name, [...(by.get(name) || []), ...trisOf(g, from, to)]); return [...by].map(([name, tris]) => bundle(name, tris)); };
/** Whether the edge a-b goes through the triangle, more than a touch. */
const pierces = (a, b, [p, q, r], e1 = q.clone().sub(p), e2 = r.clone().sub(p)) => { const d = b.clone().sub(a), h = d.clone().cross(e2), det = e1.dot(h); if (Math.abs(det) < 1e-12) return false; const s = a.clone().sub(p), u = s.dot(h) / det; if (u < 0 || u > 1) return false; const w = s.clone().cross(e1), v = d.dot(w) / det; if (v < 0 || u + v > 1) return false; const t = e2.dot(w) / det, l = d.length(); return t * l > EPS && (1 - t) * l > EPS; };
const apart = (a, b) => a.low.x > b.high.x - EPS || b.low.x > a.high.x - EPS || a.low.y > b.high.y - EPS || b.low.y > a.high.y - EPS || a.low.z > b.high.z - EPS || b.low.z > a.high.z - EPS;
const cut = (a, b) => {
  if (apart(a, b)) return null; const near = (one, other) => one.tris.map((t) => bundle("", [t])).filter((t) => !apart(t, other)), A = near(a, b), B = near(b, a);
  for (const s of A) for (const t of B) { if (apart(s, t)) continue; const [p] = s.tris, [q] = t.tris; for (let k = 0; k < 3; k += 1) if (pierces(p[k], p[(k + 1) % 3], q) || pierces(q[k], q[(k + 1) % 3], p)) return p[k].toArray().map((v) => +v.toFixed(2)); } return null;
};
/** All pairs that cut; `may(a, b)`: which are meant to. */
const cuts = (things, may = () => false) => { const out = []; for (let i = 0; i < things.length; i += 1) for (let j = i + 1; j < things.length; j += 1) { if (may(things[i].name, things[j].name) || may(things[j].name, things[i].name)) continue; const at = cut(things[i], things[j]); if (at) out.push(`${things[i].name} into ${things[j].name} at ${at}`); } return out; };
/** Somebody who stands there, or sits: as thick as a body with its arms down. */
const body = (name, x, z, high = 1.8, r = 0.23, y = 0.02) => bundle(name, trisOf(new CylinderGeometry(r, r, high, 12, 1).toNonIndexed().index ? null : new CylinderGeometry(r, r, high, 12, 1), 0, undefined, new Matrix4().makeTranslation(x, y + high / 2, z)));
const within = (house, what) => { const { at: [x, z], turn } = HOUSES[house], c = Math.cos(turn), s = Math.sin(turn); return VENUE_PLACES.filter((one) => what.includes(one.what)).map(({ what: w, at: [px, pz] }) => { const dx = px - x, dz = pz - z; return [w, dx * c + dz * s, -dx * s + dz * c]; }).filter(([, a, b]) => Math.abs(a) < 19 && b > 2 && b < 21); };
const standing = (house) => within(house, ["counter", "view", "dance", "bar"]).map(([w, a, b], n) => (w === "bar" ? body(`guest ${n}`, a, b, 0.9, 0.17, 0.79) : body(`guest ${n}`, a, b)));
// (Floors are danced on; the players' things stand on the stage; the strings hang in front of the pipes.)
const sits = (a, b) => a === "floor" || a === "stage";

const read = (name) => { const file = fs.readFileSync(new URL(`../../../../../../public/space-age/made/inside/liss/${name}.bin`, import.meta.url)); return openFile(file.buffer.slice(file.byteOffset, file.byteOffset + file.length)); }, opened = { arms: await read("arms"), plate: await read("plate"), tide: await read("tide") };
/** A hall that was shaped beforehand (made/inside/), in its house's own measures: its triangles near `spots`, [x, z]; what turns or floats by itself is left out. */
const hall = (name, spots, middle = 10) => {
  const { head: { parts, box: { grain = 2048 } = {} }, body: buffer, from } = opened[name], out = [];
  for (const [at, many, index, count] of Object.values(parts)) { const p = new Int16Array(buffer, from + at, many * 16), t = new Uint32Array(buffer, from + index, count), of = (n) => new Vector3(p[n * 16] / grain, p[n * 16 + 1] / grain, p[n * 16 + 2] / grain + middle); for (let k = 0; k < count; k += 3) { if (p[t[k] * 16 + 3]) continue; const tri = [of(t[k]), of(t[k + 1]), of(t[k + 2])]; if (spots.some(([x, z]) => tri.some((v) => Math.hypot(v.x - x, v.z - z) < 1.4))) out.push(tri); } } return bundle(name, out);
};
test("the gun shop: each weapon has room in its case, and nobody stands in anything", () => {
  const group = new Group(), own = fillArms("liss", ARMS_SHOWN)({ group, look: null, made: { all: {} } }), arms = []; assert.equal(own.all.length, ARMS_SHOWN.length); const turns = [0, 0.9, 1.9, 2.8, 4.1, 5.3];
  for (const [n, one] of own.all.entries()) for (const t of one.stands ? turns : [0]) { if (one.stands) one.holder.rotation.y = t; group.updateMatrixWorld(true); const tris = []; one.holder.traverse((m) => { if (m.isMesh && m.geometry.index) tris.push(...trisOf(m.geometry, 0, undefined, m.matrixWorld)); else if (m.isMesh) tris.push(...trisOf(Object.assign(m.geometry.clone(), { index: { count: m.geometry.attributes.position.count, getX: (k) => k } }), 0, undefined, m.matrixWorld)); }); arms.push(bundle(`weapon ${n} ${one.look}${t ? ` turned ${t}` : ""}`, tris)); }
  const wrong = [], see = (one, x, z) => { const room = hall("arms", [[x, z]]); assert.ok(room.tris.length > 50, one.name); const at = cut(one, room); if (at) wrong.push(`${one.name} at ${at}`); };
  for (const arm of arms) see(arm, (arm.low.x + arm.high.x) / 2, (arm.low.z + arm.high.z) / 2); for (const [n, [, a, b]] of within("arms", ["counter", "view"]).entries()) see(body(`guest ${n}`, a, b, 1.8, 0.23, 0.03), a, b); assert.deepEqual(wrong, []);
});
test("the restaurant: guests stand clear, and every dish lies where it is sold", () => {
  assert.equal(foodRoom().solid.userData.things.length, 1); assert.equal(standing("food").length, 2); const wrong = [];
  for (const [n, [, a, b]] of within("food", ["counter"]).entries()) { const room = hall("plate", [[a, b]]), at = cut(body(`guest ${n}`, a, b, 1.8, 0.23, 0.03), room); assert.ok(room.tris.length > 50); if (at) wrong.push(`guest ${n} at ${at}`); }
  for (const [n, { at: [x, y, z], size: [wide, high] }] of FOOD_SHOWN.entries()) { const lies = hall("plate", [[x, z]]).tris.flat().filter((v) => Math.hypot(v.x - x, v.z - z) < wide * 0.55 && v.y > y - high / 2 + 0.01 && v.y < y + high * 0.75); if (lies.length < 30) wrong.push(`dish ${n}: ${lies.length} points`); }
  assert.deepEqual(wrong, []);
});
test("the dance club: dancers and guests stand clear of hall and lights, and the lights of each other", () => {
  const kit = clubRoom(), guests = standing("club"), wrong = []; assert.ok(guests.length > 40); assert.ok(thingsOf(kit.solid).length > 45); assert.deepEqual(cuts([...thingsOf(kit.solid), ...guests], sits), []);
  for (const one of guests) { const x = (one.low.x + one.high.x) / 2, z = (one.low.z + one.high.z) / 2, at = cut(one, hall("tide", [[x, z]])); if (at) wrong.push(`${one.name} at ${at}`); } assert.deepEqual(wrong, []);
});
test("what stands in the street for these places stands clear of everything else there", () => {
  const shapes = venueShapes(), FLAT = /^(armsfront|foodfront|clubfront)$/, wide = { bench: 1.1, arcseat: 1.2, tree0: 0.4, tree1: 0.4, ctree0: 0.5, mast: 0.25, lantern: 0.2, glowsign: 0.6, kelp0: 0.8, stall: 1.6, telering: 2.05, jobboard: 1.2, haltsign: 0.35, outtable: 1.45, green0: 3, green1: 3 }, wrong = [], mine = VENUE_MARKS.filter((one) => !FLAT.test(one.shape));
  for (const one of mine) { assert.ok(shapes[one.shape]); for (const other of city.city.marks) { const r = wide[other.shape]; if (!r || (other.at[0] === one.at[0] && other.at[1] === one.at[1])) continue; const d = Math.hypot(one.at[0] - other.at[0], one.at[1] - other.at[1]); if (d < wide[one.shape] + r * (other.wide || 1)) wrong.push(`${one.shape} at ${one.at} and ${other.shape} at ${other.at.map((v) => +v.toFixed(1))}`); } }
  assert.deepEqual(wrong, []);
});
void inside;
