/*! Open Historia — a battle on foot against a swarm: his weapons, the waves, his health © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The weapons are the game's own (arms/): the same models, times, sounds, sparks and bursts. What they meet here is the swarm.
import { ARMS } from "../../../runtime/carriedArms.js";
import { createBlasts } from "../arms/blast.js";
import { createHold } from "../arms/hold.js";
import { createRockets } from "../arms/rockets.js";
import { createShooter, waysOf } from "../arms/shooter.js";
import { createSparks } from "../arms/sparks.js";
import { REACH } from "./field.js";
import { KINDS } from "./swarm.js";

export const HEALTH = 100, CARRIES = Object.freeze(["rifle", "shotgun", "launcher"]), PAUSE = 9;
/** How large each wave is, of the number chosen, and how many giants it brings: some, and one more for so many. */
export const WAVES = Object.freeze([{ part: 0.25, giants: [0, 0] }, { part: 0.5, giants: [1, 500] }, { part: 1, giants: [2, 250] }]);
/** How hard it is. `bites`: how much of each bite he feels; `mends`: how many seconds after the last one he begins to heal, and how much a second; `first`: seconds before the first wave; `room`: how long nothing comes out of the holes near him as a wave begins; `turret`: seconds between two of its shots, what each does, and how many it goes through. */
export const LEVELS = Object.freeze({
  easy: { bites: 0.125, mends: { after: 1, each: 30 }, first: 10, room: 14, turret: { every: 0.08, harm: 60, through: 4 } },
  normal: { bites: 1, mends: { after: 2.5, each: 14 }, first: 4, room: 0, turret: { every: 0.12, harm: 34, through: 2 } },
});
const LIST = Object.values(KINDS), BIG = { rifle: 0.9, shotgun: 0.5, launcher: 1 }, PUSH = { rifle: 1, shotgun: 1.5 };
/** Against a swarm a weapon does more than it does against one man: how many a ball goes through, and how many times wider a rocket bursts. */
export const THROUGH = Object.freeze({ rifle: 3, shotgun: 3 }), WIDER = 1.45;

/** `it`: made/scene.js; `all`: what the weapons are lit by; `spots`: { holes, edges: [[x, z]…] } where they come from; `tell(what, more)`: "hurt", "hit", "died", "wave", "pause", "over". */
export const createBattle = ({ it, all, walker, field, swarm, crowd, dust, sounds, skitter, spots, turrets = null, tell = () => {}, dice = Math.random, calm = false }) => {
  const { scene, camera } = it, { me } = walker, ground = (x, z) => (Math.abs(x - field.midX) < REACH - 2 && Math.abs(z - field.midZ) < REACH - 2 ? field.at(x, z) : it.land.height(x, z)), hold = createHold({ scene, camera, all }), sparks = createSparks(scene, { ground, light: all.sunTint.value.clone().multiplyScalar(1.5), caseStuff: hold.stuff }), blasts = createBlasts(scene, { all, stuff: hold.stuff, ground }), guns = Object.fromEntries(CARRIES.map((kind) => [kind, createShooter({ kind })]));
  let level = LEVELS.normal, gun = null, back = 0, strode = 0, shrieks = 0, cracks = 0, unhurt = 9, now = null, count = 0; const one = swarm.one;
  const eye = () => [camera.position.x, camera.position.y, camera.position.z], look = () => { const up = Math.cos(me.up); return [Math.sin(me.turn) * up, Math.sin(me.up), -Math.cos(me.turn) * up]; }, pan = (x, z) => { const dx = x - me.x, dz = z - me.z, l = Math.hypot(dx, dz) || 1; return Math.max(-0.9, Math.min(0.9, (dx * Math.cos(me.turn) + dz * Math.sin(me.turn)) / l)); };
  const toGround = (from, way, most) => {
    let last = 0, far = Infinity; for (const stone of field.stones) { const x = stone.x - from[0], y = stone.top - stone.tall * 0.55 - from[1], z = stone.z - from[2], along = x * way[0] + y * way[1] + z * way[2]; if (along < 0 || along > most) continue; const r = Math.min(stone.r, stone.tall), full = x * x + y * y + z * z, off = full - along * along; if (full > r * r && off < r * r) far = Math.min(far, along - Math.sqrt(r * r - off)); }
    for (let t = 0.6; t < Math.min(most, far); t += 0.6 + t * 0.012) { if (from[1] + way[1] * t < ground(from[0] + way[0] * t, from[2] + way[2] * t)) { let a = last, b = t; for (let n = 0; n < 9; n += 1) { const m = (a + b) / 2; if (from[1] + way[1] * m < ground(from[0] + way[0] * m, from[2] + way[2] * m)) b = m; else a = m; } return { far: b, stone: false }; } last = t; } return far < most ? { far, stone: true } : null;
  };
  const leansAt = (p) => { const e = 0.3, n = [ground(p[0] - e, p[2]) - ground(p[0] + e, p[2]), 2 * e, ground(p[0], p[2] - e) - ground(p[0], p[2] + e)], l = Math.hypot(...n); return n.map((v) => v / l); };
  const ball = (arm, from, way, big) => {
    const land = toGround(from, way, arm.reach), at = (far) => from.map((v, k) => v + way[k] * far), past = [];
    for (let last = null; past.length < THROUGH[gun.kind];) {
      const met = swarm.meets(from, way, land?.far ?? arm.reach, past, past.length ? 0 : 1.5); if (!met) { if (last) return land ? at(land.far) : at(arm.reach); break; }
      const { i, far } = met, p = at(far), giant = one.kind[i] === 2; last = p; past.push(i); sparks.burst(giant ? "wall" : "flesh", p, way.map((v) => -v), big * (giant ? 1.2 : 1)); if (cracks < 3) { cracks += 1; skitter.crack(far, pan(p[0], p[2])); } tell("hit", swarm.hurt(i, arm.harm, way, PUSH[gun.kind], gun.kind === "shotgun" && far < 13 ? "torn" : "ball")); if (giant || past.length >= THROUGH[gun.kind]) return p;
    }
    if (land) { const p = at(land.far); sparks.burst(land.stone ? "wall" : "ground", p, land.stone ? way.map((v) => -v) : leansAt(p), big); if (land.far < 60 && dice() < 0.4) sounds.ground(land.far); return p; } return at(arm.reach);
  };
  const burst = (at, way, arm) => {
    const wide = arm.bursts * WIDER;
    const off = Math.hypot(...at.map((v, k) => v - camera.position.getComponent(k))), low = [at[0], Math.max(at[1], ground(at[0], at[2]) + 0.1), at[2]]; blasts.burst(low, [0, 1, 0], wide); hold.glares([low[0], low[1] + 0.8, low[2]], 170); sounds.boom(off, pan(at[0], at[2])); const many = swarm.bursts(low, arm.harm, wide); if (many) tell("hit", true); for (let n = 0; n < 5; n += 1) dust.puff(at[0] + (dice() - 0.5) * 5, low[1] + 0.4, at[2] + (dice() - 0.5) * 5, 2.4, 0.4, (dice() - 0.5) * 5, (dice() - 0.5) * 5);
    const shake = calm ? 0 : Math.max(0, 1 - off / 45) ** 2; if (shake > 0) { walker.look((dice() - 0.5) * 0.05 * shake, 0.035 * shake); back += 0.035 * shake; }
  };
  const rockets = createRockets({ scene, stuff: hold.stuff, sparks, trail: (at, way) => blasts.trail(at, way), meets: (from, way, far) => swarm.meets(from, way, far, null, 0), lands: burst });
  const shoot = () => {
    const { arm } = gun, from = eye(), way = look(), ways = waysOf(arm, gun.aim, way, Math.min(1, Math.hypot(me.vx, me.vz) / 4), dice), tip = hold.muzzle().toArray(); if (now) now.shots += 1;
    if (arm.flies) { blasts.launch(from.map((v, k) => tip[k] - way[k] * 1.25), tip, way); rockets.launch({ from, way: ways[0], tip, arm, ends: Math.min(arm.reach, toGround(from, ways[0], 340)?.far ?? 340) }); }
    else for (const to of ways) { const end = ball(arm, from, to, BIG[gun.kind]), l = Math.hypot(...end.map((v, k) => v - tip[k])) || 1; if (gun.kind !== "shotgun" || dice() < 0.5) { const a = Math.min(0.5, 5 / l), b = Math.min(1, a + 45 / l); sparks.trail(tip.map((v, k) => v + (end[k] - v) * a), tip.map((v, k) => v + (end[k] - v) * b), { life: 0.05, wide: 0.006, color: [5, 3.4, 1.6] }); } }
    sounds.shot(gun.kind); sparks.smoke(tip, way, gun.kind === "launcher" ? 5 : gun.kind === "shotgun" ? 2.4 : 1); const port = hold.port(); if (port) { const r = [Math.cos(me.turn), 0, Math.sin(me.turn)]; sparks.eject(port.toArray(), r.map((v, k) => v * (1.6 + dice()) + (k === 1 ? 1.9 + dice() : 0) - way[k] * 0.4 + (k === 0 ? me.vx : k === 2 ? me.vz : 0)), me.turn, { rifle: 1.4, shotgun: 2.2 }[gun.kind] || 1); }
    const kick = (arm.kick * (1 - gun.aim * 0.3) * Math.PI) / 180; walker.look((dice() - 0.5) * kick * 0.6, kick); back += kick * 0.85;
  };
  // A turret beside him fires: the same balls, a little weaker, that go through one of them.
  const beside = (own, from, way, harm) => {
    const land = toGround(from, way, 75), far = land?.far ?? 75, past = []; let end = from.map((v, k) => v + way[k] * far), met = null; while (past.length < level.turret.through && (met = swarm.meets(from, way, far, past, past.length ? 0 : 1.2))) { past.push(met.i); const p = from.map((v, k) => v + way[k] * met.far); sparks.burst("flesh", p, way.map((v) => -v), 0.7); swarm.hurt(met.i, harm, way, 0.9); if (one.kind[met.i] === 2) { end = p; break; } } if (!past.length && land && dice() < 0.5) sparks.burst("ground", end, [0, 1, 0], 0.5);
    const l = Math.hypot(...end.map((v, k) => v - from[k])) || 1, a = Math.min(0.4, (dice() * 6) / l), b = Math.min(1, a + 26 / l); sparks.trail(from.map((v, k) => v + (end[k] - v) * a), from.map((v, k) => v + (end[k] - v) * b), { life: 0.05, wide: 0.008, color: [5, 3, 1.1] }); if (dice() < 0.3) sparks.smoke(from, way, 0.4); skitter.gun(Math.hypot(own.x - me.x, own.z - me.z), pan(own.x, own.z));
  };
  const open = (from, way, far) => { const land = toGround(from, way, far); return !land || land.far > far - 0.6; };
  // Where a wave comes from: out of the holes, and over two or three stretches of the edge, in packs.
  const begin = (n) => { const { part, giants: [some, each] } = WAVES[n], all_ = Math.max(1, Math.round(count * part)), giants = some ? some + Math.floor(count / each) : 0, starts = Math.floor(dice() * spots.edges.length), many = 3; now.wave = n; now.left = all_; now.whole = all_; now.giants = giants; now.come = 0; now.since = 0; now.stage = "fight"; now.sides = Array.from({ length: many }, (_, k) => spots.edges[(starts + Math.floor((k * spots.edges.length) / many) + Math.floor(dice() * 3)) % spots.edges.length]); tell("wave", { n, whole: all_, giants }); skitter.call(70, 118); };
  const comes = (dt) => {
    now.since += dt; now.come += dt * Math.max(12, now.whole / 6); let done = 0; while (now.come >= 1 && now.left > 0 && done < 40) {
      now.come -= 1; done += 1; const giant = now.giants > 0 && now.left <= now.whole * 0.75 && dice() < 0.06, name = giant || now.left <= now.giants ? "giant" : dice() < 0.62 ? "runner" : "reaper", hole = name !== "giant" && now.since >= level.room && spots.holes.length && dice() < 0.28; let i;
      if (hole) { const from = spots.holes[Math.floor(dice() * spots.holes.length)], a = dice() * Math.PI * 2; i = swarm.born(name, from.x + Math.cos(a) * 0.5, from.z + Math.sin(a) * 0.5, a, 0.9); if (dice() < 0.35) dust.puff(from.x, ground(from.x, from.z) + 0.8, from.z, 1.6, 0.5); } else { const [x, z] = now.sides[Math.floor(dice() * now.sides.length)], a = dice() * Math.PI * 2, r = Math.sqrt(dice()) * (12 + now.whole / 45); i = swarm.born(name, x + Math.cos(a) * r, z + Math.sin(a) * r, Math.atan2(me.x - x, me.z - z)); } if (i < 0) { now.come = 0; break; } now.left -= 1; if (name === "giant") now.giants -= 1;
    }
  };
  return {
    hold, sparks, blasts, guns, turrets, get gun() { return gun; }, get now() { return now; }, get unhurt() { return unhurt; },
    draw(kind) { if (gun?.kind === kind) return; gun = guns[kind]; Object.assign(gun, { draw: 0, aim: 0, loading: false, load: 0 }); hold.take(kind); },
    /** `many`: how many the last wave has; `how`: one of LEVELS; `last`: the largest wave comes at once, without those before it. */
    start(many, { how = "normal", last = false } = {}) { count = many; level = LEVELS[how]; swarm.clear(); crowd.clear(); sparks.clear(); blasts.clear(); rockets.clear(); unhurt = 9; now = { stage: "pause", how, last, wave: last ? WAVES.length - 2 : -1, next: level.first, health: HEALTH, killed: 0, shots: 0, seconds: 0, most: 0 }; tell("pause", { n: 0, first: true }); },
    step(dt, held) {
      cracks = 0; shrieks = Math.max(0, shrieks - dt * 5);
      if (now && now.stage !== "over") {
        now.seconds += dt; unhurt += dt; if (unhurt > level.mends.after) now.health = Math.min(HEALTH, now.health + level.mends.each * dt); now.most = Math.max(now.most, swarm.alive);
        if (now.stage === "pause") { now.next -= dt; now.health = Math.min(HEALTH, now.health + 9 * dt); if (now.next <= 0) begin(now.wave + 1); } else { comes(dt); if (now.left <= 0 && swarm.alive === 0) { if (now.wave + 1 >= WAVES.length) { now.stage = "over"; now.won = true; skitter.call(220, 330); tell("over", now); } else { now.stage = "pause"; now.next = PAUSE; skitter.call(165, 220); tell("pause", { n: now.wave + 1 }); } } }
      }
      const over = !now || now.stage === "over";
      if (gun) for (const event of gun.step(dt, over ? {} : held)) { hold.saw(event); if (event.type === "shot") shoot(); else if (event.type === "loading") sounds.loading(gun.kind, gun.arm.reload); else if (event.type === "in" && gun.kind === "shotgun") sounds.shell(); }
      if (back > 0) { const by = back * (1 - Math.exp(-dt * 7)); back -= by; walker.look(0, -by); }
      rockets.step(dt); turrets?.step(dt, { swarm, fights: !over, open, fire: beside, how: level.turret });
      field.toward(me.x, me.z, 2500); field.calm(dt); const said = swarm.step(dt, me); let near = 0;
      for (const event of said) {
        if (event.type === "died") { if (now) now.killed += 1; const far = Math.hypot(event.x - me.x, event.z - me.z); if (shrieks < 2) { shrieks += 1; sounds.shriek(far, pan(event.x, event.z)); } if (event.how === "torn" && event.kind !== 2) { crowd.tears(one, event.i, event.way, Math.min(9, 2 + event.hard + one.burnt[event.i] * 6)); sparks.burst("flesh", [event.x, event.y + event.size * 0.4, event.z], [0, 1, 0], 1.6); swarm.tears(event.i); } else if (event.kind === 2) for (let n = 0; n < 5; n += 1) dust.puff(event.x + (dice() - 0.5) * 4, event.y + 0.5, event.z + (dice() - 0.5) * 4, 2.4, 0.5); tell("died", event); }
        else if (event.type === "lands") dust.puff(event.x, event.y + 0.2, event.z, 0.5 + event.size, 0.4);
        else if (event.type === "bite" && !over) { now.health -= event.harm * level.bites; unhurt = 0; sounds.bite(); if (!calm) { walker.look((dice() - 0.5) * 0.05, event.giant ? 0.09 : 0.02); back += event.giant ? 0.09 : 0.02; } tell("hurt", { harm: event.harm * level.bites, from: Math.atan2(event.x - me.x, -(event.z - me.z)) - me.turn }); if (now.health <= 0) { now.health = 0; now.stage = "over"; now.won = false; skitter.call(150, 60); tell("over", now); } }
      }
      // Dust behind those that run where he can see it, and the giants' steps.
      const { top } = swarm; for (let n = 0; n < 3 && top; n += 1) { const i = Math.floor(dice() * top); if (one.state[i] === 1 && one.speed[i] > 3) { const d = Math.hypot(one.x[i] - me.x, one.z[i] - me.z); if (d > 5 && dice() < Math.min(1, dt * 60)) dust.puff(one.x[i], one.y[i] + 0.25 * one.size[i], one.z[i], 0.55 + one.size[i] * 0.9, 0.2 + Math.min(0.2, d * 0.003), Math.sin(one.head[i]) * 1.2, Math.cos(one.head[i]) * 1.2); } }
      for (let i = 0; i < top; i += 1) if (one.state[i] === 1 || one.state[i] === 2) { const d = Math.hypot(one.x[i] - me.x, one.z[i] - me.z); if (d < 34) near += (1 - d / 34) ** 2 * (one.speed[i] > 0.6 ? 1 : 0.3); if (one.kind[i] === 2 && one.speed[i] > 0.5) { const beat = Math.floor(one.phase[i] / 16); if (one.torn[i] !== beat) { one.torn[i] = beat; skitter.thud(d, pan(one.x[i], one.z[i])); if (d < 60) dust.puff(one.x[i], one.y[i] + 0.3, one.z[i], 1.6, 0.3); if (d < 22 && !calm) { const s = 0.006 * (1 - d / 22); walker.look((dice() - 0.5) * s, s); back += s; } } } } skitter.swarm(near, swarm.alive);
      const walks = Math.hypot(me.vx, me.vz); if (!me.air && walks > 0.5) { strode += dt * walks; if (strode > (walks > 4 ? 2 : 1.4)) { strode = 0; sounds.step(walks > 4); } }
    },
    /** Once his eye is where it is in this picture. */
    show(dt, { fov, tall }) { if (gun) { hold.show(dt, gun, me, { fov, aimed: fov / gun.arm.zoom }); } sparks.step(dt, tall); blasts.step(dt, camera); dust.step(dt); crowd.show(one, swarm.top, dt); },
    dispose() { hold.dispose(); sparks.dispose(); blasts.dispose(); rockets.dispose(); },
  };
};
export { ARMS, LIST };
