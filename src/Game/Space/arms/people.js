/*! Open Historia — the people in a city he walks through: how they look and move, and where a shot meets them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The scene maker's people, posed straight from gait.js's rows. What they do is folk.js.
import { Group } from "three";
import { Body, LEG, FY, N, SIZE } from "../../../SceneMaker/js/move/rig.js";
import { v3 } from "../../../SceneMaker/js/move/math.js";
import { newcomer } from "../../../SceneMaker/js/people/newcomer.js";
import { breathe, isQuiet } from "../../../runtime/quiet.js";
import { createCast } from "../people/castOf.js";
import { plotMiddle } from "../walk/plan.js";
import { airIn } from "../walk/solid.js";
import { createOne, createWays, hears, hurtOne, stepOne } from "./folk.js";
import { buildOf, falls, goes, lies } from "./gait.js";

const to = v3(), HEAD = 2.5;
// (Hung at 0, as docs/integration/space-age/next/walking.md says: whole heads are drawn wrong far from there otherwise.)
const hangFree = (person) => person.root.traverse((mesh) => { if (mesh.isSkinnedMesh) { mesh.bindMode = "detached"; mesh.matrixWorldAutoUpdate = false; mesh.matrixWorld.identity(); mesh.bindMatrixInverse.copy(mesh.bindMatrix).invert(); } if (mesh.isMesh) { mesh.castShadow = mesh.receiveShadow = !mesh.userData.clear; mesh.frustumCulled = false; } });
// (`airy`: under a black sky nothing lights what is in the shade but what the street throws back, as on the weapon in his hands: kit.js THROWN.)
// What comes from the sky comes from above and from where the Sun stands, so a face in the shade has a light side and a dark one, and under the chin it is darker. (The sky's own light, as the city is drawn with it, is the same from all sides.)
const sided = (material, toSun, airy) => {
  if (!material?.isMeshStandardMaterial || material.userData.sided) return; material.userData.sided = true; const was = material.onBeforeCompile, key = material.customProgramCacheKey();
  material.onBeforeCompile = (s, r) => { was.call(material, s, r); s.uniforms.skySide = toSun; s.uniforms.airy = airy || { value: { x: 1, y: 1, z: 0, w: 0 } }; s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 skySide;uniform vec4 airy;").replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n{vec3 side=normalize((viewMatrix*vec4(normalize(skySide*vec3(1.,.35,1.)+vec3(0.,.75,0.)),0.)).xyz);float k=dot(normal,side)*.5+.5;k=mix(.62,1.95,k*k*(3.-2.*k));reflectedLight.indirectDiffuse*=k;reflectedLight.indirectSpecular*=mix(.6,1.15,k/1.95);vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;reflectedLight.indirectDiffuse+=(1.-airy.y)*diffuseColor.rgb*vec3(1.,.95,.87)*(.10+.12*max(0.,dot(normal,up)*.7+normal.z*.5));}"); };
  material.customProgramCacheKey = () => `${key}-sided`; material.needsUpdate = true;
};
const lightOn = (person, toSun, airy) => { if (toSun) person.root.traverse((mesh) => { for (const material of [mesh.material].flat()) sided(material, toSun, airy); }); };
const pose = (body, x) => { body.x.set(x); body.trunk(); for (let k = 0; k < 2; k += 1) { body.handGoal(to, k); body.arm(k, to); body.leg(k); } body.write(); };

// Where the air is good everywhere nobody is short of it, and nothing drags at them.
const OPEN = Object.freeze({ domes: [{ open: [] }], ways: [], airAt: () => 1, chokes: () => 0, pull: () => [0, 0], stopped: (_, x, z) => ({ x, z }) });

/** `rows`: [{ name, age, drawn: "him" | "her", x, z, turn, stays }], all of them grown up: talk/town.js `folk`, whose `turn` 0 looks south. `built`: a robot, which runs from nothing and doesn't bleed. Whoever has a `suit` on is outside, where there is no air. Whoever `stays` has a place there (behind the bar, in the alley) and leaves it only when there is shooting; `acts`: what they do there meanwhile ({ step(one, dt, whoever sees them), pose(row, one) }, as stations/hands.js has it).
    Each row gets `body`, the one who moves, and a body that has `talks` ({ x, z }) stands still and looks there. `city`: walk/plan.js; `air`: leak.js; `solid`: walk/solid.js; `looks(row)`: { shape, look } of somebody he has made, or null; with `dress(person)` where something is laid over them once they stand there; or { found() } where they are a body of their own (races/found.js); `toSun`: { value } the way to the Sun; `ready(group)`: settles once they can be drawn without a stop, and they are seen from then on; `cast`: people/castOf.js, where several share one. */
export const createPeople = ({ scene, base, city, air, solid, looks = () => null, ground = 0.02, toSun = null, airy = null, ready = null, cast = createCast(base) }) => {
  const all = [], parts = new Map(), inside = airIn(city); let gone = false;
  // (Whoever has a suit on goes about outside, where the domes let nobody else.)
  const walls = (x, z) => solid.clear(x, z), clear = (x, z) => { const to = solid.clear(x, z); if (!inside) return to; const in_ = inside(to.x, to.z); return Math.hypot(in_.x - to.x, in_.z - to.z) > 1e-6 ? solid.clear(in_.x, in_.z) : to; }, free = (x, z) => { const got = solid.clear(x, z, 0.4); return Math.hypot(got.x - x, got.z - z) < 1e-6; };
  // The piece of the city somebody goes about in: the dome they are under, or as much of the open town round the plot they stand on.
  const partOf = (x, z) => {
    const dome = air.under(x, z), mid = dome >= 0 ? air.domes[dome] : city.plots.map((one) => plotMiddle(one.at)).reduce((a, b) => (Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a), { x, z: z + 1e6 }), key = `${Math.round(mid.x)}:${Math.round(mid.z)}`; if (parts.has(key)) return parts.get(key);
    const ways = createWays(mid, free), exits = dome < 0 ? [] : air.ways.filter((way) => way.sides.includes(dome)).map((way) => { const side = way.sides[0] === dome ? 1 : -1, px = way.x - Math.cos(way.turn) * side * 7.6, pz = way.z - Math.sin(way.turn) * side * 7.6; return { way, side, x: px, z: pz, field: ways.field(px, pz) }; }), made = { ways, exits, dome: Math.max(0, dome), air: dome < 0 ? OPEN : air }; parts.set(key, made); return made;
  };
  const show = (one, dt) => {
    const { view } = one, { body, x, group, person } = view, step = solid.step?.(one.x, one.z) || 0; view.up = dt && view.up !== undefined ? view.up + Math.max(-dt * 0.8, Math.min(dt * 0.8, step - view.up)) : step; group.position.set(one.x, ground + view.up, one.z); group.rotation.y = Math.PI - one.turn; if (view.found) { view.found.show(one, dt, view.far); return; }
    if (one.health > 0) { goes(x, one, view); if (one.row?.acts && !one.afraid) one.row.acts.pose(x, one); } else { if (!view.down) { view.down = lies(new Float64Array(SIZE), one.way, view, one.luck, (row) => body.rest(row) - 0.02); view.from = x.slice(); person.setFace({ smile: 0, browUp: 0, stare: 0, open: 0.25, blinkL: 1, blinkR: 1 }); } falls(x, view.from, view.down, Math.min(1, one.dead / 0.95)); }
    for (const l of LEG) x[l + FY] = Math.max(0, x[l + FY]); pose(body, x); group.updateMatrixWorld(true); person.update?.(dt);
  };
  return {
    all,
    /** `awaits`: they are made, and not there yet: whoever asked says when (`row.body.awaits`). `wears(person)`: what is laid over how they look, before the graphics card is asked for it. */
    async fill(rows, each = () => {}, { awaits = false, wears = null } = {}) {
      const from = await cast.open(), past = async () => { if (isQuiet()) await breathe(); return gone; }; if (gone) return;
      for (const row of rows) {
        const own = (await looks(row)) || newcomer(row.drawn, row.name, { age: row.age, family: row.family || "" }), found = own.found ? await own.found() : null, person = found?.person || from.create(row.drawn, own); if (!found) { person.strides = true; await person.settled; if (!(await past())) await own.dress?.(person); } if (await past()) { person.dispose(); return; }
        const group = new Group(), body = found || new Body(row.drawn).attach(person); if (await past()) { person.dispose(); return; } const part = partOf(row.x, row.z), at = row.stays || !part.ways.spots.length ? [row.x, row.z] : part.ways.spots.reduce((a, b) => (Math.hypot(b[0] - row.x, b[1] - row.z) < Math.hypot(a[0] - row.x, a[1] - row.z) ? b : a)); group.add(person.root); group.visible = !ready; scene.add(group);
        const one = createOne({ id: row.name, x: at[0], z: at[1], turn: Math.PI - (row.turn || 0), luck: (all.length * 0.37 + 0.13) % 1, stays: Boolean(row.stays) }); one.awaits = awaits; one.steady = Boolean(row.built); one.part = part; one.row = row; one.name = row.name; one.start = { x: one.x, z: one.z, turn: one.turn, stays: one.stays }; one.view = found ? { person, group, body, found, far: 0 } : { person, group, body, x: new Float64Array(SIZE), ...buildOf(body) }; show(one, 0); if (await past()) { group.removeFromParent(); person.dispose(); return; } if (!found) { hangFree(person); lightOn(person, toSun, airy); } wears?.(person); if (ready) { person.root.traverse((mesh) => { if (mesh.isMesh) mesh.castShadow = !mesh.userData.clear; }); await ready(group); if (gone) { group.removeFromParent(); person.dispose(); return; } group.visible = !awaits; } row.body = one; all.push(one); each(row, all.length); await (isQuiet() ? breathe() : new Promise((go) => { setTimeout(go, 0); }));
      }
    },
    /** Somebody has gone out of the picture and doesn't come back. */
    leave(row) { const n = all.indexOf(row.body); if (n < 0) return; const { view } = all[n]; view.group.removeFromParent(); view.person.dispose(); all.splice(n, 1); row.body = null; },
    /** The nearest somebody a shot meets: [{ one, far, part, times }], sorted. */
    met(from_, way) {
      const out = [];
      for (const one of all) {
        if (one.awaits) continue; const dx = one.x - from_[0], dz = one.z - from_[2], along = dx * way[0] + dz * way[2]; if (along < -2 || Math.hypot(dx - way[0] * along, dz - way[2] * along) > 2.4 + Math.abs(way[1]) * 3) continue;
        const { P } = one.view.body, t = Math.PI - one.turn, c = Math.cos(t), s = Math.sin(t), world = (p) => [one.x + p[0] * c + p[2] * s, base_ + p[1], one.z - p[0] * s + p[2] * c], base_ = ground + (one.view.up || 0), up = P[N.head].map((v, k) => v + (v - P[N.neck02][k]) * 1.1); let best = null;
        const try_ = (a, b, r, part, times) => { const far = rod(from_, way, world(a), world(b), r); if (far !== null && (!best || far < best.far)) best = { one, far, part, times }; };
        try_(P[N.head], up, 0.105, "head", HEAD); try_(P[0], P[N.spine01], 0.165, "body", 1); try_(P[N.spine01], P[N.neck02], 0.12, "body", 1.2); for (const q of ["L", "R"]) { try_(P[N[`upperleg01.${q}`]], P[N[`lowerleg01.${q}`]], 0.085, "leg", 0.6); try_(P[N[`lowerleg01.${q}`]], P[N[`foot.${q}`]], 0.06, "leg", 0.5); try_(P[N[`upperarm01.${q}`]], P[N[`lowerarm01.${q}`]], 0.055, "arm", 0.5); try_(P[N[`lowerarm01.${q}`]], P[N[`wrist.${q}`]], 0.045, "arm", 0.4); }
        if (best) out.push(best);
      }
      return out.sort((a, b) => a.far - b.far);
    },
    hurt: hurtOne, /** A shot is heard, or something quieter `within` so many metres. */ hear(where, within) { for (const one of all) hears(one, where, within); },
    alive: () => all.filter((one) => one.health > 0).length,
    /** One moment. `threat`: who shoots; `camera` and `reach`: whom to draw. */
    step(dt, { threat, camera, reach = 90 }) { const e = camera.matrixWorld.elements, lost = []; for (const one of all) { const was = one.health > 0; if (one.row.acts && was && !one.afraid) one.row.acts.step(one, dt, { x: e[12], z: e[14] }); else stepOne(one, dt, { ...one.part, threat, clear: one.row.suit ? walls : clear, others: [...(threat ? [threat] : []), ...all.filter((other) => other !== one && other.health > 0 && !other.awaits)] }); if (was && one.health <= 0) lost.push(one); const { group, person } = one.view, dx = one.x - e[12], dz = one.z - e[14], far = one.view.far = Math.hypot(dx, dz); group.visible = !one.awaits && far < reach && (far < 6 || -(dx * e[8] + dz * e[10]) > -4); if (one.view.near !== far < 32) { one.view.near = far < 32; person.root.traverse((mesh) => { if (mesh.isMesh) mesh.castShadow = one.view.near && !mesh.userData.clear; }); } person.seenFrom?.(far); if (one.dead > 1.4 && one.view.still) continue; if (Boolean(one.talks) !== Boolean(one.view.talks)) { one.view.talks = Boolean(one.talks); if (one.health > 0 && !one.view.scared) person.setFace({ smile: one.talks ? 0.35 : 0.1, browUp: one.talks ? 0.15 : 0 }); } one.view.still = one.dead > 1.4; if (group.visible || one.view.still) show(one, dt); if (was && one.afraid > 0 && !one.view.scared) { one.view.scared = true; person.setFace({ smile: 0, browUp: 0.8, browIn: 0.7, stare: 0.6, open: 0.3 }); } } return lost; },
    /** Everybody whole again and where they began. */
    clear() { for (const one of all) { const { view, start, id, luck } = one; Object.assign(one, createOne({ id, luck, ...start }), { view, start, name: one.row.name, goal: null, choked: false, talks: null }); Object.assign(view, { down: null, from: null, still: false, scared: false }); view.person.setFace({ smile: 0.1, browUp: 0, browIn: 0, stare: 0, open: 0, blinkL: 0, blinkR: 0 }); show(one, 0); } },
    dispose() { gone = true; for (const one of all) { one.view.group.removeFromParent(); one.view.person.dispose(); } all.length = 0; cast.dispose(); },
  };
};
// Where a line first comes within r of a rod from a to b; null if never.
const rod = (from, way, a, b, r) => {
  let best = null; const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...u) || 1e-6, many = Math.max(1, Math.ceil(l / (r * 0.8)));
  for (let n = 0; n <= many; n += 1) { const t = n / many, px = a[0] + u[0] * t - from[0], py = a[1] + u[1] * t - from[1], pz = a[2] + u[2] * t - from[2], along = px * way[0] + py * way[1] + pz * way[2], off = px * px + py * py + pz * pz - along * along; if (off > r * r) continue; const far = along - Math.sqrt(r * r - off); if (far > 0 && (best === null || far < best)) best = far; } return best;
};
