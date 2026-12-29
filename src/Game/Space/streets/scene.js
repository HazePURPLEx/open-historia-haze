/*! Open Historia — the towns of the real Earth, drawn round him wherever he goes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The pieces of the map round him are made beside the picture (make.js) and let go once they are far behind. The four nearest are there in full: roofs, windows, kerbs, paint. Those round them are plain blocks
// on a small picture of their ground. As the ground's own pieces they are kept in the globe's measure and set down anew when the place everything is counted from moves (open/scene.js).
import { BufferAttribute, BufferGeometry, Group, Mesh, Quaternion, Sphere, Vector3 } from "three";
import { deckAt, keptOn } from "./bridges.js";
import { nameOf } from "./make.js";
import { createFloor, NEAR, SPAN } from "./ground.js";
import { townStuff } from "./look.js";
import { MANY, offNet, onNet, wideOf } from "./pieces.js";
import { createPlans } from "./plans.js";
import { createTrees } from "./trees.js";
import { createNearby } from "./nearby.js";
import { hasStreets } from "./where.js";
import { FRONTS, putFronts } from "./fronts.js";
import { clearOf, FURNITURE, putFurniture } from "./furniture.js";
import { createTraffic } from "./traffic.js";
import { createStrollers } from "./strollers.js";

// So high over the ground he sees the houses from, and the four nearest in full; and how far round him there are houses, in pieces.
const FROM = 9000, FULL = 900, ROUND = 3.4, KEEP = 90, STREET = 160;
/** `crew`: open/crew.js, of its own; `heights`: open/real.js createReal, as the picture asks it; `all`: walk/scene.js; `base`: where the scene maker's people are, or null for streets without any. */
export const createTown = ({ crew, heights, all, base: folkAt = null, shadows = true }) => {
  const { radius, lying } = heights, group = new Group(), stuff = townStuff(all), trees = createTrees(all, shadows), floor = createFloor(), pieces = new Map(), slots = { near: Array(NEAR).fill(null), far: Array(SPAN * SPAN).fill(null) }, failed = new Map(), v = new Vector3(), back = new Quaternion(); let site = null, base = 0, count = 0, corner = [0, 0], last = null, still = 0, news = 0, moved = false, close = null, lit = 0, traffic = null, folk = null, dressed = null, late = 0;
  const keyOf = (i, j) => `${i}/${j}`, meshOf = (shape, shade) => { const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(shape.position, 3)); g.setAttribute("normal", new BufferAttribute(shape.normal, 4, true)); g.setAttribute("tint", new BufferAttribute(shape.tint, 4, true)); g.setAttribute("stuff", new BufferAttribute(shape.stuff, 4)); g.setIndex(new BufferAttribute(shape.index, 1)); const all = shape.patches?.map(([first, many, at, reach]) => { const part = new BufferGeometry(); part.attributes = g.attributes; part.index = g.index; part.setDrawRange(first, many); part.boundingSphere = new Sphere(new Vector3(...at), reach); return part; }); if (!all) g.computeBoundingSphere();
    return (all || [g]).map((part) => { const mesh = new Mesh(part, stuff); mesh.castShadow = shade && shadows; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; mesh.visible = false; group.add(mesh); return { mesh, middle: shape.middle }; }); };
  const set = (one) => { for (const { mesh, middle } of one.meshes) { mesh.quaternion.copy(back); v.set(...middle).applyQuaternion(back); mesh.position.set(v.x, v.y - radius - base, v.z); mesh.updateMatrix(); mesh.updateMatrixWorld(true); } if (one.wood) for (const mesh of one.wood.meshes) { mesh.quaternion.copy(back).multiply(one.wood.turn); v.set(...one.wood.middle).applyQuaternion(back); mesh.position.set(v.x, v.y - radius - base, v.z); mesh.updateMatrix(); mesh.updateMatrixWorld(true); } }, lay = ({ meshes, middle }) => { v.set(...middle).applyQuaternion(back); for (const mesh of meshes) { mesh.quaternion.copy(back); mesh.position.set(v.x, v.y - radius - base, v.z); mesh.updateMatrix(); mesh.updateMatrixWorld(true); } };
  /** What stands on the walls and along the kerbs near him, and what drives there. `a`, `b`: where he is on the net of pieces. */
  const dress = (a, b, over, dt) => {
    const here = over < STREET ? [...pieces.values()].filter((one) => one.near && one.used === count) : []; if (!here.length) { if (close) { for (const mesh of [...close.meshes, ...traffic.near.meshes]) mesh.visible = false; folk?.hide(); } return; }
    if (!close) { close = createNearby({ ...FRONTS(stuff), ...FURNITURE(stuff) }, shadows); folk = folkAt ? createStrollers({ scene: group, base: folkAt }) : null; traffic = createTraffic(radius, shadows, folk); for (const mesh of [...close.meshes, ...traffic.near.meshes]) group.add(mesh); }
    for (const mesh of [...close.meshes, ...traffic.near.meshes]) mesh.visible = mesh.count > 0; const [{ wide }] = here, name = here.map((one) => one.name).join();
    if (!dressed || dressed.name !== name || Math.hypot(a - dressed.a, b - dressed.b) * wide > 14) { dressed = { a, b, name }; const at = offNet(a, b).map((q) => q * radius); close.begin(at); for (const one of here) { const x = (a - one.i) * one.wide, z = (b - one.j) * one.wide; putFronts(close, one, x, z); putFurniture(close, one, x, z); } close.done(); lay(close); for (const mesh of close.meshes) mesh.visible = mesh.count > 0; moved = true; }
    traffic.over(here, (u, w) => { const one = here.find(({ i, j }) => i === Math.floor(u) && j === Math.floor(w)); return one ? one.plans.off((u - one.i) * one.wide, (w - one.j) * one.wide, 3) : 0; }); const low = over < 45; traffic.step(a, b, dt, over < 6, low ? (dir, y) => { v.set(dir[0], dir[1], dir[2]).multiplyScalar(radius + y).applyQuaternion(back); return [v.x, v.y - radius - base, v.z]; } : null); if (low) folk?.show(); else folk?.hide(); lay(traffic.near);
    // (What moves throws its shadow anew twenty times a second, not at every picture.)
    late += dt; if (late > 0.05) { late = 0; moved = true; }
  };
  const take = (made) => {
    const { name, i, j } = made; if (made.failed) { failed.set(name, performance.now()); lying.none(made.i, made.j); return; } if (pieces.has(name)) return; failed.delete(name); if (made.lying && !lying.has(i, j)) lying.put(i, j, made.lying); else if (!made.lying) lying.none(i, j);
    const one = { ...made, used: count, meshes: [], shape: null }; for (const shape of [made.shape, made.quays, made.bridges]) if (shape?.index.length) one.meshes.push(...meshOf(shape, true)); one.plans = made.plans ? createPlans(made.plans, made.wide) : null; one.quays = one.bridges = null; if (made.trees?.length) { one.wood = trees.piece(made); for (const mesh of one.wood.meshes) { mesh.matrixAutoUpdate = false; group.add(mesh); } } if (made.near) news += 1; pieces.set(name, one); if (site) set(one); last = null;
  };
  const drop = (one) => { for (const { mesh } of one.meshes) { mesh.geometry.dispose(); group.remove(mesh); } for (const mesh of one.wood?.meshes || []) { mesh.dispose(); group.remove(mesh); } const { near } = one, list = slots[near ? "near" : "far"], at = list.indexOf(one.name); if (at >= 0) list[at] = null; pieces.delete(one.name); };
  // (Each piece that is to be seen has a place in the pictures the ground is drawn by. One that is no longer wanted gives up its own.)
  const placed = (one, wanted) => { const list = slots[one.near ? "near" : "far"]; let at = list.indexOf(one.name); if (at >= 0) return at; at = list.findIndex((name) => name === null || !wanted.has(name)); if (at < 0) return -1; list[at] = one.name; if (one.near) floor.near(at, one.floor); else floor.far(at, one.above); return at; };
  const p = new Vector3(), there = (x, z) => p.set(x, radius + base, z).applyQuaternion(site.turn).normalize();
  /** The piece a spot here lies in, if it is there in full, and where in it: [piece, x, z]. */
  const fullAt = (x, z) => { const at = there(x, z), [a, b] = onNet(at.x, at.y, at.z), i = Math.floor(a), j = Math.floor(b), one = pieces.get(nameOf(i, j, true)); return one ? [one, (a - i) * one.wide, (b - j) * one.wide] : null; };
  // (East and south here and on the map are nearly the same way: the place all is counted from is never far, and a piece is small.)
  return {
    group, floor, stuff,
    from(to, high) { site = to; base = high; back.copy(site.turn).invert(); for (const one of pieces.values()) set(one); if (close) { lay(close); lay(traffic.near); } last = null; },
    /** The pieces round `eye`, `over` metres above the ground; at most `most` new ones are taken in. Gives how many are still wanted. */
    round(eye, over, most = 1, dt = 0) {
      for (let n = 0, one; n < most && (one = crew.take()); n += 1) take(one); floor.uniforms.townIs.value.x = Math.max(0, Math.min(1, (FROM - over) / 2500)); floor.uniforms.townIs.value.z = all.lamps.value; if (over > FROM * 1.2) { group.visible = false; crew.ask([]); return (still = 0); } group.visible = true; let grown = false; if (over < FULL) { const at = there(eye.x, eye.z), [a, b] = onNet(at.x, at.y, at.z); for (const one of pieces.values()) if (one.wood && one.used === count) grown = one.wood.near((a - one.i - 0.5) * one.wide, (b - one.j - 0.5) * one.wide) || grown; } moved ||= grown; if (over < STREET * 2) { const at = there(eye.x, eye.z), [a, b] = onNet(at.x, at.y, at.z); dress(a, b, over, dt); }
      if (last && Math.hypot(eye.x - last.x, eye.z - last.z) < 15 + over * 0.05 && Math.abs(over - last.over) < 20 + over * 0.1) return still; last = { x: eye.x, z: eye.z, over }; count += 1;
      const at = there(eye.x, eye.z), [a, b] = onNet(at.x, at.y, at.z), wide = wideOf(Math.floor(b), radius), wanted = new Set(), want = [], cells = [], now = performance.now(); corner = [Math.round(a) - SPAN / 2, Math.round(b) - SPAN / 2]; floor.lies(there, eye.x, eye.z, corner, wide); for (const one of pieces.values()) { for (const { mesh } of one.meshes) mesh.visible = false; for (const mesh of one.wood?.meshes || []) mesh.visible = false; }
      const ask = (i, j, near, weight) => { if (!hasStreets(i, j)) return null; const name = nameOf(((i % MANY) + MANY) % MANY, j, near), one = pieces.get(name); wanted.add(name); if (one) { one.used = count; return one; } if (!(now - (failed.get(name) ?? -1e9) < 20000)) want.push([name, weight]); return null; };
      for (let y = 0; y < SPAN; y += 1) for (let x = 0; x < SPAN; x += 1) { const i = corner[0] + x, j = corner[1] + y, off = Math.hypot(i + 0.5 - a, j + 0.5 - b), full = over < FULL && Math.abs(i + 0.5 - a) <= 1 && Math.abs(j + 0.5 - b) <= 1 && Math.abs(i + 0.5 - Math.round(a)) < 1 && Math.abs(j + 0.5 - Math.round(b)) < 1; const far = off < ROUND && j >= 0 && j < MANY ? ask(i, j, false, off + (full ? -1 : 0)) : null, near = full ? ask(i, j, true, off) : null; cells.push([near, far]); }
      floor.has(cells.map(([near, far]) => [near ? placed(near, wanted) : -1, far ? placed(far, wanted) : -1])); for (const [near, far] of cells) for (const { mesh } of (near || far)?.meshes || []) { mesh.visible = true; mesh.castShadow = shadows && (Boolean(near) || over > STREET); } for (const [near] of cells) for (const mesh of near?.wood?.meshes || []) mesh.visible = mesh.count > 0;
      { const mine = [...pieces.values()].filter(({ used, houses }) => used === count && houses > 60).length; lit = Math.min(1, mine / 9) * Math.max(0, Math.min(1, (FROM - over) / 5000)); } want.sort((q, r) => q[1] - r[1]); crew.ask(want.map(([name]) => name)); still = want.length; if (pieces.size > KEEP) for (const one of [...pieces.values()].filter(({ used }) => count - used > 3).sort((q, r) => q.used - r.used).slice(0, pieces.size - KEEP)) drop(one); return still;
    },
    /** How much of a town is round him, 0 to 1: its own lamps light it by night, not the Moon. */ get much() { return group.visible ? lit : 0; },
    get wanted() { return still; }, get size() { return pieces.size; }, get folk() { return folk; }, /** One more each time a piece has come in full: what lies on the ground is set down anew. */ get news() { return news; }, /** Whether anything that throws a shadow has changed since this was last asked. */ changed() { const is = moved; moved = false; return is; }, /** Whether anything of a town is to be seen now: then its map has to be credited. */ get seen() { return group.visible && [...pieces.values()].some(({ used, empty }) => used === count && !empty); },
    /** How high over the zero of here the top of a house is there, or -Infinity. */ top: (x, z) => { const at = fullAt(x, z); return at ? at[0].plans.top(at[1], at[2]) - base : -Infinity; },
    /** How far it is to the nearest house or kerb there: below 0 on it. (Never far enough for a tree: those of a town are set down by the map, plants.js.) */
    off: (x, z, most = 14) => { const at = fullAt(x, z); if (!at) return pieces.size ? Math.min(most, 11.9) : most; const [one, a, b] = at, { n, lines, soft } = one.floor, i = Math.min(n - 1, Math.floor((a / one.wide) * n)), j = Math.min(n - 1, Math.floor((b / one.wide) * n)), o = (j * n + i) * 4, paved = (soft[o + 1] - 128) / 15.9, road = lines[o + 3] === 0xbc00 ? most : 0, built = soft[o] < 128 ? most : ((255 - soft[o + 3]) / 255) * 3 - 0.5; return Math.min(11.9, one.plans.off(a, b, most), paved < 7 ? paved : most, road, built); },
    /** How high the deck of a bridge is there for somebody whose feet are at `y`, or -Infinity. */
    deck: (x, z, y) => { const at = y === undefined ? null : fullAt(x, z); return at ? deckAt(at[0].footing, at[1], at[2], y + base) - base : -Infinity; },
    /** Where somebody `r` round comes to stand who would stand there, his feet at `y`. */
    clear: (x, z, r, y) => { const at = fullAt(x, z); if (!at) return { x, z }; const [one, a, b] = at, to = one.plans.clear(a, b, r, y + base); [to.x, to.z] = keptOn(one.footing, to.x, to.z, r, y + base); if (one.standing) { [to.x, to.z] = clearOf(one, to.x, to.z, r); if (traffic) [to.x, to.z] = traffic.clear(one.i, one.j, to.x, to.z, r); } return { x: x + to.x - a, z: z + to.z - b }; },
    dispose() { for (const one of [...pieces.values()]) drop(one); trees.dispose(); if (close) { for (const mesh of close.meshes) mesh.geometry.dispose(); close.dispose(); traffic.dispose(); folk?.dispose(); } stuff.dispose(); floor.dispose(); crew.dispose(); },
  };
};
