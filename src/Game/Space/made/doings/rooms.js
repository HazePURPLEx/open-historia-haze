/*! Open Historia — made worlds: the insides of the houses he can go into © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A room is a shape of its people's (liss/rooms.js) in measures of its own: x to the right as he comes in, y up, z from the front (0) to the back. It stands where the city left a house for it.
// It is made when he comes near, seen while he is near enough to look in, and costs nothing otherwise.
import { Group, Mesh } from "three";
import { atOnce, breathe, inBreaths } from "../../../../runtime/quiet.js";
import { waterShows } from "../inside/insides.js";
import { howFar, looksWith } from "../inside/seen.js";
import { createRoomLook } from "./roomLook.js";

export const SEEN = 130;
/** Whether a point lies in a house one can go into: { house: { at, turn }, size: [half as wide as it is, how deep], from: how far behind its front it begins }. */
/** The square of the ground that such a house takes up with the pavement before its door: [x0, x1, z0, z1]. */
export const aboutHouse = ({ house: { at, turn }, size }) => { const c = Math.cos(turn), s = Math.sin(turn), all = [-size[0] / 2 - 3, size[0] / 2 + 3].flatMap((a) => [-3, size[1] + 1].map((b) => [at[0] + a * c - b * s, at[1] + a * s + b * c])), x = all.map(([one]) => one), z = all.map(([, one]) => one); return [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)]; };
export const isIn = ({ house: { at, turn }, size, from = 0.4 }, x, z) => { const dx = x - at[0], dz = z - at[1], c = Math.cos(turn), s = Math.sin(turn), a = dx * c + dz * s, b = -dx * s + dz * c; return Math.abs(a) < size[0] && b > from && b < size[1]; };
/** `made`: made/scene.js's world; `rooms`: [{ id, house: { at, turn }, build: () => ({ size, lamps, calm, solid, clear, floor: geometries, moves(it, seconds, beat) }) }]. */
export const createRooms = ({ made, rooms }) => {
  const all = rooms.map((one) => ({ ...one, it: null, /* (How far it reaches, for what sees it: inside/seen.js.) */ box: { lo: [-one.size[0] - 1, 0, 0], hi: [one.size[0] + 1, 9, one.size[1] + 1], front: true } })), into = ([x, z], turn, p, to) => { const dx = p.x - x, dz = p.z - z, c = Math.cos(turn), s = Math.sin(turn); return to.set(dx * c + dz * s, p.y, -dx * s + dz * c); };
  const making = function* (one) {
    const kit = one.build(), look = createRoomLook(made.all, kit), group = new Group(), mesh = (g, m, order = 0) => { const it = new Mesh(g, m); it.castShadow = it.receiveShadow = false; it.renderOrder = order; group.add(it); return it; };
    group.position.set(one.house.at[0], 0, one.house.at[1]); group.rotation.y = -one.house.turn; if (kit.solid) mesh(kit.solid, look.solid); /* (Without: the room itself is made/inside/'s, and only what is put into it is made here.) */ if (kit.clear) mesh(kit.clear, look.clear, 4); if (kit.floor) mesh(kit.floor, look.floor, 1); if (kit.floor || kit.mirrored) mesh(kit.solid, look.below).scale.y = -1; /* (`mirrored`: in the floor of a hall that is made/inside/'s.) */
    group.userData.room = [group.position.x, group.position.z, one.house.turn, one.box]; made.scene.add(group); return { kit, look, group, own: (kit.fill?.steps ? yield* kit.fill.steps({ group, look, made }) : kit.fill?.({ group, look, made })) || null };
  }, make = (one) => atOnce(making(one));
  return {
    all, make, /** All of them now, one after the other with a breath between, and not as he comes near. */ async prepare(tell = () => {}) { for (const [n, one] of all.entries()) { one.it ||= await inBreaths(making(one)); one.it.group.visible = false; tell((n + 1) / all.length); await breathe(); } }, by: (id) => all.find((one) => one.id === id)?.it || null,
    /** Before each picture. `beat`: { hit, low, bars } of the music there (music.js), or nothing. */
    show(seconds, beatOf = () => null) {
      const eye = made.camera.position; let water = null, asks = true; for (const one of all) {
        const far = Math.hypot(eye.x - one.house.at[0], eye.z - one.house.at[1]), sees = far < SEEN; if (!one.it && far < SEEN * 1.25) one.it = make(one); if (!one.it) continue; if (sees && asks) { asks = false; made.camera.updateMatrixWorld(); looksWith(made.camera); water = made.water?.(); } const { at: [x, z], turn } = one.house; one.it.group.visible = sees && (howFar(x, z, turn, one.box) >= 0 || (Boolean(water) && waterShows([x, z, turn], one.box, eye, water))); if (!one.it.group.visible) continue;
        const { look, kit, own } = one.it, { shared } = look, beat = beatOf(one.id) || { hit: 0, low: 0, bars: 0 }; into(one.house.at, one.house.turn, eye, shared.eyeIn.value); shared.beat.value.set(beat.hit, beat.low, beat.bars, 0); kit.moves?.({ look, own, seconds, beat, group: one.it.group });
      }
    },
    /** Whether he is inside one: its id, or "". */
    within: (x, z) => all.find((one) => isIn(one, x, z))?.id || "",
    dispose() { for (const { it } of all) if (it) { it.own?.dispose?.(); for (const g of [it.kit.solid, it.kit.clear, it.kit.floor]) g?.dispose(); it.look.dispose(); it.group.removeFromParent(); } },
  };
};
