/*! Open Historia — the trial of a colony one walks in: checks where the houses of its people stand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node --test trial/quarter.check.js
import assert from "node:assert/strict";
import test from "node:test";
import { away, awayFrom, gap, placed } from "../plan/boxes.js";
import { PAD } from "./ground.js";
import { createPlaces, ROADS, TOWN } from "./places.js";
import { createQuarter, HOUSES } from "./quarter.js";
import { sizeOf } from "./outlines.js";

const { sites } = createQuarter({}), name = ({ what, x, z }) => `${what} at ${x}, ${z}`, places = createPlaces({ free: () => true });
test("no house stands in another, in the town, on a road or where ships land", () => { for (const one of sites) { assert.ok(gap(one, TOWN) > 1 && away(one, PAD.x, PAD.z) > 9, name(one)); for (const [half, line] of ROADS) assert.ok(awayFrom(one, line) > half, name(one)); for (const other of sites) if (other !== one) assert.ok(gap(one, other) > 1.5, `${name(one)} and ${name(other)}`); } });
test("every house has a path from its door to a road, and it is short", () => { const paths = places.paths(sites, sites); for (const one of sites) { const own = paths.find(({ at }) => at === one.at), door = placed(one, 0, one.long / 2); assert.ok(own, name(one)); if (!own.line.length) continue; /* (It opens onto the road itself.) */ const long = own.line.slice(1).reduce((sum, [x, z], n) => sum + Math.hypot(x - own.line[n][0], z - own.line[n][1]), 0); assert.ok(long < 25 && Math.hypot(own.line[0][0] - door.x, own.line[0][1] - door.z) < 4, `${name(one)}: ${long.toFixed(1)} m`); } });
test("the ground beside the town is free for what he builds", () => { for (const what of ["homes", "farm", "works", "port"]) for (const [x, z] of [[25, 9], [34, -15], [30, -2]]) assert.equal(places.why({ x, z, turn: 0, ...sizeOf(what) }, sites, null), "", `${what} at ${x}, ${z}`); const { x, z, turn } = sites[0]; assert.equal(places.why({ x, z, turn, ...sizeOf("homes") }, sites, null), "A house stands here."); });
test("each kind of house is there", () => { assert.equal(new Set(HOUSES.map(([what]) => what)).size, 5); });
