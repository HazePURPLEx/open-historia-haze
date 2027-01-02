/*! Open Historia — first person on a made world: his hands, what is in them, the wheel, the bag and the display, as one piece © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A host (an empty planet, a city, a ship one boards) says what is there and what it means; this is how it is seen and pressed. The same everywhere. How to use it: docs/integration/first-person/first-person.md.
// The weapons and both hands on them are made/law/gun.js, the picture on the scanner screen.js, the empty hand reach.js, what is written over the picture face.js, which thing is in his hand kept.js.
import { Group, Vector3 } from "three";
import { createGun } from "../made/law/gun.js";
import { lit } from "../made/law/shown.js";
import { createLightning } from "../made/powers/lightning.js";
import { createFace, WORDS } from "./face.js";
import { createKept } from "./kept.js";
import { createReach } from "./reach.js";
import { createScreen } from "./screen.js";

export const FOV = 65;
const TOOL = { holds: 1, reach: 6, zoom: 1.25, wide: [0, 0], every: 1 };
/** `made`: scene.js's; `walker`; `root`: an element over the picture; `items`: what he carries (kept.js; a tool has `tool: "scanner"`, a weapon `arm` and `look`, a power `power`).
    `world()`: what is there just now: { marks, blind, blindSays, target, meters, goal, crew, free: he has his hands free, turn, from }, as face.js has it; `does()`: E was pressed and his hand is there; `finds()`: what the bag lists under "Found". `meets`, `hurts`, `near`, `first`, `fired`: gun.js's. `powers`: { name: ({ from, to, tip }) => {} }: what a power does where he points it. `body`: body.js's, where his health, shield, stamina and food count; `eats(item)`: he eats one portion of that food of his (kept.js, `sort: "food"`, `many`: how many are left): false when it isn't eaten. `onBag(open)`: the host lets the mouse go and holds the clock. */
export const createFirst = ({ made, walker, root, items, world, does = () => {}, finds = () => [], meets = () => [], hurts = () => "wall", near = () => [], first = null, fired = () => {}, powers = {}, dust, calm = false, words = WORDS, onBag = () => {}, body = null, eats = () => false }) => {
  const { me } = walker, { camera } = made, shots = first ? null : made.shots(), gun = createGun({ made, walker, first: first || shots.first, meets, hurts, near, fired, dust, calm, empties: true }), { hold } = gun, screen = createScreen(), lights = new Group(), bolts = createLightning({}, { calm, most: 2200 }); lights.add(bolts.mesh); lights.userData.unshot = true; made.scene.add(lights); lit(lights);
  const reach = createReach({ scene: made.scene, camera, stuff: hold.stuff }), tool = { kind: "scanner", arm: TOOL, aim: 0, draw: 0, heat: 0, burning: false, loading: false, load: 0, charge: 0, loaded: 1, stroke: 1, side: 1 }, at = new Vector3(), to = new Vector3(), palm = new Vector3(); let bag = false, arcing = false, kick = 0, warmth = 0, wait = 0, crackle = 0, seen = null, was = null, flying = 0, aimed = "", aimTill = 0, seconds = 0;
  const powered = () => kept.now?.sort === "power", kept = createKept({ items, takes: (item) => { if (item?.sort === "food") { eat(item); return false; } if (reach.busy || (item && world().free === false)) return false; tool.draw = 0; tool.aim = 0; if (item?.sort === "weapon") gun.take({ id: item.id, arm: item.arm, look: item.look }); else { gun.take(null); if (item?.sort === "tool") hold.take(item.tool, ""); } if (item?.sort === "power") gun.sounds.readies(item.power); reach.raises(item?.sort === "power"); face.holds(item); face.shuts(); return true; } });
  const eat = (item) => { if (body && body.it.food > body.rules.food.whole - 1) face.tells(words.full, 3); else if (eats(item) !== false) { body?.eats(item.portions || 1); face.tells(`${words.ate} ${item.name}`, 3); } };
  let hitFor = 0; const part = (id) => body.it[id] / body.rules[id].whole, vitals = () => { const { it } = body, n = (v) => String(Math.ceil(v)); return { shield: { part: part("shield"), note: n(it.shield), low: it.shield <= 0, hit: hitFor > 0 && it.shield > 0 }, health: { part: part("health"), note: n(it.health), low: it.health < 35, hit: hitFor > 0 && it.shield <= 0 }, stamina: { part: part("stamina"), note: it.winded ? words.winded : "", low: it.winded }, food: { part: part("food"), note: it.food <= 0 ? words.starved : body.hungry ? words.hungry : "", low: body.hungry } }; };
  const face = createFace(root, { words, onUse: () => press(), onTake: (id) => { kept.take(id); bags(false); }, onBag: (open) => bags(open) });
  const project = (x, y, z) => { at.set(x, y, z); const far = at.distanceTo(camera.position); at.applyMatrix4(camera.matrixWorldInverse); const ahead = at.z < -0.05; at.applyMatrix4(camera.projectionMatrix); return { x: at.x, y: at.y, ahead, far }; }, looks = () => { const up = Math.cos(me.up); return [Math.sin(me.turn) * up, Math.sin(me.up), -Math.cos(me.turn) * up]; };
  const press = () => { if (bag) return false; face.shuts(); const { target } = world(); if (!target) return false; if (!target.can || target.hand === "none") { does(); return true; } return reach.goes(target.hand || "touch", does); };
  const bags = (open) => { if (open === bag) return; if (open) kept.shuts(false); bag = open; face.bag(open, { items: kept.all, finds: finds(), held: kept.now?.id || "" }); onBag(open); };
  const strikes = () => { const from = camera.position.toArray(), way = looks(), met = gun.meets(from, way, 120), far = met?.far ?? 60, end = from.map((v, k) => v + way[k] * far); reach.thrusts(); gun.sounds.strikes(); wait = 0.42; to.fromArray(end); const tip = handTip().clone(); for (let n = 0; n < 3; n += 1) bolts.strike(tip, to.clone(), { wide: 0.07, late: 0.05 + n * 0.05, lives: 0.34, forks: 6, off: 0.03, starts: handTip }); if (met) gun.impact.strikes(met, way, (a, b, late) => bolts.strike(new Vector3(...a), new Vector3(...b), { wide: 0.035, late, lives: 0.26 + Math.random() * 0.3, forks: 2, off: 0.16 })); hold.glares([to.x + (met?.n?.[0] || 0) * 0.6, to.y + (met?.n?.[1] || 0) * 0.6, to.z + (met?.n?.[2] || 0) * 0.6], 60, { reach: 26, slow: 2.4 }); powers[kept.now.power]?.({ from, to: end, tip: tip.toArray(), met: Boolean(met), way }); };
  // (Where the fingers of his raised hand are, in the world.)
  const handTip = () => palm.set(0, 0.0, -0.11).applyMatrix4(reach.root.children[0].matrixWorld);
  return {
    kept, face, gun, reach, screen, press, bag: bags, get bagOpen() { return bag; },
    /** All he carries is made ready, so that nothing stops the picture when he takes it. */
    async ready() { shots?.ready(me.x, me.z, 120); await gun.readies(kept.all.filter((one) => one.sort === "weapon")); for (const one of kept.all) if (one.sort === "tool") { const group = await hold.makes(one.tool); if (one.tool === "scanner") group.add(screen.mesh); } lit(lights); },
    /** Drawn once with `render`, before it is needed. */ warm(render) { for (const one of kept.all) { if (one.sort === "weapon") gun.take({ id: one.id, arm: one.arm, look: one.look }); else if (one.sort === "tool") hold.take(one.tool, ""); if (one.sort === "power") { reach.raises(true); reach.step(1); reach.show(me); bolts.strike(camera.position.clone().add(to.fromArray(looks())), camera.position.clone().add(to.fromArray(looks()).multiplyScalar(4)), { wide: 0.01 }); bolts.draw(0.01); } this.show(0.016); render(); } gun.take(null); bolts.clear(); bolts.draw(0); reach.raises(false); reach.step(3); },
    /** One moment: `held`: { fire, aim, load }, as gun.js has them. */
    step(dt, held = {}) {
      const { free = true } = (seen = world()); if (!free && kept.now) { was = kept.now.id; kept.take(""); } else if (free && was) { const id = was; if (kept.take(id)) was = null; } if (held.fire && kept.now) face.shuts(); const may = free && !bag && !kept.open && !reach.busy; wait = Math.max(0, wait - dt); gun.step(dt, held, may); reach.step(dt); hitFor = Math.max(0, hitFor - dt);
      if (body) { const moving = Math.hypot(me.vx, me.vz); body.step(dt, free ? { runs: Boolean(held.fast && held.ahead && !me.tired && moving > 2 && !me.air), air: me.air, jumps: Boolean(held.jump) || me.vy > 0.5 } : {}); me.pace = body.pace; me.tired = body.it.winded; }
      if (kept.now?.sort === "tool") { tool.draw = Math.min(1, tool.draw + dt / 0.4); tool.aim += ((held.aim && may ? 1 : 0) - tool.aim) * (1 - Math.exp(-dt * 9)); if (tool.aim < 0.002) tool.aim = 0; }
      if (powered()) { if (held.fire && may && wait <= 0 && reach.raised > 0.8 && !flying) { strikes(); } flying = held.fire ? 1 : 0; }
    },
    /** Once his eye is where it is in this picture. `own`: whether the eye is his (not behind the rover). */
    show(dt, { tall = window.innerHeight, own = true } = {}) {
      camera.updateMatrixWorld(); hold.lends(reach.out); gun.show(dt, { fov: FOV, tall }); const { now } = kept, state = seen || world(), from = state.from || me, turn = state.turn ?? me.turn, held = own && now?.sort === "tool";
      if (held) { screen.step(dt, { marks: state.marks || [], from, turn, blind: state.blind, blindSays: state.blindSays }); hold.show(dt, tool, me, { fov: FOV, aimed: FOV / TOOL.zoom }); } reach.show(me);
      // (A power waits in his hand as a few sparks from finger to finger.)
      if (powered() && reach.raised > 0.6) { crackle -= dt; if (crackle <= 0) { crackle = calm ? 0.5 : 0.07 + Math.random() * 0.16; const m = reach.root.children[0].matrixWorld, spot = (x, y, z) => new Vector3(x, y, z).applyMatrix4(m), ends = [[0.019, -0.018, -0.135], [-0.007, -0.023, -0.144], [-0.027, -0.028, -0.132], [-0.046, -0.025, -0.097], [0.1, -0.062, -0.024]], a = Math.floor(Math.random() * 5), b = (a + 1 + Math.floor(Math.random() * 4)) % 5; bolts.strike(spot(...ends[a]), spot(...ends[b]), { wide: 0.011, lives: 0.16, forks: 1 }); } } bolts.draw(dt);
      const heat = gun.gun?.heat || 0; kick = heat > warmth + 0.05 ? 1 : kick * Math.exp(-dt * 8); warmth = heat;
      const arcs = powered() && reach.raised > 0.6 && !bag; if (arcs) gun.sounds.arcs(reach.raised); else if (arcing) gun.sounds.arcs(null); arcing = arcs;
      const arm = gun.gun?.arm, scope = Boolean(arm?.scope) && gun.gun.aim > 0.86 && own && !bag, tan = Math.tan((FOV * Math.PI) / 360), wide = arm ? arm.wide[0] + (arm.wide[1] - arm.wide[0]) * gun.gun.aim : 0, gap = arm && !arm.swings ? 5 + (Math.tan((wide * Math.PI) / 180) / tan) * (tall / 2) * (1 + Math.min(1, Math.hypot(me.vx, me.vz) / 4) * 0.6) : 5;
      // (What he is after is written for a while when it changes, and for as long as he looks at his scanner.)
      seconds += dt; const goal = state.goal || null, key = goal ? `${goal.head} ${goal.more || ""}` : ""; if (key !== aimed) { aimed = key; aimTill = seconds + 9; }
      face.show(dt, { ...state, vitals: body && own ? vitals() : null, rounds: own && arm && !arm.swings && !arm.burns ? { now: gun.gun.loaded, holds: arm.holds, loading: gun.gun.loading } : null, goal: goal && (held || goal.stays || seconds < aimTill) ? goal : null, marks: state.marks || [], from, turn, floats: held && tool.aim < 0.3, target: kept.open ? null : state.target, cross: arm && gun.gun.aim < 0.4 && !kept.open && own ? { gap } : null, aims: (Boolean(arm) && gun.gun.aim >= 0.4) || (held && tool.aim > 0.3), scope, up: me.up, kick, kept, project, quiet: bag });
    },
    /** Something has hit him: `harm`, from { x, z } (none: from nowhere in particular). True when that was the last of his health. */
    struck(harm, from = null) { if (from) face.hit(Math.atan2(from.x - me.x, -(from.z - me.z)) - me.turn); hitFor = 0.25; gun.sounds.ground(0.5, 1.4); return body ? body.struck(harm) : false; },
    /** A key: true when it was one of these. Q held: the wheel; I: the bag; E: what is offered; 1 to 9; R loads. */
    key(e, held = {}) {
      const down = e.type === "keydown"; if (e.code === "KeyQ") { if (down && !e.repeat && !bag && world().free !== false) kept.opens(); else if (!down) kept.shuts(); return true; } if (!down) return false; if (bag) { if ((e.code === "KeyI" || e.code === "Escape") && !e.repeat) bags(false); return e.code === "KeyI" || e.code === "Escape"; }
      if (e.code === "KeyI") { if (!e.repeat) bags(true); return true; } if (e.code === "KeyE") { if (!e.repeat) press(); return true; } if (e.code === "KeyR") { held.load = true; return true; } if (/^Digit[1-9]$/.test(e.code)) { if (!e.repeat) kept.nth(Number(e.code.at(-1))); return true; } return false;
    },
    /** The mouse has moved: true when that was for the wheel and not for his eyes. */ mouse(dx, dy) { if (!kept.open) return false; kept.points(dx, dy); return true; }, /** The mouse wheel. */ wheel(way) { if (!bag && !kept.open && world().free !== false) kept.step(way); }, wake() { gun.wake(); },
    dispose() { face.dispose(); reach.dispose(); screen.dispose(); bolts.dispose(); lights.removeFromParent(); gun.dispose(); },
  };
};
