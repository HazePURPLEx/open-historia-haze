// A new game under an old name: the older game keeps its own face, and what either game changes of its man stays with that man.
import assert from "node:assert/strict";
import test from "node:test";
import { keptFor } from "./chooseYou.js";
import { keptThen, peopleThen } from "./madeThen.js";
import { madeFor } from "./sceneMoves.js";

const figure = (head) => ({ shape: {}, look: { head } }), FIRST = "man-25-white-1", SECOND = "man-30-black-1", THIRD = "man-33-white-291";
const begin = (list, head, at) => { const next = new Map(list.map((one) => [one.id, one])); for (const { id, value } of keptFor({ made: list, name: "Sam Hill", figure: figure(head), at })) next.set(id, { id, ...value }); return [...next.values()]; };
const headIn = (list, began) => madeFor(peopleThen(list, began), "Sam Hill", "him")?.look.head;
const keep = (list, began, id, value) => list.map((one) => (one.id === id ? { id, ...keptThen(list, began, id, value) } : one));

test("each game finds the man it was begun with", () => {
  const list = begin(begin(begin([], FIRST, 1000), SECOND, 2000), THIRD, 3000);
  assert.deepEqual([1001, 2001, 3001, 0].map((began) => headIn(list, began)), [FIRST, SECOND, THIRD, THIRD]);
  assert.equal(peopleThen(list, 3001), list);
});

test("what the older game changes of him is his alone, and the other way round", () => {
  let list = begin(begin([], FIRST, 1000), SECOND, 2000); const own = peopleThen(list, 1001).find((one) => JSON.parse(one.what).npc);
  assert.equal(own.name, "Sam Hill");
  list = keep(list, 1001, own.id, { ...own, what: JSON.stringify({ who: "him", name: "Sam Hill", npc: "Sam Hill", ...figure(THIRD) }) });
  assert.deepEqual([1001, 2001].map((began) => headIn(list, began)), [THIRD, SECOND]);
  // (The newer man, kept again out of the older game, is still found in his own.)
  const other = peopleThen(list, 1001).find((one) => one.id !== own.id); assert.equal(JSON.parse(other.what).npc, ""); list = keep(list, 1001, other.id, other);
  assert.deepEqual([1001, 2001].map((began) => headIn(list, began)), [THIRD, SECOND]); assert.equal(list.find((one) => one.id === other.id).name, "Sam Hill");
});

test("nobody else is touched", () => {
  const her = { id: "h", name: "Sam Hill", at: 1, picture: "", what: JSON.stringify({ who: "her", npc: "Sam Hill", look: {} }) }, odd = { id: "x", name: "x", what: "{" }, list = [...begin(begin([], FIRST, 1000), SECOND, 2000), her, odd];
  assert.deepEqual(peopleThen(list, 1001).slice(2), [her, odd]); assert.equal(keptThen(list, 1001, "new", her), her);
});
