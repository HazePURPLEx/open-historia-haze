/*! Open Historia — made worlds: who floats along the Ouranth's avenue, and where © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For made/street/drifters.js. Two kinds float side by side, as the owner chose (2 January 2027): `choice` "first", their finished body as the game has it, and "flowers", folded and open as in the pictures of their city.
import petals from "./ouranthPetals.js";

const at = (name) => `space-age/made/street/ouranth/folk/${name}.bin`;
const kinds = { bud: { file: at("bud"), surfaces: petals, drawn: true, wide: 1.9 }, flower: { file: at("flower"), surfaces: petals, drawn: true, wide: 3.6 }, stand: { file: at("stand"), wide: 2.3 }, talk: { file: at("talk"), wide: 2.3 } };
const first = (kind, rest) => ({ kind, choice: "first", tall: 1.0, over: 0.34, ...rest }), folded = (rest) => ({ kind: "bud", choice: "flowers", tall: 0.76, over: 0.28, ...rest }), open = (rest) => ({ kind: "flower", choice: "flowers", tall: 0.80, over: 0.34, wide: 1.5, ...rest });
// (Each has a line of its own up the avenue, far enough from the next that no petal touches another.)
const rows = [
  first("stand", { x: -4.4, z: -8.5, to: [-4.4, -58], part: 0 }), folded({ x: 4.6, z: -7.5, to: [4.6, -62], part: 0 }), first("talk", { x: 9.6, z: -12, to: [9.6, -40], part: 0.35 }), folded({ x: -9.6, z: -24, to: [-9.6, -92], part: 0.2 }),
  folded({ x: 0.2, z: -24, to: [0.2, -98], part: 0.15 }), first("stand", { x: -4.4, z: -64, to: [-4.4, -100], part: 0.4 }), first("stand", { x: 9.6, z: -46, to: [9.6, -98], part: 0.5 }), folded({ x: 4.6, z: -68, to: [4.6, -100], part: 0.5 }),
  open({ x: 25.0, z: -58.0, turn: -1.9 }), first("talk", { x: 27.4, z: -70.2, turn: -1.2 }), folded({ x: 21.4, z: -75.4, turn: -2.4 }),
];
export default { kinds, rows, lit: ({ x, choice }) => (x > 17 ? [0.98, 0.93, 1.03] : [1.12, 0.98, 0.90]).map((v) => v * (choice === "first" ? 0.78 : 1.55)) };
