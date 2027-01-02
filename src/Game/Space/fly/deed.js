/*! Open Historia — what a superweapon does, seen by whoever steers it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Sunderer breaks a world up (scene.js `trigger`, blast.js). The others do theirs here: he points the weapon at the ground, or at a star, holds the button till it is full of power, and it asks `give` for the order.
// Where that is done today it is seen at once: over a world the same as on the map (weapons/acts.js), but for the weapon itself, which is his own ship; at a star the Flare Hook's fire. What takes months only begins.
import * as THREE from "three";
import { createAct } from "../weapons/acts.js";
import { createBeams, createFlashes, dropAll } from "../made/strikes/effects.js";
import { HANGS } from "../weapons/onMap.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v) => Math.max(0, Math.min(1, v)), soft = (from, over, s) => { const t = clamp((s - from) / over); return t * t * (3 - 2 * t); };
/** How long it takes to fill, in seconds, and to lose its power again. */
export const FILLS = 3.2, EMPTIES = 1;
// How long the Long Stone falls, as acts.js has it.
const FALLS = { from: 0.8, hits: 4.6 }, FLARE = 9;

/** The fire of the star, drawn to the bow of a Flare Hook: `from`, `to` in the scene. */
const createPull = () => {
  const beams = createBeams(2), flash = createFlashes(3), group = new THREE.Group(), way = V(); group.add(beams.mesh, flash.mesh); beams.mesh.renderOrder = 6; flash.mesh.renderOrder = 6.1;
  return { group, lasts: FLARE, set: ({ s, at, sun, long, eye, seconds }) => {
    const comes = soft(0, 1.4, s), much = comes * (1 - soft(FLARE - 1.6, 1.5, s)), far = at.clone().addScaledVector(way.copy(sun).normalize(), 5200), near = far.clone().lerp(at, comes);
    beams.set([[0.16, [1, 0.72, 0.36], 1], [0.34, [1, 0.36, 0.09], 0.5]].map(([wide, tint, k]) => ({ from: far, to: near, wide: wide * long, tint, much: k * much })), { eye, seconds });
    /* (He looks almost along it: a wide glow would end in a straight edge at the bow, so what glows round it is round. Its head, on its way to him, is a ball of fire for the same reason.) */ flash.set([{ at, size: long * 0.9, much: 0.8 * much, tint: [1, 0.55, 0.22] }, { at, size: long * 2.2, much: 0.3 * much, tint: [1, 0.3, 0.08] }, { at: near, size: long * 1.1, much: much * (1 - soft(1.1, 0.5, s)), tint: [1, 0.62, 0.28] }], 1); return much;
  }, dispose: () => dropAll(group) };
};

/** `far`: the scene of what is far off. One superweapon at a time. */
export const createDeed = (far) => {
  let power = 0, asked = "", aim = null, on = null, over = false; const turn = new THREE.Quaternion(), eased = V();
  const end = () => { if (!on) return; far.remove(on.look.group); on.look.dispose(); on = null; };
  const begin = (kind, it, at) => {
    end(); if (kind === "seed") { over = true; return; }
    const look = kind === "flare" ? createPull() : createAct(kind, { bare: kind !== "winter" }); if (HANGS[kind] && it.way) turn.setFromUnitVectors(V(...HANGS[kind].way), V(...it.way)); else turn.identity();
    far.add(look.group); on = { kind, look, s: 0, ball: it.ball, way: it.way, about: turn.clone(), from: at.clone() };
  };
  return {
    get power() { return power; }, get acts() { return on; }, get busy() { return Boolean(on) || asked === "waits"; }, get aim() { return power > 0 || asked === "waits" ? aim : on; },
    /** True once, as what it did has been seen to its end. */
    get done() { const was = over; over = false; return was; },
    /** How far the Long Stone has fallen to the ground, 0 to 1, and whether it is no more. */
    get falls() { return on?.kind === "stone" ? { much: clamp((on.s - FALLS.from) / (FALLS.hits - FALLS.from)) ** 2.3, gone: on.s >= FALLS.hits } : null; },
    get from() { return on?.from || null; },
    // `held`: he holds the button; `it`: what he points at (scene.js `targeted`), or null; `give(it)`: a promise, true where it is done today; `at`: where he is.
    step: (dt, { kind, held, it, give, at }) => {
      if (on) { on.s += dt; if (on.s >= on.look.lasts) { end(); over = true; } return; }
      if (asked === "waits") return; if (asked === "goes") { asked = ""; power = 0; begin(kind, aim, at); return; }
      if (asked === "no") { power = Math.max(0, power - dt / EMPTIES); if (!held && !power) asked = ""; return; }
      if (!held || !it?.on) { power = Math.max(0, power - dt / EMPTIES); return; }
      if (power && aim?.key !== it.key) power = 0; aim = it; power = Math.min(1, power + dt / FILLS);
      if (power >= 1) { asked = "waits"; void Promise.resolve(give?.(it)).catch(() => false).then((goes) => { asked = goes ? "goes" : "no"; }); }
    },
    // `by`, `turned`: where the middle of its world is, and how it is turned; `at`: where the bow of the weapon is, and `long` how long that is. Gives how much light of its fire falls on him.
    draw: ({ eye, sun, seconds, by, turned, r, at, long }) => {
      if (!on) return 0; const { look, kind, s, about } = on;
      if (kind === "flare") return look.set({ s, at, sun, long, eye, seconds });
      look.group.position.copy(by); look.group.quaternion.copy(turned).multiply(about); look.group.scale.setScalar(r); look.group.updateMatrixWorld(true); look.set({ seconds: s, sun: eased.copy(sun).normalize(), eye, much: 1 }); return 0;
    },
    /** The world this is about is gone from before him, or he from it. */
    drop: () => { end(); power = 0; asked = ""; aim = null; },
  };
};
