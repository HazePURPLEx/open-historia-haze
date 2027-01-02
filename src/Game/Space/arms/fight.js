/*! Open Historia — a fight on foot: his weapons, what they hit, and what hunts him, in the land he walks in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It hangs on a walk (walk/scene.js, walk/walker.js) and changes nothing there. Whose weapons they are and what is in them comes from outside (`mine`), so that the game's own things stay the one record.
import { Raycaster, Vector3 } from "three";
import { EYE } from "../walk/walker.js";
import { createPack } from "./beast.js";
import { createBlasts } from "./blast.js";
import { createHunter, hitHunter, hurtHunter, stepHunter } from "./foes.js";
import { createGlass } from "./glass.js";
import { createHold } from "./hold.js";
import { createRockets, harmAt } from "./rockets.js";
import { createShooter, swept, waysOf } from "./shooter.js";
import { createSparks } from "./sparks.js";

export const MY_HEALTH = 100, MENDS = Object.freeze({ after: 5, each: 14 });
// (An animal of made/beasts/ has `say`: what it is.)
const madeOf = (one) => (one.say ? "flesh" : one.row?.built ? "steel" : "man");
/** `clear(x, z)`: walls; `solids`: what else stops a shot (three.js); `city` and `air` (leak.js): the domes whose glass can be shot; `people`: people.js; `rocket`: { harm, bursts } of a rocket, where he has set them otherwise (carriedArms.js), and `blade`: { harm } of a sword; `tell(what, more)`: said to the page: "hurt", "beaten", "choked", "killed", "man", "hit", "hole", "burst", "shut", and "lost" with the plot of a dome in which nobody can breathe any more. "man" is somebody who died; `choked`: for want of air, not by a shot. */
export const createFight = ({ walk, walker, clear = (x, z) => ({ x, z }), solids = [], range = null, city = null, air = null, people = () => null, sounds, tell = () => {}, most = 24, rocket = {}, blade = {} }) => {
  const { scene, camera, all, ground } = walk, { me } = walker, hold = createHold({ scene, camera, all }), sparks = createSparks(scene, { ground, light: all.sunTint.value.clone().multiplyScalar(1.15), caseStuff: hold.stuff }), rays = new Raycaster(), guns = new Map(), glass = air?.domes.length ? createGlass(walk, city, air, sparks) : null; // (What hunts him is only made once something does.)
  let rockets = null, blasts = null; const blastsOf = () => (blasts ??= createBlasts(scene, { all, stuff: hold.stuff, ground })), rocketsOf = () => (rockets ??= createRockets({ scene, stuff: hold.stuff, sparks, trail: (at, way) => blastsOf().trail(at, way), meets, lands: burst }));
  let pack = null; const packs = () => { if (!pack) { pack = createPack(all, most); scene.add(pack.group); } return pack; };
  let gun = null, id = "", hunters = [], health = MY_HEALTH, unhurt = 99, strode = 0, back = 0, calls = 0, marked = 0, lastWall = null, wallAge = 9, choking = 0; const from3 = new Vector3(), way3 = new Vector3();
  // Where the ground first stands higher than the shot: found by strides, then by halves.
  const toGround = (from, way, most_) => { let last = 0; for (let t = 1; t < most_; t += 1 + t * 0.012) { if (from[1] + way[1] * t > 160 && way[1] > 0) return null; if (from[1] + way[1] * t < ground(from[0] + way[0] * t, from[2] + way[2] * t)) { let a = last, b = t; for (let n = 0; n < 12; n += 1) { const m = (a + b) / 2; if (from[1] + way[1] * m < ground(from[0] + way[0] * m, from[2] + way[2] * m)) b = m; else a = m; } return b; } last = t; } return null; };
  const look = () => { const up = Math.cos(me.up); return [Math.sin(me.turn) * up, Math.sin(me.up), -Math.cos(me.turn) * up]; }, eye = () => [camera.position.x, camera.position.y, camera.position.z], pan = (x, z) => { const dx = x - me.x, dz = z - me.z, l = Math.hypot(dx, dz) || 1; return Math.max(-0.9, Math.min(0.9, (dx * Math.cos(me.turn) + dz * Math.sin(me.turn)) / l)); };
  const walls = (from, way, reach) => { rays.set(from3.set(...from), way3.set(...way)); rays.far = reach; const hit = solids.length ? rays.intersectObjects(solids, false)[0] : null; return hit ? { far: hit.distance, n: hit.face ? [hit.face.normal.x, hit.face.normal.y, hit.face.normal.z].map((v) => (hit.face.normal.dot(way3) > 0 ? -v : v)) : [0, 1, 0] } : null; };
  // (What stands in the way of a beam is asked for twenty times a second: a city is a lot to ask.)
  const beamWall = (from, way, reach, dt) => { wallAge += dt; if (wallAge > 0.05) { wallAge = 0; lastWall = walls(from, way, reach); } return lastWall; };
  const kill = (one) => { const far = Math.hypot(one.x - me.x, one.z - me.z); sounds.shriek(far, pan(one.x, one.z)); tell("killed", one); };
  // One ball, dart or beam on its way. What it meets is hurt; gives where it ended.
  const fly = (arm, from, way, harm, { wall, quiet = false, big = 1 }) => {
    const past = []; let left = harm; const land = toGround(from, way, arm.reach); let end = Math.min(arm.reach, land ?? Infinity, wall?.far ?? Infinity); const steel = range?.hit(from, way), met = hunters.map((one) => ({ one, hit: hitHunter(one, from, way) })).filter(({ hit }) => hit && hit.far < end).sort((a, b) => a.hit.far - b.hit.far), at = (far) => from.map((v, k) => v + way[k] * far), back_ = way.map((v) => -v);
    // People: the first one it meets, or all of them for a dart that goes through.
    for (const hit of (people()?.met(from, way) || []).filter((one) => one.far < end).slice(0, arm.through ? 99 : 1)) { if (met.length && met[0].hit.far < hit.far && !arm.through) break; if (steel && steel.far < hit.far && !arm.through) break; const was = hit.one.health > 0; if (!quiet || Math.random() < 0.3) sparks.burst(madeOf(hit.one), at(hit.far), back_, big); if (was) { marked = 0.12; tell("hit", hit.part); if (!quiet) sounds.flesh(hit.far); if (people().hurt(hit.one, harm * hit.times, [way[0], way[2]])) { marked = 0.3; tell("man", hit.one); } } if (!arm.through) end = hit.far; }
    // Glass on the way there: it goes on through, and the pane is the worse for it.
    if (glass) for (let n = 0; n < 6; n += 1) { const pane = glass.meets(from, way, end, past); if (!pane) break; past.push(pane); const what = glass.struck(pane, left); if (!quiet) sounds.glass(pane.far, what === "burst"); if (what === "hole" || quiet) { if (!quiet || Math.random() < 0.3) sparks.burst("glass", pane.at, pane.n, quiet ? 0.3 : big); } if (what) tell(what, pane); }
    for (const { one, hit } of arm.through ? met : met.slice(0, 1)) { if (steel && steel.far < hit.far && !arm.through) break; const was = one.health > 0; if (!quiet || Math.random() < 0.3) sparks.burst("flesh", at(hit.far), back_, big); if (was) { marked = 0.12; tell("hit", hit.part); if (!quiet) sounds.flesh(hit.far); if (hurtHunter(one, harm * hit.times)) { marked = 0.3; kill(one); } } if (!arm.through) end = hit.far; }
    if (steel && steel.far < end) { if (!quiet) { range.struck(steel, big); sounds.steel(steel.far, Math.min(1, big)); sparks.burst("steel", steel.at, steel.n, big); } else { steel.thing.speed += 0.02; sparks.ember(steel.at); } if (!arm.through) end = steel.far; marked = 0.12; }
    if (end < arm.reach && end === land) { const p = at(end), e = 0.3, n = [ground(p[0] - e, p[2]) - ground(p[0] + e, p[2]), 2 * e, ground(p[0], p[2] - e) - ground(p[0], p[2] + e)], l = Math.hypot(...n); if (!quiet || Math.random() < 0.35) sparks.burst("ground", p, n.map((v) => v / l), quiet ? 0.2 : big); if (!quiet && end < 60) sounds.ground(end); } else if (end < arm.reach && wall && end === wall.far) { sparks.burst("wall", at(end), wall.n, quiet ? 0.2 : big * 0.7); if (glass && (!quiet || Math.random() < 0.12)) glass.mark(at(end), wall.n, quiet ? 0.05 : 0.05 + 0.05 * big); if (!quiet && end < 60) sounds.ground(end); }
    return at(end);
  };
  // The first thing a rocket meets on a stretch of its way. (The wall and the ground it was sent to are known when it leaves.)
  const meets = (from, way, far) => { const all = [people()?.met(from, way)[0], range?.hit(from, way), glass?.meets(from, way, far), ...hunters.map((one) => { const hit = hitHunter(one, from, way); return hit && { ...hit, one }; })].filter((one) => one && one.far <= far); return all.sort((a, b) => a.far - b.far)[0] || null; };
  // It bursts: whoever it struck takes all of it, everybody near takes what is left of it there, unless a wall stands between. He himself is never hurt by it.
  const burst = (at, way, arm, hit) => {
    const wide = rocket.bursts ?? arm.bursts, harm = rocket.harm ?? arm.harm, off = Math.hypot(...at.map((v, k) => v - camera.position.getComponent(k))), out = at.map((v, k) => v - way[k] * 0.35), wall = hit ? null : walls(out, way, 2), n = hit ? hit.n || way.map((v) => -v) : wall?.n || [0, 1, 0];
    const share = (to, struck) => { if (struck) return harm; const go = to.map((v, k) => v - out[k]), l = Math.hypot(...go) || 1e-3, some = harmAt(harm, l, wide); return some > 0 && !(solids.length && walls(out, go.map((v) => v / l), l - 0.2)) ? some : 0; };
    blastsOf().burst(at, n, wide); hold.glares([0, 1, 2].map((k) => at[k] + n[k] * 0.8), 170); sounds.boom(off, pan(at[0], at[2])); people()?.hear(me); people()?.hear({ x: at[0], z: at[2] }); const shake = Math.max(0, 1 - off / 45) ** 2; if (shake > 0) { walker.look((Math.random() - 0.5) * 0.05 * shake, 0.035 * shake); back += 0.035 * shake; }
    for (const one of people()?.all || []) { if (one.health <= 0 || one.awaits) continue; const some = share([one.x, ground(one.x, one.z) + 1, one.z], hit?.one === one); if (!some) continue; marked = 0.12; tell("hit", "body"); sparks.burst(madeOf(one), [one.x, ground(one.x, one.z) + 1, one.z], n, 1); if (people().hurt(one, some, [one.x - out[0], one.z - out[2]])) { marked = 0.3; tell("man", one); } }
    for (const one of hunters) { if (one.health <= 0) continue; const some = share([one.x, ground(one.x, one.z) + 0.5, one.z], hit?.one === one); if (!some) continue; marked = 0.12; tell("hit", "body"); if (hurtHunter(one, some)) { marked = 0.3; kill(one); } }
    range?.blown(at, wide); if (glass) { const all = glass.near(at, wide).filter((one) => !(hit?.pane === one.pane && hit.dome === one.dome)); let loud = false; for (const one of [...(hit && "pane" in hit ? [hit] : []), ...all]) { const some = one === hit ? harm : harmAt(harm, one.away, wide), what = some > 0 && (one === hit || !walls(out, one.at.map((v, k) => (v - out[k]) / (one.away || 1)), one.away - 0.2)) ? glass.struck(one, some) : ""; if (what) { loud ||= what === "burst"; tell(what, one); } } if (loud) sounds.glass(off, true); const floor = ground(at[0], at[2]); if (!hit) glass.soot(at, n, 2.4); if (n[1] < 0.6 && at[1] - floor < 2.5) glass.soot([at[0] + n[0] * 0.5, floor, at[2] + n[2] * 0.5], [0, 1, 0], 2.9); }
  };
  const shoot = () => {
    const { arm } = gun, from = eye(), way = look(), wall = walls(from, way, arm.reach), ways = waysOf(arm, gun.aim, way, Math.min(1, Math.hypot(me.vx, me.vz) / 4)), tip = hold.muzzle().toArray(), big = { pistol: 0.7, shotgun: 0.5, rifle: 0.9, long: 1.8, coil: 1.8 }[gun.kind];
    if (arm.flies) blastsOf().launch(from.map((v, k) => tip[k] - way[k] * 1.25), tip, way);
    if (arm.flies) rocketsOf().launch({ from, way: ways[0], tip, arm, ends: Math.min(arm.reach, toGround(from, ways[0], arm.reach) ?? Infinity, walls(from, ways[0], arm.reach)?.far ?? Infinity) });
    else for (const one of ways) { const end = fly(arm, from, one, arm.harm, { wall, big }); if (gun.kind === "coil") { const { hue } = hold; sparks.trail(tip, end, { color: hue ? hue.map((v) => 0.2 + 4.2 * v) : [1.1, 2.4, 4.4], life: 0.42, wide: 0.012 }); sparks.trail(tip, end, { color: hue ? hue.map((v) => 4 + 7 * v) : [5, 8, 11], life: 0.09, wide: 0.02 }); } else if (gun.kind !== "shotgun" || Math.random() < 0.4) { const l = Math.hypot(...end.map((v, k) => v - tip[k])), a = Math.min(0.5, 6 / l), b = Math.min(1, a + 45 / l); sparks.trail(tip.map((v, k) => v + (end[k] - v) * a), tip.map((v, k) => v + (end[k] - v) * b), { life: 0.045, wide: 0.004 }); } }
    sounds.shot(gun.kind); people()?.hear(me); sparks.smoke(tip, way, gun.kind === "launcher" ? 5 : gun.kind === "shotgun" || gun.kind === "long" ? 2.4 : 1); if (tip[1] - ground(tip[0], tip[2]) < 1.9 && ["shotgun", "long", "coil", "launcher"].includes(gun.kind)) for (let n = 0; n < 3; n += 1) sparks.dust(me.x + way[0] * 1.6, ground(me.x + way[0] * 1.6, me.z + way[2] * 1.6), me.z + way[2] * 1.6);
    const port = hold.port(); if (port && gun.kind !== "long") { const r = [Math.cos(me.turn), 0, Math.sin(me.turn)]; sparks.eject(port.toArray(), r.map((v, k) => v * (1.6 + Math.random()) + (k === 1 ? 1.9 + Math.random() : 0) - way[k] * 0.4 + (k === 0 ? me.vx : k === 2 ? me.vz : 0)), me.turn, { pistol: 1, rifle: 1.4, shotgun: 2.2 }[gun.kind]); }
    const kick = (arm.kick * (1 - gun.aim * 0.3) * Math.PI) / 180; walker.look((Math.random() - 0.5) * kick * 0.6, kick); back += kick * (arm.auto ? 0.55 : 0.8);
  };
  // A sweep of a blade: everybody in front of him that it reaches, unless a wall stands between, and the glass, the steel or the wall it runs into. It is quiet: only who is near somebody it struck runs.
  const cut = () => {
    const { arm } = gun, harm = blade.harm ?? arm.harm, way = look(), from = eye(), breast = [from[0], from[1] - 0.35, from[2]], at = (one, high) => [one.x, ground(one.x, one.z) + high, one.z]; let met = false;
    const all = [...(people()?.all || []).filter((one) => !one.awaits).map((one) => ({ one, high: 1.15, folk: true })), ...hunters.map((one) => ({ one, high: 0.5 }))];
    for (const { one, high, folk } of all) {
      if (one.health <= 0 || swept(arm, [me.x, me.z], way, [one.x, one.z]) < 0) continue; const to = at(one, high), go = to.map((v, k) => v - breast[k]), l = Math.hypot(...go) || 1e-3; if (solids.length && walls(breast, go.map((v) => v / l), l - 0.2)) continue;
      met = true; marked = 0.12; tell("hit", "body"); sounds.flesh(l); sparks.burst(madeOf(one), to.map((v, k) => v - (go[k] / l) * 0.14), go.map((v) => -v / l), 1.3); if (!(harm > 0)) continue;
      if (folk) { if (people().hurt(one, harm, [go[0] / l, go[2] / l])) { marked = 0.3; tell("man", one); } people().hear({ x: one.x, z: one.z }, 20); } else if (hurtHunter(one, harm)) { marked = 0.3; kill(one); }
    }
    const panes = new Set(), steels = new Set(), right = [Math.cos(me.turn), 0, Math.sin(me.turn)]; for (let n = -2; n <= 2; n += 1) {
      const lean = (n / 2) * ((arm.swings / 2) * Math.PI) / 180, ray = way.map((v, k) => v * Math.cos(lean) + right[k] * Math.sin(lean)), l = Math.hypot(...ray), to = ray.map((v) => v / l), wall = walls(from, to, arm.reach), far = wall?.far ?? arm.reach, pane = glass?.meets(from, to, far), steel = range?.hit(from, to);
      if (pane && !panes.has(`${pane.dome}/${pane.pane}`)) { panes.add(`${pane.dome}/${pane.pane}`); const what = harm > 0 ? glass.struck(pane, harm) : ""; if (what) { sounds.glass(pane.far, what === "burst"); sparks.burst("glass", pane.at, pane.n, 1); tell(what, pane); } }
      if (steel && steel.far < far && !steels.has(steel.thing)) { steels.add(steel.thing); range.struck(steel, 1); sounds.steel(steel.far, 0.8); sparks.burst("steel", steel.at, steel.n, 1); }
      else if (n === 0 && wall && !met && !pane) { const p = from.map((v, k) => v + to[k] * wall.far); sparks.burst("wall", p, wall.n, 0.6); glass?.mark(p, wall.n, 0.07); sounds.steel(wall.far, 0.3); sounds.ground(wall.far); }
    }
  };
  return {
    hold, sparks, get pack() { return packs(); }, range, get gun() { return gun; }, get id() { return id; }, get health() { return health; }, get hunters() { return hunters; }, get marked() { return marked; },
    /** Takes one of his weapons in his hands. */
    draw(next, kind, look = "") { if (next === id && gun) return; if (gun?.burning) sounds.beam(false); id = next; if (!guns.has(id)) guns.set(id, createShooter({ kind })); gun = guns.get(id); Object.assign(gun, { draw: 0, aim: 0, loading: false, load: 0, charge: 0, burning: false }); hold.take(kind, look); },
    /** Nothing is in his hands that he no longer has with him. */
    forget(ids) { for (const key of [...guns.keys()]) if (!ids.includes(key)) guns.delete(key); if (!ids.includes(id)) { gun = null; id = ""; hold.away(); } },
    /** The hive comes: `many` at once, from `turn` (radians, the way they come from), between near and far metres off. */
    hunt({ many, turn = 0, wide = 1.2, near = 55, far = 85 }) { packs(); for (let n = 0; n < many; n += 1) { const a = turn + (many > 1 ? (n / (many - 1) - 0.5) * wide : 0) + (Math.random() - 0.5) * 0.2, r = near + Math.random() * (far - near), to = clear(me.x + Math.sin(a) * r, me.z - Math.cos(a) * r); hunters.push(createHunter({ id: (calls += 1), x: to.x, z: to.z, turn: a + Math.PI, ground, luck: Math.random() })); } },
    /** He is himself again. */ mend() { health = MY_HEALTH; unhurt = 99; choking = 0; },
    alive: () => hunters.filter((one) => one.health > 0).length, clear() { hunters = []; health = MY_HEALTH; unhurt = 99; sparks.clear(); rockets?.clear(); blasts?.clear(); range?.clear(); glass?.clear(); people()?.clear(); choking = 0; },
    /** One moment. `held`: walker.js's keys and { fire, aim, load }. */
    step(dt, held, { fov = 65, tall = 900 } = {}) {
      const aimed = gun ? (2 * Math.atan(Math.tan((fov * Math.PI) / 360) / gun.arm.zoom) * 180) / Math.PI : fov; const aloft = me.air; walker.step(dt, held); if (aloft && !me.air) { sounds.step(true); sparks.dust(me.x, me.y, me.z); } marked = Math.max(0, marked - dt);
      if (back > 0) { const some = Math.min(back, back * dt * 7 + 0.0002); back -= some; walker.look(0, -some); }
      const speed = Math.hypot(me.vx, me.vz); if (me.steps - strode > (speed > 3 ? 1.5 : 0.78)) { strode = me.steps; sounds.step(speed > 3); if (speed > 3) sparks.dust(me.x, me.y, me.z); }
      camera.position.set(me.x, me.y + EYE + Math.sin(me.steps * 4.2) * 0.018 * Math.min(1, speed) * (1 - (gun?.aim || 0) * 0.8), me.z); const way = look(); camera.lookAt(camera.position.x + way[0], camera.position.y + way[1], camera.position.z + way[2]); camera.updateMatrixWorld();
      if (gun) {
        const events = gun.step(dt, held); hold.show(dt, gun, me, { fov, aimed, still: held.fire || gun.loading || gun.charge > 0 });
        for (const event of events) { if (event.type === "loading") sounds.loading(gun.kind, gun.arm.reload); else if (event.type === "in" && gun.arm.each) sounds.shell(); else if (event.type === "charge") sounds.charge(); else if (event.type === "beam") sounds.beam(true); else if (event.type === "beamOff") sounds.beam(false); hold.saw(event); if (event.type === "shot") shoot(); if (event.type === "swing") sounds.swing(); if (event.type === "cut") cut(); if (event.type === "burn") { const from = eye(), end = fly(gun.arm, from, way, event.harm, { wall: beamWall(from, way, gun.arm.reach, dt), quiet: true, big: 0.3 }), tip = hold.muzzle().toArray(), { hue } = hold; const long = { life: Math.max(0.02, dt * 1.2), steady: true }, thick = hold.heavy; sparks.trail(tip, end, { color: hue ? hue.map((v) => 0.3 + (0.9 + 1.5 * thick) * v) : [3, 0.7, 0.25], wide: 0.007 * thick, ...long }); sparks.trail(tip, end, { color: hue ? hue.map((v) => 0.02 + 0.3 * thick * v) : [0.3, 0.04, 0.012], wide: 0.028 * thick, ...long }); } if (event.type === "beam") people()?.hear(me); }
      }
      const alive = health > 0 ? { x: me.x, z: me.z } : null; let hurt = 0; for (const one of hunters) { const bite = stepHunter(one, dt, { me: alive, ground, clear, others: hunters }); if (bite) { hurt += bite; tell("bitten", pan(one.x, one.z)); } if (one.health > 0 && Math.random() < dt * 0.5) sounds.rattle(Math.hypot(one.x - me.x, one.z - me.z), pan(one.x, one.z)); }
      hunters = hunters.filter((one) => one.dead < 22); pack?.show(hunters); unhurt += dt; if (hurt && health > 0) { health = Math.max(0, health - hurt); unhurt = 0; sounds.bite(); walker.look((Math.random() - 0.5) * 0.08, 0.03); tell("hurt", hurt); if (!health) tell("beaten"); } else if (health > 0 && unhurt > MENDS.after) health = Math.min(MY_HEALTH, health + MENDS.each * dt);
      // The air: a dome that leaks drags at him, and thin air takes his breath.
      if (air) { for (const n of air.step(dt)) { sounds.shutter(); tell("shut", n); } for (const at of air.gone()) tell("lost", at); const at = air.under(me.x, me.z); if (at >= 0) { const [px, pz] = air.pull(me.x, me.z); if (px || pz) { const to = clear(me.x + px * dt, me.z + pz * dt); me.x = to.x; me.z = to.z; } const takes = air.chokes(me.x, me.z, dt); if (takes && health > 0) { unhurt = 0; health = Math.max(0, health - takes); choking += dt; if (choking > 1.6) { choking = 0; sounds.gasp(); } if (!health) tell("choked"); } sounds.wind(Math.hypot(px, pz) / 3.4 + (air.domes[at].open.length ? 0.25 : air.domes[at].holes ? 0.05 : 0) * air.domes[at].air); sounds.siren(air.domes[at].open.length > 0 && air.domes[at].air > 0.1); } else { sounds.wind(0); sounds.siren(false); } }
      people()?.step(dt, { threat: me, camera }).forEach((one) => { if (one.choked) tell("man", one); }); glass?.step(dt, me); range?.step(dt); rockets?.step(dt); blasts?.step(dt, camera); sparks.step(dt, tall);
    },
    dispose() { rockets?.dispose(); blasts?.dispose(); hold.dispose(); sparks.dispose(); pack?.dispose(); range?.dispose(); glass?.dispose(); people()?.dispose(); },
  };
};
