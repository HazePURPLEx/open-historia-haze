/*! Open Historia — mining on foot: rocks with ore round where he landed, and the cutter in his hands © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Five rocks lie round his ship on open ground, the nearest a few steps off, the same ones each time he lands there. The beam of his cutter heats one until a piece falls off; he picks it up by going there.
// What lies on which world, how long it takes and how many pieces make a load is ores.js's, what fits in the hold of his ship hold.js's. Whoever has him on foot (afoot.js) calls `step` after he has moved.
import { Quaternion, Vector3 } from "three";
import { HARD, oreBy, piecesIn } from "../../../../runtime/space/age/ores.js";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { stoneAt } from "../../fly/mine/mine.js";
import { EYE } from "../walker.js";
import { createOreLook } from "./look.js";
import { brokenOf } from "./shape.js";

export const DIG = Object.freeze({ many: 5, first: 17, reach: 6.5, picks: 1.7, r: [1.15, 2.3], pulls: 9.8 });
const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), ease = (rate, dt) => 1 - Math.exp(-rate * dt), UP = V(0, 1, 0), back = new Quaternion(), spin = new Quaternion();
/** Where they lie: rocks { good, left, all, lumps: [{ at, turn, r, shape, seed }], x, z, r } round `at`. `free(x, z, r)`: whether one that large can lie there; `ground`; `dice`: 0 to 1, the same ones each time. */
export const rocksRound = ({ place, at, free, ground, dice, many = DIG.many }) => {
  const rocks = []; let far = DIG.first, turn = (at.turn || 0) + (dice() - 0.5) * 1.1;
  for (let n = 0; n < 160 && rocks.length < many; n += 1, far += 2.5, turn += 2.4 + dice()) {
    const x = at.x + Math.sin(turn) * far, z = at.z - Math.cos(turn) * far, large = dice(), r = DIG.r[0] + (DIG.r[1] - DIG.r[0]) * large; if (rocks.some((one) => Math.hypot(one.x - x, one.z - z) < 14) || !free(x, z, r * 1.5)) continue;
    const good = oreBy(place, dice()), all = piecesIn(good, large), lump = (dx, dz, size, sunk) => ({ at: V(x + dx, ground(x + dx, z + dz) + size * sunk, z + dz), turn: new Quaternion().setFromAxisAngle(UP, dice() * 6.283).multiply(spin.setFromAxisAngle(V(dice() - 0.5, 0, dice() - 0.5).normalize(), 0.5 * dice())), r: size, shape: Math.floor(dice() * 5), seed: dice() }), side = dice() * 6.283, two = side + 1.6 + dice() * 2.4;
    rocks.push({ good, left: all, all, done: 0, x, z, r: r * 1.15, lumps: [lump(0, 0, r, 0.2), lump(Math.sin(side) * r * 1.15, Math.cos(side) * r * 1.15, r * (0.42 + 0.2 * dice()), 0.12), lump(Math.sin(two) * r * 1.2, Math.cos(two) * r * 1.2, r * (0.26 + 0.18 * dice()), 0.12)].map((one) => ({ ...one, hot: V(), heat: 0 })) }); far += 9 + 8 * dice();
  }
  return rocks;
};

/** `walk`, `walker`, `fight`, `sounds`: afoot.js's; `place`; `soil`; `at`: where he stepped out; `clear`, `sea`; `seed`; `room(good)`: how many pieces of it still fit; `took(good)`: he has picked one up; `pace`: how much quicker than usual, `many`: how many rocks (the Rules & AI page); `ready(group)`: settles once it can be seen without a stop; `calm`: Reduce motion. */
export const createDig = ({ walk, walker, fight, sounds, place, soil, at, clear, sea = () => -1e9, seed = 1, room, took = () => {}, pace = 1, many = DIG.many, ready = null, calm = false }) => {
  const { ground, camera } = walk, { me } = walker, { hold, sparks } = fight, dice = sameDice(seed), look = createOreLook(walk.all, soil, { rocks: Math.max(12, many * 3) }), free = (x, z, r) => { const to = clear(x, z, r), y = ground(x, z); return Math.hypot(to.x - x, to.z - z) < 1e-6 && y > sea(x, z) + 0.3 && Math.max(Math.abs(ground(x + r, z) - y), Math.abs(ground(x - r, z) - y), Math.abs(ground(x, z + r) - y), Math.abs(ground(x, z - r) - y)) < r * 0.6; };
  const rocks = rocksRound({ place, at, free, ground, dice, many }), pieces = [], gun = { kind: "beam", arm: { holds: 1, reach: DIG.reach }, aim: 0, draw: 0, heat: 0, burning: false, loading: false, load: 0, charge: 0, loaded: 1, stroke: 0, side: 1 }; let out = false, on = null, lit = false, dirty = true, first = true; walk.scene.add(look.group);
  // (What draws them is made beside the game: they are seen once it is there.)
  const seen = () => { look.group.visible = true; walk.renderer.shadowMap.needsUpdate = true; }; if (ready) { look.group.visible = false; ready(look.group).then(seen, seen); }
  const eye = () => camera.position.clone(), way = () => { const up = Math.cos(me.up); return V(Math.sin(me.turn) * up, Math.sin(me.up), -Math.cos(me.turn) * up); };
  const aimed = () => { const from = eye(), to = way(); let best = null; for (const rock of rocks) { if (Math.hypot(rock.x - me.x, rock.z - me.z) > DIG.reach + rock.r * 1.6) continue; for (const lump of rock.lumps) { const hit = stoneAt(lump, from, to, brokenOf); if (hit && hit.off < DIG.reach && (!best || hit.off < best.off)) best = { ...hit, rock, lump }; } } return best && ground(best.at.x, best.at.z) < best.at.y + 0.05 ? best : null; };
  const loose = ({ rock, lump, at: spot }) => {
    const away = spot.clone().sub(lump.at).normalize(), to = V(me.x - spot.x, 0, me.z - spot.z).normalize(); rock.left -= 1; rock.done = 0;
    pieces.push({ good: rock.good, at: spot.clone().addScaledVector(away, 0.12), way: away.multiplyScalar(0.9).addScaledVector(to, 0.8 + 0.7 * dice()).add(V((dice() - 0.5) * 0.9, 1.5 + dice(), (dice() - 0.5) * 0.9)), turn: new Quaternion().setFromAxisAngle(V(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize(), 6 * dice()), axis: V(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize(), spin: 4 + 5 * dice(), r: 0.13 + 0.05 * dice(), shape: Math.floor(dice() * 5), seed: dice(), rich: 1, age: 0, lies: false });
    for (let n = 0; n < 3; n += 1) sparks.burst("wall", spot.toArray(), away.normalize().toArray(), 1.4); sounds.ground(2);
  };
  const beam = (dt, held) => {
    const lights = Boolean(held.fire) && gun.draw >= 1; if (lights !== lit) { lit = lights; sounds.beam(lit); } gun.burning = lit; gun.heat += ((lit ? 1 : 0) - gun.heat) * ease(lit ? 2.5 : 1.2, dt); if (!lit) return;
    const tip = hold.muzzle(), end = on ? on.at.toArray() : tip.clone().addScaledVector(way(), DIG.reach).toArray(), from = tip.toArray(), long = { life: Math.max(0.02, dt * 1.2), steady: true }; sparks.trail(from, end, { color: [2.6, 3.6, 4.2], wide: 0.006, ...long }); sparks.trail(from, end, { color: [0.05, 0.16, 0.26], wide: 0.03, ...long }); if (!on) return;
    const { rock, lump } = on, n = on.at.clone().sub(lump.at).normalize().toArray(), hit = on.way; if (lump.heat < 0.02) lump.hot.copy(hit); else lump.hot.lerp(hit, ease(5, dt)).normalize(); lump.heat += (1 - lump.heat) * ease(1.4, dt); dirty = true;
    if (!calm || Math.random() < 0.3) { if (Math.random() < dt * 26) sparks.burst("steel", on.at.toArray(), n, 0.35); if (Math.random() < dt * 5) sparks.burst("wall", on.at.toArray(), n, 0.3); }
    if (rock.left > 0 && room(rock.good) - pieces.filter((one) => one.good === rock.good).length > 0) { rock.done += (dt * pace) / HARD[rock.good].hand; if (rock.done >= 1) loose(on); }
  };
  const falls = (dt) => { for (const one of [...pieces]) {
    one.age += dt; const dx = me.x - one.at.x, dz = me.z - one.at.z, far = Math.hypot(dx, dz);
    if (one.age > 0.7 && (one.picked || (far < DIG.picks && room(one.good) > 0))) { one.picked = true; const to = V(me.x + Math.sin(me.turn) * 0.25, me.y + EYE - 0.75, me.z - Math.cos(me.turn) * 0.25).sub(one.at), l = to.length(); one.at.addScaledVector(to.divideScalar(l || 1), Math.min(l, dt * 7)); dirty = true; if (l < 0.25) { pieces.splice(pieces.indexOf(one), 1); sounds.shell(); took(one.good); } continue; }
    if (one.lies) continue; dirty = true; one.way.y -= DIG.pulls * dt * 0.7; one.at.addScaledVector(one.way, dt); one.turn.multiply(spin.setFromAxisAngle(one.axis, one.spin * dt)); const floor = ground(one.at.x, one.at.z) + one.r * 0.55; if (one.at.y < floor) { one.at.y = floor; one.way.y *= -0.28; one.way.x *= 0.5; one.way.z *= 0.5; one.spin *= 0.4; if (Math.abs(one.way.y) < 0.35) one.lies = true; }
  } };
  return {
    rocks, pieces, gun, group: look.group, get out() { return out; }, /** The rock before him, within reach: { rock, … } or null. */ get on() { return on; }, get lit() { return lit; },
    take() { if (out) return; fight.forget([]); out = true; gun.draw = 0; }, away() { if (!out) return; out = false; if (lit) { lit = false; sounds.beam(false); } gun.heat = 0; gun.burning = false; if (!fight.gun) hold.away(); },
    /** Nobody walks through them. */ clear(x, z, r = 0.4) { for (const { lumps } of rocks) for (const one of lumps) { const dx = x - one.at.x, dz = z - one.at.z, off = Math.hypot(dx, dz), least = one.r * 0.86 + r; if (off < least) { const k = least / Math.max(off, 1e-4); x = one.at.x + dx * k; z = one.at.z + dz * k; } } return { x, z }; },
    /** The nearest one that still has ore, for the mark over it: { good, at, far } or null. */ nearest() { let best = null; for (const one of rocks) { if (one.left <= 0) continue; const far = Math.hypot(one.x - me.x, one.z - me.z); if (!best || far < best.far) best = { good: one.good, rock: one, at: V(one.x, one.lumps[0].at.y + one.r * 0.9, one.z), far }; } return best; },
    step(dt, held, { fov = 65 } = {}) {
      on = aimed(); if (out) { if (fight.gun) this.away(); else { hold.take("cutter"); gun.draw = Math.min(1, gun.draw + dt / 0.45); hold.show(dt, gun, me, { fov, still: Boolean(held.fire) }); beam(dt, held); } }
      for (const { lumps } of rocks) for (const one of lumps) if (one.heat > 0.01 && !(lit && on?.lump === one)) { one.heat *= Math.exp(-dt * 0.5); if (one.heat <= 0.01) one.heat = 0; dirty = true; } falls(dt); if (!dirty) return; dirty = false;
      look.set(rocks.flatMap(({ good, left, all, lumps }) => lumps.map((one) => ({ ...one, good, rich: left > 0 ? 0.12 - 0.3 * (1 - left / all) : -1 }))), pieces); if (first) { first = false; walk.renderer.shadowMap.needsUpdate = true; }
    },
    dispose() { this.away(); look.dispose(); },
  };
};
