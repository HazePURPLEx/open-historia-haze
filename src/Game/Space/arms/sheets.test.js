import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { ARM_LOOKS, ARMS, UNIQUE, armWith, bladeHarm, factsOf } from "../../../runtime/carriedArms.js";
import { EDGE, FEEL } from "./feel.js";
import { edgeOf, feelOf, SHEETS } from "./sheets.js";
import { createShooter, swept } from "./shooter.js";
import { COMMON, filesOf, OF_SOME } from "./sounds.js";

// What a weapon does: runtime/carriedArms.js armWith, and never here.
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
  for (const kind of Object.keys(UNIQUE)) for (const name of filesOf(feelOf(kind, ""))) asked.add(name);
  assert.deepEqual(fs.readdirSync(new URL("../../../../public/audio/arms/", import.meta.url)).sort(), ["CREDITS.txt", ...[...asked].map((name) => `${name}.mp3`)].sort());
});
test("weapons of one kind differ, and none does less in a second or reaches less far than its kind", () => {
  const worth = (arm) => (arm.burns ? arm.harm : (arm.harm * arm.many) / arm.every);
  for (const [kind, looks] of Object.entries(ARM_LOOKS)) {
    const base = ARMS[kind], seen = new Set(); for (const { id } of looks) { const arm = armWith(kind, id); assert.ok(worth(arm) >= worth(base) - 1e-9, `${kind} ${id}: ${worth(arm)} of ${worth(base)}`); assert.ok(arm.reach >= base.reach, id); assert.equal(arm.id, kind); for (const word of Object.keys(arm)) assert.ok(word in base, `${id}: ${word}`); seen.add(`${arm.harm} ${arm.every} ${arm.reach}`); }
    assert.equal(seen.size, looks.length, `${kind}: two are the same`);
  }
  assert.equal(armWith("rifle", "plain"), ARMS.rifle); assert.equal(armWith("rifle"), ARMS.rifle); assert.equal(armWith("rifle", "knife"), ARMS.rifle); assert.equal(armWith("spoon"), null); assert.equal(armWith("rifle", "reef"), armWith("rifle", "reef"));
});
test("a weapon in the hand fires as that one of its kind does", () => {
  const shots = (look) => { const gun = createShooter({ kind: "rifle", look }); let many = 0; for (let t = 0; t < 2; t += 1 / 60) many += gun.step(1 / 60, t > 0.5 ? { fire: true } : {}).filter((one) => one.type === "shot").length; return many; };
  assert.ok(shots("reef") > shots("plain") * 1.4, `${shots("reef")}, ${shots("plain")}`); assert.ok(shots("bellows") < shots("plain") * 0.7);
  assert.equal(swept(armWith("blade", "plain"), [0, 0], [0, 0, -1], [0, -3.1]), -1); assert.ok(swept(armWith("blade", "rune"), [0, 0], [0, 0, -1], [0, -3.1]) > 0);
});
test("what a weapon does is said as it is, and his own number for a sword goes for every sword", () => {
  assert.deepEqual(factsOf("rifle"), [["Harm", "32"], ["Reach", "500 m"], ["Shots", "12.5 a second"]]); assert.deepEqual(factsOf("shotgun", "forge")[0], ["Harm", "9 × 24"]); assert.deepEqual(factsOf("beam", "storm").slice(0, 1), [["Harm", "300 a second"]]); assert.deepEqual(factsOf("blade", "thorned", { blade: 50 })[0], ["Harm", "100"]); assert.deepEqual(factsOf(""), []);
  assert.equal(bladeHarm(armWith("blade", "rune")), 160); assert.equal(bladeHarm(armWith("blade", "rune"), 0), 0); assert.equal(bladeHarm(ARMS.blade, 70), 70);
});
