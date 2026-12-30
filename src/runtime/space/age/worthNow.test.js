/*! Open Historia — what a find is worth to him today: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { happened, monthOn, priceOf, withCraft } from "../program.js";
import { withWhatChanged } from "../../whatChanged.js";
import { goodKnown } from "./starMap.js";
import { STARS } from "./stars.js";
import { FIRST, TREE } from "./techs.js";
import { withFound } from "./tree.js";
import { techAtWork } from "../../techAtWork.js";
import { gainsSaid, worthNow } from "./worthNow.js";

const DAY = "2016-05-01", knowing = (names, more = {}) => ({ person: { name: "Him" }, character: {}, hisSpace: { age: { tree: { found: names.map((name) => ({ name, on: "2016-01-01" })) } }, ...more } });

test("every find says where he goes with it, and somebody who has nothing yet is told so", () => {
  for (const { name } of TREE) { const now = worthNow(knowing([name]), name, DAY); assert.ok(now.press && (now.go.space || (now.go.screen && now.go.tab)), name); assert.equal(typeof now.says, "string"); }
  const none = worthNow(knowing(["Better Batteries"]), "Better Batteries", DAY); assert.equal(none.none, true); assert.match(none.says, /no company yet/);
  const shop = { ...knowing(["Better Batteries"]), ventures: { ventures: [{ id: "a", name: "A Shop", kind: "shop", stage: "running" }] } }; assert.equal(worthNow(shop, "Better Batteries", DAY).says, "It is at work in your company.");
  assert.deepEqual(worthNow(knowing([]), "Nothing of the kind", DAY), { says: "", press: "", go: null });
});

test("no find of the first tree does nothing at all: each is asked for somewhere in the game's sums, but the one that only opens others", () => {
  const files = ["src/runtime", "src/runtime/space", "src/runtime/space/age"].flatMap((dir) => fs.readdirSync(new URL(`../../../../${dir}`, import.meta.url)).filter((name) => name.endsWith(".js") && !name.includes(".test.") && !["techs.js", "techsMore.js", "worthNow.js", "nextUp.js", "tree.js", "vault.js"].includes(name)).map((name) => fs.readFileSync(new URL(`../../../../${dir}/${name}`, import.meta.url), "utf8"))).join("\n") + fs.readFileSync(new URL("./tree.js", import.meta.url), "utf8");
  assert.deepEqual(FIRST.filter(({ name }) => !files.includes(`"${name}"`) && !new RegExp(`\\b${name}: `).test(files)).map(({ name }) => name), ["Fast Talk"]);
});

test("the four that did nothing: the ten nearest stars, everything at a place at once, half the price for people, more who come", () => {
  const near = [...STARS].sort((a, b) => a.ly - b.ly), scope = knowing(["Great Telescope"]);
  assert.equal(near.filter(({ key }) => goodKnown(scope, key, DAY)).length, 10); assert.ok(goodKnown(scope, near[9].key, DAY) && !goodKnown(scope, near[10].key, DAY) && !goodKnown(scope, near[0].key, "2015-12-31"));
  const when = { date: DAY, round: 1 }, him = (names) => ({ ...knowing(["Rocketry", ...names], { site: { name: "Kourou", lng: -52, lat: 5, own: true } }), person: { stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 5e9 } }, character: { settings: { fortuneStat: "fortune" } } });
  const landed = (names) => { const done = withCraft(him(names), "Him", { to: "mars" }, when); assert.equal(done.problem, undefined); return happened(done.world, "", "2030-01-01").find((row) => row.what === "arrived"); }, plain = landed([]), all = landed(["Deep Probes"]);
  assert.ok(plain.find && !plain.rest); assert.equal(all.find, plain.find); assert.ok(all.rest.length > 0);
  assert.ok(Math.abs(priceOf.people(knowing(["Long Sleep"]), "mars", 100, DAY) / priceOf.people(knowing([]), "mars", 100, DAY) - 0.5) < 0.01);
  assert.deepEqual(gainsSaid(knowing(["Turning Cities", "Better Batteries"]), ["come", "costs", "rent"]), ["10% more people move to your colonies.", "Your companies cost 2% less to run."]);
  // A page says the whole of it, as Science does: what he found on the Earth's own tree counts there too.
  const both = { ...knowing(["Better Batteries"]), science: { settings: { fields: [{ name: "Craft" }] }, tree: [{ name: "Robotics", field: "Craft", tier: 3, requires: [] }], discoveries: [{ name: "Robotics", field: "Craft", date: "2016-03-01" }], research: [] } }, full = techAtWork(both).workshop;
  assert.ok(full > 1); assert.deepEqual(gainsSaid(both, ["workshop"]), [`The Workshop builds ${Math.round((full - 1) * 100)}% faster.`]);
});

test("a works at a base makes twice as much with Orbital Works, as a colony's does", () => {
  const base = { on: DAY, bases: [{ id: "m", name: "Moon Base", place: "moon", since: "2016-01-01", left: "2016-01-01", people: 10, adds: [{ what: "works", count: 1, left: "2016-01-01", on: "2016-01-02" }] }] }, made = (names) => monthOn(knowing(names, base), DAY).find((row) => row.key === "m:made").amount;
  assert.equal(made(["Orbital Works"]), made([]) * 2);
});

test("after a skip what was found is a part of its own, each with what it does, and no longer takes the room of Space's news", () => {
  const before = knowing([]), after = withFound(before, ["Rocketry", "Better Seeds", "Reusable Rockets", "Strong Glass"], "2016-04-20").world, { parts } = withWhatChanged(before, after, { from: DAY.replace("05", "04"), to: DAY, round: 1, player: "Him" }).whatChanged;
  const found = parts.find(({ system }) => system === "found"); assert.equal(found.lines.length, 3); assert.match(found.lines[0], /^Reusable Rockets: Rockets that land/); assert.equal(parts.some(({ system }) => system === "space"), false);
});

test("the press opens the very form it names: where they leave from, and the launch business", () => {
  const space = (names, own) => worthNow(knowing(names, own), names.at(-1), DAY).go.space, site = { name: "Kourou", lng: -52, lat: 5, own: true };
  assert.deepEqual(space(["Rocketry"]), { place: "orbit", form: "site" }); assert.deepEqual(space(["Rocketry"], { site }), { place: "orbit" });
  assert.deepEqual(space(["Rocketry", "Reusable Rockets"]), { place: "orbit", form: "site" }); assert.deepEqual(space(["Rocketry", "Reusable Rockets"], { site }), { place: "orbit", form: "business" }); assert.deepEqual(space(["Rocketry", "Reusable Rockets"], { site, business: { since: "2016-01-01" } }), { place: "orbit" });
});
