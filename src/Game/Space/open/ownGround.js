/*! Open Historia — ground that is like no other: what each of them puts into the ground's sums © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme says so (runtime/space/age/worldThemes.js): brine.js, canyons.js, columnLook.js, shell.js, dunes.js, streets.js, mossy.js, tide.js, sulphur.js, steps.js, whorls.js. The ground is walk/groundLook.js as everywhere, and what is asked for here comes last of all in it. It may change `c`, the colour; `glow_`, light of its own; `rough_`, how rough it is; and `flat_`, how much of the grain's
// leaning is left. `broad`: whether each point has its two numbers of height.js `patch` (as `vOwn`); `vertex`, `varying`: what else each point has; `sinks`: from what share of its reach on a point goes over to the coarser ground, if not from .78; `without`: what of the ground's sums isn't needed (columnLook.js NO_SAND, the last of which is the rock of cliffs); `zero`: how high the place everything is counted from lies.
import { BRINE, BRINE_HEAD } from "./brine.js";
import { STEPS, STEPS_HEAD, STEPS_LAY } from "./steps.js";
import { TIDE, TIDE_HEAD } from "./tide.js";
import { WHORLS, WHORLS_HEAD } from "./whorls.js";
import { AGAIN, beginOf, STREETS, STREETS_HEAD } from "./streets.js";
import { STRATA, strataOf } from "./canyons.js";
import { NO_SAND, STONE, STONE_HEAD, STONE_SINKS, STONE_VERTEX } from "./columnLook.js";
import { DUNES, DUNES_HEAD, SANDSTONE } from "./dunes.js";
import { EMBERS_HEAD, embersOf } from "./embers.js";
import { ICE_HEAD, iceOf } from "./glacier.js";
import { MOSSY, MOSSY_HEAD } from "./mossy.js";
import { SALT_HEAD, saltOf } from "./saltpan.js";
import { FLAT_FACES, SHELL, SHELL_HEAD } from "./shell.js";
import { SULPHUR, SULPHUR_HEAD } from "./sulphur.js";

/** `land`: how an ordinary world is (ordinary.js), where it has no theme. (`above`, `lay`: lines for each point of it, before the program and in it.) Gives { key, head, last, lean: how it leans by itself, broad, uniforms }, or null for a world whose ground is like any other's. */
export const ownGround = (theme, radius = 0, land = null) => {
  if (!theme && land?.ice) return { key: `ice-${land.key}`, head: ICE_HEAD, last: iceOf(land.ice), broad: false, uniforms: { zero: { value: 0 } } };
  if (!theme && land?.embers) return { key: `embers-${land.key}`, head: EMBERS_HEAD, last: embersOf(land.embers, land.forms.hot), never: "smoothstep(0.,.3,vOwn.x)", broad: true, uniforms: { zero: { value: 0 } } };
  if (!theme && land?.salt) return { key: `salt-${land.key}`, head: SALT_HEAD, last: saltOf(land.salt), never: "smoothstep(.2,.8,vOwn.x)", broad: true, uniforms: { zero: { value: 0 } } };
  if (!theme && land) return land.dunes ? { key: `dunes-${land.key}`, sandy: true, head: DUNES_HEAD, last: strataOf(land.layers) + DUNES, broad: true, uniforms: { zero: { value: 0 } } } : land.canyons || land.tables ? { key: `layers-${land.key}`, head: "", last: strataOf(land.layers), broad: false, uniforms: { zero: { value: 0 } } } : null;
  if (theme?.canyons) return { key: "layers", head: "", last: STRATA, broad: false, uniforms: { zero: { value: 0 } } };
  if (theme?.shell) return { key: "shell", head: SHELL_HEAD, last: SHELL, broad: true, without: FLAT_FACES, uniforms: { zero: { value: 0 }, deepest: { value: theme.shell.deep } } };
  if (theme?.dunes) return { key: "dunes", sandy: true, head: DUNES_HEAD, last: strataOf(SANDSTONE) + DUNES, broad: true, uniforms: { zero: { value: 0 } } };
  if (theme?.streets) { const [i, j] = beginOf(theme.streets, radius).map((n) => ((n % AGAIN) + AGAIN) % AGAIN); return { key: "streets", head: STREETS_HEAD, last: STREETS, broad: false, uniforms: { zero: { value: 0 }, fromI: { value: i }, fromJ: { value: j } } }; }
  if (theme?.moss) return { key: "mossy", head: MOSSY_HEAD, last: MOSSY, broad: true, uniforms: { zero: { value: 0 } } };
  if (theme?.isle) return { key: "tide", head: TIDE_HEAD, last: TIDE, without: NO_SAND.filter((_, n) => n > 0), broad: true, uniforms: { zero: { value: 0 } } };
  if (theme?.steps) return { key: "steps", above: "uniform float rise,sea;flat varying int vFrom_;", lay: STEPS_LAY, head: STEPS_HEAD, last: STEPS, broad: true, uniforms: { zero: { value: 0 }, rise: { value: theme.steps.rise } } };
  if (theme?.whorls) return { key: "whorls", head: WHORLS_HEAD, last: WHORLS, broad: true, uniforms: { zero: { value: 0 } } };
  if (theme?.sulphur) return { key: "sulphur", head: SULPHUR_HEAD, last: SULPHUR, lean: "lean+=own_lean;", broad: true, uniforms: { zero: { value: 0 } } };
  if (theme?.columns) return { key: "columns", head: STONE_HEAD, last: STONE, lean: "lean+=own_lean;", broad: true, vertex: STONE_VERTEX, sinks: STONE_SINKS, without: NO_SAND, varying: "varying vec4 vPillar;", uniforms: { zero: { value: 0 } } };
  if (theme?.brine) return { key: "brine", head: BRINE_HEAD, last: BRINE, lean: "lean+=own_lean;", without: NO_SAND.slice(-1), broad: true, uniforms: { zero: { value: 0 } } };
  return null;
};
/** The lines of the ground that are changed for it: [what stands there, what comes in its place]. */
// What never changes on an ordinary world where nothing lives is written in as numbers: Windows' compiler then leaves out its grass, its woods and its snow, and the picture is the same.
const STILL = ["life", "snow", "beds", "worn", "woodsAt"], told = (v) => (typeof v === "number" ? [v] : [v.x, v.y, v.z, v.w]).map((n) => { const text = String(Number(n.toPrecision(9))); return /[.e]/.test(text) ? text : `${text}.`; });
/** Those numbers, as GLSL, or "" for a world that has them as uniforms. `look`: groundLook.js lookOf. */
export const stillOf = (land, look) => (land && look.life.value === 0 ? STILL.map((name) => { const list = told(look[name].value); return list.length > 1 ? `const vec4 ${name}=vec4(${list.join(",")});` : `const float ${name}=${list[0]};`; }).join("") : "");
// Where something grows on an ordinary world, the green shows and not the bare ground of its own; only on running lava and round pools of brine nothing grows (`never`).
const grownOver = ({ last, never = "0." }) => `vec3 alive_=c;vec2 laid_=lies;${last}{float grow_=grow*(1.-${never});c=mix(c,alive_,grow_);lies=mix(lies,laid_,grow_);rough_=mix(rough_,1.,grow_);flat_=mix(flat_,1.,grow_);glow_*=1.-grow_;}`;
export const ownLines = (own) => [
  ...(own.without || []),
  ...(own.still ? [["uniform float sea,life,snow;", "uniform float sea;"], ["uniform vec4 woodsAt;", own.still], ["uniform vec4 beds,worn;", ""]] : []), ...(own.sandy ? [["if(off<220.){if(loose>.05)sandy=strewn(g,gx,gy,.4,0.,luck);", "vec4 sands_=vec4(0.,0.,1.,.5);if(off<220.){sands_=strewn(g,gx,gy,.4,0.,luck);if(loose>.05)sandy=sands_;"]] /* (dunes.js asks for the same photograph everywhere.) */ : []),
  ["varying vec3 vAt,vOut,", `${own.broad ? "varying vec2 vOwn;" : ""}${own.varying || ""}${Object.keys(own.uniforms).map((name) => `uniform float ${name};`).join("")}vec3 glow_=vec3(0.);float rough_=1.,flat_=1.;varying vec3 vAt,vOut,`],
  ["void main() {", `${own.head}\nvoid main() {`], ["diffuseColor.rgb=c;", `${own.grown ? grownOver(own) : own.last}diffuseColor.rgb=c;`], ["vec3 leans=(viewMatrix", `lean*=flat_;${own.lean || ""}vec3 leans=(viewMatrix`],
  ["#include <roughnessmap_fragment>", "float roughnessFactor=rough_;"], ["outgoingLight=seenFar(", "outgoingLight+=glow_;outgoingLight=seenFar("],
  // (Dust doesn't shine, not even against the Sun.)
  ["#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directSpecular*=smoothstep(1.02,.8,rough_)+.12;"],
];
