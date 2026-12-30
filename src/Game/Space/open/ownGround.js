/*! Open Historia — ground that is like no other: what each of them puts into the ground's sums © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme says so (runtime/space/age/worldThemes.js): brine.js, canyons.js, columnLook.js, shell.js, dunes.js, streets.js, mossy.js, sulphur.js, steps.js, whorls.js. The ground is walk/groundLook.js as everywhere, and what is asked for here comes last of all in it. It may change `c`, the colour; `glow_`, light of its own; `rough_`, how rough it is; and `flat_`, how much of the grain's
// leaning is left. `broad`: whether each point has its two numbers of height.js `patch` (as `vOwn`); `vertex`, `varying`: what else each point has; `sinks`: from what share of its reach on a point goes over to the coarser ground, if not from .78; `without`: what of the ground's sums isn't needed (columnLook.js NO_SAND, the last of which is the rock of cliffs); `zero`: how high the place everything is counted from lies.
import { BRINE, BRINE_HEAD } from "./brine.js";
import { STRATA, strataOf } from "./canyons.js";
import { NO_SAND, STONE, STONE_HEAD, STONE_SINKS, STONE_VERTEX } from "./columnLook.js";
import { DUNES, DUNES_HEAD, SANDSTONE } from "./dunes.js";
import { MOSSY, MOSSY_HEAD } from "./mossy.js";
import { SHELL, SHELL_HEAD } from "./shell.js";
import { STEPS, STEPS_HEAD, STEPS_LAY } from "./steps.js";
import { WHORLS, WHORLS_HEAD } from "./whorls.js";
import { AGAIN, beginOf, STREETS, STREETS_HEAD } from "./streets.js";
import { SULPHUR, SULPHUR_HEAD } from "./sulphur.js";

/** (`above`, `lay`: lines for each point of it, before the program and in it.) { key, head, last, lean: how it leans by itself, broad, uniforms }, or null for a world whose ground is like any other's. */
export const ownGround = (theme, radius = 0) => {
  if (theme?.canyons) return { key: "layers", head: "", last: STRATA, broad: false, uniforms: { zero: { value: 0 } } };
  if (theme?.shell) return { key: "shell", head: SHELL_HEAD, last: SHELL, broad: true, uniforms: { zero: { value: 0 }, deepest: { value: theme.shell.deep } } };
  if (theme?.dunes) return { key: "dunes", head: DUNES_HEAD, last: strataOf(SANDSTONE) + DUNES, broad: true, uniforms: { zero: { value: 0 } } };
  if (theme?.streets) { const [i, j] = beginOf(theme.streets, radius).map((n) => ((n % AGAIN) + AGAIN) % AGAIN); return { key: "streets", head: STREETS_HEAD, last: STREETS, broad: false, uniforms: { zero: { value: 0 }, fromI: { value: i }, fromJ: { value: j } } }; }
  if (theme?.moss) return { key: "mossy", head: MOSSY_HEAD, last: MOSSY, broad: true, uniforms: { zero: { value: 0 } } };
  if (theme?.steps) return { key: "steps", above: "uniform float rise,sea;flat varying int vFrom_;", lay: STEPS_LAY, head: STEPS_HEAD, last: STEPS, broad: true, uniforms: { zero: { value: 0 }, rise: { value: theme.steps.rise } } };
  if (theme?.whorls) return { key: "whorls", head: WHORLS_HEAD, last: WHORLS, broad: true, uniforms: { zero: { value: 0 } } };
  if (theme?.sulphur) return { key: "sulphur", head: SULPHUR_HEAD, last: SULPHUR, lean: "lean+=own_lean;", broad: true, uniforms: { zero: { value: 0 } } };
  if (theme?.columns) return { key: "columns", head: STONE_HEAD, last: STONE, lean: "lean+=own_lean;", broad: true, vertex: STONE_VERTEX, sinks: STONE_SINKS, without: NO_SAND, varying: "varying vec4 vPillar;", uniforms: { zero: { value: 0 } } };
  if (theme?.brine) return { key: "brine", head: BRINE_HEAD, last: BRINE, lean: "lean+=own_lean;", without: NO_SAND.slice(-1), broad: true, uniforms: { zero: { value: 0 } } };
  return null;
};
/** The lines of the ground that are changed for it: [what stands there, what comes in its place]. */
export const ownLines = (own) => [
  ...(own.without || []),
  ["varying vec3 vAt,vOut,", `${own.broad ? "varying vec2 vOwn;" : ""}${own.varying || ""}${Object.keys(own.uniforms).map((name) => `uniform float ${name};`).join("")}vec3 glow_=vec3(0.);float rough_=1.,flat_=1.;varying vec3 vAt,vOut,`],
  ["void main() {", `${own.head}\nvoid main() {`], ["diffuseColor.rgb=c;", `${own.last}diffuseColor.rgb=c;`], ["vec3 leans=(viewMatrix", `lean*=flat_;${own.lean || ""}vec3 leans=(viewMatrix`],
  ["#include <roughnessmap_fragment>", "float roughnessFactor=rough_;"], ["outgoingLight=seenFar(", "outgoingLight+=glow_;outgoingLight=seenFar("],
  // (Dust doesn't shine, not even against the Sun.)
  ["#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directSpecular*=smoothstep(1.02,.8,rough_)+.12;"],
];
