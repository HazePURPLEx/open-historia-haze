// In bed, under the covers. Each: { key, label, place, pose(p), move, covers: { edge }, wear, view: [point, how far, yaw, pitch] }.
import { PROP, REST, hands, kissing, legs, lie, link, other } from "./kit.js";
const above = (top) => (p) => {
  const low = other(top), x = -.36, z = -1.42; lie(p, low, { x, z }, {}, { nod: 16 }); legs(p, low, x, z, .86, .10, 0); for (const [f, k] of [["footL", 16], ["footR", -16]]) p[low][f].turn = k; lie(p, top, { x, z: z + .03, up: .03, yaw: 180, lean: 86 }, { lean: -12 }, { nod: -8 }); legs(p, top, x, z, .92, -.05, .02, { lift: 72, knee: 0, turn: 0 }); hands(p, top, PROP); hands(p, low, { ...REST, out: .3, up: -.6, fwd: .3, elbow: 20, turn: 0 });
  p.links = [link("kiss", top, null, { style: "slow", tilt: 1 }), ...(top === "him" ? [link("neck", low, "handL", { at: [.2, 0] }), link("neck", low, "handR", { at: [-.25, 0] })] : [link("shoulder", low, "handL", { side: "R" }), link("shoulder", low, "handR", { side: "L" })])];
};
export const LYING = [
  { key: "above-him", label: "Close, him above", place: "bedroom", pose: above("him"), move: kissing("him"), covers: { edge: -1.79 }, view: [[-.34, .86, -1.90], 1.55, 92, 13] },
  { key: "above-her", label: "Close, her above", place: "bedroom", pose: above("her"), move: kissing("her"), covers: { edge: -1.79 }, view: [[-.34, .84, -1.92], 1.5, 92, 13] },
];
