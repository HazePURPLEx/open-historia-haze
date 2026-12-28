/*! Open Historia — the people under a dome when there is shooting: how they look and move, and where a shot meets them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The scene maker's people, posed straight from gait.js's rows. What they do is folk.js.
import { Group } from "three";
import { Body, LEG, FY, N, SIZE } from "../../../SceneMaker/js/move/rig.js";
import { v3 } from "../../../SceneMaker/js/move/math.js";
import { newcomer } from "../../../SceneMaker/js/people/newcomer.js";
import { loadPeople } from "../../../SceneMaker/js/people/people.js";
import { createOne, createWays, hears, hurtOne, stepOne } from "./folk.js";
import { falls, goes, lies } from "./gait.js";

const to = v3(), HEAD = 2.5;
// (Hung at 0, as docs/integration/space-age/next/walking.md says: whole heads are drawn wrong far from there otherwise.)
const hangFree = (person) => person.root.traverse((mesh) => { if (mesh.isSkinnedMesh) { mesh.bindMode = "detached"; mesh.matrixWorldAutoUpdate = false; mesh.matrixWorld.identity(); mesh.bindMatrixInverse.copy(mesh.bindMatrix).invert(); } if (mesh.isMesh) { mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; } });
const pose = (body, x) => { body.x.set(x); body.trunk(); for (let k = 0; k < 2; k += 1) { body.handGoal(to, k); body.arm(k, to); body.leg(k); } body.write(); };

/** `rows`: [{ who: "him" | "her", name, age, family, at: [x, z] }], all of them grown up; `dome`: which one (leak.js); `solid`: walk/solid.js. */
export const createPeople = ({ scene, base, air, dome, solid, clear, ground = 0.02 }) => {
  const all = [], home = air.domes[dome], free = (x, z) => { const got = solid.clear(x, z, 0.4); return Math.hypot(got.x - x, got.z - z) < 1e-6; }, ways = createWays(home, free); let gone = false, from = null;
  const exits = air.ways.filter((way) => way.sides.includes(dome)).map((way) => { const side = way.sides[0] === dome ? 1 : -1, x = way.x - Math.cos(way.turn) * side * 7.6, z = way.z - Math.sin(way.turn) * side * 7.6; return { way, side, x, z, field: ways.field(x, z) }; });
  const show = (one, dt) => {
    const { view } = one, { body, x, group, person } = view; group.position.set(one.x, ground, one.z); group.rotation.y = Math.PI - one.turn;
    if (one.health > 0) goes(x, one, view); else { if (!view.down) { view.down = lies(new Float64Array(SIZE), one.way, view, one.luck, (row) => body.rest(row) - 0.02); view.from = x.slice(); person.setFace({ smile: 0, browUp: 0, stare: 0, open: 0.25, blinkL: 1, blinkR: 1 }); } falls(x, view.from, view.down, Math.min(1, one.dead / 0.95)); }
    for (const l of LEG) x[l + FY] = Math.max(0, x[l + FY]); pose(body, x); group.updateMatrixWorld(true); person.update?.(dt);
  };
  return {
    all, ways, exits,
    async fill(rows, each = () => {}) {
      from ??= await loadPeople({ base, light: false });
      for (const row of rows) {
        const person = from.create(row.who); await person.settled; const made = newcomer(row.who, row.name, { age: row.age, family: row.family || "" }); person.setShape(made.shape); await person.setLook(made.look); await person.settled; if (gone) { person.dispose(); return; }
        const group = new Group(), body = new Body(row.who).attach(person), at = ways.spots.reduce((a, b) => (Math.hypot(b[0] - row.at[0], b[1] - row.at[1]) < Math.hypot(a[0] - row.at[0], a[1] - row.at[1]) ? b : a)); group.add(person.root); scene.add(group);
        const one = createOne({ id: row.name, x: at[0], z: at[1], turn: Math.random() * 6.28, luck: (all.length * 0.37 + 0.13) % 1 }); one.start = { x: one.x, z: one.z, turn: one.turn }; one.view = { person, group, body, x: new Float64Array(SIZE), stand: body.stand, wide: Math.abs(body.l[0].wide) }; show(one, 0); hangFree(person); all.push(one); each(one, all.length); await new Promise((go) => { setTimeout(go, 0); });
      }
    },
    /** The nearest somebody a shot meets: [{ one, far, part, times }], sorted. */
    met(from_, way) {
      const out = [];
      for (const one of all) {
        const dx = one.x - from_[0], dz = one.z - from_[2], along = dx * way[0] + dz * way[2]; if (along < -2 || Math.hypot(dx - way[0] * along, dz - way[2] * along) > 2.4 + Math.abs(way[1]) * 3) continue;
        const { P } = one.view.body, t = Math.PI - one.turn, c = Math.cos(t), s = Math.sin(t), world = (p) => [one.x + p[0] * c + p[2] * s, ground + p[1], one.z - p[0] * s + p[2] * c], up = P[N.head].map((v, k) => v + (v - P[N.neck02][k]) * 1.1); let best = null;
        const try_ = (a, b, r, part, times) => { const far = rod(from_, way, world(a), world(b), r); if (far !== null && (!best || far < best.far)) best = { one, far, part, times }; };
        try_(P[N.head], up, 0.105, "head", HEAD); try_(P[0], P[N.spine01], 0.165, "body", 1); try_(P[N.spine01], P[N.neck02], 0.12, "body", 1.2); for (const q of ["L", "R"]) { try_(P[N[`upperleg01.${q}`]], P[N[`lowerleg01.${q}`]], 0.085, "leg", 0.6); try_(P[N[`lowerleg01.${q}`]], P[N[`foot.${q}`]], 0.06, "leg", 0.5); try_(P[N[`upperarm01.${q}`]], P[N[`lowerarm01.${q}`]], 0.055, "arm", 0.5); try_(P[N[`lowerarm01.${q}`]], P[N[`wrist.${q}`]], 0.045, "arm", 0.4); }
        if (best) out.push(best);
      }
      return out.sort((a, b) => a.far - b.far);
    },
    hurt: hurtOne, /** A shot is heard. */ hear(where) { for (const one of all) hears(one, where); },
    alive: () => all.filter((one) => one.health > 0).length,
    /** One moment. `threat`: who shoots; `camera` and `reach`: whom to draw. */
    step(dt, { threat, camera, reach = 90 }) { const e = camera.matrixWorld.elements, lost = []; for (const one of all) { const was = one.health > 0; stepOne(one, dt, { ways, air, exits, dome, threat, clear }); if (was && one.health <= 0) lost.push(one); const { group, person } = one.view, dx = one.x - e[12], dz = one.z - e[14], far = Math.hypot(dx, dz); group.visible = far < reach && (far < 6 || -(dx * e[8] + dz * e[10]) > -4); if (one.view.near !== far < 32) { one.view.near = far < 32; person.root.traverse((mesh) => { if (mesh.isMesh) mesh.castShadow = one.view.near; }); } if (one.dead > 1.4 && one.view.still) continue; one.view.still = one.dead > 1.4; if (group.visible || one.view.still) show(one, dt); if (was && one.afraid > 0 && !one.view.scared) { one.view.scared = true; person.setFace({ smile: 0, browUp: 0.8, browIn: 0.7, stare: 0.6, open: 0.3 }); } } return lost; },
    /** Everybody whole again and where they began. */
    clear() { for (const one of all) { const { view, start, id, luck } = one; Object.assign(one, createOne({ id, luck, ...start }), { view, start, goal: null, choked: false }); Object.assign(view, { down: null, from: null, still: false, scared: false }); view.person.setFace({ smile: 0.1, browUp: 0, browIn: 0, stare: 0, open: 0, blinkL: 0, blinkR: 0 }); show(one, 0); } },
    dispose() { gone = true; for (const one of all) { one.view.group.removeFromParent(); one.view.person.dispose(); } all.length = 0; },
  };
};
// Where a line first comes within r of a rod from a to b; null if never.
const rod = (from, way, a, b, r) => {
  let best = null; const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...u) || 1e-6, many = Math.max(1, Math.ceil(l / (r * 0.8)));
  for (let n = 0; n <= many; n += 1) { const t = n / many, px = a[0] + u[0] * t - from[0], py = a[1] + u[1] * t - from[1], pz = a[2] + u[2] * t - from[2], along = px * way[0] + py * way[1] + pz * way[2], off = px * px + py * py + pz * pz - along * along; if (off > r * r) continue; const far = along - Math.sqrt(r * r - off); if (far > 0 && (best === null || far < best)) best = far; } return best;
};
