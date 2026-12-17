import test from "node:test";
import assert from "node:assert/strict";
import { cravingOf, fileMirrorsReply, herMirrorText, mirrorsBlock, settleMirrors } from "./mirrors.js";
import { isSovereign } from "./mirrorsRecords.js";
import { normalizeHousehold } from "./household.js";
import { normalizeCircle } from "./circle.js";

const date = "2016-03-01";
const world = () => ({
  character: { born: "1997-03-19" },
  circle: normalizeCircle({ people: [{ name: "Seraphina Gaskell", born: "1988-08-14", group: "people" }, { name: "Valeria Thorne", born: "1987-02-03", group: "people" }, { name: "Sophie Sterling", born: "1989-06-21", group: "people" }, { name: "Nina Frost", born: "1990-01-01", group: "people" }] }),
  household: normalizeHousehold({ mirrors: [
    { name: "Sophie Sterling", form: "paragon", job: "UN", craves: "what she cannot do without", key: "that", husband: { name: "Edmund Harcastle" }, monthly: 30000, hidden: 0, doings: ["Chaired a UN session", "Flew to Geneva"] },
    { name: "Seraphina Gaskell", form: "warlord", job: "mercenaries", key: "rough nights", doings: ["Won a contract", "Trained recruits", "Flew to Erbil"] },
    { name: "Valeria Thorne", form: "architect", job: "head of MI5", key: "being bossed", doings: ["Ran a sweep"] },
  ] }),
});

test("each gets on with her own life in a skip, and only where the story did not say", () => {
  let w = world();
  const said = [];
  for (const [from, to] of [["2016-03-01", "2016-03-08"], ["2016-03-08", "2016-03-15"], ["2016-03-15", "2016-03-22"]]) {
    w = settleMirrors(w, from, to).world;
    said.push(w.circle.people.find((person) => person.name === "Seraphina Gaskell").deeds.at(-1).text);
  }
  assert.equal(new Set(said).size, 3, "never the one she was last at");
  const told = { ...world(), circle: normalizeCircle({ people: [{ name: "Seraphina Gaskell", group: "people", deeds: [{ date: "2016-03-05", text: "Took a hill" }] }] }) };
  assert.equal(settleMirrors(told, "2016-03-01", "2016-03-08").world.circle.people[0].deeds.length, 1);
  assert.equal(w.household.mirrors.find((mirror) => mirror.husband).hidden, 0, "she puts nothing away before she knows him");
});

test("winning them back: she knows, she is his, and all three make him the Sovereign", () => {
  const one = fileMirrorsReply(world(), "She sits down.\n[LEDGER] mirror | name: Sophie | knows: convinced\n[LEDGER] mirror | name: Valeria Thorne | back: yes", { date });
  assert.equal(one.reply, "She sits down.");
  assert.deepEqual(one.notes, ["Sophie Sterling knows it is him", "Valeria Thorne knows it is him", "Valeria Thorne is his again"]);
  const month = settleMirrors(one.world, "2016-03-01", "2016-03-31").world;
  const sophie = (w) => w.household.mirrors.find((mirror) => mirror.husband);
  assert.equal(sophie(month).hidden, 30000);
  const all = fileMirrorsReply(month, "[LEDGER] mirror | name: Sophie Sterling | back: yes | left him: yes | hidden: -10k | fed: 2016-03-31\n[LEDGER] mirror | name: Seraphina Gaskell | back: yes", { date: "2016-03-31" });
  assert.ok(isSovereign(all.world.household.mirrors));
  assert.ok(all.notes.includes("All three are his again: he is the Sovereign") && all.notes.includes("Sophie Sterling has left Edmund Harcastle"));
  assert.equal(sophie(all.world).hidden, 20000);
  assert.equal(sophie(settleMirrors(all.world, "2016-03-31", "2016-04-30").world).hidden, 20000, "nothing more once she has left him");
  assert.equal(cravingOf(sophie(all.world), "2016-04-08").word, "restless");
  assert.match(mirrorsBlock(all.world, { date: "2016-04-08" }), /he is the Sovereign/);
});

test("one who does not know him is told nothing, and gives nothing away", () => {
  const w = world();
  assert.match(herMirrorText(w, "Sophie Sterling"), /does not know who he is.*has never stopped wanting him/);
  assert.doesNotMatch(herMirrorText(w, "Sophie Sterling"), /cannot do without|wins her/);
  assert.equal(herMirrorText(w, "Nina Frost"), "");
  assert.match(mirrorsBlock(w, { skip: true }), /never finds him by chance/);
  assert.doesNotMatch(mirrorsBlock(w, { skip: true }), /cannot do without|account/);
  const known = fileMirrorsReply(w, "[LEDGER] mirror | name: Sophie Sterling | knows: yes\n[LEDGER] pick | name: Nina Frost | about: barrister, bored | status: asked\n[LEDGER] pick | name: Someone New | status: asked", { date });
  assert.deepEqual(known.world.household.mirrors.find((mirror) => mirror.picks).picks.map((pick) => [pick.name, pick.status]), [["Nina Frost", "asked"]], "only a woman whose age is known");
  assert.match(herMirrorText(known.world, "Sophie Sterling", { date }), /What wins her for good/);
});
