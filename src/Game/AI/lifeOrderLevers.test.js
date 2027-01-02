// "create a rocket, and Launch a satalie into space 'Ion Beam cannon'" (HazePURPLEx's Roboticist 6.0 game, 2026-12-19):
// the life-sim skip told the launch and recorded nothing, because a life sim's answer, rules and levers had no
// structures, strikes, units, ground, wars, laws, agreements or politics. His orders now may use them; the world still
// may not. The events below are the skip's own (GLM-5.4), with what the order really did added to the launch's.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LIFE_ORDER_RULE, ORDER_FIELDS, ORDER_IMPACTS, withLifeOrderLevers } from "./lifeOrderLevers.js";
import { CALM_DROPPED_FIELDS, CALM_DROPPED_IMPACTS, LIFE_DROPPED_FIELDS, LIFE_DROPPED_IMPACTS, getGameplayToolForStatIndices, validateAgainstSchema, withoutCountryGame, withoutPolityStats } from "./gameplaySchemas.js";
import { applyMarkerOps } from "../../runtime/gameState.js";
import { spaceObjectsOf } from "../Map/spaceScene.js";

const gameplay = readFileSync(new URL("./gameplay.js", import.meta.url), "utf8");
const ORDER = "action-0-mxv0zogr-flk7etb";
const satellite = { op: "build", marker: { name: "Ion Beam Cannon", kind: "satellite", ownerCode: "dave", at: "London", lng: -0.12071, lat: 51.52324, status: "active", note: "His own orbital particle weapon" } };
const launch = "dave~rocket launch~London~London~1~0"; // from and target are both the launch site
const answer = () => ({
  stopDate: "2016-01-08",
  lifeMix: { short: "", counts: {} },
  events: [
    { date: "2016-01-03", title: "Flooded towns in Yorkshire and Lancashire begin the cleanup", description: "…", life: "country", impacts: { regionControlOps: [], markerOps: [{ op: "build", marker: { name: "York flood barrier", kind: "infrastructure", ownerCode: "United Kingdom", at: "York" } }] } },
    { date: "2016-01-04", title: "A rocket built in Hackney puts an 'ion beam cannon' satellite in orbit", description: "…", life: "life", impacts: { actionIds: [ORDER], markerOps: [satellite], strikes: [launch], regionControlOps: [] } },
    { date: "2016-01-06", title: "North Korea announces its fourth nuclear test", description: "…", life: "world", scriptedBeat: "cal-2016-01-06-north-korea-s-fourth-nuclear-test", impacts: { strikes: ["North Korea~silo missile~Pyongyang~Sea of Japan~1~0"] } },
  ],
  warUpdates: [],
  lawUpdates: [],
});

test("his order's event keeps what it really did; the world's own events lose theirs", () => {
  const before = answer();
  const { result, stripped, dropped } = withLifeOrderLevers(before, [ORDER]);
  const [floods, rocket, korea] = result.events;
  assert.deepEqual(rocket.impacts.markerOps, [satellite]);
  assert.deepEqual(rocket.impacts.strikes, [launch]);
  assert.equal(floods.impacts.markerOps, undefined);
  assert.equal(korea.impacts.strikes, undefined);
  assert.deepEqual(stripped.map((entry) => entry.keys), [["markerOps"], ["strikes"]]);
  assert.deepEqual(dropped, []);
  // The answer given is untouched.
  assert.deepEqual(before, answer());
});

test("without an order of his resolved, the answer's wars, peace, laws and agreements are left out too", () => {
  const raw = { ...answer(), warUpdates: [{ title: "A war" }], lawUpdates: [{ title: "A law" }] };
  raw.events[1].impacts.actionIds = [];
  const { result, stripped, dropped } = withLifeOrderLevers(raw, [ORDER]);
  assert.deepEqual(dropped, ["warUpdates", "lawUpdates"]);
  assert.deepEqual(result.warUpdates, []);
  assert.equal(stripped.length, 3);
  // An id that is not one of his orders this round does not count.
  assert.equal(withLifeOrderLevers({ ...answer(), events: [{ ...answer().events[1], impacts: { ...answer().events[1].impacts, actionIds: ["made-up"] } }] }, [ORDER]).stripped.length, 1);
  // Nothing to hold: the very same answer back.
  const plain = { stopDate: "2016-01-08", events: [{ title: "x", impacts: { actionIds: [] } }] };
  assert.equal(withLifeOrderLevers(plain, [ORDER]).result, plain);
});

test("the answer format keeps those fields only while he has orders; without, it is exactly as lean as before", () => {
  const tool = withoutPolityStats(getGameplayToolForStatIndices("jumpForward", [], {}));
  const impactsOf = (t) => Object.keys(t.schema.properties.events.items.properties.impacts.properties);
  const calm = withoutCountryGame(tool, { calm: true });
  const ordered = withoutCountryGame(tool, { calm: true, orders: true });
  // (Except the political record's operations: who holds office is recorded in every life skip, LIFE_OFFICE_RULE.)
  for (const key of ORDER_IMPACTS.filter((key) => key !== "politicalActorOps")) assert.ok(impactsOf(ordered).includes(key) && !impactsOf(calm).includes(key), key);
  assert.ok(impactsOf(calm).includes("politicalActorOps") && impactsOf(ordered).includes("politicalActorOps"));
  for (const key of ORDER_FIELDS) assert.ok(key in ordered.schema.properties && !(key in calm.schema.properties), key);
  // Political pressure stays out either way.
  assert.ok(!impactsOf(ordered).includes("politicalPressureSignals"));
  assert.deepEqual(withoutCountryGame(tool, { calm: true, orders: false }), calm);
  for (const key of [...LIFE_DROPPED_IMPACTS, ...CALM_DROPPED_IMPACTS]) assert.ok(!impactsOf(calm).includes(key), key);
  for (const key of [...LIFE_DROPPED_FIELDS, ...CALM_DROPPED_FIELDS]) assert.ok(!(key in calm.schema.properties), key);
  // The launch event validates with them; without, its satellite and launch are not allowed.
  const impacts = (t) => t.schema.properties.events.items.properties.impacts;
  const rocket = answer().events[1].impacts;
  assert.equal(validateAgainstSchema(impacts(ordered), rocket, "$.events[1].impacts"), "");
  assert.match(validateAgainstSchema(impacts(calm), rocket, "$.events[1].impacts"), /markerOps|strikes|not allowed/);
});

test("the satellite his order puts up is drawn in orbit on the globe", () => {
  const markers = applyMarkerOps([], [satellite], {});
  const up = spaceObjectsOf(markers);
  assert.equal(up.length, 1);
  assert.equal(up[0].name, "Ion Beam Cannon");
  assert.equal(up[0].body, "orbit");
});

test("the live skip: told the rule and the levers only with orders of his, held to it when applied", () => {
  // Whether he has orders this round, beside lifeCalm, carried where the life values go.
  assert.match(gameplay, /Object\.defineProperty\(variables, "lifeOrders", \{ value: normalizeActions\(playerActionsFor\(bundle\.actions, bundle\.game, bundle\.world\)\)\.some\(\(action\) => action\.status === "planned"\), enumerable: false \}\);/);
  assert.match(gameplay, /const LIFE_VALUES = Object\.freeze\(\[[^\]]*"lifeOrders"\]\);/);
  // Each lever line kept for his orders is a line [Levers] has.
  const levers = gameplay.slice(gameplay.indexOf("const JUMP_LEVERS = ["), gameplay.indexOf("].join(\"\\n\");", gameplay.indexOf("const JUMP_LEVERS = [")));
  const kept = gameplay.match(/const LIFE_ORDER_LEVER_LINES = Object\.freeze\(\[([^\]]*)\]\);/)[1].match(/"([^"]+)"/g).map((entry) => entry.slice(1, -1));
  assert.equal(kept.length, 6);
  for (const start of kept) assert.ok(levers.includes(`"${start}`), start);
  assert.match(gameplay, /if \(life && orders\) \{[\s\S]{0,300}LIFE_ORDER_RULE, elections \? LIFE_ELECTION_RULE : "", LIFE_OFFICE_RULE\]\.filter\(Boolean\)\.join\("\\n"\);/);
  // The light prompt is used with his orders too, and keeps the levers they need (lifeSkipText.js, its tests).
  assert.match(gameplay, /systemPrompt = lightLifePrompt\(systemPrompt, \{ orders: Boolean\(variables\?\.lifeOrders\) \}\);/);
  // Both ways in to the answer format pass it on.
  assert.equal((gameplay.match(/orders: JUMP_TASK_KEYS\.has\(taskKey\) && Boolean\(variables\?\.lifeOrders\)/g) || []).length, 2);
  // Held to it when applied, before anything of the answer is kept.
  const apply = gameplay.slice(gameplay.indexOf("const applySimulationResult = async"), gameplay.indexOf("const generatedEvents = normalizeArray(result.events)", gameplay.indexOf("const applySimulationResult = async")));
  assert.match(apply, /if \(result\?\.lifeMix\) \{\n[\s\S]{0,200}const held = withLifeOrderLevers\(result, activeBaseActions\.filter\(\(action\) => action\.status === "planned"\)\.map\(\(action\) => action\.id\),/);
  assert.match(apply, /result = held\.result;/);
  assert.match(LIFE_ORDER_RULE, /rocket launch/);
});

// Astra 1's review of Roboticist 6.3 (2026-12-20): an election due in a life skip keeps its political record's lever.
test("a life skip with an election due keeps the political record's operations, and nothing else of the country game", async () => {
  const { withoutCountryGame } = await import("./gameplaySchemas.js");
  const tool = { schema: { properties: { lawUpdates: {}, events: { items: { properties: { impacts: { properties: { politicalActorOps: {}, markerOps: {}, institutionLifecycleOps: {}, polityChanges: {} } } } } } } } };
  const impactsOf = (shaped) => Object.keys(shaped.schema.properties.events.items.properties.impacts.properties).sort();
  // (Since the owner's 6.5 game, every life skip keeps it, for who holds office: LIFE_OFFICE_RULE.)
  assert.deepEqual(impactsOf(withoutCountryGame(tool, {})), ["politicalActorOps", "polityChanges"]);
  assert.deepEqual(impactsOf(withoutCountryGame(tool, { elections: true })), ["politicalActorOps", "polityChanges"]);
  assert.equal(withoutCountryGame(tool, { elections: true }).schema.properties.lawUpdates, undefined);
  const gameplay = readFileSync(new URL("./gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /const elections = life && Boolean\(normalizeString\(variables\?\.electionObligationsContext\)\);/);
  assert.match(gameplay, /if \(life\) \{[\s\S]{0,1200}elections \? LIFE_ELECTION_RULE : "", LIFE_OFFICE_RULE\]/);
  assert.match(gameplay, /\{ elections: normalizeArray\(result\.electionAttention\)\.map\(\(row\) => row\?\.polity\) \}/);
});

// The owner's 6.5 game (2026-12-20): "Prime Minister David Cameron Killed by Lightning in Whitehall" and "May's
// Caretaker Ministry Is Sworn In" were told, and the Politics tab kept Cameron: no event of the world could change a
// government in a life. Now who holds office is recorded on any event; the rest of a state's politics is not.
test("in a life, any event records who now holds an office, and nothing else of a state's politics", async () => {
  const { applyEventImpactsToWorld, normalizeWorldState } = await import("../../runtime/gameState.js");
  const JSZip = (await import("jszip")).default;
  const { readFile } = await import("node:fs/promises");
  const zip = await JSZip.loadAsync(await readFile(new URL("../../../scenarios/Fate-London-Roboticist-6.5-Scenario.zip", import.meta.url)));
  const world = normalizeWorldState(JSON.parse(await zip.file("scenario.json").async("string")).data.world);
  const packed = ({ op, polityKey, ...args }) => ({ op, polityKey, argsJson: JSON.stringify(args) });
  const sworn = { id: "may", date: "2016-01-04", title: "May's Caretaker Ministry Is Sworn In", description: "Theresa May takes office.",
    impacts: { politicalActorOps: [
      packed({ op: "replace-leader", polityKey: "United Kingdom", office: "headOfGovernment", leader: { name: "Theresa May" } }),
      packed({ op: "set-party-leader", polityKey: "United Kingdom", partyId: world.politicalActors.byPolity["United Kingdom"].parties[0].id, leader: "Theresa May" }),
      packed({ op: "set-government", polityKey: "United Kingdom", patch: { form: "Emergency government" } }),
    ] } };
  const held = withLifeOrderLevers({ lifeMix: true, events: [sworn] }, [], { elections: [] });
  assert.deepEqual(held.result.events[0].impacts.politicalActorOps.map((op) => op.op), ["replace-leader", "set-party-leader"]);
  assert.deepEqual(held.stripped, [{ title: "May's Caretaker Ministry Is Sworn In", keys: ["politicalActorOps"] }]);
  const saved = applyEventImpactsToWorld({ world, events: held.result.events }).world.politicalActors.byPolity["United Kingdom"];
  assert.match(JSON.stringify(saved.government.headOfGovernment), /Theresa May/);
  assert.doesNotMatch(JSON.stringify(saved.government.form), /Emergency/);
  // The skip is told it, and keeps the lever, in every life skip.
  const gameplay = readFileSync(new URL("./gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /if \(life\) \{\n\s*const kept = \[\.\.\.LIFE_LEVER_LINES, \.\.\.LIFE_ELECTION_LEVER_LINES\];[\s\S]{0,1200}LIFE_OFFICE_RULE\]/);
  assert.ok(!LIFE_DROPPED_IMPACTS.includes("politicalActorOps"));
});

test("what the game tells of wars after a skip goes by the wars that are kept, not by one the story made up (B-599)", () => {
  const war = [{ id: "war-moldova-romania-2016", op: "start" }], told = [{ id: "e1", title: "Romania declares war on Moldova", impacts: {} }];
  assert.deepEqual(withLifeOrderLevers({ warUpdates: war, events: told }, ["a-1"]).result.warUpdates, []);
  assert.deepEqual(withLifeOrderLevers({ warUpdates: war, events: [{ ...told[0], impacts: { actionIds: ["a-1"] } }] }, ["a-1"]).result.warUpdates, war);
  const code = readFileSync(new URL("./gameplay.js", import.meta.url), "utf8"), at = code.indexOf("builtEvents.push(...warEvents(story, passed"), before = code.slice(code.lastIndexOf("const kept = state.life?.tally", at), at);
  assert.ok(before.length < 4000 && before.includes("withLifeOrderLevers(")); assert.doesNotMatch(before.slice(before.indexOf("if (merged.loop")), /merged\.warUpdates/);
});
