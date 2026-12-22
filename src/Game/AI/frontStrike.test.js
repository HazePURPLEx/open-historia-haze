/*! Open Historia — strikes in a turn: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/AI/frontStrike.test.js
//
// Needs node_modules: gameState.js reaches assets.js, which imports maplibre-gl.
//
// A missile launch or a bombing run an event tells of is written as a line of
// its own among the orders (nativeFrontLedger.js), becomes a strike of the
// world with its two places found (frontTurn.js), and is kept there for the
// map to play (runtime/strikes.js). It orders nobody and changes nothing.

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { PUBLIC_WORLD_KEYS } from "../../multiplayer/host/projection.js";
import { normalizeEvents, normalizeWorldState } from "../../runtime/gameState.js";
import { createFrontRun } from "../../runtime/fronts/engine.js";
import { syntheticMap } from "../../runtime/fronts/syntheticMap.js";
import { STRIKES_PER_TURN_MOST, STRIKE_COUNT_MOST } from "../../runtime/strikes.js";
import { FRONTS_BLOCK_MAX, buildFrontsBlock } from "./frontPrompt.js";
import { placeStrikes, runTurnFronts } from "./frontTurn.js";
import { bindFrontOrdersToEvents, decodeEventStrikes, decodeFrontOrders, describeDroppedFrontOrders, isStrikeOrder, screenFrontOrders } from "./nativeFrontLedger.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (relative) => fs.readFileSync(path.join(here, relative), "utf8").replace(/\r\n/g, "\n");

// Aland in the west and Borduria in the east, a wide sea between them.
const legend = { A: "Aland", B: "Borduria", "~": null };
const cities = [
  { name: "Alba", lng: 3, lat: 45, capital: true },
  { name: "Brod", lng: 51, lat: 45, capital: true },
];
const sheet = () => syntheticMap({
  layout: [
    "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
    "~AAAA~~~~~~~~~~~~~~~~~~~BBBBB~",
    "~AAAA~~~~~~~~~~~~~~~~~~~BBBBB~",
    "~AAAA~~~~~~~~~~~~~~~~~~~BBBBB~",
    "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  ],
  legend,
  west: 0,
  north: 50,
  step: 2,
  cities,
  key: "strike turn",
});
const polity = (name) => ({ code: name, name, aliases: [], color: "", note: "" });
const worldOn = (map, extra = {}) => ({
  customRegions: true,
  regionOwnershipOverrides: Object.fromEntries(map.regions.map((region) => [region.id, map.controllerOf(region.id)])),
  polityOverrides: { Aland: polity("Aland"), Borduria: polity("Borduria") },
  countryStats: { Aland: { population: { total: 2e6 } }, Borduria: { population: { total: 1e6 } } },
  wars: [],
  battlefields: [],
  transports: [],
  units: [],
  markers: [],
  ...extra,
});
const turn = (map, world, overrides = {}) => ({
  createFrontRun,
  world,
  events: [],
  frontOrders: [],
  warStages: [world.wars],
  map: { key: "strike turn", cities: map.map.cities, flat: false },
  baseOwners: new Map(map.regions.map((region) => [region.id, map.controllerOf(region.id)])),
  regionIds: map.regions.map((region) => region.id),
  arenas: new Map(),
  loadRegions: async () => map.regions,
  fromDate: "2024-03-01",
  toDate: "2024-03-11",
  seed: "campaign|2|2024-03-01",
  ...overrides,
});
const event = (id, date, extra = {}) => ({ id, date, title: `The ${id}`, description: "It happened.", source: "ai", impacts: {}, ...extra });

test("a strike is a line of its own: who, with what, from where, at what, how many shot down, how many", () => {
  const [bombers, silo, submarine, bomb, barrage, vague, unarmed, aimless] = decodeFrontOrders([
    "strike~Aland~bombing run~structure: Alba Air Base~4~city: Brod~3~24",
    "Strike~Aland~Silo Missile~~2~city: Brod~~6",
    "strike~Aland~submarine missile~unit: 3rd Submarine Flotilla~2~city: Brod",
    "strike~Aland~nuclear bomber~~~city: Brod~0~1",
    "strike~Aland~missile strike~~1,2~structure: Brod Refinery~40~120",
    "strike~Aland~death ray~~1~city: Brod",
    "strike~Aland~~~1~city: Brod",
    "strike~Aland~bombing run~~1~",
  ]);
  assert.deepEqual(bombers, { id: "front-0", battlefield: "", side: "Aland", order: "strike", sector: "all", eventIndexes: [3], eventIds: [], objective: "city: Brod", result: "", effort: "", weapon: "bombing run", from: "structure: Alba Air Base", count: 24, down: 3 });
  assert.equal(isStrikeOrder(bombers.order), true);
  // The weapons are the rules' own words, case aside.
  assert.deepEqual([silo.weapon, silo.count, silo.down, silo.from], ["silo missile", 6, 0, ""]);
  assert.deepEqual([submarine.weapon, submarine.count, submarine.from], ["submarine missile", 1, "unit: 3rd Submarine Flotilla"]);
  assert.deepEqual([bomb.weapon, bomb.count, bomb.eventIndexes], ["nuclear bomber", 1, []]);
  assert.deepEqual([barrage.weapon, barrage.count, barrage.down, barrage.eventIndexes], ["missile strike", 120, 40, [0, 1]]);
  // What cannot be drawn says why.
  assert.match(vague.problem, /"death ray" is not a weapon/);
  assert.match(unarmed.problem, /has to say what it is made with/);
  assert.match(aimless.problem, /has to say what it hits/);
  // A word for a weapon that is not the rules' own is no weapon, in English as in any language: the
  // line is left out and said, so the next answer writes it right.
  for (const word of ["ICBM", "cruise missiles", "atomic bomb", "submarine-launched missile", "missile de croisière", "Marschflugkörper", "крылатая ракета"]) {
    assert.match(decodeFrontOrders([`strike~Aland~${word}~~1~city: Brod`])[0].problem, /is not a weapon/, word);
  }
  // How many were shot down may be said in one of the rules' words, by a model that will not count.
  const said = (word, count = 12) => decodeFrontOrders([`strike~Aland~missile strike~~1~city: Brod~${word}~${count}`])[0].down;
  assert.deepEqual(["all", "All.", "most", "half", "some", "none", "", "7", "7 of them"].map((word) => said(word)), [12, 12, 9, 6, 4, 0, 0, 7, 7]);
  // Any other word is no number and no share, whatever its language: none were shot down.
  assert.deepEqual(["intercepted", "All of them", "a few", "tous", "la plupart", "все"].map((word) => said(word)), [0, 0, 0, 0, 0, 0]);
  // A share of a strike that was shot down at all is never none of it: one missile, "some" of it, is that one.
  assert.deepEqual([said("some", 1), said("most", 2), said("none", 1)], [1, 2, 0]);
  // No more shot down than there were, and no more than a strike is ever said to be of.
  const [over, huge] = decodeFrontOrders(["strike~Aland~bombing run~~1~city: Brod~50~12", "strike~Aland~missile strike~~1~city: Brod~~99999"]);
  assert.deepEqual([over.count, over.down], [12, 12]);
  assert.equal(huge.count, STRIKE_COUNT_MOST);
  // A record that already crossed a pass is read again as what it was.
  assert.deepEqual(decodeFrontOrders([bombers]), [bombers]);
});

test("a strike rests on its event, orders nobody, and is drawn whoever's it is", () => {
  const events = [event("e1", "2024-03-02"), event("e2", "2024-03-05")];
  const bound = bindFrontOrdersToEvents(["strike~Aland~silo missile~~2~city: Brod~1~4", "The Border~Aland~advance~all~1", "strike~Aland~trebuchet~~1~city: Brod"], events);
  assert.deepEqual(bound[0].eventIds, ["e2"]);
  // Aland is played by a person. An order of the story's for its troops is left
  // out; its strike is not an order and stays: its event already says it happened.
  const { kept, dropped } = screenFrontOrders(bound, { events, humanSides: ["Aland"] });
  assert.deepEqual(kept.map((order) => order.order), ["strike"]);
  assert.equal(dropped.length, 2);
  assert.match(describeDroppedFrontOrders(dropped), /a strike by Aland: "trebuchet" is not a weapon/);
});

test("a turn's strikes come back with their places found, in peace as in war, and a submarine's is fired from the sea", async () => {
  const map = sheet();
  // Each structure's family and weight, as the skip said them when it built
  // it (runtime/markerFamily.js): what a strike sets off from is read by them.
  const markers = [
    { id: "m1", name: "Silo North", kind: "missile silo", family: "military", strategic: true, ownerCode: "Aland", lng: 5, lat: 47 },
    { id: "m2", name: "Alba Air Base", kind: "airbase", family: "military", ownerCode: "Aland", lng: 7, lat: 45 },
    { id: "m3", name: "Brod Refinery", kind: "refinery", family: "industry-science", ownerCode: "Borduria", lng: 53, lat: 43 },
  ];
  const world = worldOn(map, { markers });
  const events = [
    event("e1", "2024-03-03", { places: [{ kind: "city", name: "Brod", lng: 51, lat: 45 }] }),
    event("e2", "2024-03-06"),
  ];
  const orders = bindFrontOrdersToEvents([
    "strike~Aland~silo missile~~1~city: Brod~1~3",
    "strike~Aland~bombing run~structure: Alba Air Base~2~structure: Brod Refinery~4~30",
    "strike~Aland~submarine missile~~2~city: Brod~~2",
    "strike~Aland~nuclear bomber~~2~city: Atlantis~~1",
  ], events);
  const run = await runTurnFronts(turn(map, world, { events, frontOrders: orders }));
  assert.equal(run.strikes.length, 4);
  const [silo, bombers, submarine, lost] = run.strikes;
  // From the silo its owner has, at the place its event placed.
  assert.deepEqual(silo, { id: "strike:2024-03-11:0", eventId: "e1", date: "2024-03-03", owner: "Aland", weapon: "silo missile", count: 3, down: 1, from: { name: "Silo North", lng: 5, lat: 47 }, to: { name: "city: Brod", lng: 51, lat: 45 } });
  // From where the line says, at a structure of the world's.
  assert.deepEqual([bombers.eventId, bombers.date, bombers.count, bombers.down], ["e2", "2024-03-06", 30, 4]);
  assert.deepEqual(bombers.from, { name: "structure: Alba Air Base", lng: 7, lat: 45 });
  assert.deepEqual(bombers.to, { name: "structure: Brod Refinery", lng: 53, lat: 43 });
  // No fleet of Aland's is on the map: its submarine fires from open water, well off both shores.
  assert.ok(Number.isFinite(submarine.from?.lng) && Number.isFinite(submarine.from?.lat), JSON.stringify(submarine.from));
  assert.ok(submarine.from.lng > 9.5 && submarine.from.lng < 47.5, `at sea, at ${submarine.from.lng}`);
  // A place nobody can find is kept by its name: the map looks for it when it plays the strike.
  assert.deepEqual(lost.to, { name: "city: Atlantis" });
  assert.equal(lost.from.name, "Alba Air Base");
  // Nothing was fought, ordered or moved by any of it.
  assert.deepEqual(run.unitChanges, []);
  assert.deepEqual(run.flips, []);
  assert.deepEqual(run.joins, []);
  assert.equal(run.events.length, 2);
  // The same turn is the same strikes.
  const again = await runTurnFronts(turn(map, world, { events, frontOrders: orders }));
  assert.deepEqual(again.strikes, run.strikes);
  // With a fleet of its own on the map, the submarine's missile leaves from there.
  const fleet = worldOn(map, { markers, units: [{ id: "u1", name: "3rd Submarine Flotilla", type: "naval", ownerCode: "Aland", lng: 20, lat: 47 }] });
  const sailed = await runTurnFronts(turn(map, fleet, { events, frontOrders: orders }));
  assert.deepEqual(sailed.strikes[2].from, { name: "3rd Submarine Flotilla", lng: 20, lat: 47 });
  // A turn with no strike has none, and no more than a turn may add are kept.
  assert.deepEqual((await runTurnFronts(turn(map, world, { events }))).strikes, []);
  const flood = bindFrontOrdersToEvents(Array.from({ length: STRIKES_PER_TURN_MOST + 4 }, () => "strike~Aland~missile strike~~1~city: Brod~~2"), events);
  assert.equal((await runTurnFronts(turn(map, world, { events, frontOrders: flood }))).strikes.length, STRIKES_PER_TURN_MOST);
});

test("what the turn's own lists do not have is asked of the game's reader of places: a city by another name, a launching city", async () => {
  const map = sheet();
  const world = worldOn(map);
  const events = [event("e1", "2024-03-03")];
  const orders = bindFrontOrdersToEvents([
    "strike~Aland~missile strike~~1~city: Brodgrad~~8",
    "strike~Aland~bombing run~city: Alba~1~country: Borduria~1~6",
    "strike~Aland~submarine missile~~1~city: Brod~~2",
    "strike~Aland~silo missile~~1~city: Nowhere~~1",
  ], events);
  const asks = [];
  const strikePlaces = {
    // The map knows Brod as Brodgrad too, and a country by its capital.
    find: async (text) => {
      asks.push(["find", text]);
      return /brodgrad|borduria/i.test(text) ? { lng: 51, lat: 45 } : null;
    },
    origin: async ({ owner, weapon, to }) => {
      asks.push(["origin", owner, weapon, to ? `${to.lng},${to.lat}` : "nowhere"]);
      return { name: "city: Alba", lng: 3, lat: 45 };
    },
    seat: async (owner) => {
      asks.push(["seat", owner]);
      return { name: "city: Alba", lng: 3, lat: 45 };
    },
  };
  const run = await runTurnFronts(turn(map, world, { events, frontOrders: orders, strikePlaces }));
  const [missiles, bombers, submarine, nowhere] = run.strikes;
  // The city by its other name is found, and with nothing of Aland's on the map the missiles leave one of its cities.
  assert.deepEqual(missiles.to, { name: "city: Brodgrad", lng: 51, lat: 45 });
  assert.deepEqual(missiles.from, { name: "city: Alba", lng: 3, lat: 45 });
  // A launching place the turn's own cities have is not asked for; the country struck is.
  assert.deepEqual(bombers.from, { name: "city: Alba", lng: 3, lat: 45 });
  assert.deepEqual(bombers.to, { name: "country: Borduria", lng: 51, lat: 45 });
  // A submarine is not given a city: it is put to sea, on the side of its owner's capital.
  assert.ok(submarine.from.lng > 9.5 && submarine.from.lng < 47.5 && submarine.from.name === "", JSON.stringify(submarine.from));
  // What nobody can find stays a name, and its strike still has somewhere to leave from.
  assert.deepEqual(nowhere.to, { name: "city: Nowhere" });
  assert.deepEqual(nowhere.from, { name: "city: Alba", lng: 3, lat: 45 });
  assert.deepEqual(asks, [
    ["find", "city: Brodgrad"],
    ["origin", "Aland", "missile strike", "51,45"],
    ["find", "country: Borduria"],
    ["find", "city: Nowhere"],
    ["origin", "Aland", "silo missile", "nowhere"],
    ["seat", "Aland"],
  ]);
  // A reader that fails costs the turn nothing: the strike is kept by its names.
  const broken = { find: async () => { throw new Error("no map"); }, origin: async () => { throw new Error("no map"); }, seat: async () => { throw new Error("no map"); } };
  const quiet = console.warn;
  console.warn = () => {};
  try {
    const failed = await runTurnFronts(turn(map, world, { events, frontOrders: orders, strikePlaces: broken }));
    assert.equal(failed.strikes.length, 4);
    assert.deepEqual(failed.strikes[0], { id: "strike:2024-03-11:0", eventId: "e1", date: "2024-03-03", owner: "Aland", weapon: "missile strike", count: 8, down: 0, from: null, to: { name: "city: Brodgrad" } });
  } finally {
    console.warn = quiet;
  }
  // The turn hands the game's own reader over.
  assert.match(read("./gameplay.js"), /strikePlaces: createStrikePlaceReader\(baseWorld, normalizeString\(baseGame\.country\)\),/);
  assert.match(read("./gameplay.js"), /strikePlaces: createStrikePlaceReader\(strikeWorld, normalizeString\(baseGame\.country\)\),/);
  assert.match(read("./frontApply.js"), /foretold: foretold === true,\n\s+strikePlaces,/);
});

// "it doesnt look like missile strikes actually ever happen" / "make story events be able to do strikes" (the owner,
// 2026-11-05): a strike was a frontOrders line, read by the battlefield turn alone, and with Fronts off or no war
// there was none. It is written on the event that tells of it (impacts.strikes), in every skip.
test("the story is told how a strike is written, on its event, in every skip", () => {
  const levers = read("./gameplay.js");
  assert.match(levers, /• strikes: a missile launch or a bombing run the event tells of, one line each: side~weapon~from~target~count~shot down\./);
  assert.match(levers, /silo missile \| submarine missile \| nuclear bomber \(these three are nuclear\) \| missile strike \| bombing run \| paratroopers \(transport aircraft dropping soldiers by parachute onto a place: count is how many aircraft\) \| orbital beam \(an ion cannon, a laser or any other beam from orbit\) \| emp burst \(an electromagnetic pulse over the target that knocks out its power and electronics without blasting it\) \| chemical missile \(a poison gas warhead, seen as a green cloud\) \| smoke missile \(a smoke screen that hides a place and harms nobody, a grey cloud\) \| incendiary missile \(a burning warhead that sets a place alight, a red haze\) \| white phosphorus \(a shell that bursts above a place and rains burning white phosphorus on it, a white cloud\) \| drone strike \(one attack drone, or a few, flown into a place: count is how many\) \| drone swarm \(a swarm of many small drones that circle a place and dive on it\) \| gravity bomb \(a bomb that collapses a place in on itself and then blasts it apart, not nuclear\) \| prank bomb \(a harmless joke warhead that bursts into glitter and confetti over a place\) \| firework display \(a fireworks show over a place, not an attack: side is who puts it on, from and target are the place, count is how many shells\) \| laser strike \(a focused high-energy red laser fired straight from its launch site at the target, cutting it: count is how many beams\) \| titan strike \(a colossal war robot firing red lasers from its eyes, from where it stands: from is its unit, count is how many volleys\) \| reality tear \(a rift torn in reality itself over the target, opening onto a void, that seals again and leaves a scar; it breaks the screen too, not only the map: count is how many tears\) \| rocket launch \(a rocket going up into space from its launch site, not an attack: side is who launches it, from and target are the launch site, count is how many rockets\) \| anti-satellite strike \(a missile fired up from its launch site to destroy a satellite or station in orbit: from is the launch site, target is the satellite as structure: X, count is how many missiles; the event also sets what it destroyed to status destroyed, and its debris stays in orbit\) \| shield dome \(a defensive energy shield raised over a place, not an attack: side is who raises it, from and target are the place it covers, count 1; a strike there that it stops is written with that many shot down\)/);
  assert.match(levers, /It is drawn on the map and changes nothing itself/);
  for (const block of [buildFrontsBlock({}), buildFrontsBlock({ period: { fromDate: "2024-03-01", toDate: "2024-03-11", battlefields: [], news: [], voyages: [{ k: "sailed", d: "2024-03-02", owner: "Aland", kind: "convoy", n: 4, to: "Brod" }], transports: [] } })]) {
    assert.match(block, /A missile launch or a bombing run is not a front order: it goes in the impacts\.strikes of the event that tells of it/);
    assert.ok(block.length <= FRONTS_BLOCK_MAX);
  }
  // The levers' example reads as the strike it shows, bound to its event, and names no real country or city, which
  // a model copies (as front orders' did, 2254902f).
  const shown = levers.match(/Example: ([^"\n]*~[^"\n]*)",\r?\n/)?.[1];
  assert.equal(shown, "A~missile strike~~city: X~12~some");
  const [example] = decodeEventStrikes([shown], "e7");
  assert.deepEqual([example.problem, example.side, example.weapon, example.from, example.objective, example.count, example.down, example.eventIds], [undefined, "A", "missile strike", "", "city: X", 12, 4, ["e7"]]);
  // A line written the battlefield way is read as that, and an old answer's strike line still is.
  const [old] = decodeEventStrikes("strike~A~bombing run~city: X~4~city: Y~3~24", "e1");
  assert.deepEqual([old.problem, old.weapon, old.from, old.objective, old.down, old.count, old.eventIds], [undefined, "bombing run", "city: X", "city: Y", 3, 24, ["e1"]]);
  const [front] = decodeFrontOrders(["strike~A~bombing run~city: X~4~city: Y~3~24"]);
  assert.equal(front.problem, undefined);
  // What cannot be one says why, and prose is no line.
  assert.deepEqual(decodeEventStrikes(["A~catapult~~city: Y"], "e1").map((strike) => strike.problem), ['"catapult" is not a weapon a strike is made with']);
  assert.deepEqual(decodeEventStrikes("No strikes this time.", "e1"), []);
});

test("an event's strike is placed and kept with the battlefields off, and the world keeps its lines", async () => {
  const events = [{ id: "e1", date: "2024-03-04", places: [{ name: "Brod", lng: 51, lat: 45 }] }];
  const struck = decodeEventStrikes(["Aland~silo missile~structure: North Silo~city: Brod~2~1"], "e1");
  const world = { markers: [{ name: "North Silo", kind: "missile silo", ownerCode: "Aland", lng: 40, lat: 50 }], units: [] };
  const [placed] = await placeStrikes(struck, { events, cities: [{ name: "Brod", lng: 51, lat: 45 }], world, fromDate: "2024-03-01", toDate: "2024-03-31", idPrefix: "event-strike" });
  assert.equal(placed.id, "event-strike:2024-03-31:0");
  assert.deepEqual([placed.eventId, placed.date, placed.owner, placed.weapon, placed.count, placed.down], ["e1", "2024-03-04", "Aland", "silo missile", 2, 1]);
  assert.deepEqual([placed.to.lng, placed.to.lat, placed.from.lng, placed.from.lat], [51, 45, 40, 50]);
  // The world reads an event's lines as written, a string of lines included, and drops what is no line.
  const [event] = normalizeEvents([{ id: "e1", title: "t", date: "2024-03-04", impacts: { strikes: "Aland~bombing run~~city: Brod~6~none\nnothing here" } }]);
  assert.deepEqual(event.impacts.strikes, ["Aland~bombing run~~city: Brod~6~none"]);
  // And the turn places them whether the battlefields ran or not.
  const gameplay = read("./gameplay.js");
  assert.match(gameplay, /flatMap\(\(event\) => decodeEventStrikes\(event\?\.impacts\?\.strikes, event\?\.id\)\)/);
  assert.match(gameplay, /\.\.\.\(turnFronts \|\| eventStrikes\.length\s*\n\s*\? \{ strikes: withTurnStrikes\(baseWorld\?\.strikes, \[\.\.\.\(turnFronts\?\.strikes \?\? \[\]\), \.\.\.eventStrikes,/);
});

test("the world keeps its strikes, every player's map is given them, and the turn writes them", () => {
  assert.deepEqual(normalizeWorldState({}).strikes, []);
  const kept = normalizeWorldState({ strikes: [{ id: "s1", owner: "Aland", weapon: "bombing run", count: 12, down: 2, round: 4, to: { name: "city: Brod", lng: 51, lat: 45 } }, { id: "s2", weapon: "catapult" }] }).strikes;
  assert.deepEqual(kept, [{ id: "s1", eventId: "", date: "", round: 4, owner: "Aland", weapon: "bombing run", count: 12, down: 2, from: null, to: { name: "city: Brod", lng: 51, lat: 45 } }]);
  assert.ok(PUBLIC_WORLD_KEYS.includes("strikes"));
  const gameplay = read("./gameplay.js");
  assert.match(gameplay, /\.\.\.\(turnFronts \? airStrikeVisuals\(turnFronts\.airStrikes\) : \[\]\)\], nextGame\.round\)/);
  assert.match(gameplay, /import \{ STRIKES_PER_TURN_MOST, fliesAsAircraft, withTurnStrikes \} from "\.\.\/\.\.\/runtime\/strikes\.js";/);
  // A run that could not be made tells of no strike rather than of none it knows.
  // (Nor of the war room's air strikes: they wait to be flown.)
  assert.match(read("./frontApply.js"), /voyages: \[\], strikes: \[\], airStrikes: null \}/);
});

test("a strike written with its fields' own names, or at no place, is still drawn (game 11, 2026-12-07)", async () => {
  const [labelled] = decodeEventStrikes(["Royal Commonwealth~missile strike~from: Royal Commonwealth~target: New Republica~1~all"], "e1");
  assert.equal(labelled.from, "Royal Commonwealth");
  assert.equal(labelled.objective, "New Republica");
  assert.equal(labelled.down, 1);
  // An orbital beam aimed at the drone it destroyed is drawn where its event happened.
  const struck = decodeEventStrikes(["New Republica~orbital beam~structure: Republic Defence Citadel~Celestial Republic Drone~1~none"], "e2");
  const events = [{ id: "e2", date: "2016-01-19", places: [{ kind: "structure", name: "Republic Defence Citadel", lng: -118.19, lat: 34.57 }] }];
  const [placed] = await placeStrikes(struck, { events, world: { markers: [], units: [] }, toDate: "2016-01-22", idPrefix: "event-strike" });
  assert.deepEqual(placed.to, { name: "Celestial Republic Drone", lng: -118.19, lat: 34.57 });
  // With no place of its event either, it stays unplaced, as before.
  const [lost] = await placeStrikes(struck, { events: [{ id: "e2" }], world: { markers: [], units: [] }, toDate: "2016-01-22" });
  assert.deepEqual(lost.to, { name: "Celestial Republic Drone" });
});

test("a strike line that left out its launching place is read with its fields moved up (game 12, 2026-12-07)", () => {
  const [beam] = decodeEventStrikes(["New Republica~orbital beam~structure: Republic Weapons Test Range~1~none"], "e1");
  assert.equal(beam.problem, undefined);
  assert.equal(beam.from, "");
  assert.equal(beam.objective, "structure: Republic Weapons Test Range");
  assert.equal(beam.count, 1);
  assert.equal(beam.down, 0);
  // A full line is read as it was.
  const [full] = decodeEventStrikes(["A~missile strike~city: X~city: Y~12~some"], "e1");
  assert.equal(full.from, "city: X");
  assert.equal(full.objective, "city: Y");
  assert.equal(full.count, 12);
});

// HazePURPLEx, 2026-12-22 (BUGS.md B-34 and B-36).
test("a strike one person orders: never from its own target, from his own place, and all of a long event's kept", async () => {
  const world = { ...worldOn(sheet()), markers: [{ id: "m", name: "Test Range", kind: "military base", family: "military", ownerCode: "Zed", lng: 51, lat: 45 }] };
  const lines = Array.from({ length: 12 }, () => "Zed~laser strike~structure: Test Range~structure: Test Range~1~0");
  const decoded = decodeEventStrikes(lines, "e1");
  assert.equal(decoded.length, 12);
  const [laser, beam] = await placeStrikes(decodeEventStrikes(["Zed~laser strike~structure: Test Range~structure: Test Range~1~0", "Zed~orbital beam~structure: Test Range~structure: Test Range~1~0"], "e1"), {
    events: [event("e1", "2024-03-03")], world, fromDate: "2024-03-01", toDate: "2024-03-08", idPrefix: "s",
    strikePlaces: { find: async () => ({ lng: 51, lat: 45 }), origin: async () => ({ name: "city: Alba", lng: 3, lat: 45 }), seat: async () => null },
  });
  assert.equal(laser.from.name, "city: Alba");
  assert.equal(laser.to.lng, 51);
  assert.equal(beam.from.lng, 51);
  // The skip of one person's life keeps his aircraft, and is offered them, whatever his scenario's wars have.
  assert.match(read("./gameplay.js"), /\(airOn\(\) \|\| hisStrikes \|\| !fliesAsAircraft\(strike\.weapon\)\)/);
  assert.match(read("./gameplay.js"), /if \(life && orders\) \{\n[^\n]*\n\s*return \[grouped\.split/);
});

test("a strike from nowhere known, by one no country is named for, is seen where it comes down", async () => {
  const { strikeEnds } = await import("../Map/strikePlaces.js");
  const { planStrike } = await import("../Map/strikeScene.js");
  const strike = { id: "s", owner: "The Emperor", weapon: "reality tear", to: { name: "city: Brod", lng: 51, lat: 45 }, count: 1, date: "2024-03-03" };
  const ends = strikeEnds(strike, []);
  assert.deepEqual(ends.from, [51, 45]);
  assert.ok(planStrike(strike, { ...ends, flat: true }));
  assert.equal(strikeEnds({ ...strike, to: { name: "city: Nowhere" } }, []).to, null);
});

// Found playing it (2026-12-22): a range opened in Iceland and fired at in the same skip was hit in England.
test("a strike at what the same skip builds lands on it, and what the skip knocks down is still found", async () => {
  const { withBuiltPlaces } = await import("../../runtime/gameState.js");
  const world = { ...worldOn(sheet()), markers: [{ id: "old", name: "Old Tower", kind: "monument", ownerCode: "Zed", lng: 3, lat: 45 }] };
  const events = [
    { ...event("e1", "2024-03-02"), impacts: { markerOps: [{ op: "build", marker: { name: "Test Range", kind: "military base", ownerCode: "Zed", lng: 51, lat: 45 } }, { op: "build", marker: { name: "Old Tower", kind: "monument", ownerCode: "Zed", lng: 9, lat: 9 } }] } },
    { ...event("e2", "2024-03-03"), impacts: { markerOps: [{ op: "remove", name: "Old Tower" }] } },
  ];
  const seen = withBuiltPlaces(world, events);
  assert.equal(world.markers.length, 1);
  assert.equal(seen.markers.length, 2);
  const [range, tower] = await placeStrikes(decodeEventStrikes(["Zed~laser strike~~structure: Test Range~1~0", "Zed~missile strike~~structure: Old Tower~1~0"], "e2"), { events, world: seen, toDate: "2024-03-08", idPrefix: "s" });
  assert.deepEqual([range.to.lng, range.to.lat], [51, 45]);
  assert.deepEqual([tower.to.lng, tower.to.lat], [3, 45]);
  assert.equal(withBuiltPlaces(world, []), world);
});
