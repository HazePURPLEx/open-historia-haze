// The buttons on the small card beside what is pressed in space: each has to lead to a part that is there (Bases.jsx, stations/StationsHere.jsx, ColonyCard.jsx).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { withCreditsIn } from "../../../runtime/space/age/credits.js";
import { withColonyOn } from "../../../runtime/devTools.js";
import { withAge } from "../../../runtime/space/age/record.js";
import { tidyFaction } from "../../../runtime/space/age/theirs.js";
import { landsOn } from "../../../runtime/space/age/lands.js";
import { homesOn } from "../../../runtime/space/age/settled.js";
import { moonPlace } from "../../../runtime/space/age/stars.js";
import { weaponsIn, withWeapon } from "../../../runtime/space/age/weapons.js";
import { nearSaid } from "./nearSaid.js";

const ME = "Rowan Marsh", DAY = "2016-05-08", when = { date: DAY, round: 1 };
const plain = { person: { home: "GB" } }, dev = { ...plain, devMode: { on: true, since: DAY } };
const at = (place, more = {}) => ({ level: more.spot ? 0 : 1, star: "sun", place, spot: "", colony: "", region: 0, pick: "", ...more });
const build = (world, where) => nearSaid(world, ME, where, DAY).acts.find(({ label }) => label === "Build")?.key;
const code = (file) => fs.readFileSync(new URL(file, import.meta.url), "utf8");
const done = (result) => { assert.ok(!result.problem, result.problem); return result.world || result; };

test("Build round the Earth opens its stations, which are on its card", () => {
  assert.equal(build(plain, at("orbit")), "station");
  assert.match(code("../stations/StationsHere.jsx"), /<article data-form="station"[ >]/);
});

test("Build on a world opens a base there, also while something is still to be found first", () => {
  for (const place of ["moon", "mars", "jupiter"]) assert.equal(build(plain, at(place)), "base", place);
  assert.match(code("../Bases.jsx"), /only=\{needs\} form="base"/);
  assert.match(code("../OverviewCard.jsx"), /<article data-form=\{form\}>/);
});

test("Build on a land with a colony of his, and on the Errant Moon, goes down to the colony", () => {
  const mars = done(withColonyOn(dev, "mars", DAY)), [home] = homesOn(mars, "mars", DAY);
  assert.equal(build(mars, at("mars", { spot: home.land })), `down:${home.id}`);
  assert.equal(build(mars, at("mars", { spot: landsOn("mars").find(({ id }) => id !== home.land).id })), "base");
  const moon = done(withWeapon(dev, "moon", "sun", when)), { colony } = weaponsIn(moon).find(({ kind }) => kind === "moon");
  assert.ok(colony); assert.equal(build(moon, at(moonPlace("sun"))), `down:${colony}`);
});

test("A world whose people have left him says that they rule themselves, not that nobody lives there", () => {
  const mars = done(withColonyOn(dev, "mars", DAY)), [home] = homesOn(mars, "mars", DAY), gone = withAge(mars, () => ({ factions: [tidyFaction({ id: "faction-1", kind: "person", name: "Ada Holt", who: "ada", since: DAY, of: [home.id], mood: 40, left: DAY })] }));
  const says = (world, where) => nearSaid(world, ME, where, DAY).says;
  for (const where of [at("mars"), at("mars", { spot: home.land }), at("mars", { colony: home.id })]) { assert.match(says(gone, where), /^They rule themselves, /); assert.doesNotMatch(says(mars, where), /rule themselves/); }
  assert.equal(build(gone, at("mars", { spot: home.land })), undefined);
  assert.match(says(mars, at("", { level: 2 })), / of yours/); assert.match(says(gone, at("", { level: 2 })), /^They rule themselves, /);
});

test("What he is asked to do in a colony opens its card", () => {
  assert.match(code("../SpaceMap.jsx"), /colony: one\.id, page: "", form: to\.pick \|\| "", \.\.\.to/);
});

test("The solar system's card says how many credits he has, and opens where they are changed", () => {
  const rich = { ...plain, person: { name: ME, ...plain.person, stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 5e9 } }, character: { settings: { fortuneStat: "fortune" } } }, sun = at("", { level: 2 }), found = (world) => nearSaid(world, ME, sun, DAY).acts.find(({ key }) => key === "credits");
  assert.equal(found(rich)?.label, "0 cr"); assert.equal(found(withCreditsIn(rich, 1200))?.label, "1,200 cr");
  assert.match(code("../ChangeMoney.jsx"), /<article data-form="credits">/); assert.match(code("../OverviewCard.jsx"), /<YourCredits /);
});
