import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { ARM_LOOKS } from "../../../runtime/carriedArms.js";
import { EDGE, FEEL } from "./feel.js";
import { edgeOf, feelOf, SHEETS } from "./sheets.js";
import { COMMON, filesOf, OF_SOME } from "./sounds.js";

// What a weapon does, by its kind alone (runtime/carriedArms.js ARMS).
const DOES = ["harm", "many", "every", "auto", "kick", "holds", "reload", "zoom", "reach", "through", "charge", "flies", "bursts", "swings"];
const listed = (all) => Object.entries(all).flatMap(([name, many]) => (many ? Array.from({ length: many }, (_, n) => `${name}-${n + 1}`) : [name]));

test("every weapon there is has a row of its own, and no row is of a weapon that isn't there", () => {
  for (const [kind, looks] of Object.entries(ARM_LOOKS)) assert.deepEqual(Object.keys(SHEETS[kind]).sort(), looks.map((one) => one.id).sort(), kind);
  assert.deepEqual(Object.keys(SHEETS).sort(), Object.keys(ARM_LOOKS).sort());
});
test("a row says only what its kind says too, and nothing of what a weapon does", () => {
  for (const [kind, rows] of Object.entries(SHEETS)) for (const [look, row] of Object.entries(rows)) {
    const base = kind === "blade" ? { ...EDGE.steel, ...EDGE.laser } : { ...FEEL.long, ...FEEL.coil, ...FEEL[kind] };
    for (const [word, value] of Object.entries(row)) { assert.ok(word in base, `${look}: ${word}`); assert.ok(!DOES.includes(word), `${look}: ${word} is what it does`); if (value && typeof value === "object" && !Array.isArray(value)) for (const inner of Object.keys(value)) assert.ok(inner in { ...base[word], ...FEEL.beam[word] }, `${look}: ${word}.${inner}`); }
  }
});
test("what a row leaves out is as its kind has it", () => {
  assert.equal(feelOf("rifle"), FEEL.rifle); assert.equal(feelOf("rifle", "not there"), FEEL.rifle); assert.deepEqual(feelOf("rifle", "plain"), FEEL.rifle);
  const reef = feelOf("rifle", "reef"); assert.equal(reef.back, 0.85); assert.equal(reef.stiff, FEEL.rifle.stiff); assert.equal(reef.wall.hole, 0.07); assert.equal(reef.wall.pane, FEEL.rifle.wall.pane); assert.equal(FEEL.rifle.wall.hole, 0.10); assert.equal(feelOf("rifle", "reef"), reef);
  assert.equal(feelOf("blade", "knife"), null); assert.equal(edgeOf("laser").burns, true); assert.equal(edgeOf("knife").burns, false); assert.deepEqual(edgeOf("plain"), EDGE.steel); assert.equal(edgeOf(), EDGE.steel);
});
test("every sound a weapon asks for is there, and none lies there for nothing", () => {
  const asked = new Set([...listed(COMMON), ...Object.values(OF_SOME).flatMap(listed)]);
  for (const [kind, looks] of Object.entries(ARM_LOOKS)) for (const { id } of looks) for (const name of filesOf(feelOf(kind, id), kind === "blade" ? edgeOf(id) : null)) asked.add(name);
  assert.deepEqual(fs.readdirSync(new URL("../../../../public/audio/arms/", import.meta.url)).sort(), ["CREDITS.txt", ...[...asked].map((name) => `${name}.mp3`)].sort());
});
