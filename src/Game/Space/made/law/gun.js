/*! Open Historia — made worlds: his weapon in the streets of a city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The weapons are the game's own (arms/): the same models, times, sounds, sparks and bursts as wherever he walks. What a shot meets here is asked of `meets`; What it looks like where it lands is arms/impact.js, for the weapons that have a feel of their own (arms/feel.js); how much blood is his setting (arms/gore.js).
import { Color, Group } from "three";
import { airOf } from "../../walk/air.js";
import { createBlasts } from "../../arms/blast.js";
import { strokeOf } from "../../arms/cleave.js";
import { BURNT, bloodOf } from "../../arms/gore.js";
import { createHold } from "../../arms/hold.js";
import { createImpact } from "../../arms/impact.js";
import { healsHit, showsHit } from "../../arms/people.js";
import { createRockets, harmAt } from "../../arms/rockets.js";
import { createShooter, swept, waysOf } from "../../arms/shooter.js";
import { createSounds } from "../../arms/sounds.js";
import { createSparks } from "../../arms/sparks.js";
import { WOUNDS } from "../../arms/wounds.js";
import { fitted } from "../look.js";
import { lit } from "./shown.js";

const BIG = { pistol: 0.7, shotgun: 0.5, rifle: 0.9, long: 1.8, coil: 1.8 }, HARD = { head: 3, body: 1, legs: 0.6 };
/** `solid(x, y, z)`: whether something stands there; `meets(from, way, far)`: whom a shot meets, the nearest first: [{ what, one, far, part }]; `hurts(hit, harm, way)`: does it to them, and gives what they are made of ("wall", "steel", "shield"); `fired(loud)`: he has shot; `struck()`: how it is seen that he has hit; `round`: those near a burst: (at, wide) => [{ what, one, far, at }]. */
export const createGun = ({ made, walker, solid, meets, hurts, near, fired = () => {}, struck = () => {}, dust = "#b9c4c4", dice = Math.random, calm = false }) => {
  // (All of it hangs under one group, which is where lit() looks for what still needs its last step.)
  const root = new Group(); root.userData.unshot = true; made.scene.add(root); const { camera, all: here } = made, { me } = walker, all = { ...airOf({ air: 0.9, water: 0, life: 0, light: 1 }, { dust, sand: dust }), grain: here.grain, seconds: here.seconds }; all.toSun.value = here.toSun.value; const night = here.lamps?.value > 0; all.sunTint.value.set(night ? "#5f7f8c" : "#ffe9cf");
  const ground = (x, z) => made.ground(x, z, me.y + 1), hold = createHold({ scene: root, camera, all, calm }), sparks = createSparks(root, { ground, light: all.sunTint.value.clone().multiplyScalar(1.5), caseStuff: hold.stuff }), blasts = createBlasts(root, { all, stuff: hold.stuff, ground }), sounds = createSounds(), guns = new Map(), blood = bloodOf(made.say?.kit), impact = createImpact({ scene: root, world: made.scene, camera, ground, sparks, sounds, sun: { value: new Color(night ? "#a9d2da" : "#ffe9cf") }, film: here.film, free: (x, z) => !solid(x, ground(x, z) + 0.5, z), dress: (material) => fitted(material, here), dice }); let gun = null, id = "", back = 0, marked = 0, awake = false, shots = 0, puffs = 0, burning = false; const rack = new Group(); rack.visible = false; root.add(rack); fitted(hold.stuff, here); lit(root); hold.away();
  const eye = () => [camera.position.x, camera.position.y, camera.position.z], look = () => { const up = Math.cos(me.up); return [Math.sin(me.turn) * up, Math.sin(me.up), -Math.cos(me.turn) * up]; }, pan = (x, z) => { const dx = x - me.x, dz = z - me.z, l = Math.hypot(dx, dz) || 1; return Math.max(-0.9, Math.min(0.9, (dx * Math.cos(me.turn) + dz * Math.sin(me.turn)) / l)); };
  /** The wall or the ground in the way: { far, wall }, or null within `most`. */
  const stops = (from, way, most) => { let last = 0; const at = (t) => from.map((v, k) => v + way[k] * t), in_ = (t) => { const p = at(t); return p[1] < ground(p[0], p[2]) ? 1 : solid(p[0], p[1], p[2]) ? 2 : 0; }; for (let t = 0.4; t < Math.min(most, 420); t += 0.35 + t * 0.006) { const what = in_(t); if (what) { let a = last, b = t; for (let n = 0; n < 8; n += 1) { const m = (a + b) / 2; if (in_(m)) b = m; else a = m; } return { far: b, wall: what === 2 }; } last = t; } return null; };
  const leans = (p, wall, way) => { if (!wall) return [0, 1, 0]; const e = 0.25, l = Math.hypot(way[0], way[2]) || 1; void e; return [-way[0] / l, 0.1, -way[2] / l]; };
  // Whoever is close is one of the game's whole models (crowd/near.js), and those can show where they were hit. A model stands for one after another, so whose wounds they are is kept here.
  const wounds = new Map(), stood = new Set(), shows = (who, way, p, part, tint = blood) => {
    const it = who.body, one = it?.one; if (!one?.view) return; it.bled = who; stood.add(it); showsHit(one, [way[0], way[2]], { at: p, part, hard: hold.feel.hard, wide: 0.075, tint: impact.gore.on ? tint : null }); const own = one.view.wounds; if (own) wounds.set(who, { wide: [...own.wide], at: own.wounds.value.map((v) => v.toArray()), next: own.next, tint: own.bled.value.toArray() }); if (wounds.size > 24) wounds.delete(wounds.keys().next().value);
  }, bleeds = () => {
    for (const it of stood) if (it.who !== it.bled) { it.bled = null; stood.delete(it); if (it.one) healsHit(it.one); }
    for (const [who, had] of wounds) { const it = who.body, own = it?.one?.view?.wounds; if (who.away) { wounds.delete(who); continue; } if (!own || it.bled === who) continue; healsHit(it.one); it.bled = who; stood.add(it); for (let n = 0; n < WOUNDS; n += 1) { own.wounds.value[n].fromArray(had.at[n]); if (had.at[n][3] > 0) own.wounds.value[n].w = had.wide[n]; own.wide[n] = had.wide[n]; } own.next = had.next; own.bled.value.set(...had.tint); own.bleeds.value = 1; }
  };
  // Where the middle of somebody is: once they lie there it is not above their feet any more.
  const middle = (one) => () => { if (one.away || one.state === "gone") return null; const k = one.falls ? (one.falls.on === "Front" ? 1 : -1) * 1.05 * (one.tall || 1) : 0; return [one.x + Math.sin(one.turn) * k, one.y, one.z - Math.cos(one.turn) * k]; };
  /** A shot of a weapon that is felt goes into somebody. */
  const wounds_ = (hit, way, p) => { const { one, part, what } = hit, died = one.state === "down"; if (what === "man") shows(one, way, p, part); const it = one.body?.one, falls = one.falls; if (died && what === "man" && hold.feel.severs > hit.far && impact.gore.raw && blood && it?.view && impact.cleaves.can(it.view) && impact.cleaves.splits({ view: it.view, turn: one.turn, eye: eye(), way, tint: blood, wet: true, limb: true, throws: hold.feel.throws, there: () => one.state === "down" && one.falls === falls && !one.away })) { one.fade = 0; wounds.delete(one); sparks.blood(p, way, blood, 3); } impact.gore.hit({ who: one, at: p, way, tint: blood, part, big: hold.feel.hard * 1.8, died, where: middle(one) }) || sparks.burst("wall", p, way.map((v) => -v), 0.5); sounds.flesh(hit.far); const how = died ? "died" : part === "head" ? "head" : "hit"; hold.signs(how); sounds.hits(how); };
  const does = (hit, harm, way, p, big, quiet) => { const of = hurts(hit, harm * (HARD[hit.part] || 1), way, p); marked = 0.14; struck(hit); if (hold.feel && !quiet) { if (of === "wall" && hit.what !== "drone") { wounds_(hit, way, p); return; } hold.signs(hit.one.state && hit.one.state !== "flies" && hit.what === "drone" ? "died" : "hit"); sounds.hits("hit"); } if (of && (!quiet || dice() < 0.25)) sparks.burst(of === "shield" ? "glass" : of, p, way.map((v) => -v), of === "shield" ? 0.5 : big); if (!quiet) { if (of === "steel") sounds.steel(hit.far, 0.8); else if (of === "wall") sounds.flesh?.(hit.far); } };
  const fly = (arm, from, way, harm, { big = 1, quiet = false } = {}) => {
    // (With a feel of its own it is followed to what is really drawn there: that stops it too, and that is where its mark lies.)
    const feel = quiet ? null : hold.feel, seen = feel && impact.ray(from, way, Math.min(160, arm.reach), 0.3), land = seen ? { far: seen.far, wall: true } : stops(from, way, arm.reach), end = land?.far ?? Math.min(420, arm.reach), at = (far) => from.map((v, k) => v + way[k] * far), hits = meets(from, way, end).slice(0, arm.through ? 99 : 1); for (const hit of hits) does(hit, harm, way, at(hit.far), big, quiet); if (hits.length && !arm.through) return at(hits[0].far);
    if (seen) { impact.lands(seen, way, feel); return at(end); }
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
    const { feel } = hold; if (feel) { /* (It climbs, and wanders from side to side while he holds the button.) */ shots = gun.heat > 0.3 ? shots + 1 : 0; const kick = (arm.kick * feel.climb * (1 - gun.aim * 0.3) * Math.PI) / 180; walker.look((Math.sin(shots * 0.55) * feel.wanders + (dice() - 0.5) * 0.7) * kick, kick * (shots > 7 ? 0.55 : 1)); back += kick * 0.6 * (shots > 7 ? 0.8 : 1); return; }
    const kick = (arm.kick * (1 - gun.aim * 0.3) * Math.PI) / 180; walker.look((dice() - 0.5) * kick * 0.6, kick); back += kick * (arm.auto ? 0.55 : 0.8);
  };
  const burns = (harm) => { const from = eye(), way = look(), tip = hold.muzzle().toArray(), end = fly({ ...gun.arm, through: false }, from, way, harm, { quiet: true }), { hue } = hold; sparks.trail(tip, end, { color: hue ? hue.map((v) => 0.6 + 5 * v) : [6, 1.6, 0.6], life: 0.03, wide: 0.012, steady: true }); };
  // The hum of a blade that burns, for as long as he holds it lit.
  const burns_ = () => { const on = Boolean(gun && hold.edge); if (on !== burning) { burning = on; sounds.lights(on); if (!on) sounds.hums(null); } if (on) sounds.hums(Math.sin(Math.PI * Math.min(1, gun.stroke))); };
  // It goes through somebody (arms/cleave.js), or leaves a burnt cut on whoever outlives it. (Whoever is cut through is drawn there from then on: their own figure is faded out, as it is once somebody has lain long enough.)
  const sears = (hit, harm, from, way, p) => {
    const { one: who, what } = hit, [along] = strokeOf(way), it = who.body?.one, l = Math.hypot(p[0] - from[0], p[2] - from[2]), of = hurts({ ...hit, part: "body", far: l }, harm, way, p), died = who.state === "down", back_ = way.map((v) => -v), { gore, cleaves } = impact; marked = 0.14; struck(hit); hold.bites();
    if (of !== "wall") { hold.signs(who.state !== "flies" && what === "drone" ? "died" : "hit"); sounds.hits("hit"); sparks.burst(of === "shield" ? "glass" : of, p, back_, of === "shield" ? 0.8 : 2); if (of === "steel") sounds.steel(l, 0.8); sounds.sears(l); return; }
    const how = died ? "died" : "hit"; hold.signs(how); sounds.hits(how); sounds.severs(l); sparks.burst("steel", p, back_, 1.6); if (!gore.on || what !== "man" || !it?.view) return;
    const falls = who.falls; if (died && cleaves.can(it.view) && cleaves.splits({ view: it.view, turn: who.turn, eye: from, way, tint: blood, there: () => who.state === "down" && who.falls === falls && !who.away })) { who.fade = 0; wounds.delete(who); }
    else for (const k of [-0.13, 0, 0.13]) shows(who, way, p.map((v, c) => v + along[c] * k - (c === 1 ? 0 : way[c] * 0.12)), "body", BURNT); if (gore.raw) gore.hit({ who, at: p, way, tint: blood, big: 0.4 });
  };
  const cut = () => { const from = eye(), way = look(); fired(false); const { edge } = hold; if (edge) { const seen = impact.ray(from, way, gun.arm.reach, 0.2); if (seen) { impact.slices(seen, way, strokeOf(way)[0], edge); hold.bites(0.6); } } for (const one of near([me.x, me.y + 1.1, me.z], gun.arm.reach + 1)) { if (swept(gun.arm, [me.x, me.z], way, [one.at[0], one.at[2]]) < 0 || Math.abs(one.at[1] - from[1]) > 1.6) continue; if (edge) { sears(one, gun.arm.harm, from, way, [one.at[0], one.at[1] + 0.2, one.at[2]]); continue; } does({ ...one, part: "body", far: 1 }, gun.arm.harm, way, one.at, 1, false); } };
  const quiet = () => { if (awake) sounds.beam(false); };
  return {
    sounds, sparks, blasts, hold, impact, get gun() { return gun; }, get id() { return id; }, /** That he has just hit somebody, 0 to 1. */ get marked() { return marked / 0.14; },
    /** Those he may take later, [{ arm, look }]: made now, and in the scene where nobody sees them, so that nothing stops the picture when he draws one. */
    async readies(list) { let first = null; for (const { arm, look } of list) { try { const group = await hold.makes(arm, look); first ||= { arm, look, group }; rack.add(group); } catch (error) { console.warn("[city law] a weapon could not be made ready", error); } } /* (The hands and the fire at the muzzle hang on whatever he holds, so one of them is held for a moment.) */ if (first && !gun) { hold.take(first.arm, first.look); lit(root); hold.away(); rack.add(first.group); } lit(root); impact.surface.warm(); },
    /** Takes that thing of his in his hands: { id, arm, look }, or puts away what he holds (null). */
    take(one) { quiet(); if (!one) { gun = null; id = ""; hold.away(); return; } if (id !== one.id) { if (!guns.has(one.id)) guns.set(one.id, createShooter({ kind: one.arm })); gun = guns.get(one.id); id = one.id; Object.assign(gun, { draw: 0, aim: 0, loading: false, load: 0 }); } hold.take(one.arm, one.look); lit(root); },
    /** So that sound may be made: a key or the mouse was pressed. */ wake() { sounds.wake?.(); awake = true; },
    step(dt, held, may = true) {
      marked = Math.max(0, marked - dt); if (gun) for (const event of gun.step(dt, may ? held : {})) { hold.saw(event); if (event.type === "shot") shoot(); else if (event.type === "burn") { burns(event.harm); fired(true); } else if (event.type === "beam") sounds.beam(true); else if (event.type === "beamOff") sounds.beam(false); else if (event.type === "charge") sounds.charge(); else if (event.type === "swing") { if (hold.edge) sounds.sweeps(); else sounds.swing(); } else if (event.type === "cut") cut(); else if (event.type === "loading") sounds.loading(gun.kind, gun.arm.reload); else if (event.type === "in" && gun.kind === "shotgun") sounds.shell?.(); }
      if (back > 0) { const by = back * (1 - Math.exp(-dt * 7)); back -= by; walker.look(0, -by); } rockets.step(dt);
    },
    /** Once his eye is where it is in this picture. `fov`: how wide he sees; `tall`: of the picture, in points. */
    show(dt, { fov, tall }) { if (gun) hold.show(dt, gun, me, { fov, aimed: fov / gun.arm.zoom }); else if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } hold.showsSign(dt); if (gun && hold.smoking > 0 && !gun.burning && (puffs += dt * 14) > 1) { puffs = 0; sparks.smoke(hold.muzzle().toArray(), [0, 0.35, 0], 0.34 * hold.smoking); } bleeds(); burns_(); impact.step(dt); sparks.step(dt, tall); blasts.step(dt, camera); },
    dispose() { quiet(); hold.dispose(); impact.dispose(); sparks.dispose(); blasts.dispose(); rockets.dispose(); sounds.dispose?.(); root.removeFromParent(); },
  };
};
