import test from "node:test"; import assert from "node:assert/strict"; import { WHOLE_HEADS } from "./heads.js"; import { CARRIED } from "./head-shape.js"; import { SHAPES } from "./names.js"; import { everyFourth } from "./head-shape.checks.js";
test("what the editor is told of a head is what its sliders do", () => { for (const h of WHOLE_HEADS) if (h.does?.includes("face")) for (const s of SHAPES) if (s.group === "Face") assert.equal(CARRIED.includes(s.key), !(h.not || []).includes(s.key), `${h.key} ${s.key}`); });
everyFourth(0);
