/*! Open Historia — the four ways to the top, each in a line © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { runDays } from "../../../runtime/countryDays.js";
import { gripOf } from "../../../runtime/grip.js";
import { withMovementIn } from "../../../runtime/movements.js";
import { withStand } from "../../../runtime/races.js";
import { provinceTable } from "../../../runtime/regions/provinces.js";
import { waysOf } from "./ways.js";

const player = "Rowan Marsh", GB = "United Kingdom", KSA = "Saudi Arabia", date = "2016-05-05", at = { date, player, beats: [] };
const regionOwnershipOverrides = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
const game = (extra = {}) => ({
  regionOwnershipOverrides,
  person: { home: GB, at: GB, stats: [{ key: "publicProfile", label: "Public profile", value: 20 }], values: { publicProfile: 20 } }, schedule: { settings: { home: "Hackney, London" } },
  politicalActors: { byPolity: {
    [GB]: { politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, parties: [{ id: "labour-party", name: "Labour Party", shortName: "Labour", support: { percent: 40, basis: "generated-estimate" } }, { id: "conservative-party", name: "Conservative Party", shortName: "Conservatives", support: { percent: 45, basis: "generated-estimate" } }], leader: { name: "David Cameron", title: "Prime Minister" }, government: { approval: 38, stability: 40, headOfGovernment: "David Cameron" } },
    [KSA]: { politicalSystem: { type: "absolute_monarchy", representation: "elite_factions" }, parties: [], government: { headOfState: "King Salman", stability: 60 }, leader: { name: "King Salman", title: "King" } },
  } },
  ...extra,
});
const ways = (world, place = GB, when = at) => Object.fromEntries(waysOf(world, place, when, gripOf(world, place, { ...when, people: [] })).map((one) => [one.key, one]));

test("with nothing going, each says what it is, and none is lit", () => {
  const all = ways(game());
  assert.deepEqual(Object.keys(all), ["stand", "movement", "take", "army"]);
  assert.match(all.movement.say, /None yet/); assert.match(all.take.say, /^\d+ behind you\. It takes 52$/); assert.equal(all.army.say, "Nobody to send yet");
  assert.ok(Object.values(all).every((one) => !one.on && !one.alert));
  assert.deepEqual(Object.keys(ways(game(), KSA)), ["movement", "take", "army"], "nobody stands where nobody votes");
});

test("each says where he is with it", () => {
  let world = withMovementIn(game({ character: { builds: [{ name: "Sentinel", does: "Guards", size: "robot", mark: 3, status: "ready", count: 4000, worker: true }] } }), { name: "New Dawn", place: "Leeds" }, { date }).world;
  world = withStand(world, { for: "parliament", in: "Leeds", party: "Labour" }, at).world;
  const all = ways(world);
  assert.match(all.stand.say, /^MP for Leeds: \d+%, 30 Jun$/); assert.match(all.movement.say, /^New Dawn: 2,\d00 behind it$/); assert.equal(all.army.say, "4,000 free to send");
  assert.ok(all.stand.on && all.movement.on && all.army.on); assert.equal(ways(world, KSA).movement.say, "New Dawn: not here yet");
});

test("a demand, the police, a refusal to answer and a country that is his are all told under Take it", () => {
  const builds = [{ name: "Sentinel", does: "Guards", size: "robot", mark: 3, status: "ready", count: 400, worker: true }], strong = game({ character: { builds } }), asked = withStand(strong, { for: "rule", country: GB }, at).world;
  assert.match(ways(asked).take.say, /^Demanded: \d+ behind you of 52, by 4 Jun$/);
  const entry = asked.votes.at(-1), held = { ...asked, votes: [{ ...entry, race: { ...entry.race, held: { from: date, until: "2016-05-08" } } }] };
  assert.equal(ways(held).take.say, "The police have you till 8 May"); assert.ok(ways(held).take.alert);
  const threatened = withStand(strong, { for: "rule", country: GB, threat: "army" }, at).world, refused = runDays(threatened, { from: date, to: "2016-06-05", beats: [] }).world, then = { ...at, date: "2016-06-05" };
  if (threatened.votes.at(-1).race.threat && refused.votes.at(-1).result.side !== player) assert.ok(ways(refused, GB, then).take.alert);
  const won = runDays(game(), { from: date, to: "2016-05-07", beats: [], given: { stands: [{ for: "rule", country: KSA, front: "Denise Okafor", size: "wins", player, date: "2016-05-06" }] } }).world;
  assert.equal(ways(won, KSA, { ...at, date: "2016-05-07" }).take.say, "Yours, with Denise Okafor in front");
});
