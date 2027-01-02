/*! Open Historia — made worlds: a shape of the kit in all its finenesses, as bare numbers that go from a worker to the page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// To make the shapes of a city takes seconds. Beside the page (asked.js) that costs nobody anything; here they become shapes again.
import { BufferAttribute, BufferGeometry } from "three";
import { KITS, shapesOf } from "./kit.js";
import { LAID } from "./street/laid.js";

/** Near, middle, far, and as little as makes a tower on the horizon. A shape has as many as it has distances. */
export const FINE = [1, 0.5, 0.22, 0.1];
const PARTS = { position: [3, false], normal: [3, true], dye: [3, true], stuff: [4, false], laid: [4, false], skin: [2, false] };
/** Every shape there is in a world: { name: [make, far, casts, block] } (kit.js). `kit`: whose besides the plain ones, one name or several. */
export const allShapes = (say) => ({ ...shapesOf(say.dyes), ...Object.assign({}, ...[say.kit ?? []].flat().map((one) => KITS[one](say.dyes))) });
/** Whether it can be made beside the page: not what comes out of a file (street/laid.js), which only the page has. */
export const besidePage = (name) => !LAID[name];
/** { "0/position": numbers, … } of one shape, or nothing where it can't be had: then the page makes it itself. */
export const shapeNumbers = (shapes, name) => {
  const out = {}; try { shapes[name][1].forEach((far, n) => { if (!far) return; const g = shapes[name][0](FINE[n]); if (g.userData.hard || Object.keys(g.attributes).some((key) => !PARTS[key])) throw new Error("not bare"); out[`${n}/index`] = g.index.array; for (const [key, one] of Object.entries(g.attributes)) out[`${n}/${key}`] = one.array; }); return out; } catch { return {}; }
};
/** Those numbers as [shape, …], one for each fineness, or null. */
export const shapesBack = (rows) => {
  const all = []; for (const [key, numbers] of Object.entries(rows)) { const [n, part] = key.split("/"), g = (all[n] ||= new BufferGeometry()); if (part === "index") g.setIndex(new BufferAttribute(numbers, 1)); else g.setAttribute(part, new BufferAttribute(numbers, ...PARTS[part])); } return all.length ? all : null;
};
