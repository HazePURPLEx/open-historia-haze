/*! Open Historia — made worlds: his weapon and the law of a city, put together for doings/cityWalk.js © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// watch.js knows what is a crime and who comes, gun.js his weapon, drones.js how the drones fly, look.js how they, a shield and a beam look, high.js draws the high people. Another people is another `rules`, `high` and `dress`.
import { createDroneLook, createBeams, createShieldLook } from "./look.js";
import { createDrones } from "./drones.js";
import { createGun } from "./gun.js";
import { createHigh } from "./high.js";
import { createWatch } from "./watch.js";
import { inBreaths } from "../../../../runtime/quiet.js";

export const ME = Object.freeze({ health: 100, after: 5, each: 14 }), FOV = 65;
const PEARL = "#d9f4f2", STUN = Object.freeze({ color: [0.5, 5.2, 4.8], life: 0.16, wide: 0.014 });
/** `rules`: crimes.js cityRules; `high`: [{ id, name, x, z, turn, row }]: their high people who are out; `arms`: the weapons he may come to hold here, [{ arm, look }]; `folk({ made })`: arms/people.js createPeople's; `tell(what, more)`: watch.js's, for the screen; `free()`: he is where nobody minds a weapon (in their weapon shop). */
export const createLaw = ({ made, walker, rules, high = [], arms = [], folk = null, dress, tell = () => {}, free = () => false, calm = false }) => {
  const { me } = walker, stops = made.solid(), him = { x: me.x, y: me.y, z: me.z, turn: me.turn, v: 0, armed: false }, drones = createDrones({ clear: (x, z, wide, y) => stops.clear(x, z, wide, y, false, false), ground: (x, z) => made.ground(x, z, 1), health: rules.health.drone }), look = createDroneLook({ made, ...(dress ? { dress } : {}) }), beams = createBeams({ made });
  const solid = (x, y, z) => { const to = stops.clear(x, z, 0.02, y, false); return to.x !== x || to.z !== z; }, shots = made.shots();
  const open = (ax, ay, az, bx, by, bz) => shots.first([ax, ay, az], [bx, by, bz]) >= 1;
  const highs = high.map((one) => ({ ...one, y: made.ground(one.x, one.z, 1), tall: one.tall || 1.85 })), shown = new Map(); let mind = null, watch = null, gun = null, fired = 0, gone = false, riding = false;
  // Whom a shot meets: people, drones, high people.
  const rod = (one, from, way, far) => { const dx = one.x - from[0], dz = one.z - from[2], flat = way[0] ** 2 + way[2] ** 2; if (flat < 1e-6) return null; const t = (dx * way[0] + dz * way[2]) / flat, miss = Math.hypot(dx - way[0] * t, dz - way[2] * t), r = one.shield?.left > 0 ? 0.62 : 0.28; if (miss > r || t < 0) return null; const at = Math.max(0, t - Math.sqrt(r * r - miss * miss)), y = from[1] + way[1] * at - one.y; return at <= far && y > 0 && y < one.tall + (r > 0.5 ? 0.2 : 0) ? at : null; };
  const meets = (from, way, far) => { const out = (mind?.met(from, way, far) || []).map((hit) => ({ ...hit, what: "man" })), drone = drones.met(from, way, far); if (drone) out.push({ ...drone, what: "drone" }); for (const one of highs) { if (one.state !== "stands" && one.state !== "backs") continue; const at = rod(one, from, way, far); if (at !== null) out.push({ one, far: at, part: "body", what: "high" }); } return out.sort((a, b) => a.far - b.far); };
  const near = ([x, y, z], wide) => [...(mind?.list || []).filter((one) => !one.away && !one.gone && one.state !== "down").map((one) => ({ what: "man", one, at: [one.x, one.y + 1, one.z] })), ...drones.all.filter((one) => one.state === "flies").map((one) => ({ what: "drone", one, at: [one.x, one.y, one.z] })), ...highs.filter((one) => one.state === "stands" || one.state === "backs").map((one) => ({ what: "high", one, at: [one.x, one.y + 1, one.z] }))].filter(({ at }) => Math.hypot(at[0] - x, at[1] - y, at[2] - z) < wide);
  const hurts = ({ what, one }, harm, way) => {
    if (!watch) return "wall"; if (what === "drone") { if (watch.drone(one, harm)) { gun.blasts.burst([one.x, one.y, one.z], [0, 1, 0], 1.1); gun.sounds.boom(Math.hypot(one.x - me.x, one.z - me.z) + 14); } return "steel"; }
    if (what === "high") { const did = watch.high(one, harm); if (did === "shield") { shown.get(one)?.shield.hit([me.x, me.y + 1.4, me.z]); return "shield"; } return "wall"; } watch.hit(one, harm, way); return "wall";
  };
  const heard = (what, more) => { if (what === "bolt") { if (!more.hit) { /* (Past him, and no further than the next wall.) */ const k = shots.first(more.from, more.to); more.to = more.to.map((v, n) => more.from[n] + (v - more.from[n]) * k); } gun.sparks.trail(more.from, more.to, STUN); if (!more.hit) gun.sparks.burst("steel", more.to, [0, 1, 0], 0.4); } else if (what === "beam") beams.up(more.one.x, more.one.y, more.one.z); tell(what, more); };
  gun = createGun({ made, walker, first: shots.first, meets, near, hurts, calm, dust: PEARL, fired: (loud) => { if (!watch || fired > 0) return; fired = 0.25; watch.shot(loud); } });
  const api = {
    him, highs, drones, gun, /** Whom something of his meets, who is near a point, and what it does to them, as gun.js asks it: for what he does without this weapon. */ meets, near, hurts, open, get watch() { return watch; }, rules,
    /** Once the people of the streets are there; before that nobody answers to anything. */
    async people(crowd) { mind = crowd.mind; await inBreaths(shots.readies(me.x, me.z, 400)); if (gone) return; await gun.readies(arms); if (gone) return; watch = createWatch({ mind, drones, rules, open, him, me: ME, highs, may: (x, z) => made.land.besides(x, z) < -0.3 && !solid(x, 1, z), ground: (x, z, y) => made.ground(x, z, y + 1), tell: heard }); if (folk) for (const one of highs) { const own = await folk({ made }); if (gone) return; const drawn = await createHigh({ made, one, folk: own }); if (gone) { own.dispose?.(); return; } shown.set(one, { ...drawn, own, shield: createShieldLook({ made, tall: one.tall }) }); } },
    /** Takes that weapon of his in his hands: { id, arm, look }, or null. */ take(one) { if (one && riding) return false; gun.take(one); if (one && watch?.hands) watch.gives(false); return true; },
    shut: (one) => Boolean(watch?.shut(one.kind)), /** He puts up his hands, or takes them down. */ gives(on) { if (on) gun.take(null); watch?.gives(on); }, get stands() { return Boolean(watch?.hands) || Boolean(watch?.over); },
    /** He is on a train, or off it. */ rides(on) { riding = on; if (on && gun.gun) { gun.take(null); tell("lays"); } watch?.jumped(); }, /** He came out of a teleporter. */ jumped() { watch?.jumped(); }, leaves() { watch?.leaves(); }, again() { watch?.again(); drones.clear(); },
    /** `others`: how much of it goes by for everybody else, while a power of his slows them. */ step(dt, held, may = true, others = dt) { if (dt <= 0) return; fired -= dt; Object.assign(him, { x: me.x, y: me.y, z: me.z, turn: me.turn, v: Math.hypot(me.vx || 0, me.vz || 0), armed: Boolean(gun.gun) && !free() }); gun.step(dt, held, may && !watch?.over); watch?.step_(others); held.load = false; if (watch?.taken && gun.gun) gun.take(null); const who = watch?.takes; if (who && !calm) { /* (He looks at whoever takes him away.) */ const k = 1 - Math.exp(-dt * 3), to = Math.atan2(who.x - me.x, -(who.z - me.z)); me.turn += Math.atan2(Math.sin(to - me.turn), Math.cos(to - me.turn)) * k; me.up += (-0.06 - me.up) * k; } },
    show(dt, tall, fov = made.camera.userData.fov ?? FOV, others = dt) { gun.show(dt, { fov, tall }); look.show(drones.all); beams.show(others); for (const [one, it] of shown) { it.step(others, made.camera); it.shield.show(others, one, one.shield ? one.shield.left / one.shield.holds : 0); } },
    dispose() { gone = true; watch?.dispose(); gun.dispose(); look.dispose(); beams.dispose(); for (const it of shown.values()) { it.shield.dispose(); it.own.dispose?.(); } },
  };
  return api;
};
