import test from "node:test";
import { usualOf } from "./rules/numbers.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LAW_RECENT_ROUNDS, readLawUpdates, lawUpdatesRule, lawOrdersText, lawsBlock, lawsInForce, lawsOf, normalizeLaws, ordersWithLaws, rulesWithLaws, withAmendedLaw, withProclaimedLaw, withRepealedLaw, withoutLaw } from "./laws.js";

const proclaim = (laws, title, extra = {}) => withProclaimedLaw(laws, { country: "New Republica", title, text: `${title} text`, enacted: "2031-04-01", enactedRound: 3, now: 1, ...extra });

test("a law is proclaimed, amended, repealed and struck from the record", () => {
  const first = proclaim([], "Citizens' Voice Act");
  assert.equal(first.law.status, "in force");
  assert.equal(first.law.enacted, "2031-04-01");
  const second = proclaim(first.laws, "Shield Act");
  assert.notEqual(second.law.id, first.law.id);
  assert.match(proclaim(second.laws, "  shield act ").error, /already in force/);
  assert.match(proclaim(second.laws, "   ").error, /title/);

  const amended = withAmendedLaw(second.laws, first.law.id, { text: "Monthly votes." });
  assert.equal(amended.laws.find((law) => law.id === first.law.id).text, "Monthly votes.");
  assert.match(withAmendedLaw(second.laws, first.law.id, { title: "Shield Act" }).error, /already in force/);

  const repealed = withRepealedLaw(amended.laws, first.law.id, { repealed: "2031-06-01", repealedRound: 4 });
  const gone = repealed.laws.find((law) => law.id === first.law.id);
  assert.equal(gone.status, "repealed");
  assert.equal(gone.repealedRound, 4);
  assert.match(withRepealedLaw(repealed.laws, first.law.id).error, /already/);
  assert.equal(lawsInForce(repealed.laws, "new republica").length, 1);
  assert.equal(lawsOf(repealed.laws, "New Republica").length, 2);
  // A repealed title may be proclaimed again.
  assert.ok(proclaim(repealed.laws, "Citizens' Voice Act", { now: 2 }).law);

  assert.equal(withoutLaw(repealed.laws, first.law.id).laws.length, 1);
});

test("a country has a bounded number of laws in force, and bad records are dropped", () => {
  let laws = [];
  for (let index = 0; index < usualOf("m-laws"); index += 1) laws = proclaim(laws, `Act ${index}`, { now: index }).laws;
  assert.match(proclaim(laws, "One more").error, /at most/);
  assert.ok(proclaim(laws, "Elsewhere", { country: "Sable" }).law);
  assert.deepEqual(normalizeLaws([null, { id: "x" }, { id: "a", country: "C", title: "T" }, { id: "a", country: "C", title: "Again" }]).map((law) => law.title), ["T"]);
});

test("the readings are told the laws in force, and what changed this round", () => {
  assert.equal(lawsBlock([]), "");
  assert.equal(rulesWithLaws("Rules.", []), "Rules.");
  let laws = proclaim([], "Citizens' Voice Act", { enactedRound: 5 }).laws;
  laws = proclaim(laws, "Old Act", { enactedRound: 1, now: 2 }).laws;
  laws = withRepealedLaw(laws, laws[1].id, { repealed: "2031-05-01", repealedRound: 5 }).laws;
  laws = withProclaimedLaw(laws, { country: "Sable", title: "Curfew", text: "Nobody out after dark.", enactedRound: 2, now: 3 }).laws;

  const block = rulesWithLaws("Rules.", laws, { round: 5 });
  assert.match(block, /^Rules\.\n\n\[Laws in force\]/);
  assert.match(block, /New Republica:\nGovernment:\n- Citizens' Voice Act \(since 2031-04-01\): Citizens' Voice Act text/);
  assert.match(block, /Sable:\nGovernment:\n- Curfew: Nobody out after dark\./);
  assert.doesNotMatch(block, /- Old Act \(since/);
  assert.match(block, /\[Laws changed this turn\][^]*Proclaimed by New Republica: Citizens' Voice Act[^]*Repealed by New Republica: Old Act/);
  assert.doesNotMatch(rulesWithLaws("Rules.", laws, { round: 6 }), /Laws changed this turn/);
});

test("a law changed this round is one of the round's orders for the time skip", () => {
  let laws = proclaim([], "Citizens' Voice Act", { enactedRound: 5 }).laws;
  laws = proclaim(laws, "Old Act", { enactedRound: 1, now: 2 }).laws;
  laws = proclaim(laws, "Press Act", { enactedRound: 2, now: 3 }).laws;
  laws = withRepealedLaw(laws, laws[1].id, { repealedRound: 5 }).laws;
  laws = withAmendedLaw(laws, laws[2].id, { text: "Papers are licensed.", amendedRound: 5 }).laws;
  assert.equal(laws[2].amendedRound, 5);
  // An amendment that changes nothing is not news.
  assert.equal(withAmendedLaw(laws, laws[0].id, { text: laws[0].text, amendedRound: 6 }).laws[0].amendedRound, undefined);

  const orders = lawOrdersText(laws, { round: 5 });
  assert.match(orders, /\(law, New Republica\) Proclaim the law "Citizens' Voice Act"\. It says: Citizens' Voice Act text/);
  assert.match(orders, /Amend the law "Press Act"; it now says: Papers are licensed\./);
  assert.match(orders, /Repeal the law "Old Act"/);
  assert.match(lawsBlock(laws, { round: 5 }), /Amended by New Republica: Press Act/);
  assert.equal(lawOrdersText(laws, { round: 6 }), "");

  assert.equal(ordersWithLaws("No planned actions are currently queued.", laws, { round: 5 }), orders);
  assert.equal(ordersWithLaws("- (action) Build roads: roads", laws, { round: 5 }), `- (action) Build roads: roads\n${orders}`);
  assert.equal(ordersWithLaws("- (action) Build roads: roads", laws, { round: 6 }), "- (action) Build roads: roads");
});

test("the prompts carry the laws with the simulation rules, and the world keeps them", () => {
  const context = readFileSync(new URL("../Game/AI/promptContext.js", import.meta.url), "utf8");
  assert.equal((context.match(/rulesWithLaws\(/g) || []).length, 3);
  assert.match(context, /result\.plannedActions = SKIP_TASKS\.has\(taskKey\) \? ordersWithLaws\(/);
  const state = readFileSync(new URL("./gameState.js", import.meta.url), "utf8");
  assert.match(state, /laws: normalizeLaws\(nextWorld\.laws\)/);
  const panel = readFileSync(new URL("../Game/GameUI/laws.jsx", import.meta.url), "utf8");
  assert.match(panel, /assertNoTurnRunning\(\)/);
  assert.match(panel, /inSharedGame\(\)/);
});

test("a law is told in full the round it changes, by its summary a few rounds, then by its title under its area", () => {
  const long = "Every citizen votes. ".repeat(40);
  let laws = proclaim([], "Citizens' Voice Act", { text: long, summary: "Monthly citizen votes bind the government.", area: "Government", enactedRound: 2 }).laws;
  laws = proclaim(laws, "Press Act", { text: "Papers are licensed.", area: "press", enactedRound: 2, now: 2 }).laws;
  assert.equal(laws[1].area, "Press");
  assert.equal(proclaim([], "X", { area: "nonsense" }).law.area, "Government");

  assert.ok(lawsBlock(laws, { round: 2 }).includes(long.trim()));
  const later = lawsBlock(laws, { round: 3 });
  assert.ok(!later.includes(long.trim()));
  assert.match(later, /Government:\n- Citizens' Voice Act \(since 2031-04-01\): Monthly citizen votes bind the government\./);
  assert.match(later, /Press:\n- Press Act \(since 2031-04-01\): Papers are licensed\./);
  const old = lawsBlock(laws, { round: 2 + LAW_RECENT_ROUNDS + 1 });
  assert.match(old, /Government: Citizens' Voice Act\nPress: Press Act/);
  assert.doesNotMatch(old, /Monthly citizen votes/);
  // Amending it brings it back in full.
  laws = withAmendedLaw(laws, laws[0].id, { text: "Weekly votes.", amendedRound: 9 }).laws;
  assert.match(lawsBlock(laws, { round: 9 }), /- Citizens' Voice Act \(since 2031-04-01\): Weekly votes\./);
});

test("the laws a time skip passes for a player's country are filed as the story's", () => {
  let laws = proclaim([], "Shield Act", { enactedRound: 4 }).laws;
  laws = proclaim(laws, "Old Act", { enactedRound: 1, now: 2 }).laws;
  const lines = [
    "pass~New Republica~Lex's Charter Reform~Government~Courts answer to the Charter Council.~The Charter Council reviews every ruling.",
    "amend~new republica~Old Act~Economy~Now taxes land.~Land is taxed at two percent.",
    "pass~Sable~Curfew~Security~Night curfew.~Nobody out after dark.",
    "pass~New Republica~Shield Act~Security~Changed.~Changed.",
    "repeal~New Republica~No Such Act~~~",
    "nonsense",
  ].join("\n");
  const { laws: next, changed } = readLawUpdates(lines, { laws, countries: ["New Republica"], date: "2031-06-01", round: 4, now: 9 });
  assert.equal(changed, 2);
  const filed = next.find((law) => law.title === "Lex's Charter Reform");
  assert.equal(filed.source, "story");
  assert.equal(filed.enacted, "2031-06-01");
  assert.equal(filed.summary, "Courts answer to the Charter Council.");
  assert.equal(next.find((law) => law.title === "Old Act").text, "Land is taxed at two percent.");
  assert.equal(next.find((law) => law.title === "Old Act").area, "Economy");
  // The panel's law this round is the player's: the story does not rewrite it.
  assert.equal(next.find((law) => law.title === "Shield Act").text, "Shield Act text");
  assert.ok(!next.some((law) => law.country === "Sable"));

  const repealed = readLawUpdates(["repeal~New Republica~Lex's Charter Reform~~~"], { laws: next, countries: ["New Republica"], round: 5 });
  assert.equal(repealed.laws.find((law) => law.title === "Lex's Charter Reform").status, "repealed");
  assert.match(lawUpdatesRule(["New Republica"]), /op~country~title~area~summary~text/);
});

test("the time skip is asked for lawUpdates, its segments keep them, and the turn files them", async () => {
  const { mergeSegmentPayloads } = await import("../Game/AI/jumpSegments.js");
  const merged = mergeSegmentPayloads([
    { events: [], summary: "a", lawUpdates: "pass~New Republica~A~Rights~One.~Text." },
    { events: [], summary: "b", lawUpdates: ["amend~New Republica~A~Rights~Two.~More."] },
  ]);
  assert.equal(merged.lawUpdates.length, 2);
  const schemas = readFileSync(new URL("../Game/AI/gameplaySchemas.js", import.meta.url), "utf8");
  assert.match(schemas, /lawUpdates: \{ type: "string" \}/);
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /readLawUpdates\(result\.lawUpdates, \{ laws: worldWithImpacts\.laws, countries: directLawCountries\(baseWorld, humanCountriesOf\(baseGame\), hostingSharedGame\(\)\)/);
  assert.equal((gameplay.match(/directLawRule\(world, game\)/g) || []).length, 2);
  assert.match(gameplay, /lawUpdates: merged\.lawUpdates/);
});

// The review of 2026-12-10.
test("the story's laws: titles compared loosely, ops however written, a pass of a law in force no change, the repealed trimmed first", () => {
  const C = ["New Republica"];
  const own = withProclaimedLaw([], { country: "New Republica", title: "The Grain Price Act", text: "The player's own words.", area: "Economy", enactedRound: 1, now: 1 }).laws;
  assert.match(withProclaimedLaw(own, { country: "New Republica", title: "Grain Price Act (2016)", now: 2 }).error, /already in force/);
  // A pass of a law already in force: nothing, though its title is written otherwise.
  const passed = readLawUpdates(["pass~New Republica~Grain Price Act~Nonsense~New summary~New text"], { laws: own, countries: C, round: 3, now: 3 });
  assert.equal(passed.changed, 0);
  assert.deepEqual(passed.laws, own);
  // An amend changes its text; an area that is none of the areas keeps its own.
  const amended = readLawUpdates(["amend~New Republica~grain price act.~Nonsense~~The new text says more."], { laws: own, countries: C, round: 3, now: 3 });
  assert.equal(amended.changed, 1);
  assert.deepEqual([amended.laws[0].text, amended.laws[0].area], ["The new text says more.", "Economy"]);
  // However the op was set off, and in other words.
  const ops = readLawUpdates(["* pass~New Republica~Act One~Rights~~", "1. pass~New Republica~Act Two~~~", "**pass**~New Republica~Act Three~~~", "enact~New Republica~Act Four~~~", "- revoke~New Republica~The Grain Price Act~~~"], { laws: own, countries: C, round: 4, now: 4 });
  assert.deepEqual(ops.laws.map((law) => [law.title, law.status]), [["The Grain Price Act", "repealed"], ["Act One", "in force"], ["Act Two", "in force"], ["Act Three", "in force"], ["Act Four", "in force"]]);
  // Too many: the oldest repealed goes, never the oldest in force.
  const many = [{ id: "keep", country: "X", title: "Oldest in force" }, ...Array.from({ length: 79 }, (_, i) => ({ id: `l${i}`, country: "X", title: `Law ${i}`, status: i === 40 ? "repealed" : "in force" })), { id: "new", country: "X", title: "Newest" }];
  const kept = normalizeLaws(many);
  assert.equal(kept.length, 80);
  assert.equal(kept[0].id, "keep");
  assert.ok(!kept.some((law) => law.id === "l40"));
});

test("on Power each country's page has its own law book, and only one he leads can be changed there", () => {
  const at = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  assert.match(at("../Game/GameUI/power/VotesTab.jsx"), /<LawsPanel key=\{place\} inPage place=\{place\} \/>/);
  const panel = at("../Game/GameUI/laws.jsx");
  assert.match(panel, /const personal = place \? !mine\.includes\(place\) : mine\.length === 0;/);
  assert.match(panel, /const jurisdiction = place \? place : /);
});
