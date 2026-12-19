// Run from the repository root after applying paths-undo.patch.
import assert from "node:assert/strict";
import { withRecordChange, undoRecordChange } from "../../src/runtime/recordChanges.js";
import { issuePath, pathsOf } from "../../src/runtime/pathOrders.js";
const world = {};
const date = "2016-01-01";
const after = issuePath(world, {id:"escort",kind:"command",agent:"player",task:"escort",target:"Office"},date);
const journal = withRecordChange(world,after,{date,id:"fixture"});
const result = undoRecordChange(JSON.parse(JSON.stringify(journal)),"fixture");
assert.deepEqual(result.undone,["fixture"]);
assert.deepEqual(pathsOf(result.world),pathsOf(world));
