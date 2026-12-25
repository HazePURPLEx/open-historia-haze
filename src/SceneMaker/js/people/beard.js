// A full beard for him: thick locks, each rooted at one place of his skin (three points of it, and how much of each), so that it goes with every face and with every
// look on it. The skin's own paint is the stubble (look.beard); from GROWN on these tufts come out of it, longer the further the slider is pushed.
import { BufferAttribute, BufferGeometry } from "three";
export const GROWN = .55;
/** How long the tufts are, 0..1, for this much beard. */
export const beardLength = (v) => { const t = Math.min(1, Math.max(0, ((Number.isFinite(+v) ? +v : 0) - GROWN) / (1 - GROWN))); return t && .45 + .55 * t; };
const LOOKS = ["open", "wide", "round", "smile", "press", "cheek", "lift", "down", "tuck", "smirk"];
/** Something (three numbers for each point of the skin) at the root of every tuft, given to all its corners. */
const atRoots = (d, from, to, k = 1) => { const EACH = d.off.length / d.on.length; for (let t = 0; t < d.on.length / 3; t++) for (let c = 0; c < 3; c++) { const o = t * 3, v = (from[d.on[o] * 3 + c] * d.by[o] + from[d.on[o + 1] * 3 + c] * d.by[o + 1] + from[d.on[o + 2] * 3 + c] * d.by[o + 2]) / 255 * k; for (let i = 0; i < EACH; i++) to[(t * EACH + i) * 3 + c] = v; } return to; };
export const beardGeometry = (d, figure, head) => {
  const n = d.off.length / 3, g = new BufferGeometry(), at = (a, k, u) => new BufferAttribute(a, k, u), i8 = (a) => Int8Array.from(a);
  g.setIndex(at(Uint16Array.from(d.I), 1)); g.setAttribute("position", at(new Float32Array(n * 3), 3)); g.setAttribute("normal", at(i8(d.nor), 3, true)); g.setAttribute("tan", at(i8(d.tan), 3, true)); g.setAttribute("uv", at(Float32Array.from(d.uv, (v) => v / 32767), 2)); g.setAttribute("ha", at(Uint8Array.from(d.ha), 4, true));
  const bone = new Uint8Array(n * 4), much = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { bone[i * 4] = head; much[i * 4] = 255; } g.setAttribute("skinIndex", at(bone, 4)); g.setAttribute("skinWeight", at(much, 4, true));
  const D = figure.data, all = new Float32Array(figure.n * 3); g.morphTargetsRelative = true;
  g.morphAttributes.position = LOOKS.map((k) => { all.fill(0); if (D.more?.[k]) all.set(D.more[k]); const ix = D[`x_${k}i`] ?? [], v = D[`x_${k}d`]; for (let i = 0; i < ix.length; i++) for (let c = 0; c < 3; c++) all[ix[i] * 3 + c] = v[i * 3 + c] * 5e-5; return at(atRoots(d, all, new Float32Array(n * 3)), 3); });
  return g;
};
export const fitBeard = (d, figure, mesh, long) => { const p = mesh.geometry.attributes.position; atRoots(d, figure.pos, p.array); for (let i = 0; i < p.array.length; i++) p.array[i] += d.off[i] * long; p.needsUpdate = true; };
export const faceBeard = (mesh, get) => LOOKS.forEach((k, i) => { mesh.morphTargetInfluences[i] = get(k); });
