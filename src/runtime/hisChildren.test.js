import test from "node:test";
import assert from "node:assert/strict";
import { childrenByLedger, legacyWith } from "./hisChildren.js";
import { normalizeHousehold } from "./household.js";
import { actExpecting } from "./expecting.js";

const DATE = "2017-06-01";
const names = (rows) => rows.map((row) => row.name || row.mother);
const household = (extra = {}) => normalizeHousehold({
  brides: [{ name: "Sophie Sterling" }], girlfriends: [{ name: "Ada Holt" }, { name: "Mia Kerr" }],
  lovers: [{ id: "l1", name: "Delphine Marchbank", cheatingOn: "Julian Marchbank", voice: "architect" }, { id: "l2", name: "Mia Kerr", cheatingOn: "Tom Kerr", voice: "warlord" }, { id: "l3", name: "Ruth Vane", voice: "warlord" }],
  children: [
    { id: "c1", name: "Grace", mother: "Sophie Sterling", born: "2016-12-01" },
    { id: "c2", name: "Hugo", mother: "Delphine Marchbank", born: "2017-01-10", secret: true, raisedBy: "Julian Marchbank", affair: "l1" },
    { id: "c3", name: "Jack", mother: "Mia Kerr", born: "2017-02-01", secret: true, raisedBy: "Tom Kerr", affair: "l2" },
    { id: "c4", name: "Nell", mother: "Ruth Vane", born: "2016-11-05" },
    { id: "c5", name: "Ivy", mother: "Ada Holt", born: "2017-03-01" },
  ], ...extra,
});

test("every child is in one ledger and no more", () => {
  const by = childrenByLedger(household(), { date: DATE });
  assert.deepEqual(names(by.shadow.children), ["Hugo"]);
  assert.deepEqual(names(by.legitimate.children), ["Grace", "Ivy"]);
  // (One by an affair set to the Warlord's voice, and one nobody has spoken for.)
  assert.deepEqual(names(by.bastards.children), ["Nell", "Jack"]);
  assert.equal(by.shadow.children.length + by.legitimate.children.length + by.bastards.children.length, 5);
});

test("a child moves by what he does about it", () => {
  const at = (life, extra = {}) => { const by = childrenByLedger(household({ children: [{ id: "c4", name: "Nell", mother: "Ruth Vane", born: "2016-11-05", life: { seed: "s", ...life }, ...extra }] }), { date: DATE }); return Object.keys(by).find((key) => by[key].children.length); };
  assert.equal(at({}), "bastards");
  assert.equal(at({ stance: "there" }), "legitimate");
  assert.equal(at({ thought: "you" }), "legitimate");
  assert.equal(at({ stance: "letgo" }), "bastards");
  assert.equal(at({ stance: "there" }, { secret: true, raisedBy: "Somebody Else" }), "bastards"); // (Ruth's is the Warlord's affair.)
});

test("the game's own buttons move it: offered to be there, then kept out of it", () => {
  const world = { circle: { people: [{ name: "Ruth Vane", born: "1990-01-01", group: "people" }] }, household: household({ children: [], pregnancies: [{ id: "p1", mother: "Ruth Vane", kind: "lover", conceived: "2017-02-01", due: "2017-11-08" }] }) };
  const where = (w) => { const by = childrenByLedger(w.household, { date: DATE }); return Object.keys(by).find((key) => by[key].coming.length); };
  assert.equal(where(world), "bastards");
  const there = actExpecting(world, { id: "p1", do: "there" }, { date: DATE });
  assert.equal(there.problem, "");
  assert.equal(where(there.world), "legitimate");
  const gone = actExpecting(there.world, { id: "p1", do: "letgo" }, { date: DATE });
  assert.equal(gone.problem, "");
  assert.equal(where(gone.world), "bastards");
});

test("the Paragon's hopes name only the Mirrors he knows, Sophie first", () => {
  const mirrors = [{ name: "Seraphina Gaskell", form: "warlord", knows: "yes" }, { name: "Valeria Thorne", form: "architect", knows: "suspects" }, { name: "Sophie Sterling", form: "paragon", knows: "yes" }];
  const rows = legacyWith({ household: { ...household(), mirrors } }, { date: DATE });
  assert.deepEqual(rows, [{ name: "Sophie Sterling", children: 1, coming: false }, { name: "Seraphina Gaskell", children: 0, coming: false }]);
  assert.deepEqual(legacyWith({ household: household() }), []);
});

test("nothing on record is nothing in the ledgers", () => {
  for (const nothing of [null, undefined, {}, { children: "x", pregnancies: null }]) {
    const by = childrenByLedger(nothing);
    assert.equal(by.shadow.children.length + by.legitimate.children.length + by.bastards.children.length + by.bastards.coming.length, 0);
  }
  assert.deepEqual(legacyWith(null), []);
});

test("a child another man raises is the Architect's, whether or not the affair was given a voice", () => {
  const by = childrenByLedger(household({ lovers: [{ id: "l1", name: "Claire Dunn", cheatingOn: "Mark Dunn" }], children: [{ id: "c9", name: "Tess", mother: "Claire Dunn", secret: true, raisedBy: "Mark Dunn", born: "2017-01-01" }],
    pregnancies: [{ id: "p9", mother: "Claire Dunn", kind: "secret", raisedBy: "Mark Dunn", conceived: "2017-04-20", due: "2018-01-25", life: { seed: "x", stance: "there", answer: "wait" } }] }), { date: DATE });
  assert.deepEqual(names(by.shadow.elsewhere.children), ["Tess"]);
  assert.deepEqual(names(by.shadow.elsewhere.coming), ["Claire Dunn"]);
  assert.equal(by.bastards.children.length + by.legitimate.coming.length, 0);
  assert.equal(childrenByLedger(household(), { date: DATE }).shadow.elsewhere.children.length, 0);
});
