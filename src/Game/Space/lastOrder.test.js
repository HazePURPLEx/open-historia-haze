import test from "node:test";
import assert from "node:assert/strict";
import { lastOrder } from "./lastOrder.js";

const day = "2016-06-11", change = (over) => ({ id: "one", source: "space", date: day, round: 1, snapshot: { taken: {} }, sections: ["hisSpace"], notes: ["Fortune: −£121m", "Fame: 0 → 7", "Mars Base: a base, Mars"], ...over });

test("the last order is named by what he did, not by the sum it cost", () => {
  assert.equal(lastOrder([change()], day, "space")?.says, "Mars Base: a base, Mars");
  assert.equal(lastOrder([change({ notes: ["Fortune: −£3m"] })], day, "space")?.says, "Fortune: −£3m"); assert.equal(lastOrder([change()], "2016-06-12", "space"), null); assert.equal(lastOrder([change()], day, "you"), null);
});
