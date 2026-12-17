import test from "node:test";
import assert from "node:assert/strict";
import { afterBlock, herAfterText, isSpoilt, stillFeels, wordOfHim } from "./afterHim.js";
import { normalizeHousehold } from "./household.js";

const home = ({ ease = 90, size = "loves", nights = 4, women = 1, body = "Big." } = {}) => normalizeHousehold({
  bedroom: { body }, profiles: [{ name: "Daisy Holt", ease, size }],
  log: { columns: [], rows: [{ name: "Daisy Holt", times: nights, lastNight: "2016-03-10" }, ...Array.from({ length: women - 1 }, (_, n) => ({ name: `Woman ${n}`, times: 1, lastNight: "2016-01-01" }))], nights: Array.from({ length: nights }, (_, n) => ({ name: "Daisy Holt", date: `2016-03-0${n + 1}`, report: `r${n}` })) },
});

test("she still feels him for a day to three, by how much of him she takes and how she likes it", () => {
  assert.deepEqual(["2016-03-10", "2016-03-11", "2016-03-13", "2016-03-14"].map((date) => stillFeels(home(), "Daisy Holt", date)), [0, 1, 3, -1]);
  assert.equal(stillFeels(home({ ease: 20, size: "lot" }), "Daisy Holt", "2016-03-12"), -1);
  assert.equal(stillFeels(home({ body: "" }), "Daisy Holt", "2016-03-11"), -1);
  assert.match(herAfterText(home(), "Daisy Holt", "2016-03-11"), /last night and still feels the size of him.*spoilt her for anyone else/);
  assert.equal(herAfterText(home({ ease: 20, nights: 1 }), "Daisy Holt", "2016-04-11"), "");
});

test("spoilt after a few nights, and the word of him goes further with each woman", () => {
  assert.equal(isSpoilt(home(), "Daisy Holt"), true);
  assert.equal(isSpoilt(home({ nights: 2 }), "Daisy Holt"), false);
  assert.deepEqual([1, 3, 8].map((women) => wordOfHim(home({ women })).said), ["One woman's secret", "A whisper among friends", "Girls' night material"]);
  assert.equal(wordOfHim(normalizeHousehold({})).next.at, 1);
  assert.match(afterBlock(home({ women: 8 }), "2016-03-11"), /Women talk about his size.*it decides nothing for anyone/s);
  assert.equal(afterBlock(home({ body: "", women: 8 }), "2016-03-11"), "");
});
