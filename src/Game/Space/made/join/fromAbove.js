/*! Open Historia — made worlds in the game: the ground of a colony seen from above © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map shows a colony from a few hundred metres up (ground/scene.js), on a land that it shares with whoever lands there. On a world made from a description that land gets here what the description lays on it: its small
// shapes and its colours, each where it lies when he stands there, so that the crater beside the last house on the map is the crater beside the last house on foot. Pure, but for `seenThere`.
import { MIDDLE, step } from "../../ground/land.js";
import { METRES, plotMiddle } from "../../walk/plan.js";
import { BRIGHT, OWN, WHOLE } from "./colours.js";
import { CLEAR, madeOver } from "./heights.js";

const RAD = Math.PI / 180;
/** The rest of what the worker needs to know of the place { lng, lat } on a world: how large that is, and what colour it has there from space, from the maps the picture from space is drawn with. Null where nothing is known of it. */
export const seenThere = async ({ place, bars, lng, lat }) => {
  const [{ placeToFly }, { groundOf }, { groundOfWorld }] = await Promise.all([import("../../fly/places.js"), import("../../fly/oddWorld.js"), import("../../open/real.js")]);
  const { balls: [ball], world } = await placeToFly({ place, bars, marks: [{ key: "", lng, lat }] }), radius = ball.r * ball.km * 1000, { airless, seaTint, made } = world; if (!made) return null; const heights = groundOfWorld({ ...groundOf(world, null), radius, airless, seaTint, made }), { to } = around(lng, lat, radius), hue = [0, 0, 0];
  for (let n = 0; n < 9; n += 1) { const [x, y, z] = to((n % 3 - 1) * 900, (Math.floor(n / 3) - 1) * 900); heights.at(x, y, z, 200, true).hue.forEach((v, k) => { hue[k] += v / 9; }); } return { lng, lat, radius, hue, say: made, tint: made.whole ? seaTint : null };
};
// From metres east and south of a place to a way from the globe's middle, one long.
const around = (lng, lat, radius) => {
  const a = lng * RAD, b = lat * RAD, up = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], east = [Math.cos(a), 0, -Math.sin(a)], south = [Math.sin(a) * Math.sin(b), -Math.cos(b), Math.cos(a) * Math.sin(b)], out = [0, 0, 0];
  return { to(x, z) { const l = Math.hypot(radius, x, z); for (let n = 0; n < 3; n += 1) out[n] = (up[n] * radius + east[n] * x + south[n] * z) / l; return out; } };
};
/** What the small shapes add to the height of each point of the net (`line`: ground/land.js landNet), some rows at a time. */
export function* risesOn({ say, lng, lat, radius }, { line }) {
  const here = { x: 0, z: 0 }, town = { empty: false, here: () => here, beside: () => 1e9 }, land = madeOver({ radius, sea: -9000, at: () => ({ high: 0 }) }, { ...say, whole: false }, { cuts: 1, towns: [town] }), { to } = around(lng, lat, radius), side = line.length, rise = new Float32Array(side * side), apart = Float32Array.from(line, (v, n) => (line[Math.min(side - 1, n + 1)] - line[Math.max(0, n - 1)]) * 0.5 * METRES);
  for (let j = 0; j < side; j += 1) { for (let i = 0; i < side; i += 1) { here.x = (line[i] - MIDDLE.x) * METRES; here.z = (line[j] - MIDDLE.y) * METRES; const [x, y, z] = to(here.x, here.z); rise[j * side + i] = land.at(x, y, z, Math.max(apart[i], apart[j])).high / METRES; } if (j % 4 === 3) yield; }
  return { rise, apart, land, to };
}
/** And its colours: four bytes a point, as heights.js `paint` gives them. `normal`: which way each point faces. */
export function* dyesOn({ apart, land, to }, { line }, normal) {
  const side = line.length, dye = new Uint8Array(side * side * 4), skin = new Uint8Array(side * side * 4);
  for (let j = 0; j < side; j += 1) { for (let i = 0; i < side; i += 1) { const n = j * side + i, [x, y, z] = to((line[i] - MIDDLE.x) * METRES, (line[j] - MIDDLE.y) * METRES); land.paint(x, y, z, Math.max(apart[i], apart[j]), 0, normal[n * 3 + 1], dye, skin, n * 4); } if (j % 4 === 3) yield; }
  return { dye, tone: [...land.tone] };
}
/** Round what is built the ground is level, as it is on foot. `net`: what the worker gave; gives `round(plots)`, which puts it so for those plots into the net and its shape, and says whether anything changed. */
export const createLevel = (net, shape) => {
  const { line, height, normal, hollow, made: { rise, before } } = net, side = line.length, flat = Float32Array.from(height), leans = Float32Array.from(normal), dents = Float32Array.from(hollow), much = new Float32Array(side * side).fill(1), wide = 7; for (let n = 0; n < height.length; n += 1) flat[n] -= rise[n];
  let as = null; return (plots) => {
    const now = plots.map(({ at }) => at).join(); if (now === as) return false; as = now; const spots = plots.map(({ at }) => plotMiddle(at)); let any = false;
    for (let j = 0; j < side; j += 1) { if (Math.abs(line[j]) > wide) continue; for (let i = 0; i < side; i += 1) { if (Math.abs(line[i]) > wide) continue; const n = j * side + i, x = (line[i] - MIDDLE.x) * METRES, z = (line[j] - MIDDLE.y) * METRES; let far = 1e9; for (const one of spots) far = Math.min(far, Math.hypot(x - one.x, z - one.z)); const k = step(CLEAR[0], CLEAR[1], far - 45); if (k === much[n]) continue; much[n] = k; any = true; height[n] = flat[n] + rise[n] * k; hollow[n] = before.hollow[n] + (dents[n] - before.hollow[n]) * k; let l = 0; for (let a = 0; a < 3; a += 1) { const v = before.normal[n * 3 + a] + (leans[n * 3 + a] - before.normal[n * 3 + a]) * k; normal[n * 3 + a] = v; l += v * v; } l = Math.sqrt(l) || 1; for (let a = 0; a < 3; a += 1) normal[n * 3 + a] /= l; } }
    if (any) shape.attributes.normal.needsUpdate = shape.attributes.hollow.needsUpdate = true; return any;
  };
};
/** How it is coloured, in place of ground/scene.js LAND: the colour the picture from space has there with the description's own on it, as made/join/ground.js has it from close by. */
export const fromAbove = (whole) => `{float n1=texture2D(grain,vAt.xz*.1875).r,n2=texture2D(grain,vAt.zx*1.0625+.3).g,n4=texture2D(grain,vAt.xz*4.3+.7).r,close=smoothstep(30.,8.,vFar);vec3 seen_=hueThere*vec3(${BRIGHT.map((v) => v.toFixed(3)).join()})*(.80+.24*n1+.16*n2),own_=vDye*vDye;
vec3 c=seen_*mix(own_/toneThere,own_/max(seen_,vec3(.02)),${(whole ? WHOLE.own : OWN).toFixed(2)})${whole ? `*${WHOLE.near.toFixed(2)}` : ""};c*=1.+(n4-.5)*(.24+.4*close);diffuseColor.rgb=c;dim=1.-.55*vHollow;}`;
