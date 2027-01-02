/*! Open Historia — made worlds: his weapon in the streets of a city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The weapons are the game's own (arms/): the same models, times, sounds, sparks and bursts as wherever he walks. What a shot meets here is asked of `meets`; a shot into a person throws up dust, never blood.
import { Group } from "three";
import { airOf } from "../../walk/air.js";
import { createBlasts } from "../../arms/blast.js";
import { createHold } from "../../arms/hold.js";
import { createRockets, harmAt } from "../../arms/rockets.js";
import { createShooter, swept, waysOf } from "../../arms/shooter.js";
import { createSounds } from "../../arms/sounds.js";
import { createSparks } from "../../arms/sparks.js";
import { fitted } from "../look.js";
import { lit } from "./shown.js";
import { breathe } from "../../../../runtime/quiet.js";

const BIG = { pistol: 0.7, shotgun: 0.5, rifle: 0.9, long: 1.8, coil: 1.8 }, HARD = { head: 3, body: 1, legs: 0.6 };
/** `first(from, to)`: what stands between two points, as a part of the way (made/shots.js); `meets(from, way, far)`: whom a shot meets, the nearest first: [{ what, one, far, part }]; `hurts(hit, harm, way)`: does it to them, and gives what they are made of ("wall", "steel", "shield"); `fired(loud)`: he has shot; `struck()`: how it is seen that he has hit; `round`: those near a burst: (at, wide) => [{ what, one, far, at }]. */
export const createGun = ({ made, walker, first, meets, hurts, near, fired = () => {}, struck = () => {}, dust = "#b9c4c4", dice = Math.random, calm = false }) => {
  // (All of it hangs under one group, which is where lit() looks for what still needs its last step.)
  const root = new Group(); made.scene.add(root); const { camera, all: here } = made, { me } = walker, all = { ...airOf({ air: 0.9, water: 0, life: 0, light: 1 }, { dust, sand: dust }), grain: here.grain, seconds: here.seconds }; all.toSun.value = here.toSun.value; const night = here.lamps?.value > 0; all.sunTint.value.set(night ? "#5f7f8c" : "#ffe9cf");
  const ground = (x, z) => made.ground(x, z, me.y + 1), hold = createHold({ scene: root, camera, all }), sparks = createSparks(root, { ground, light: all.sunTint.value.clone().multiplyScalar(1.5), caseStuff: hold.stuff }), blasts = createBlasts(root, { all, stuff: hold.stuff, ground }), sounds = createSounds(), guns = new Map(); let gun = null, id = "", back = 0, marked = 0, awake = false; const rack = new Group(); rack.visible = false; root.add(rack); fitted(hold.stuff, here); lit(root); hold.away();
  const eye = () => [camera.position.x, camera.position.y, camera.position.z], look = () => { const up = Math.cos(me.up); return [Math.sin(me.turn) * up, Math.sin(me.up), -Math.cos(me.turn) * up]; }, pan = (x, z) => { const dx = x - me.x, dz = z - me.z, l = Math.hypot(dx, dz) || 1; return Math.max(-0.9, Math.min(0.9, (dx * Math.cos(me.turn) + dz * Math.sin(me.turn)) / l)); };
  /** The wall or the ground in the way: { far, wall }, or null within `most`. */
  const stops = (from, way, most) => { const end = Math.min(most, 420), at = (t) => from.map((v, k) => v + way[k] * t), part = first(from, at(end)), far = part < 1 ? part * end : Infinity, in_ = (t) => { const p = at(t); return p[1] < ground(p[0], p[2]); }; let last = 0; for (let t = 0.4; t < Math.min(end, far); t += 0.35 + t * 0.006) { if (in_(t)) { let a = last, b = t; for (let n = 0; n < 8; n += 1) { const m = (a + b) / 2; if (in_(m)) b = m; else a = m; } return { far: b, wall: false }; } last = t; } if (part >= 1) return null; const p = at(far); return { far, wall: p[1] > ground(p[0], p[2]) + 0.15 }; };
  const leans = (p, wall, way) => { if (!wall) return [0, 1, 0]; const e = 0.25, l = Math.hypot(way[0], way[2]) || 1; void e; return [-way[0] / l, 0.1, -way[2] / l]; };
  const does = (hit, harm, way, p, big, quiet) => { const of = hurts(hit, harm * (HARD[hit.part] || 1), way, p); marked = 0.14; struck(hit); if (of && (!quiet || dice() < 0.25)) sparks.burst(of === "shield" ? "glass" : of, p, way.map((v) => -v), of === "shield" ? 0.5 : big); if (!quiet) { if (of === "steel") sounds.steel(hit.far, 0.8); else if (of === "wall") sounds.flesh?.(hit.far); } };
  const fly = (arm, from, way, harm, { big = 1, quiet = false } = {}) => {
    const land = stops(from, way, arm.reach), end = land?.far ?? Math.min(420, arm.reach), at = (far) => from.map((v, k) => v + way[k] * far), hits = meets(from, way, end).slice(0, arm.through ? 99 : 1); for (const hit of hits) does(hit, harm, way, at(hit.far), big, quiet); if (hits.length && !arm.through) return at(hits[0].far);
    if (land && (!quiet || dice() < 0.3)) { sparks.burst("wall", at(end), leans(at(end), land.wall, way), quiet ? 0.2 : big * 0.8); if (!quiet && end < 60) sounds.ground(end); } return at(end);
  };
  const burst = (at, way, arm, hit) => {
    const out = at.map((v, k) => v - way[k] * 0.35), low = [out[0], Math.max(out[1], ground(out[0], out[2]) + 0.1), out[2]], off = Math.hypot(...at.map((v, k) => v - camera.position.getComponent(k))); blasts.burst(low, [0, 1, 0], arm.bursts); hold.glares([low[0], low[1] + 0.8, low[2]], 170); sounds.boom(off, pan(at[0], at[2]));
    for (const one of near(low, arm.bursts)) { const direct = hit && hit.one === one.one, go = one.at.map((v, k) => v - low[k]), l = Math.hypot(...go) || 1e-3, harm = direct ? arm.harm : harmAt(arm.harm, l, arm.bursts); if (harm <= 0 || (!direct && l > 0.6 && (stops(low, go.map((v) => v / l), l - 0.3)))) continue; does({ ...one, part: "body", far: l }, harm, go.map((v) => v / l), one.at, 1, true); }
    const shake = calm ? 0 : Math.max(0, 1 - off / 45) ** 2; if (shake > 0) { walker.look((dice() - 0.5) * 0.05 * shake, 0.035 * shake); back += 0.035 * shake; }
  };
  const rockets = createRockets({ scene: root, stuff: hold.stuff, sparks, trail: (at, way) => blasts.trail(at, way), meets: (from, way, far) => meets(from, way, far)[0] || null, lands: burst });
  const shoot = () => {
    const { arm } = gun, from = eye(), way = look(), ways = waysOf(arm, gun.aim, way, Math.min(1, Math.hypot(me.vx, me.vz) / 4), dice), tip = hold.muzzle().toArray(); fired(true);
    if (arm.flies) { blasts.launch(from.map((v, k) => tip[k] - way[k] * 1.25), tip, way); rockets.launch({ from, way: ways[0], tip, arm, ends: Math.min(arm.reach, stops(from, ways[0], arm.reach)?.far ?? 420) }); }
    else for (const to of ways) { const end = fly(arm, from, to, arm.harm, { big: BIG[gun.kind] || 1 }); if (gun.kind === "coil") { const { hue } = hold; sparks.trail(tip, end, { color: hue ? hue.map((v) => 0.2 + 4.2 * v) : [1.1, 2.4, 4.4], life: 0.42, wide: 0.012 }); } else if (gun.kind !== "shotgun" || dice() < 0.4) { const l = Math.hypot(...end.map((v, k) => v - tip[k])) || 1, a = Math.min(0.5, 5 / l), b = Math.min(1, a + 45 / l); sparks.trail(tip.map((v, k) => v + (end[k] - v) * a), tip.map((v, k) => v + (end[k] - v) * b), { life: 0.05, wide: 0.005, color: [5, 3.4, 1.6] }); } }
    sounds.shot(gun.kind); sparks.smoke(tip, way, gun.kind === "launcher" ? 5 : gun.kind === "shotgun" || gun.kind === "long" ? 2.4 : 1); const port = hold.port(); if (port && gun.kind !== "long") { const r = [Math.cos(me.turn), 0, Math.sin(me.turn)]; sparks.eject(port.toArray(), r.map((v, k) => v * (1.6 + dice()) + (k === 1 ? 1.9 + dice() : 0) - way[k] * 0.4), me.turn, { pistol: 1, rifle: 1.4, shotgun: 2.2 }[gun.kind] || 1); }
    const kick = (arm.kick * (1 - gun.aim * 0.3) * Math.PI) / 180; walker.look((dice() - 0.5) * kick * 0.6, kick); back += kick * (arm.auto ? 0.55 : 0.8);
  };
  const burns = (harm) => { const from = eye(), way = look(), tip = hold.muzzle().toArray(), end = fly({ ...gun.arm, through: false }, from, way, harm, { quiet: true }), { hue } = hold; sparks.trail(tip, end, { color: hue ? hue.map((v) => 0.6 + 5 * v) : [6, 1.6, 0.6], life: 0.03, wide: 0.012, steady: true }); };
  const cut = () => { const from = eye(), way = look(); fired(false); for (const one of near([me.x, me.y + 1.1, me.z], gun.arm.reach + 1)) { if (swept(gun.arm, [me.x, me.z], way, [one.at[0], one.at[2]]) < 0 || Math.abs(one.at[1] - from[1]) > 1.6) continue; does({ ...one, part: "body", far: 1 }, gun.arm.harm, way, one.at, 1, false); } };
  const quiet = () => { if (awake) sounds.beam(false); };
  return {
    sounds, sparks, blasts, hold, get gun() { return gun; }, get id() { return id; }, /** That he has just hit somebody, 0 to 1. */ get marked() { return marked / 0.14; },
    /** Those he may take later, [{ arm, look }]: made now, and in the scene where nobody sees them, so that nothing stops the picture when he draws one. */
    async readies(list) { let first = null; for (const { arm, look } of list) { try { await breathe(); const group = await hold.makes(arm, look); first ||= { arm, look, group }; rack.add(group); } catch (error) { console.warn("[city law] a weapon could not be made ready", error); } } /* (The hands and the fire at the muzzle hang on whatever he holds, so one of them is held for a moment.) */ if (first && !gun) { hold.take(first.arm, first.look); lit(root); hold.away(); rack.add(first.group); } lit(root); },
    /** Takes that thing of his in his hands: { id, arm, look }, or puts away what he holds (null). */
    take(one) { quiet(); if (!one) { gun = null; id = ""; hold.away(); return; } if (id !== one.id) { /* (Another weapon may bear the number of one that is no longer his.) */ if (guns.get(one.id)?.kind !== one.arm) guns.set(one.id, createShooter({ kind: one.arm })); gun = guns.get(one.id); id = one.id; Object.assign(gun, { draw: 0, aim: 0, loading: false, load: 0 }); } hold.take(one.arm, one.look); lit(root); },
    /** So that sound may be made: a key or the mouse was pressed. */ wake() { sounds.wake?.(); awake = true; },
    step(dt, held, may = true) {
      marked = Math.max(0, marked - dt); if (gun) for (const event of gun.step(dt, may ? held : {})) { hold.saw(event); if (event.type === "shot") shoot(); else if (event.type === "burn") { burns(event.harm); fired(true); } else if (event.type === "beam") sounds.beam(true); else if (event.type === "beamOff") sounds.beam(false); else if (event.type === "charge") sounds.charge(); else if (event.type === "swing") sounds.swing(); else if (event.type === "cut") cut(); else if (event.type === "loading") sounds.loading(gun.kind, gun.arm.reload); else if (event.type === "in" && gun.kind === "shotgun") sounds.shell?.(); }
      if (back > 0) { const by = back * (1 - Math.exp(-dt * 7)); back -= by; walker.look(0, -by); } rockets.step(dt);
    },
    /** Once his eye is where it is in this picture. `fov`: how wide he sees; `tall`: of the picture, in points. */
    show(dt, { fov, tall }) { if (gun) hold.show(dt, gun, me, { fov, aimed: fov / gun.arm.zoom }); else if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } sparks.step(dt, tall); blasts.step(dt, camera); },
    dispose() { quiet(); hold.dispose(); sparks.dispose(); blasts.dispose(); rockets.dispose(); sounds.dispose?.(); root.removeFromParent(); },
  };
};
