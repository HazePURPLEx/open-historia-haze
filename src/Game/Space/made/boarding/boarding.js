/*! Open Historia — made worlds, boarding: a fight through a ship, put together © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The deck (deck.js) as a made world, whoever plays walking in it, his weapons (law/gun.js, the same as in a city), and those who fight there (wits.js, squad.js). It knows no keys, no save and no money, and whose ship it is only as a number.
import { nextTask } from "../../../../runtime/nextTask.js";
import { createWalker, EYE } from "../../walk/walker.js";
import { feelOf } from "../../arms/sheets.js";
import { inSteps } from "../../fly/pace.js";
import { peopleIn } from "../join/peopleIn.js";
import { createGun } from "../law/gun.js";
import { createMade } from "../scene.js";
import { deckOf, dressed } from "./deck.js";
import { CHAIR, ENTRY, glimpsed, KEEPS, POSTS, roomAt, ROOMS, roomsSeen } from "./plan.js";
import { createSquad, dressedAs } from "./squad.js";
import { createWits } from "./wits.js";

const FOV = 65, LAND = 31;
/** Whom one meets aboard. `names`: [{ name, drawn, age }], the last one leads them; `dress`: squad.js's. */
export const keepersOf = (names, { side = 1, dress = "rough" } = {}) => POSTS.slice(-names.length).map(([x, z, , arm], n) => ({ ...names[n], id: `keeps${n}`, side, dress, arm, x, z, turn: Math.PI, task: "holds", lead: n === names.length - 1 }));
/** Those who come aboard, by the airlock, to take the bridge. */
export const boardersOf = (names, { side = 1, dress = "rough" } = {}) => names.map((one, n) => { const [x, z] = ENTRY[n % ENTRY.length]; return { ...one, id: `comes${n}`, side, dress, arm: ["rifle", "shotgun", "rifle", "pistol"][n % 4], x, z: z + Math.floor(n / ENTRY.length) * 0.4, turn: 0, task: "storms", goal: [CHAIR.x, CHAIR.z + 1.6], lead: n === names.length - 1 }; });
/** His own crew: they come along with him, or stand with him on the bridge. */
export const crewOf = (names, { side = 0, dress = "service", from = "lock" } = {}) => names.map((one, n) => { const [x, z] = (from === "lock" ? ENTRY : KEEPS)[n + 1]; return { ...one, id: `crew${n}`, side, dress, arm: n % 2 ? "shotgun" : "rifle", x, z, turn: from === "lock" ? 0 : Math.PI, task: "follows" }; });

/** `look`: deck.js LOOKS; `rows`: everybody but him; `from`: "lock" or "bridge", where he begins; `arms`: [{ id, arm, look }], what he has with him; `tell(what, more)`: "hurt", "down", "gives", "beaten", "enters" ({ room }). */
export const createBoarding = ({ canvas, look = "worn", rows, from = "lock", arms = [], worker, base = "/", skins, graphics = "medium", calm = false, rules, sky, rests = async () => {}, tell = () => {} }) => {
  const { say, shapes } = deckOf(look, { sky }), made = createMade({ canvas, say, shapes, base, ...(worker ? { worker } : {}), ...(skins ? { skins } : {}) }), bare = dressed(made, look); made.graphics(graphics); const stops = made.solid(), shots = made.shots(), begins = from === "lock" ? { x: ENTRY[0][0], z: ENTRY[0][1], turn: 0 } : { x: KEEPS[0][0], z: KEEPS[0][1], turn: Math.PI };
  const walker = createWalker({ ...begins, solid: stops, ground: stops.carries(made.ground) }), { me } = walker, folk = peopleIn(made, { base, assets: `${base}scene-maker/assets/`, dressed: async (row) => { await rests(); return dressedAs(row); } }); let squad = null, gone = false, room = "", fired = 0, tall = 900, seconds = 0;
  const bell = { x: 0, z: 0, when: -9 }; const pan = (at) => { const dx = at[0] - me.x, dz = at[2] - me.z, far = Math.hypot(dx, dz) || 1; return Math.max(-0.9, Math.min(0.9, (dx * Math.cos(me.turn) + dz * Math.sin(me.turn)) / far)); };
  const wits = createWits({ rows, him: { side: 0 }, ...(rules ? { rules } : {}), first: shots.first, tell: (what, more) => {
    if (what === "shot") {
      const { one, n, hit, at } = more, start = one.gun ? squad.muzzle(one) : more.from, off = Math.hypot(start[0] - me.x, start[2] - me.z), long = Math.hypot(...more.to.map((v, k) => v - start[k])) || 1;
      if (!n) { gun.sounds.others(feelOf(one.arm, one.look), off, pan(start)); gun.sparks.trail(start, start.map((v, k) => v + ((more.to[k] - v) / long) * 0.3), { life: 0.05, wide: 0.05, color: [9, 5.5, 2.2] }); gun.sparks.smoke(start, [0, 0.3, 0], 0.5); }
      const end = hit && at.him ? [at.x, 1.25, at.z] : more.to, part = hit ? 1 : shots.first(start, end), last = part < 1 ? start.map((v, k) => v + (end[k] - v) * part) : end; gun.sparks.trail(start, last, { life: 0.06, wide: 0.008, color: [5, 3.2, 1.4] });
      if (hit) { if (!at.him) gun.sparks.burst("man", last, [0, 0.3, 0], 0.4); } else { gun.sparks.burst("steel", last, [0, 1, 0], 0.4); if (n < 2) gun.sounds.glances(Math.hypot(last[0] - me.x, last[2] - me.z)); } return;
    }
    if (what === "down") { const { one, by } = more; if (one.body) squad.falls(one, by ? [one.x - by.x, one.z - by.z] : [0, 1]); } if (what === "hurt") { bell.x = more.by?.x ?? me.x; bell.z = more.by?.z ?? me.z; bell.when = seconds; } tell(what, more);
  } });
  const PARTS = { leg: "legs", arm: "legs", head: "head" }, alive = (one) => one.state === "stands" && one.side !== 0, meets = (way0, way, far) => folk.met(way0, way).map((hit) => ({ what: "man", one: wits.all.find((one) => one.body?.one === hit.one), far: hit.far, part: PARTS[hit.part] || "body" })).filter((hit) => hit.one && alive(hit.one) && hit.far < far);
  const gun = createGun({ made, walker, calm, first: shots.first, meets, dust: "#8d867a", near: ([x, y, z], wide) => wits.all.filter(alive).map((one) => ({ what: "man", one, far: 0, at: [one.x, 1.1, one.z] })).filter(({ at }) => Math.hypot(at[0] - x, at[1] - y, at[2] - z) < wide), hurts: ({ one }, harm) => { wits.hurt(one, harm, { ...wits.me, him: true }); return "wall"; }, fired: () => { if (fired > 0) return; fired = 0.3; wits.hears(me, 0); } });
  const view = () => { const c = made.camera, bob = calm ? 0 : Math.sin(me.steps * 4.4) * 0.016 * Math.min(1, Math.hypot(me.vx, me.vz)), down = wits.me.state === "down" ? 1.1 : 0, y = me.y + EYE + bob - down, l = Math.cos(me.up); c.position.set(me.x, y, me.z); c.lookAt(me.x + Math.sin(me.turn) * l, y + Math.sin(me.up), me.z - Math.cos(me.turn) * l); made.follow(me.x, me.z); };
  const api = {
    made, walker, me, wits, gun, arms, get room() { return room; }, get health() { return wits.me.health / wits.rules.health.him; }, get carried() { return gun.id; },
    /** Where the last hit came from, against where he looks, and how fresh it is, 1 to 0. */ get struck() { const much = Math.max(0, 1 - (seconds - bell.when) / 0.9); return { much, from: Math.atan2(bell.x - me.x, -(bell.z - me.z)) - me.turn }; },
    /** Whether he stands before the captain's chair. */ get atChair() { return Math.hypot(me.x - CHAIR.x, me.z - CHAIR.z) < CHAIR.reach; },
    /** All is made and can be seen. `told`: how far it is, 0 to 1. */
    async ready(told = () => {}) { view(); made.follow(me.x, me.z, true); await made.ready(); await rests(); if (gone) return; told(0.35); await gun.readies(arms.map(({ arm, look: which }) => ({ arm, look: which }))); if (gone) return; for (const arm of ["rifle", "shotgun", "pistol"]) gun.sounds.takes(feelOf(arm, "")); squad = createSquad({ made, folk, stuff: gun.hold.stuff }); await squad.fill(wits.all, (k) => told(0.35 + 0.55 * k)); await rests(); if (gone) return; squad.step(0, wits.all, made.camera); shots.ready(me.x, me.z, 90); api.takes(0); await rests(); await made.prepare((k) => told(0.9 + 0.08 * k)); await rests(); if (gone) return;
      // (And once from each room: what is first asked for there would stop the picture as one walks in.)
      const { x, z, turn } = me; for (const room_ of ["hold", "spine", "power", "bunks", "bridge"]) { const r = ROOMS[room_]; Object.assign(me, { x: (r.x0 + r.x1) / 2, z: r.z1 - 1, turn: 0 }); api.render(0); Object.assign(me, { x, z, turn }); await nextTask(); await rests(); if (gone) return; } api.render(0); told(1); },
    takes(n) { if (arms[n] && gun.id !== arms[n].id) gun.take(arms[n]); },
    /** `may`: whether he moves and shoots. */
    step(dt, held, may = true) {
      if (dt <= 0 || !squad) return; seconds += dt; fired -= dt; const stands = may && wits.me.state === "stands"; inSteps(dt, (k) => walker.step(k, stands ? held : {})); /* (Nobody walks through anybody.) */ for (const one of wits.all) if (one.state !== "down") { const dx = me.x - one.x, dz = me.z - one.z, l = Math.hypot(dx, dz); if (l < 0.5 && l > 1e-3) { const to = stops.clear(one.x + (dx / l) * 0.5, one.z + (dz / l) * 0.5, 0.3, me.y); if (!to.tight) { me.x = to.x; me.z = to.z; } } }
      const now = roomAt(me.x, me.z); if (now && now !== room) { room = now; tell("enters", { room, name: ROOMS[room].name }); } wits.step(Math.min(dt, 0.1), { x: me.x, y: me.y, z: me.z, v: Math.hypot(me.vx || 0, me.vz || 0) }); gun.step(dt, held, stands); held.load = false; made.all.seconds.value += dt;
    },
    size(w, h, ratio) { tall = h; made.size(w, h, ratio); }, render(dt) {
      view(); const { aspect } = made.camera, seen = roomsSeen(me.x, me.z, me.turn, Math.atan(Math.tan((FOV / 360) * Math.PI) * aspect / Math.max(0.5, Math.cos(me.up))) + 0.2); bare.shows(seen); squad?.step(dt, wits.all, made.camera, (one) => glimpsed(me.x, me.z, one.x, one.z)); gun.show(dt, { fov: FOV, tall }); for (const one of made.scene.children) if (one.userData.land) one.layers.set(LAND); /* (There is no ground under a ship.) */ /* (The sun comes in through one window only.) */ if (seen.has("bridge")) made.shadows(); return made.render();
    },
    dispose() { gone = true; squad?.dispose(); gun.dispose(); folk.dispose(); bare.dispose(); made.dispose(); },
  };
  return api;
};
