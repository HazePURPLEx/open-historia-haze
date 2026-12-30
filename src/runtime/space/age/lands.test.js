/*! Open Historia — the lands of a world, and several colonies on one © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { normalizeSpace } from "../atWork.js";
import { PLACE_KEYS, placeAt, spaceTechNamed } from "../places.js";
import { SPACE_SITES } from "../../spaceSites.js";
import { settleSpace, spaceMarkers, withBase } from "../program.js";
import { withCarried } from "./carry.js";
import { colonyBy, coloniesOf } from "./colony.js";
import { fleetNamed, orderSaid, withOrder } from "./fleets.js";
import { madeGround, seaLevel } from "./madeGround.js";
import { NOVA } from "./novaWorld.js";
import { landAt, landSeed, landsOn, landWhere, standsAt } from "./lands.js";
import { freeLands, HIS_COLOUR, holderOf, homeAt, homesOn, spotsSeen } from "./settled.js";
import { LAND_DIALS } from "./dials.js";
import { bestFree, freeBest } from "./spread.js";
import { GOODS, goodOf, NEAR } from "./spots.js";
import { STARS, worldsRound } from "./stars.js";

const HIM = "Zed Smith", DAY = "2030-01-01", when = { date: DAY, round: 3 }, FAR = "p:proxima-centauri:2";
const FOUND = ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Long Voyages", "Nuclear Engine", "Fusion Engine", "Orbital Dock", "Ark Ships", "Warp One", "Star Map"];
const world = (hisSpace = {}, age = {}, more = {}) => ({
  person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 9e12 } },
  character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: FOUND.filter(spaceTechNamed).map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Pad", lng: 0, lat: 50, own: true }, ...hisSpace, age: { credits: 9e12 / 1000, tree: { found: FOUND.filter((name) => !spaceTechNamed(name)).map((name) => ({ name, on: "2020-01-01" })) }, fleets: [{ id: "fleet-1", name: "Red Sails", ships: { ark: 1 }, at: "earth" }, { id: "fleet-2", name: "Blue Sails", ships: { ark: 2 }, at: "earth" }], ...age } }, ...more,
});
const ok = (done) => { assert.equal(done.problem, undefined, done.problem); return done.world; }, json = (value) => JSON.parse(JSON.stringify(value));
const run = (start, days, step = days) => { let next = start, at = DAY; const end = addGameDays(DAY, days); while (at < end) { const day = addGameDays(at, Math.min(step, diffGameDays(at, end))); next = json(settleSpace(next, HIM, at, day).world); at = day; } return next; };
const old = (more) => ({ id: "colony-1", name: "Ares", place: "mars", site: "Jezero Crater", spot: { lng: 77.58, lat: 18.38 }, good: "flat", since: "2029-01-01", base: "", calling: "", people: 6, plots: [], next: [], ...more });

test("every solid world has several lands, more on a larger one, always the same, each with a name and a use of its own", () => {
  const made = STARS.slice(0, 14).flatMap(({ key }) => worldsRound(key)), all = [...PLACE_KEYS.filter((key) => key !== "orbit").map(placeAt), ...made, placeAt(NOVA)];
  for (const it of all) {
    const lands = landsOn(it.key), names = lands.map(({ name }) => name), [least, most] = LAND_DIALS[it.key === "mars" ? "mars" : ["moon", "venus", "mercury"].includes(it.key) ? "near" : it.kind === "green" ? "rare" : !it.kind || it.kind === "giant" ? "small" : "star"]; assert.ok(lands.length >= least && lands.length <= most, `${it.key}: ${lands.length}`);
    assert.equal(new Set(lands.map(({ id }) => id)).size, lands.length, it.key); assert.equal(new Set(names).size, lands.length, it.key);
    for (const one of lands) { assert.ok(GOODS[one.good] && NEAR.includes(one.near) && one.id && Math.abs(one.lng) <= 180 && Math.abs(one.lat) <= 90, `${it.key} ${one.name}`); assert.equal(landAt(it.key, one.id), one); assert.equal(landAt(it.key, one.name), one); assert.equal(goodOf(one), one.good); assert.equal(landWhere(it.key, one.lng, one.lat), one); assert.equal(Boolean(one.edge), ["mars", "moon"].includes(it.key)); }
    assert.ok(new Set(lands.map(({ good }) => good)).size > 1, it.key); assert.equal(landAt(it.key), lands[0]); assert.equal(landAt(it.key, "nowhere"), null);
  }
  assert.equal(landsOn("moon").length, 16); assert.deepEqual(landsOn("orbit"), []); assert.deepEqual(landsOn("p:nowhere:1"), []);
  const by = (least, most) => { const some = made.filter(({ heavy, kind }) => kind !== "giant" && kind !== "green" && heavy >= least && heavy < most).map(({ key }) => landsOn(key).length); return some.reduce((sum, one) => sum + one, 0) / some.length; }; assert.ok(by(2.5, 10) > by(0.6, 2.5) && by(0.6, 2.5) > by(0, 0.6));
});

test("the lands of Mars and of the Moon are the whole of it: every point is in one and no more, and neighbours share a border point for point", () => { for (const on of ["mars", "moon"]) {
  const all = landsOn(on), key = ([lng, lat]) => `${lng},${lat}`; assert.equal(all[0].id, on === "mars" ? landWhere(on, 77.58, 18.38).id : landWhere(on, 0, -89.9).id);
  const pairs = new Map(); for (const one of all) one.edge.forEach((at, n) => { const next = one.edge[(n + 1) % one.edge.length]; assert.notEqual(key(at), key(next), one.id); const step = `${key(at)}>${key(next)}`; assert.ok(!pairs.has(step), `${one.id}: ${step}`); pairs.set(step, one.id); });
  // (Each step of a border is gone the other way by the land beside it, and by none twice: so there is no gap and nothing lies over anything.)
  for (const [step, own] of pairs) { const other = pairs.get(step.split(">").reverse().join(">")); assert.ok(other && other !== own, `${own}: ${step}`); const { beside } = all.find(({ id }) => id === own); assert.ok(beside.includes(other)); }
  for (const { id, beside } of all) for (const other of beside) assert.ok(all.find((one) => one.id === other).beside.includes(id));
  let own = 0; const from = all.map((one) => ({ one, r: 0 }));
  for (let n = 0; n < 1200; n += 1) { const lat = (Math.asin(1 - (2 * (n + 0.5)) / 1200) * 180) / Math.PI, lng = ((n * 137.508) % 360) - 180, land = landWhere(on, lng, lat); assert.ok(land); own += 1; from.find(({ one }) => one === land).r += 1; }
  assert.equal(own, 1200); assert.ok(from.every(({ r }) => r > 3 && r < 190), from.map(({ one, r }) => `${one.id} ${r}`).join(", "));
  }
  assert.equal(landWhere("mars", 0, 90).id, "planum-boreum"); assert.equal(landWhere("mars", 50, -90).id, "planum-australe");
  // The sites older bases stand at are each in the land they are part of.
  const where = (name, on = "mars") => { const { lng, lat } = SPACE_SITES[on].find((one) => one.name === name); return landWhere(on, lng, lat).id; };
  assert.deepEqual(["Olympus Mons", "Arsia Mons", "Valles Marineris", "Hellas Planitia", "Utopia Planitia", "Arcadia Planitia", "Elysium Planitia", "Meridiani Planum", "Acidalia Planitia", "Chryse Planitia", "Korolev Crater"].map((name) => where(name)), ["olympus", "tharsis", "marineris", "hellas", "utopia", "arcadia", "elysium", "meridiani", "acidalia", "chryse", "vastitas-borealis"]);
  assert.deepEqual(SPACE_SITES.moon.map(({ name }) => where(name, "moon")), ["shackleton", "shackleton", "shackleton", "aitken", "peary", "tranquility", "imbrium", "serenitatis", "crisium", "procellarum", "copernicus", "tycho", "procellarum", "procellarum"]);
});

test("whoever runs a world finds its best free region: what is short there first, then the nearest to his own, and never one that a country is in", () => {
  let now = ok(withBase(world(), HIM, { place: "mars", land: "isidis", name: "Ares" }, when)); const first = freeBest(now, "mars", DAY); assert.equal(first.length, landsOn("mars").length - 1); assert.ok(!first.some(({ id }) => id === "isidis"));
  assert.equal(bestFree(now, "mars", DAY), first[0]); assert.deepEqual(freeBest(now, "mars", DAY), first); assert.equal(bestFree(now, "orbit", DAY), null);
  const theirs = { ...now, markers: [...(now.markers || []), { id: "m", name: "Red Flag", kind: "mars base", body: "mars", ownerCode: "China", status: "active", surface: { lng: first[0].lng, lat: first[0].lat } }] };
  if (holderOf(theirs, "mars", first[0].id, DAY).kind) assert.notEqual(bestFree(theirs, "mars", DAY).id, first[0].id);
  // Till there is none left, each once.
  const small = landsOn("ceres"), went = []; for (let n = 0; n < small.length; n += 1) { const land = bestFree(now, "ceres", DAY); went.push(land.id); now = ok(withBase(now, HIM, { place: "ceres", land: land.id, name: `Home ${n}` }, when)); } assert.equal(new Set(went).size, small.length); assert.equal(bestFree(now, "ceres", DAY), null);
});

test("a place to land is what its ground is: above the sea, a shore beside it, ice near a pole", () => {
  for (const it of STARS.slice(0, 20).flatMap(({ key }) => worldsRound(key)).filter(({ kind }) => kind !== "giant")) {
    const ground = madeGround(it), sea = seaLevel(it.bars[2] / 100), high = (lng, lat) => { const a = (lng * Math.PI) / 180, b = (lat * Math.PI) / 180; return ground.at(Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)).metres; };
    for (const { lng, lat, near, name } of landsOn(it.key)) {
      if (it.kind !== "sea") assert.ok(high(lng, lat) > sea - 60, `${it.key} ${name}`);
      if (near === "ice") assert.ok(Math.abs(lat) > 60); if (near === "shore") assert.ok(it.bars[1] > 25 && it.bars[2] > 12, it.key); if (it.kind === "lava") assert.ok(!["ice", "shore"].includes(near));
    }
  }
});

test("bases go to the lands he chooses, each to one of its own, and stay there as colonies", () => {
  let now = ok(withBase(world(), HIM, { place: "mars", land: "marineris", name: "Ares" }, when)); now = ok(withBase(now, HIM, { place: "mars", land: "planum-boreum", name: "Boreas" }, when)); const free = landsOn("mars").length - 2;
  const [a, b] = normalizeSpace(json(now).hisSpace).bases; assert.deepEqual([a.site, a.good, a.land, b.site, b.good, b.land], ["Marineris", "view", "marineris", "Planum Boreum", "ice", "planum-boreum"]);
  assert.match(withBase(now, HIM, { place: "mars", land: "marineris" }, when).problem, /Ares is there already/); assert.equal(withBase(now, HIM, { place: "mars", land: "nowhere" }, when).problem, "Choose where.");
  assert.equal(freeLands(now, "mars").length, free); assert.equal(homeAt(now, "mars", "planum-boreum").name, "Boreas");
  const later = a.since > b.since ? a.since : b.since; for (const { id } of [a, b]) now = ok(withCarried(now, id, later));
  assert.deepEqual(coloniesOf(now).map(({ land, spot }) => [land, spot]), ["marineris", "planum-boreum"].map((id) => { const { lng, lat } = landAt("mars", id); return [id, { lng, lat }]; })); assert.equal(freeLands(now, "mars").length, free); assert.deepEqual(homesOn(now, "mars").map(({ colony }) => colony), [true, true]);
});

test("Arks begin a colony in the land he sends them to, and another in another, on one world", () => {
  const [first, , second] = landsOn(FAR); let now = ok(withOrder(world(), HIM, "fleet-1", { do: "carry", to: FAR, land: second.id, call: "Haven" }, when)); now = ok(withOrder(now, HIM, "fleet-2", { do: "carry", to: FAR, land: first.id }, when));
  assert.match(orderSaid(now, fleetNamed(now, "fleet-1").order), /^Carrying people from the Earth to .+, on Proxima Centauri b$/);
  const done = run(now, 520), all = coloniesOf(done); assert.equal(all.length, 2); const haven = all.find(({ name }) => name === "Haven"), other = all.find((one) => one !== haven);
  assert.deepEqual([haven.land, haven.good, haven.site, haven.spot], [second.id, second.good, second.name, { lng: second.lng, lat: second.lat }]); assert.equal(other.land, first.id); assert.equal(other.name, "Proxima Centauri b");
  // (Each fleet goes on bringing people to its own.)
  assert.ok(haven.people >= 2000 && other.people >= 4000); assert.ok(Math.abs(other.people / haven.people - 2) < 0.4, `${other.people / haven.people}`);
  // With no land said they go to the one he has there.
  const said = run(ok(withOrder(now, HIM, "fleet-2", { do: "carry", to: FAR }, when)), 400); assert.equal(coloniesOf(said).length, 1);
  // A skip of a year, and one of every day of it, come to the same.
  assert.deepEqual(run(now, 365, 1).hisSpace, run(now, 365).hisSpace);
  // To a land where he has one, it is that one's people it brings.
  const more = ok(withOrder(done, HIM, "fleet-1", { do: "carry", to: FAR, land: first.id }, { date: addGameDays(DAY, 520), round: 4 })); assert.deepEqual(fleetNamed(more, "fleet-1").order, { do: "carry", from: "earth", to: other.id });
  assert.equal(withOrder(now, HIM, "fleet-1", { do: "carry", to: FAR, land: "nowhere" }, when).problem, "Choose where.");
});

test("an Ark can begin another colony on Mars, and one that lands at a base of his makes that the colony", () => {
  const start = ok(withOrder(world({}, { colonies: [old()] }), HIM, "fleet-1", { do: "carry", to: "mars", land: "hellas" }, when)), done = run(start, 60);
  assert.deepEqual(coloniesOf(done).map(({ name, land }) => [name, land]), [["Ares", undefined], ["Hellas", "hellas"]]); assert.ok(coloniesOf(done)[1].people >= 1000);
  const base = { id: "b", name: "Boreas", place: "mars", site: "Korolev Crater", land: "vastitas-borealis", good: "ice", left: "2028-01-01", since: "2028-06-01", people: 6, engine: "nuclear", adds: [] };
  const both = run(ok(withOrder(world({ bases: [base] }), HIM, "fleet-1", { do: "carry", to: "mars", land: "vastitas-borealis" }, when)), 60); assert.equal(coloniesOf(both).length, 1); assert.equal(coloniesOf(both)[0].name, "Boreas"); assert.ok(coloniesOf(both)[0].people >= 1006); assert.equal(normalizeSpace(both.hisSpace).bases[0].colony, coloniesOf(both)[0].id);
});

test("a colony from before there were several stays where it is, in the land its site is in, and its record is as it was", () => {
  const start = world({}, { colonies: [old(), old({ id: "colony-2", name: "Green", place: FAR, site: placeAt(FAR).lands, spot: { lng: 0, lat: 0 }, good: placeAt(FAR).good })] }), before = JSON.stringify(start);
  assert.equal(homeAt(start, "mars", "isidis").name, "Ares"); assert.equal(homeAt(start, FAR, landsOn(FAR)[0].id).name, "Green"); assert.equal(freeLands(start, FAR).length, landsOn(FAR).length - 1);
  assert.deepEqual(homesOn(start, FAR).map(({ lng, lat }) => [lng, lat]), [[landsOn(FAR)[0].lng, landsOn(FAR)[0].lat]]); assert.equal(standsAt(colonyBy(start, "colony-1")).land.id, "isidis");
  const raw = json(run(start, 40)).hisSpace.age.colonies; assert.ok(raw.every((one) => !("land" in one))); assert.deepEqual(raw.map(({ site, spot }) => [site, spot]), JSON.parse(before).hisSpace.age.colonies.map(({ site, spot }) => [site, spot])); assert.equal(JSON.stringify(start), before);
  assert.ok(landSeed("mars", "isidis") > 0 && landSeed("mars", "isidis") !== landSeed("mars", "hellas"));
});

test("a globe shows every land with who is in it: his by their size, his bases, the bases of countries, and whose it is", () => {
  const marker = (name, more) => ({ id: name.toLowerCase(), name, kind: "mars base", family: "space", status: "active", ownerCode: "United States", surface: { lng: 148, lat: 18 }, ...more });
  const base = { id: "story", name: "Dawn", place: "mars", site: "Jezero Crater", left: "2029-01-01", since: "2029-01-01", people: 4, engine: "rocket", adds: [], marker: "dawn" }, soon = { ...base, id: "soon", name: "Soon", site: "Hellas", land: "hellas", since: "2030-05-01", marker: undefined };
  const now = world({ bases: [base, soon] }, { colonies: [old({ people: 6e4 })] }, { markers: [marker("Artemis"), marker("Dawn", { ownerCode: HIM, surface: { lng: -112, lat: 1 } }), marker("Ruin", { status: "destroyed" }), marker("Yard", { status: "under_construction", surface: { lng: 118, lat: 45 } })] });
  const seen = spotsSeen({ ...now, markers: [...now.markers, ...spaceMarkers(now, HIM, "2030-06-01")] }, "mars", DAY, { colourOf: (owner) => `colour of ${owner}` }), at = (id) => seen.find((one) => one.id === id); assert.equal(seen.length, landsOn("mars").length); assert.ok(seen.every(({ edge }) => edge.length > 4));
  assert.deepEqual(at("isidis").his, [{ id: "colony-1", name: "Ares", people: 6e4, colony: true, lng: 77.58, lat: 18.38, size: 3 }]); assert.deepEqual([at("isidis").people, at("isidis").holder.kind, at("isidis").colour], [6e4, "his", HIS_COLOUR]);
  // (One the story built is in the land the story put it in; one on its way has its land, and the day, and holds nothing yet.)
  assert.deepEqual(at("tharsis").his.map(({ name, colony, lng }) => [name, colony, lng]), [["Dawn", false, -112]]); assert.equal(at("hellas").his[0].due, "2030-05-01"); assert.deepEqual([at("hellas").holder.kind, at("hellas").people], ["", 0]); assert.equal(holderOf(now, "mars", "hellas", "2030-06-01").kind, "his");
  assert.deepEqual(at("elysium").others.map(({ name, owner }) => [name, owner]), [["Artemis", "United States"]]); assert.equal(at("elysium").colour, "colour of United States"); assert.deepEqual(holderOf(now, "mars", "elysium", DAY), { kind: "other", name: "United States" });
  assert.equal(at("utopia").others[0].faint, true); assert.deepEqual(holderOf(now, "mars", "utopia", DAY), { kind: "", name: "" }); assert.equal(at("utopia").colour, "");
  // On the Moon too, whoever stands somewhere stands in a land; in one with no map of them beforehand, in the one whose middle is nearest.
  const moon = spotsSeen({ ...now, markers: [marker("Gateway", { kind: "moon base", surface: { lng: 5, lat: -66 } })] }, "moon", DAY); assert.equal(moon.length, 16); assert.deepEqual(moon.filter(({ others }) => others.length).map(({ id, others }) => [id, others[0].name]), [["tycho", "Gateway"]]);
});

test("round another star a colony that has gone on to other lands is seen as his in each of them from that day on, counted once, and none of them is offered again", () => {
  const [first, next, third] = landsOn(FAR).map(({ id }) => id), far = old({ id: "colony-2", name: "Green", place: FAR, site: "", land: first, spot: undefined, good: "flat", people: 4000, lands: [{ id: next, on: DAY }, { id: third, on: "2031-01-01" }] }), now = world({}, { colonies: [far] });
  const at = (id, date) => spotsSeen(now, FAR, date).find((one) => one.id === id);
  assert.deepEqual([first, next, third].map((id) => at(id, DAY).holder.kind), ["his", "his", ""]); assert.deepEqual([first, next, third].map((id) => at(id, "2031-01-01").colour), [HIS_COLOUR, HIS_COLOUR, HIS_COLOUR]);
  assert.equal(spotsSeen(now, FAR, "2031-01-01").reduce((sum, one) => sum + one.people, 0), 4000); assert.equal(at(next, DAY).his[0].wide, true); assert.equal(at(next, DAY).his[0].lng, landAt(FAR, next).lng); assert.equal(homesOn(now, FAR).length, 1);
  assert.equal(homeAt(now, FAR, next).name, "Green"); assert.equal(holderOf(now, FAR, next, DAY).kind, "his"); assert.equal(holderOf(now, FAR, third, DAY).kind, "");
  for (const free of [freeLands(now, FAR), freeBest(now, FAR, DAY)]) { assert.equal(free.length, landsOn(FAR).length - 3); assert.ok(free.every(({ id }) => ![first, next, third].includes(id))); }
});

test("nothing is called green on the coral land, and who settled on its shore before that had its own name still stands there", () => {
  const all = landsOn("p:tau-ceti:3"), [first] = all; assert.equal(first.name, "The coral shore"); assert.ok(all.every(({ name }) => !/green/i.test(name)));
  assert.equal(landAt("p:tau-ceti:3", "the-green-shore"), first); assert.equal(landAt("p:tau-ceti:3", "The green shore"), first); assert.equal(landAt("p:tau-ceti:3", "The coral shore"), first); assert.equal(standsAt({ place: "p:tau-ceti:3", site: "The green shore" }).land, first);
});
