// Open Historia — made worlds: a street's own surfaces (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { textsOf } from "./street.js";

const mark = (text) => createHash("sha256").update(text).digest("hex").slice(0, 16);

test("a street without surfaces of its own is drawn by the same shaders as before there were any", () => {
  // (Whoever changes HEAD, AIR or one of these shaders on purpose: put the new marks here.)
  const { solid, floor } = textsOf(undefined); assert.deepEqual([mark(solid), mark(floor)], ["fed68492fe86a24e", "23036ad83cbaaf9b"]);
});

test("a world's own surfaces stand in the place of the built-in ones, and only those it brings", () => {
  const was = textsOf(undefined), own = textsOf({ head: "float mine_(){return 1.;}", pearl: "c*=mine_();" }); assert.ok(own.solid.includes("else if(kind==10.){c*=mine_();}")); assert.ok(own.solid.includes("c=panes(n,look)+vLight;")); assert.equal(own.floor.replace("float mine_(){return 1.;}", ""), was.floor);
});
