import test from "node:test";
import assert from "node:assert/strict";
import {
  advisorCharacterBlock, applyCharacterOps, characterSheetText, characterUpdatesRule, emptyCharacter, fileCharacterReply,
  fortuneOf, incomeFor, keepsCharacter, normalizeCharacter, parseAmount, readCharacterLines, settleCharacterPeriod,
  skipCharacterBlock, withCharacterFields, withCharacterRecord, withoutCharacterLines, withoutCharacterRecord, yearlyIncome,
  newestFirst,
} from "./character.js";

const P = "New Republica";
const world = (character = {}, fortune = 1000000) => ({ character, countryStats: { [P]: { customStats: { fortune, brides: 0 } } } });

test("amounts read the way people write them", () => {
  assert.equal(parseAmount("$250,000"), 250000);
  assert.equal(parseAmount("1.5m"), 1500000);
  assert.equal(parseAmount("3 bn"), 3e9);
  assert.equal(parseAmount("€40k"), 40000);
  assert.ok(Number.isNaN(parseAmount("lots")));
});

test("a purchase is paid from Fortune and a sale paid into it, to the cent", () => {
  const reply = [
    "He takes the keys.",
    "[CHARACTER] item add | name: Black Charger | category: Vehicles | location: Rosehaven garage | value: 750k | price: $750,000",
    "[CHARACTER] item add | name: Silk suit | category: wardrobe | wearing: yes",
  ].join("\n");
  assert.equal(readCharacterLines(reply).length, 2);
  let filed = fileCharacterReply(world(), reply, { player: P, date: "2016-01-10" });
  assert.equal(filed.reply, "He takes the keys.");
  assert.equal(fortuneOf(filed.world, P), 250000);
  const c = normalizeCharacter(filed.world.character);
  assert.equal(c.possessions[0].category, "Vehicles");
  assert.equal(c.possessions[1].category, "Wardrobe");
  assert.equal(c.possessions[1].wearing, true);
  assert.deepEqual(c.ledger, [{ date: "2016-01-10", text: "Bought Black Charger", amount: -750000 }]);
  filed = fileCharacterReply(filed.world, "[CHARACTER] item remove | name: black charger | price: 600k", { player: P, date: "2016-01-11" });
  assert.equal(fortuneOf(filed.world, P), 850000);
  assert.equal(normalizeCharacter(filed.world.character).possessions.length, 1);
  assert.equal(withoutCharacterLines("a\n[CHARACTER] x\nb"), "a\nb");
});

test("businesses pay his stake of their income into Fortune on the payday; closed ones pay nothing", () => {
  let w = fileCharacterReply(world({}, 0), [
    "[CHARACTER] business add | name: Rose Media | kind: television | stake: 50% | value: 2bn | income: 73m | status: running",
    "[CHARACTER] business add | name: Old Mill | income: 1m | status: closed",
  ].join("\n"), { player: P, date: "2016-01-01" }).world;
  assert.equal(yearlyIncome(w.character), 36500000);
  assert.deepEqual(incomeFor(w.character, "2016-01-01", "2016-01-11"), { amount: 1000000, days: 10 });
  const settled = settleCharacterPeriod(w, P, "2016-01-22", "2016-02-01");
  assert.equal(settled.income, 1000000);
  assert.equal(fortuneOf(settled.world, P), 1000000);
  assert.equal(normalizeCharacter(settled.world.character).ledger.at(-1).text, "Business income, 10 days");
  // Nothing to pay and nothing to heal changes nothing.
  w = { ...w, character: { ...w.character, businesses: [] } };
  assert.equal(settleCharacterPeriod(w, P, "2016-01-01", "2016-01-11").world, w);
});

test("injuries heal when the period passes their date, and health is set", () => {
  let c = applyCharacterOps(emptyCharacter(), readCharacterLines([
    "[CHARACTER] injury add | what: cracked rib | heals: 2016-01-20",
    "[CHARACTER] health set | condition: sore but standing",
  ].join("\n")), { date: "2016-01-10" }).character;
  assert.equal(c.health.injuries[0].since, "2016-01-10");
  const w = settleCharacterPeriod({ character: c, countryStats: {} }, P, "2016-01-10", "2016-01-15");
  assert.equal(w.healed.length, 0);
  const later = settleCharacterPeriod({ character: c, countryStats: {} }, P, "2016-01-15", "2016-01-21");
  assert.deepEqual(later.healed, ["cracked rib"]);
  assert.equal(normalizeCharacter(later.world.character).health.condition, "sore but standing");
});

test("a time skip sees nothing secret and changes neither his body nor his powers nor anything secret", () => {
  let c = withCharacterFields(emptyCharacter(), { body: "Tall, golden-brown skin." });
  c = withCharacterRecord(c, "powers", { name: "Heart Sight", does: "reads what a person wants" });
  c = withCharacterRecord(c, "powers", { name: "Truth Form", secret: true });
  c = withCharacterRecord(c, "possessions", { name: "Black card", category: "Documents", secret: true });
  c = withCharacterRecord(c, "possessions", { name: "Watch", category: "Gear" });
  const skip = skipCharacterBlock(c, { fortune: 5e6, player: P });
  assert.match(skip, /Gear: Watch/);
  assert.match(skip, /Powers:\n- Heart Sight/);
  assert.doesNotMatch(skip, /Black card/);
  // (What he looks like is no secret: without it no day of his ever showed it, HazePURPLEx, 2026-12-16.)
  assert.match(skip, /Body: Tall, golden-brown skin\./);
  // His secret powers are the skip's to know, as his alone (review of powers, 2026-12-13).
  assert.match(skip, /- Truth Form\nThose powers are secret/);
  const advisor = advisorCharacterBlock(c, { fortune: 5e6, player: P });
  assert.match(advisor, /Black card \[secret\]/);
  assert.match(advisor, /Body: Tall, golden-brown skin\./);
  assert.match(advisor, /Powers:\n- Heart Sight: reads what a person wants/);
  assert.match(advisor, /Fortune \(his bank\): 5m; cash on him: 0/);
  const done = applyCharacterOps(c, readCharacterLines([
    "[CHARACTER] body set | text: Short.",
    "[CHARACTER] power remove | name: Heart Sight",
    "[CHARACTER] item remove | name: Black card",
    "[CHARACTER] item update | name: Watch | location: lost in Paris",
  ].join("\n")), { public: true });
  assert.equal(done.character.body, "Tall, golden-brown skin.");
  assert.equal(done.character.powers.length, 2);
  assert.equal(done.character.possessions.length, 2);
  assert.equal(done.character.possessions[1].location, "lost in Paris");
  // The skip's lines come as a list, without their [CHARACTER] mark.
  const filed = fileCharacterReply(world(c, 100), ["item add | name: Medal | category: Artifacts"], { player: P, public: true });
  assert.ok(normalizeCharacter(filed.world.character).possessions.some((item) => item.name === "Medal"));
  assert.match(characterUpdatesRule(P), /New Republica himself buy/);
});

test("the panel's edits and what counts as keeping a sheet", () => {
  let c = withCharacterRecord(emptyCharacter(), "injuries", { what: "burn" });
  assert.equal(c.health.injuries.length, 1);
  c = withoutCharacterRecord(c, "injuries", c.health.injuries[0].id);
  assert.equal(c.health.injuries.length, 0);
  assert.ok(!keepsCharacter({ character: c }));
  c = withCharacterRecord(c, "businesses", { name: "Rose Media", income: "5m" });
  assert.ok(keepsCharacter({ character: c }));
  assert.equal(c.businesses[0].stake, 100);
  assert.match(characterSheetText(c, { fortune: 0 }), /Rose Media, 100% owned, worth 0, income 5m\/yr, running/);
});

test("the Advisor, the time skip, the dock and the save carry the sheet", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  const gameplay = read("../Game/AI/gameplay.js");
  assert.match(gameplay, /settleCharacterPeriod\(worldWithImpacts, player, normalizeString\(baseGame\.gameDate\), normalizeString\(nextGame\.gameDate\)\)/);
  assert.match(gameplay, /fileCharacterReply\(worldWithImpacts, skipLines, \{ player, date: nextGame\.gameDate, public: true \}\)/);
  // By the leader's own name, not the country's (review, 2026-12-10).
  assert.equal((gameplay.match(/characterUpdatesRule\((?:leaderOf\(world, playerName\) \|\| playerName|leaderName)\)/g) || []).length, 2);
  assert.match(gameplay, /skipCharacterBlock\(world\.character/);
  assert.match(gameplay, /characterUpdates: merged\.characterUpdates/);
  assert.match(read("../Game/AI/gameplaySchemas.js"), /characterUpdates: \{ type: "string"/);
  const { mergeSegmentPayloads } = await import("../Game/AI/jumpSegments.js");
  assert.equal(mergeSegmentPayloads([{ events: [], characterUpdates: "item add | name: A" }]).characterUpdates.length, 1);
  assert.match(read("../Game/AI/main.jsx"), /advisorCharacterBlock\(worldData\?\.character/);
  assert.match(read("../Game/AI/householdFiling.js"), /fileCharacterReply\(world, filed\.reply, \{ player, date \}\)/);
  assert.match(read("./gameState.js"), /character: normalizeCharacter\(nextWorld\.character\)/);
  assert.match(read("../multiplayer/host/projection.js"), /"character",/);
  assert.match(read("../Game/GameUI/hudDock.js"), /"you", "people", "business", "power", "plan", "science", "notifications"/);
});

test("a body or a condition is read however the Advisor writes it", () => {
  const forms = [
    "[CHARACTER] body set | text: Tall, dark-gold hair.",
    "[CHARACTER] body set | Tall, dark-gold hair.",
    "[CHARACTER] body set: Tall, dark-gold hair.",
    "[CHARACTER] body: Tall, dark-gold hair.",
  ];
  for (const form of forms) {
    const done = applyCharacterOps(emptyCharacter(), readCharacterLines(form)).character;
    assert.equal(done.body, "Tall, dark-gold hair.", form);
  }
  const long = ["Intro.", "[CHARACTER] body set | Look: dark-gold hair, 6'1\".", "Build: lean dancer's body.", "", "After."].join("\n");
  assert.equal(applyCharacterOps(emptyCharacter(), readCharacterLines(long)).character.body, "Look: dark-gold hair, 6'1\".\nBuild: lean dancer's body.");
  assert.equal(withoutCharacterLines(long), "Intro.\n\nAfter.");
  assert.equal(applyCharacterOps(emptyCharacter(), readCharacterLines("[CHARACTER] health set: bruised")).character.health.condition, "bruised");
});

test("the diplomacy prompt is shown his body, powers, health and what he wears, and nothing he keeps secret", async () => {
  const { presenceCharacterBlock } = await import("./character.js");
  const block = presenceCharacterBlock({
    body: "Tall, golden-brown skin.",
    powers: [{ name: "Lie Sight", does: "lies look grey" }, { name: "His touch", does: "makes her climax", secret: true }],
    possessions: [{ name: "Silk suit", category: "Clothes", wearing: true }, { name: "Hidden key", category: "Other", wearing: true, secret: true }],
    health: { condition: "Bruised" },
  }, { player: "Zandar" });
  assert.match(block, /^\[Zandar in Person/);
  assert.match(block, /Body:\nTall, golden-brown skin\./);
  assert.match(block, /Powers:\n- Lie Sight: lies look grey\n/);
  // The people he talks to are never told a power he keeps secret (2026-12-07 review): only the Advisor is.
  assert.doesNotMatch(block, /His touch|makes her climax|\[secret\]/);
  assert.match(block, /Wearing: Silk suit$/m);
  assert.doesNotMatch(block, /Hidden key/);
  assert.match(block, /Health: Bruised/);
  assert.equal(presenceCharacterBlock({}), "");
});

test("a scenario's Character sheet, laws, household and tech tree carry into a new game", async () => {
  const { TEMPLATE_WORLD_OVERRIDE_KEYS } = await import("./web/storeConstants.js");
  for (const key of ["laws", "household", "character", "science"]) assert.ok(TEMPLATE_WORLD_OVERRIDE_KEYS.includes(key), key);
});

test("a group chat is shown the player's leader in person too, and restating a possession buys nothing", async () => {
  const { readFileSync } = await import("node:fs");
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /keepsCharacter\(bundle\.world\) \? presenceCharacterBlock\(bundle\.world\.character, \{ player: leaderOf\(bundle\.world, player\), date: normalizeString\(bundle\.game\?\.gameDate\) \}\) : ""/);
  const start = applyCharacterOps({}, readCharacterLines("[CHARACTER] item add | name: Silk Suit | category: Clothes"), {}).character;
  const restated = applyCharacterOps(start, readCharacterLines("[CHARACTER] item add | name: Silk Suit | wearing: yes"), {}).character;
  assert.equal(restated.possessions[0].quantity, 1);
  assert.equal(restated.possessions[0].wearing, true);
  const bought = applyCharacterOps(start, readCharacterLines("[CHARACTER] item add | name: Silk Suit | price: 5000"), {});
  assert.equal(bought.character.possessions[0].quantity, 2);
  assert.equal(bought.delta, -5000);
});

// The review of 2026-12-07: on the turn the player's country was renamed, its sheet was under the new name and the
// period's income, research and household figures went to the old one, and were lost.
test("a turn's income, research and household figures go to the country by the name the turn left it", async () => {
  const { readFileSync } = await import("node:fs");
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  const renamed = "normalizeString(nextGame.country) || normalizeString(baseGame.country)";
  assert.equal(gameplay.split(`const player = ${renamed};\n    // (His streets first`).length, 2);
  // His streets pay him before his bills are settled, so that this period's cash can pay them.
  assert.ok(gameplay.indexOf("settleTrade(worldWithImpacts, from, to)") < gameplay.indexOf("const settled = settleCharacterPeriod("));
  assert.equal(gameplay.split(`const player = ${renamed};\n    // A discovery's boost`).length, 2);
  assert.equal(gameplay.split(`withHouseholdStats(worldWithImpacts, ${renamed})`).length, 2);
  // The rename reaches the game's own country before these steps.
  assert.ok(gameplay.indexOf("impactedWorld = await rekeyRenamedPolities(impactedWorld, renamedPolities);") < gameplay.indexOf("const settled = settleCharacterPeriod("));
  // And a sheet only under the new name takes the income.
  const { settleCharacterPeriod } = await import("./character.js");
  const world = { character: { settings: { fortuneStat: "fortune" }, businesses: [{ name: "Studios", income: 365000, stake: 100, status: "running" }] }, countryStats: { "Imperium of Earth": { customStats: { fortune: 0 } } } };
  assert.ok(settleCharacterPeriod(world, "Imperium of Earth", "2016-01-22", "2016-02-01").world.countryStats["Imperium of Earth"].customStats.fortune > 0);
  assert.equal(settleCharacterPeriod(world, "New Republica", "2016-01-22", "2016-02-01").world.countryStats["Imperium of Earth"].customStats.fortune, 0);
});

// HazePURPLEx, 2026-12-09: "items in the advisor chat are never registered to the correct screen". Only the sheet's
// exact category names counted (every "Vehicle", "Jewellery" or "Property" went to Other), and an item written without
// "name:" was dropped, its line taken out of the reply.
test("an Advisor's item goes to the category it means, however it is written", async () => {
  const { readCharacterLines, applyCharacterOps, normalizeCharacter, withoutCharacterLines } = await import("./character.js");
  const filed = (line) => applyCharacterOps(normalizeCharacter({}), readCharacterLines(line), { date: "2016-01-01" }).character.possessions.map((item) => `${item.name} → ${item.category}`);
  assert.deepEqual(filed("[CHARACTER] item add | name: Black Lamborghini | category: Vehicle"), ["Black Lamborghini → Vehicles"]);
  assert.deepEqual(filed("[CHARACTER] item add | name: Malibu beach house | category: Property"), ["Malibu beach house → Properties"]);
  assert.deepEqual(filed("[CHARACTER] item add | name: Rolex Daytona | category: Jewellery"), ["Rolex Daytona → Wardrobe"]);
  assert.deepEqual(filed("[CHARACTER] item add | name: Flaming sword | category: Weapon"), ["Flaming sword → Weapons"]);
  // No category: the item's own name says where it goes; nothing to go by, the last category.
  assert.deepEqual(filed("[CHARACTER] item add | name: Silk suit"), ["Silk suit → Wardrobe"]);
  assert.deepEqual(filed("[CHARACTER] item add | name: Lucky coin"), ["Lucky coin → Other"]);
  // The name without "name:", the kind in the plural, the change first, set off in backticks.
  assert.deepEqual(filed("[CHARACTER] item add | Rolex Daytona | category: Wardrobe"), ["Rolex Daytona → Wardrobe"]);
  assert.deepEqual(filed("[CHARACTER] item add: Rolex Daytona | category: Wardrobe"), ["Rolex Daytona → Wardrobe"]);
  assert.deepEqual(filed("[CHARACTER] items add | name: Silk suit | category: Wardrobe"), ["Silk suit → Wardrobe"]);
  assert.deepEqual(filed("[CHARACTER] add item | name: Silk suit | category: Wardrobe"), ["Silk suit → Wardrobe"]);
  assert.deepEqual(filed("`[CHARACTER] item add | name: Silk suit | category: Wardrobe`"), ["Silk suit → Wardrobe"]);
  assert.deepEqual(filed("[CHARACTER] item | add | Rolex"), ["Rolex → Wardrobe"]);
  assert.equal(withoutCharacterLines("He nods.\n`[CHARACTER] item add | Silk suit`\nDone."), "He nods.\nDone.");
  // A category the player made is matched the same way, and the sheet's own names still win.
  const custom = normalizeCharacter({ settings: { categories: ["Horses", "Swords", "Other"] } });
  const placed = applyCharacterOps(custom, readCharacterLines("[CHARACTER] item add | name: Shadowfax | category: Horse\n[CHARACTER] item add | name: Anduril | category: Sword"), {}).character.possessions;
  assert.deepEqual(placed.map((item) => item.category), ["Horses", "Swords"]);
  // Other ops still read as before.
  assert.deepEqual(readCharacterLines("[CHARACTER] injury add | cracked rib | heals: 2016-02-10")[0].fields, { heals: "2016-02-10", what: "cracked rib" });
  assert.equal(readCharacterLines("[CHARACTER] body set: Tall and golden")[0].fields.text, "Tall and golden");
});

// "I don't just mean cards, I mean everything" (HazePURPLEx, 2026-12-09): an item given away, used up or lost comes
// off the sheet, one at a time from a stack, and a black card handed over in the household's records comes off too.
test("an item given, used or lost comes off his sheet one at a time, and a card handed over in the records with it", async () => {
  const { readCharacterLines, applyCharacterOps, normalizeCharacter, withCardsHandedOut, cardsTakenIn, advisorCharacterBlock, characterUpdatesRule } = await import("./character.js");
  const { cardsHandedOut, normalizeHousehold } = await import("./household.js");
  let c = normalizeCharacter({ possessions: [{ name: "Black cards", category: "Documents", quantity: 10 }, { name: "Champagne", quantity: 6 }, { name: "Yacht" }] });
  const held = () => Object.fromEntries(c.possessions.map((item) => [item.name, item.quantity]));
  const run = (line) => {
    const done = applyCharacterOps(c, readCharacterLines(line), {});
    c = done.character;
    return done.notes;
  };
  assert.deepEqual(run("[CHARACTER] item give | name: Black card | to: Mia"), ["1× Black cards given to Mia"]);
  run("[CHARACTER] item use | name: Champagne");
  run("[CHARACTER] item used | name: Champagne | quantity: 2");
  run("[CHARACTER] give item | Champagne | to: Ana");
  assert.deepEqual(held(), { "Black cards": 9, Champagne: 2, Yacht: 1 });
  assert.deepEqual(run("[CHARACTER] item lose | name: Yacht"), ["Yacht lost"]);
  // A remove with no quantity takes one, not the stack; "quantity: all" the stack.
  run("[CHARACTER] item remove | name: Black cards");
  assert.equal(held()["Black cards"], 8);
  run("[CHARACTER] item remove | name: Champagne | quantity: all");
  assert.deepEqual(held(), { "Black cards": 8 });

  // The records: two women newly holding his card take two off; one the reply already gave is not taken twice; one he
  // took back goes back on; no card item, nothing made.
  const before = normalizeHousehold({ contacts: [{ name: "Mia" }, { name: "Jo", card: true }] });
  const after = normalizeHousehold({ contacts: [{ name: "Mia", card: true }, { name: "Ana", card: true }, { name: "Jo", card: true }] });
  assert.equal(cardsHandedOut(before, after), 2);
  assert.equal(cardsHandedOut(after, before), -2);
  assert.equal(withCardsHandedOut(c, 2).character.possessions[0].quantity, 6);
  assert.equal(withCardsHandedOut(c, 2, { already: cardsTakenIn("[CHARACTER] item give | name: Black card | to: Mia") }).character.possessions[0].quantity, 7);
  assert.equal(withCardsHandedOut(c, 1, { already: 1 }).taken, 0);
  assert.equal(withCardsHandedOut(c, 0, { already: 1 }).taken, 0);
  assert.equal(withCardsHandedOut(c, -1).character.possessions[0].quantity, 9);
  assert.equal(withCardsHandedOut(normalizeCharacter({}), 3).taken, 0);

  // The Advisor and the time skip are told to write it.
  assert.match(advisorCharacterBlock(c), /item give \| name: <it> \| to: <who>, item use \| name: <it>, or item lose/);
  assert.match(characterUpdatesRule("Zandar"), /give away, use up, lose/);
});

test("a black card recorded by the Advisor, a keeper or the panel comes off the sheet", async () => {
  const { readFileSync } = await import("node:fs");
  const filing = readFileSync(new URL("../Game/AI/householdFiling.js", import.meta.url), "utf8");
  assert.match(filing, /withCardsHandedOut\(after\.character, handed, \{ already: advisor \? cardsTakenIn\(filed\.reply, world\?\.character\) : 0 \}\)/);
  const panel = readFileSync(new URL("../Game/GameUI/people/usePeople.js", import.meta.url), "utf8");
  assert.match(panel, /withCardsHandedOut\(world\?\.character, cardsHandedOut\(before, household\)\)/);
});

// HazePURPLEx, 2026-12-09: "Do 5 and 6": gifts on her record, and powers that keep a record of their use.
test("a power keeps its uses, counts them against its limits, and a secret one can come out", async () => {
  const { readCharacterLines, applyCharacterOps, normalizeCharacter, powerAllowance, powerReadiness, characterSheetText, advisorCharacterBlock, characterUpdatesRule } = await import("./character.js");
  assert.deepEqual(powerAllowance("once a day"), { count: 1, days: 1 });
  assert.deepEqual(powerAllowance("twice a night; leaves him drained"), { count: 2, days: 1 });
  assert.deepEqual(powerAllowance("3 times a week"), { count: 3, days: 7 });
  assert.deepEqual(powerAllowance("every 3 days"), { count: 1, days: 3 });
  assert.equal(powerAllowance("no limits"), null);
  let c = normalizeCharacter({ powers: [{ name: "Heart Sight", limits: "once a day" }, { name: "Fade", secret: true }] });
  const run = (line, date, options = {}) => {
    const done = applyCharacterOps(c, readCharacterLines(line), { date, ...options });
    c = done.character;
    return done.notes;
  };
  // A use is kept, not a removal: "use" no longer takes a power off his sheet.
  assert.deepEqual(run("[CHARACTER] power use | name: Heart Sight | note: read the envoy", "2016-01-02"), ["Heart Sight used"]);
  assert.equal(c.powers.length, 2);
  assert.deepEqual(c.powers[0].uses, [{ date: "2016-01-02", note: "read the envoy" }]);
  assert.equal(c.powers[0].lastUsed, "2016-01-02");
  assert.deepEqual(powerReadiness(c.powers[0], "2016-01-02"), { ready: false, used: 1, count: 1, days: 1, from: "2016-01-03" });
  assert.equal(powerReadiness(c.powers[0], "2016-01-03").ready, true);
  assert.deepEqual(run("[CHARACTER] power used | name: Heart Sight", "2016-01-02"), ["Heart Sight used beyond its limit"]);
  assert.match(characterSheetText(c, { secrets: true, date: "2016-01-02" }), /Heart Sight; limits: once a day; last used 2016-01-02; NOT READY: used 2 of 1 a day, ready again 2016-01-03/);
  // A time skip may tell of a use, a secret one's too (it knows them), and never change or reveal one.
  assert.deepEqual(run("[CHARACTER] power use | name: Fade", "2016-01-02", { public: true }), ["Fade used"]);
  assert.deepEqual(run("[CHARACTER] power reveal | name: Fade", "2016-01-02", { public: true }), []);
  assert.deepEqual(run("[CHARACTER] power add | name: Flight", "2016-01-02", { public: true }), []);
  assert.deepEqual(run("[CHARACTER] power reveal | name: Fade | note: seen on the news", "2016-01-03"), ["Fade revealed"]);
  assert.equal(c.powers[1].secret, false);
  assert.equal(c.powers[1].revealed, "2016-01-03");
  assert.deepEqual(run("[CHARACTER] power use | name: Fade", "2016-01-04", { public: true }), ["Fade used"]);
  assert.match(advisorCharacterBlock(c, { date: "2016-01-04" }), /power use \| name: <it> \| note:/);
  assert.match(advisorCharacterBlock(c, { date: "2016-01-04" }), /NOT READY has been used as often as its limits allow/);
  assert.match(characterUpdatesRule("Zandar"), /power use \| name: <it> \| date: <the day>/);
});

test("what he gives a woman of his records goes on her profile and in the chronicle, and her chat knows it", async () => {
  const { readCharacterLines, applyCharacterOps, normalizeCharacter } = await import("./character.js");
  const { normalizeHousehold, withGifts, herRecordBlock, advisorPeopleLines } = await import("./household.js");
  const done = applyCharacterOps(normalizeCharacter({ possessions: [{ name: "Rolex Daytona" }, { name: "Roses", quantity: 12 }, { name: "Pen" }] }),
    readCharacterLines("[CHARACTER] item give | name: Rolex Daytona | to: Mia\n[CHARACTER] item give | name: Roses | quantity: 12 | to: Ana Lopez\n[CHARACTER] item give | name: Pen | to: Xi Jinping\n[CHARACTER] item remove | name: Nothing"), { date: "2016-01-02" });
  assert.deepEqual(done.gifts.map((gift) => [gift.item, gift.to, gift.quantity]), [["Rolex Daytona", "Mia", 1], ["Roses", "Ana Lopez", 12], ["Pen", "Xi Jinping", 1]]);
  const h = normalizeHousehold({ brides: [{ name: "Mia" }], lovers: [{ name: "Ana" }], profiles: [{ name: "Mia", likes: "jazz" }] });
  const after = withGifts(h, done.gifts, { date: "2016-01-02" });
  assert.deepEqual(after.given.map((gift) => gift.name), ["Mia", "Ana"]);
  assert.deepEqual(after.skipped, ["Xi Jinping"]);
  assert.deepEqual(after.household.profiles.find((p) => p.name === "Mia").gifts, [{ item: "Rolex Daytona", quantity: 1, date: "2016-01-02" }]);
  assert.equal(after.household.profiles.find((p) => p.name === "Mia").likes, "jazz");
  assert.deepEqual(after.household.profiles.find((p) => p.name === "Ana").gifts, [{ item: "Roses", quantity: 12, date: "2016-01-02" }]);
  assert.deepEqual(after.household.chronicle.map((entry) => entry.text), ["He gave Mia Rolex Daytona.", "He gave Ana 12× Roses."]);
  assert.match(herRecordBlock(after.household, "Mia", { leader: "Zandar" }), /Gifts from him: Rolex Daytona \(2016-01-02\)/);
  assert.doesNotMatch(herRecordBlock(after.household, "Mia", { leader: "Zandar" }), /Roses/);
  assert.match(advisorPeopleLines(after.household).join("\n"), /- Ana: lover \| gifts: Roses/);
});

test("gifts reach her record from the Advisor and from a time skip", async () => {
  const { readFileSync } = await import("node:fs");
  const filing = readFileSync(new URL("../Game/AI/householdFiling.js", import.meta.url), "utf8");
  assert.match(filing, /const gifts = withGifts\(household2 \|\| household, sheet\.gifts, \{ date, people: /);
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /const gifts = withGifts\(worldWithImpacts\.household, filedHoldings\.gifts, \{ date: normalizeString\(nextGame\.gameDate\), people: /);
  // (and the period's end, for the studies it finishes: HazePURPLEx's save, 2026-12-13)
  assert.match(gameplay, /skipCharacterBlock\(world\.character, \{ fortune: fortuneOf\(world, normalizeString\(game\?\.country\)\), player: leaderName, date: normalizeString\(game\?\.gameDate\), to: /);
});

// HazePURPLEx, 2026-12-09: "Do 7 and 8": his worth in all on the Wealth tab, and what the Advisor dresses him in.
test("his worth in all, and what the story dresses him in is what he is seen wearing", async () => {
  const { readCharacterLines, applyCharacterOps, normalizeCharacter, netWorthOf, characterSheetText, presenceCharacterBlock, advisorCharacterBlock, characterUpdatesRule } = await import("./character.js");
  let c = normalizeCharacter({
    businesses: [{ name: "Rose Media", value: 10e6, stake: 50 }, { name: "Old Co", value: 5e6, status: "sold" }],
    possessions: [{ name: "Silk suit", category: "Wardrobe", value: 5000 }, { name: "Black cards", quantity: 10, value: 100 }, { name: "Rolex", value: 40000, wearing: true }],
  });
  assert.deepEqual(netWorthOf(c, 1000000), { fortune: 1000000, cash: 0, businesses: 5000000, accounts: 0, possessions: 46000, total: 6046000 });
  assert.equal(netWorthOf(c, null).total, 5046000);
  assert.match(characterSheetText(c, { secrets: true, fortune: 1000000 }), /Worth in all: 6\.05m \(bank 1m, cash 0, businesses 5m, possessions 46k\)\./);
  const run = (line, options = {}) => {
    const done = applyCharacterOps(c, readCharacterLines(line), { date: "2016-01-02", ...options });
    c = done.character;
    return done.notes;
  };
  const worn = () => c.possessions.filter((item) => item.wearing).map((item) => item.name);
  assert.deepEqual(run("[CHARACTER] item wear | name: Silk suit"), ["wearing Silk suit"]);
  assert.deepEqual(run("[CHARACTER] item take off | name: Rolex"), ["took off Rolex"]);
  assert.deepEqual(worn(), ["Silk suit"]);
  assert.match(presenceCharacterBlock(c), /Wearing: Silk suit/);
  assert.deepEqual(run("[CHARACTER] item unwear | Silk suit"), ["took off Silk suit"]);
  assert.deepEqual(run("[CHARACTER] item puts on | name: Rolex"), ["wearing Rolex"]);
  // Only what he owns, and nothing is made: told instead.
  assert.deepEqual(run("[CHARACTER] item wear | name: Crown"), ["Crown: not in his possessions, so not worn"]);
  assert.deepEqual(run("[CHARACTER] item give | name: Crown | to: Mia"), ["Crown: not in his possessions, so nothing was taken off"]);
  assert.equal(c.possessions.length, 3);
  // A time skip may dress him too, never in a secret thing.
  c = normalizeCharacter({ possessions: [{ name: "Mask", secret: true }, { name: "Cloak" }] });
  assert.deepEqual(run("[CHARACTER] item wear | name: Mask", { public: true }), []);
  assert.deepEqual(run("[CHARACTER] item wear | name: Cloak", { public: true }), ["wearing Cloak"]);
  assert.match(advisorCharacterBlock(c), /item wear \| name: <it> and comes off with item unwear/);
  assert.match(characterUpdatesRule("Zandar"), /item wear \| name: <it>, and item unwear/);
});

test("a black card given as an item is the black card the household keeps, named as the line named it", async () => {
  const { readCharacterLines, applyCharacterOps, normalizeCharacter, withCardsHandedOut } = await import("./character.js");
  const { normalizeHousehold, withGifts, blackCardHolders, cardsHandedOut } = await import("./household.js");
  const done = applyCharacterOps(normalizeCharacter({ possessions: [{ name: "Black cards", quantity: 10 }] }), readCharacterLines("[CHARACTER] item give | name: Black card | to: Jess"), { date: "2016-01-02" });
  assert.equal(done.character.possessions[0].quantity, 9);
  assert.deepEqual(done.gifts.map((gift) => [gift.item, gift.quantity]), [["Black card", 1]]);
  // A birthday card is a gift like any other.
  assert.deepEqual(blackCardHolders(withGifts(normalizeHousehold({ lovers: [{ name: "Ana" }] }), [{ item: "Birthday card", to: "Ana" }]).household), []);
  const before = normalizeHousehold({ lovers: [{ name: "Jess" }] });
  const after = withGifts(before, done.gifts, { date: "2016-01-02" }).household;
  assert.deepEqual(blackCardHolders(after).map((contact) => contact.name), ["Jess"]);
  assert.equal(after.chronicle.at(-1).text, "He gave Jess Black card.");
  // householdFiling reads the records' cards before the gifts: this one is not taken off his sheet again.
  assert.equal(withCardsHandedOut(done.character, cardsHandedOut(before, before)).taken, 0);
});

test("a business with no income set is named to the time skip, which sets one", async () => {
  const { skipCharacterBlock, characterUpdatesRule, normalizeCharacter } = await import("./character.js");
  const character = normalizeCharacter({ businesses: [
    { name: "Zandarian Talent Group", kind: "recruitment agency", value: "60m", income: 0, status: "running" },
    { name: "Rose Media", kind: "media", value: "200m", income: "40m", status: "growing" },
    { name: "Old Mill", income: 0, status: "closed" },
  ] });
  const block = skipCharacterBlock(character, { player: "Zandar" });
  assert.match(block, /No income set yet: Zandarian Talent Group\. Write a characterUpdates line for each giving its income a year/);
  assert.doesNotMatch(block.split("No income set yet")[1], /Rose Media|Old Mill/);
  assert.doesNotMatch(skipCharacterBlock(normalizeCharacter({ businesses: [{ name: "Rose Media", income: "40m" }] }), { player: "Zandar" }), /No income set yet/);
  assert.match(characterUpdatesRule("Zandar"), /A business's income \(a year\) is yours to set and change/);
});

test("a power's description holds a scenario's long one (1,500 characters)", async () => {
  const { normalizeCharacter, POWER_DOES_MOST } = await import("./character.js");
  const long = "a ".repeat(700).trim();
  assert.equal(POWER_DOES_MOST, 1500);
  assert.equal(normalizeCharacter({ powers: [{ name: "Long", does: long }] }).powers[0].does, long);
});

// Review, 2026-12-10: the fixes to the sheet's lines.
test("amounts, stakes and incomes as the Advisor writes them", () => {
  for (const [said, value] of [["40m a year", 40e6], ["$2.5M/yr", 2.5e6], ["750,000 USD", 750000], ["about 3m", 3e6], ["2.5 million dollars", 2.5e6], ["12,5", 12.5], ["1,000", 1000]]) assert.equal(parseAmount(said), value, said);
  let filed = fileCharacterReply(world({ businesses: [{ name: "Rose Media" }] }), "[CHARACTER] business update | name: Rose Media | income a year: 40m a year | stake: 51% (controlling)", { player: P });
  let biz = normalizeCharacter(filed.world.character).businesses[0];
  assert.deepEqual([biz.income, biz.stake, biz.incomeSet], [40e6, 51, true]);
  assert.equal(normalizeCharacter({ businesses: [{ name: "A", stake: "majority" }, { name: "B", stake: "51 percent" }] }).businesses.map((b) => b.stake).join(), "51,51");
  // Unreadable: what the sheet had stays, it is said, and the income is still asked for.
  filed = fileCharacterReply(world({ businesses: [{ name: "Rose Media", stake: 60 }] }), "[CHARACTER] business update | name: Rose Media | income: plenty | stake: minority", { player: P });
  assert.equal(filed.changed, false);
  assert.equal(filed.notes.length, 2);
  biz = normalizeCharacter(filed.world.character).businesses[0];
  assert.deepEqual([biz.stake, biz.incomeSet], [60, false]);
});

test("a sale pays into Fortune, an unknown change with a price buys nothing, and a stack bought onto grows", () => {
  const sheet = { possessions: [{ name: "Rolex Daytona", value: 40000 }, { name: "Champagne", quantity: 6 }], businesses: [{ name: "Rose Media" }] };
  let filed = fileCharacterReply(world(sheet), "[CHARACTER] item sell | name: Rolex | price: 700000\n[CHARACTER] business sold | name: Rose Media | price: 2m", { player: P, date: "2016-01-01" });
  assert.equal(fortuneOf(filed.world, P), 3700000);
  assert.deepEqual(normalizeCharacter(filed.world.character).possessions.map((item) => item.name), ["Champagne"]);
  assert.equal(normalizeCharacter(filed.world.character).businesses.length, 0);
  filed = fileCharacterReply(world(sheet), "[CHARACTER] item auction | name: Rolex Daytona | price: 5", { player: P });
  assert.equal(fortuneOf(filed.world, P), 1000000);
  assert.match(filed.notes[0], /"auction" is not a change/);
  filed = fileCharacterReply(world(sheet), "[CHARACTER] item add | name: Champagne | quantity: 4 | price: 400", { player: P });
  assert.equal(normalizeCharacter(filed.world.character).possessions[1].quantity, 10);
  // Bought past what he had: kept, and said.
  filed = fileCharacterReply(world({}, 100), "[CHARACTER] item buy | name: Car | price: 500", { player: P });
  assert.equal(fortuneOf(filed.world, P), -400);
  assert.ok(filed.notes.some((note) => /Fortune below zero/.test(note)));
});

test("a body or health line stops at any tagged line, and names are found by their words", () => {
  const reply = "He is tired.\n[CHARACTER] health set\nWorn out and sore.\n- [CIRCLE] update | name: Storm | deed: x\n1. [SCHEDULE] away | date: 2016-01-02";
  assert.equal(readCharacterLines(reply)[0].fields.condition, "Worn out and sore.");
  assert.equal(withoutCharacterLines(reply), "He is tired.\n- [CIRCLE] update | name: Storm | deed: x\n1. [SCHEDULE] away | date: 2016-01-02");
  // A condition given on the line takes nothing after it.
  assert.equal(withoutCharacterLines("[CHARACTER] health set | tired\nThe rest of the story."), "The rest of the story.");
  assert.equal(readCharacterLines("[CHARACTER] health set | tired\nThe rest.")[0].fields.condition, "tired");
  let c = normalizeCharacter({ possessions: [{ name: "Rolex Daytona" }], health: { injuries: [{ what: "cracked rib" }] } });
  c = applyCharacterOps(c, readCharacterLines("[CHARACTER] item give | name: Rolex | to: Mia\n[CHARACTER] injury heal | what: rib"), {}).character;
  assert.deepEqual([c.possessions.length, c.health.injuries.length], [0, 0]);
  const hurt = applyCharacterOps({}, readCharacterLines("[CHARACTER] injury add | what: cut | heals: in six weeks"), { date: "2016-01-01" }).character;
  assert.equal(hurt.health.injuries[0].heals, "2016-02-12");
  // A time skip's rows, bulleted, numbered or bold.
  const filed = fileCharacterReply(world({}), ["- item add | name: Hat", "1. item add | name: Cap", "**item add** | name: Coat"], { player: P, public: true });
  assert.deepEqual(normalizeCharacter(filed.world.character).possessions.map((item) => item.name), ["Hat", "Cap", "Coat"]);
});

test("only cards given, and the card item handed out from, count as taken", async () => {
  const { cardsTakenIn, characterUpdatesRule } = await import("./character.js");
  const lines = "[CHARACTER] item give | name: Black card | to: Mia\n[CHARACTER] item lose | name: Black card\n[CHARACTER] item give | name: Gold card | to: Jo";
  assert.equal(cardsTakenIn(lines, { possessions: [{ name: "Black cards", quantity: 10 }, { name: "Gold card" }] }), 1);
  assert.equal(cardsTakenIn(lines, {}), 0);
  assert.equal(cardsTakenIn(lines), 2);
  assert.match(characterUpdatesRule("Zandar"), /^\[His Record Lines \(characterUpdates\)\]/);
  assert.match(characterUpdatesRule("Zandar"), /empty only when no line applies/);
});

test("a possession's upkeep is paid from his Fortune as time passes, never past what he has", async () => {
  const { settleCharacterPeriod, fileCharacterReply } = await import("./character.js");
  const person = { stats: [{ key: "fortune", label: "Fortune", kind: "currency" }], values: { fortune: 10000 } };
  const character = { possessions: [{ name: "Flat in Leeds", category: "Properties", upkeep: 12000 }], businesses: [{ name: "Bar", income: 36500, stake: 100 }] };
  const done = settleCharacterPeriod({ person, character }, "Me", "2016-01-02", "2016-02-01");
  assert.equal(done.income, 3000);
  assert.ok(Math.abs(done.upkeep - 986.3) < 0.01);
  assert.equal(done.world.person.values.fortune, Math.round(10000 + 3000 - 986.3));
  const broke = settleCharacterPeriod({ person: { ...person, values: { fortune: 100 } }, character: { possessions: character.possessions } }, "Me", "2016-01-02", "2017-01-01");
  assert.equal(broke.upkeep, 100);
  assert.ok(broke.unpaid > 11000);
  assert.equal(broke.world.person.values.fortune, 0);
  const filed = fileCharacterReply({ person, character: {} }, "[CHARACTER] item add | name: Flat in Leeds | category: Properties | rent: 9,600 a year", { player: "Me", date: "2016-01-01" });
  assert.equal(filed.world.character.possessions[0].upkeep, 9600);
});

test("his secret identities are kept by his lines, seen only by him and the Advisor, never made by a time skip", async () => {
  const { applyCharacterOps, readCharacterLines, advisorCharacterBlock, normalizeCharacter } = await import("./character.js");
  const ops = readCharacterLines("[CHARACTER] identity add | name: John Hale | cover: a Canadian insurance assessor | known by: JAX | exposure: low\n[CHARACTER] identity update | name: John Hale | status: blown");
  const done = applyCharacterOps({}, ops, { date: "2016-02-01" });
  assert.deepEqual(done.character.identities.map(({ name, cover, knownBy, exposure, status }) => ({ name, cover, knownBy, exposure, status })),
    [{ name: "John Hale", cover: "a Canadian insurance assessor", knownBy: "JAX", exposure: "low", status: "burned" }]);
  assert.match(advisorCharacterBlock(done.character), /Secret identities: John Hale \(burned, exposure low, fame 0, bank 0, cash 0\)/);
  assert.equal(applyCharacterOps({}, ops, { public: true }).character.identities.length, 0);
  assert.equal(normalizeCharacter({ identities: [{ name: "X", status: "retired" }] }).identities[0].status, "dormant");
});

// "wealth gets added to stats but not" the Character panel (HazePURPLEx, 2026-12-11): a person keeps his Fortune on
// his own record, and the panel read only his country's sheet, so it showed none.
test("the Character panel reads his Fortune as the game charges it, from his own record", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  const panel = read("../Game/GameUI/character.jsx");
  assert.match(panel, /fortuneOf\(\{ character: stored, person, countryStats: stats \}, game\.country\)/);
  assert.doesNotMatch(panel, /customStats\?\.\[sheet\.settings\.fortuneStat\]/);
  assert.match(read("../Game/GameUI/recordChanges.jsx"), /world\.person\.stats\.some\(\(stat\) => stat\?\.key === key\)/);
  const world = { character: {}, person: { stats: [{ key: "fortune", label: "Fortune", kind: "currency" }], values: { fortune: 5000 } }, countryStats: {} };
  assert.equal(fortuneOf(world, "Zandar"), 5000);
});

test("his date of birth: filed from a date or an age, aged by the game date, told to the Advisor", async () => {
  const { ageOn, applyCharacterOps, bornFrom, bornText, nextBirthday, readCharacterLines, advisorCharacterBlock, presenceCharacterBlock, normalizeCharacter: normal } = await import("./character.js");
  assert.equal(bornFrom("1989-03-03", "2016-01-01"), "1989-03-03");
  assert.equal(bornFrom("3 March 1989", "2016-01-01"), "1989-03-03");
  assert.equal(bornFrom("03/03/1989", "2016-01-01"), "1989-03-03");
  assert.equal(ageOn(bornFrom("27", "2016-01-01"), "2016-01-01"), 27);
  assert.equal(ageOn(bornFrom("age: 27", "2016-01-01"), "2016-01-01"), 27);
  assert.equal(bornFrom("old enough", "2016-01-01"), "");
  assert.equal(ageOn("1989-03-03", "2016-03-02"), 26);
  assert.equal(ageOn("1989-03-03", "2016-03-03"), 27);
  assert.deepEqual(nextBirthday("1989-03-03", "2016-01-01"), { date: "2016-03-03", turns: 27 });
  assert.match(bornText("1989-03-03", "2016-01-01"), /He is 26 \(twenty-six\) years old \(born 3 March 1989\), and stays twenty-six until his next birthday, 3 March 2016: never write him as any other age\./);
  // A day of the month near his age is said to be one (HazePURPLEx, 2026-12-18: "18, born 19 March 1997" read as 19).
  assert.match(bornText("1997-03-19", "2016-01-24"), /He is 18 \(eighteen\) years old \(born 19 March 1997\), and stays eighteen until his next birthday, 19 March 2016: never write him as any other age\. The 19 in those dates is the day of the month, never his age\./);
  assert.doesNotMatch(bornText("1989-03-03", "2016-01-01"), /day of the month/);
  assert.doesNotMatch(bornText("1989-03-03", "2016-01-01"), /27/, "no other age named");

  // An age makes a date only while he has none; a date always stands.
  let { character } = applyCharacterOps({}, readCharacterLines("[CHARACTER] born set | age: 27"), { date: "2016-01-01" });
  const first = character.born;
  assert.equal(ageOn(first, "2016-01-01"), 27);
  ({ character } = applyCharacterOps(character, readCharacterLines("[CHARACTER] born set | age: 28"), { date: "2016-01-01" }));
  assert.equal(character.born, first);
  ({ character } = applyCharacterOps(character, readCharacterLines("[CHARACTER] dob set | 1990-06-15"), { date: "2016-01-01" }));
  assert.equal(character.born, "1990-06-15");
  // A time skip never changes it.
  ({ character } = applyCharacterOps(character, readCharacterLines("[CHARACTER] born set | 1970-01-01"), { date: "2016-01-01", public: true }));
  assert.equal(character.born, "1990-06-15");

  const told = advisorCharacterBlock(character, { player: "Zandar", date: "2017-01-01" });
  assert.match(told, /He is 26 \(twenty-six\) years old \(born 15 June 1990\)/);
  assert.doesNotMatch(told, /not on the sheet yet/);
  assert.match(advisorCharacterBlock(normal({}), { player: "Zandar" }), /born set \| date: YYYY-MM-DD/);
  assert.match(presenceCharacterBlock(character, { date: "2017-01-01" }), /Age: 26/);
});

test("his studies and jobs: filed by lines, a working job's wages paid each period, told to the Advisor and the skip", async () => {
  const { applyCharacterOps, readCharacterLines, settleCharacterPeriod, wagesFor, yearlyPay, advisorCharacterBlock, skipCharacterBlock, normalizeCharacter: normal } = await import("./character.js");
  let { character } = applyCharacterOps({}, readCharacterLines([
    "[CHARACTER] study add | university: University of Manchester | kind: university | course: Law | year: 1 | started: 2016-09-19 | ends: 2019-06-30",
    "[CHARACTER] job add | employer: The Crown | role: barman | salary: 18,250 | hours: Saturdays | started: 2016-01-01",
  ].join("\n")), { date: "2016-01-01" });
  assert.equal(character.studies[0].name, "University of Manchester");
  assert.equal(character.studies[0].subject, "Law");
  assert.equal(character.studies[0].status, "attending");
  assert.equal(character.jobs[0].pay, 18250);
  assert.equal(character.jobs[0].role, "barman");
  assert.equal(yearlyPay(character), 18250);
  // Ten days of wages: 18,250 a year is 50 a day.
  assert.deepEqual(wagesFor(character, "2016-01-01", "2016-01-11").amount, 500);
  // A job started part way through the period is paid from its start.
  const later = applyCharacterOps(character, readCharacterLines("[CHARACTER] job add | employer: Night shop | pay: 3650 | started: 2016-01-06"), { date: "2016-01-01" }).character;
  assert.equal(wagesFor(later, "2016-01-01", "2016-01-11").jobs.find((job) => job.name === "Night shop").amount, 50);
  // Fired: status updated, no more wages.
  ({ character } = applyCharacterOps(character, readCharacterLines("[CHARACTER] job update | name: The Crown | status: fired"), { date: "2016-02-01" }));
  assert.equal(character.jobs[0].status, "fired");
  assert.equal(wagesFor(character, "2016-02-01", "2016-03-01").amount, 0);

  // Paid into a person's Fortune with a ledger line.
  const world = {
    person: { stats: [{ key: "fortune", label: "Fortune", kind: "currency" }], values: { fortune: 1000 } },
    character: normal({ jobs: [{ name: "The Crown", pay: 36500, status: "working" }] }),
  };
  const settled = settleCharacterPeriod(world, "Zandar", "2016-01-22", "2016-02-01");
  assert.equal(settled.world.person.values.fortune, 2000);
  assert.match(settled.world.character.ledger.at(-1).text, /Wages from The Crown, 10 days/);

  const told = advisorCharacterBlock(normal({ studies: [{ name: "UCL", kind: "university", subject: "History", year: "2", status: "attending" }], jobs: [{ name: "Tesco", role: "cashier", pay: 15000 }] }), { player: "Zandar" });
  assert.match(told, /Studies: UCL \(university, History, 2\), attending/);
  assert.match(told, /Jobs: cashier at Tesco, working, pay 15k a year/);
  assert.match(told, /job \(name: the employer/);
  const skip = skipCharacterBlock(normal({ jobs: [{ name: "Tesco", pay: 15000 }] }), { player: "Zandar" });
  assert.match(skip, /never pay them/);
});

// "I want to create a secret identity that actually works like one" (HazePURPLEx, 2026-12-12).
test("an identity keeps a look, a voice, fame, its own money and the people who know it", async () => {
  const { identityHoldings } = await import("./character.js");
  const c = normalizeCharacter({ identities: [{ name: "Nightshade", look: "dark coat", voice: "Belfast accent", fame: "35", fortune: 1200, people: "Rook: wary" }] });
  const i = c.identities[0];
  assert.equal(i.look, "dark coat");
  assert.equal(i.voice, "Belfast accent");
  assert.equal(i.fame, 35);
  assert.equal(i.fortune, 1200);
  assert.equal(i.people, "Rook: wary");
  assert.deepEqual(identityHoldings(c, i).businesses, []);
});

test("he becomes an identity and drops it, and the Advisor is told who everyone sees", async () => {
  const { wornIdentity, wearingBlock } = await import("./character.js");
  let c = normalizeCharacter({ identities: [{ name: "Nightshade", look: "dark coat" }, { name: "Old Name", status: "burned" }] });
  c = applyCharacterOps(c, readCharacterLines("[CHARACTER] identity become | name: Nightshade")).character;
  assert.equal(wornIdentity(c)?.name, "Nightshade");
  assert.match(wearingBlock(c), /Everyone he meets sees and hears Nightshade/);
  assert.match(advisorCharacterBlock(c), /\[He Is Nightshade Right Now\]/);
  const burned = applyCharacterOps(c, readCharacterLines("[CHARACTER] identity become | name: Old Name"));
  assert.equal(wornIdentity(burned.character)?.name, "Nightshade", "a burned one cannot be worn");
  c = applyCharacterOps(c, readCharacterLines("[CHARACTER] identity drop")).character;
  assert.equal(wornIdentity(c), null);
  assert.equal(wearingBlock(c), "");
});

test("an identity's money: from his Fortune, back to it, and earned on its own", () => {
  const start = world({ identities: [{ name: "Nightshade" }] }, 100000);
  let done = fileCharacterReply(start, "[CHARACTER] identity money | name: Nightshade | amount: 30000 | from: him", { player: P, date: "2016-01-10" });
  assert.equal(fortuneOf(done.world, P), 70000);
  assert.equal(normalizeCharacter(done.world.character).identities[0].fortune, 30000);
  done = fileCharacterReply(done.world, "[CHARACTER] identity money | name: Nightshade | amount: 5000 | from: a club owner", { player: P, date: "2016-01-11" });
  assert.equal(fortuneOf(done.world, P), 70000, "earned by the identity: his Fortune untouched");
  assert.equal(normalizeCharacter(done.world.character).identities[0].fortune, 35000);
  done = fileCharacterReply(done.world, "[CHARACTER] identity money | name: Nightshade | amount: 50000 | to: him", { player: P, date: "2016-01-12" });
  assert.equal(fortuneOf(done.world, P), 105000, "never more out than it held");
  assert.equal(normalizeCharacter(done.world.character).identities[0].fortune, 0);
});

test("what an identity holds is paid from its account, earns into it, and never shows as his", () => {
  const start = world({ identities: [{ name: "Nightshade", fortune: 500000 }] }, 100000);
  let done = fileCharacterReply(start, "[CHARACTER] business add | name: Velvet Club | value: 400000 | income: 365000 | price: 400000 | held by: Nightshade", { player: P, date: "2016-01-01" });
  let c = normalizeCharacter(done.world.character);
  assert.equal(fortuneOf(done.world, P), 100000, "bought from its account, not his");
  assert.equal(c.identities[0].fortune, 100000);
  assert.equal(yearlyIncome(c), 0, "its income is not his");
  assert.doesNotMatch(characterSheetText(c), /Velvet Club/, "the world never sees it as his");
  assert.match(characterSheetText(c, { secrets: true }), /Velvet Club.*\[held by Nightshade\]/);
  done = { world: settleCharacterPeriod(done.world, P, "2016-01-01", "2016-01-11").world };
  c = normalizeCharacter(done.world.character);
  assert.equal(c.identities[0].fortune, 110000, "ten days of its income into its account");
  assert.equal(fortuneOf(done.world, P), 100000);
});

test("a time skip sees an identity only as its own person, and may move only its fame and earnings", async () => {
  const { skipIdentitiesBlock } = await import("./character.js");
  const c = normalizeCharacter({ identities: [{ name: "Nightshade", fame: 20, cover: "SECRET COVER" }, { name: "Unknown", fame: 0 }] });
  const block = skipIdentitiesBlock(c);
  assert.match(block, /Nightshade: fame 20\/100/);
  assert.doesNotMatch(block, /SECRET COVER|Unknown/);
  assert.doesNotMatch(skipCharacterBlock(c, { player: "Zed" }), /Nightshade/);
  const done = applyCharacterOps(c, readCharacterLines("[CHARACTER] identity update | name: Nightshade | fame: 40 | cover: changed\n[CHARACTER] identity become | name: Nightshade\n[CHARACTER] identity add | name: Fresh"), { public: true });
  const after = done.character;
  assert.equal(after.identities[0].fame, 40);
  assert.equal(after.identities[0].cover, "SECRET COVER");
  assert.equal(after.wearing, "");
  assert.equal(after.identities.length, 2);
});

// HazePURPLEx's save, 2026-12-13: a degree and its courses ending in June still "attending" in October.
test("a study is finished by the game once its end date has passed, and the skip is told", async () => {
  const { settleCharacterPeriod, skipCharacterBlock, studiesEnding } = await import("./character.js");
  const world = { character: { studies: [
    { name: "University of Oxford", kind: "university", ends: "2016-06-25", status: "attending" },
    { name: "Ethics", kind: "course", ends: "2016-06-10", status: "attending" },
    { name: "Night school", kind: "course", ends: "2017-06-10", status: "attending" },
    { name: "Old course", kind: "course", ends: "2015-06-10", status: "dropped out" },
  ] } };
  assert.deepEqual(studiesEnding(world.character, "2016-06-30").map((study) => study.name), ["University of Oxford", "Ethics"]);
  const block = skipCharacterBlock(world.character, { player: "Zandar", date: "2016-06-01", to: "2016-06-30" });
  assert.match(block, /end by the end of this period \(some may have ended already\): University of Oxford, ending 2016-06-25; Ethics \(a course\), ending 2016-06-10/);
  assert.match(block, /study update \| name: <it> \| status: finished \| notes: <the result/);
  assert.doesNotMatch(skipCharacterBlock(world.character, { player: "Zandar", date: "2016-01-01", to: "2016-02-01" }), /end by the end of this period/);
  const settled = settleCharacterPeriod(world, "Zandar", "2016-06-01", "2016-06-30");
  assert.deepEqual(settled.finished, ["University of Oxford", "Ethics"]);
  assert.deepEqual(settled.world.character.studies.map((study) => study.status), ["finished", "finished", "attending", "dropped out"]);
});

// HazePURPLEx's save, 2026-12-13: nine months of a student's life cost him nothing; nothing regular was ever set.
test("regular money: paid and charged on the payday, over the days each ran, never past what he has", async () => {
  const { applyCharacterOps, readCharacterLines, regularFor, settleCharacterPeriod, characterSheetText, advisorCharacterBlock, skipCharacterBlock, NO_REGULAR_MONEY } = await import("./character.js");
  const ops = readCharacterLines([
    "[CHARACTER] regular add | name: Student loan | kind: income | amount: 1,200 | every: term",
    "[CHARACTER] regular add | name: Rent | kind: cost | amount: 500 | every: monthly | until: 2016-06-30",
    "[CHARACTER] regular add | name: Living costs | amount: 300 | every: a month",
  ].join("\n"));
  const { character } = applyCharacterOps({}, ops, { date: "2016-01-01" });
  assert.deepEqual(character.regular.map(({ name, kind, amount, every }) => `${name} ${kind} ${amount}/${every}`), ["Student loan income 1200/term", "Rent cost 500/month", "Living costs cost 300/month"]);
  // A year: three terms in, twelve months of living costs out; rent only to the end of June (181 days).
  const year = regularFor(character, "2016-01-01", "2016-12-31");
  assert.equal(Math.round(year.in), 3600);
  assert.equal(year.lines.find((line) => line.name === "Rent").days, 181);
  const person = { stats: [{ key: "fortune", label: "Fortune", kind: "number" }], values: { fortune: 1000 } };
  const settled = settleCharacterPeriod({ character, person }, "Zandar", "2016-01-02", "2016-02-01");
  const month = (sum) => Math.round((sum * 12 * 30) / 365 * 100) / 100;
  // (his Fortune is kept in whole pounds)
  assert.equal(settled.world.person.values.fortune, Math.round(1000 + (1200 * 3 * 30) / 365 - month(500) - month(300)));
  assert.deepEqual(settled.world.character.ledger.map((line) => line.text), ["Student loan, 30 days", "Rent, 30 days", "Living costs, 30 days"]);
  // Never past what he has: a month of costs on 10 leaves him at 0, and says so.
  const poor = settleCharacterPeriod({ character: { regular: [{ name: "Rent", kind: "cost", amount: 500 }] }, person: { ...person, values: { fortune: 10 } } }, "Zandar", "2016-01-02", "2016-02-01");
  assert.equal(poor.world.person.values.fortune, 0);
  assert.match(poor.world.character.ledger[0].text, /not all of it: the money ran out/);
  // Told to the AI; and asked for while there is none.
  assert.match(characterSheetText(character, { secrets: true }), /Regular money \(the game pays and charges it every time skip\): Student loan: \+1\.2k a term; Rent: -500 a month, until 2016-06-30; Living costs: -300 a month/);
  assert.ok(advisorCharacterBlock({ born: "1997-03-19" }).includes(NO_REGULAR_MONEY));
  assert.ok(!advisorCharacterBlock(character).includes(NO_REGULAR_MONEY));
  assert.match(skipCharacterBlock({ jobs: [{ name: "Bar", status: "working" }] }, { player: "Zandar" }), /a characterUpdates line: regular add \| name: <it>/);
});

test("a power the Advisor's story names is recorded as used, with no line written for it", () => {
  const world = { character: { powers: [{ name: "Regeneration Protocol", does: "heals", secret: true }, { name: "The Living Library", does: "reads" }, { name: "Teleportation", does: "moves" }, { name: "Energy Shield", does: "stops force" }] } };
  const reply = "[1 January 2016 | Chelsea]\n\nMy body takes the alcohol steadily, Regeneration Protocol burning it off.\n\n1. Warlord: Teleportation home.\n[CHARACTER] power use | name: The Living Library | note: read 90 pages";
  const done = fileCharacterReply(world, reply, { date: "2016-01-01" });
  const used = Object.fromEntries(done.world.character.powers.map((power) => [power.name, power.uses.length]));
  assert.deepEqual(used, { "Regeneration Protocol": 1, "The Living Library": 1, Teleportation: 0, "Energy Shield": 0 });
  assert.match(done.world.character.powers[0].uses[0].note, /burning it off/);
  // A list of his powers is not a use of any of them.
  const listed = fileCharacterReply(world, "JAX lists them: Regeneration Protocol, Living Library, Teleportation and Energy Shield.", { date: "2016-01-01" });
  assert.equal(listed.changed, false);
  // A time skip's lines are its own: no prose to read.
  assert.equal(fileCharacterReply(world, ["power use | name: Regeneration Protocol | note: a cut healed overnight"], { date: "2016-01-05", public: true }).world.character.powers[0].uses.length, 1);
});

test("a time skip sees his secret powers, one a line by their level, and a line never sets a power's effects", () => {
  const character = { powers: [
    { name: "Gemini Engine", level: "Always on", does: "two minds", secret: true, effects: "stress rises ×0.5" },
    { name: "Teleportation", level: "The First Ring: active", does: "moves him", secret: true },
  ] };
  const skip = skipCharacterBlock(character, { player: "Zandar", date: "2016-01-01" });
  assert.match(skip, /Powers \(Always on\):\n- Gemini Engine: two minds; the game applies: stress rises ×0\.5/);
  assert.match(skip, /Powers \(The First Ring: active\):\n- Teleportation: moves him/);
  assert.match(skip, /never appear in the news/);
  assert.match(advisorCharacterBlock(character, { player: "Zandar" }), /- Teleportation: moves him \[secret\]/);
  const changed = applyCharacterOps(character, readCharacterLines("[CHARACTER] power update | name: Gemini Engine | effects: learning ×10 | notes: settled"), { date: "2016-01-01" }).character;
  assert.equal(changed.powers[0].effects, "stress rises ×0.5");
  assert.equal(changed.powers[0].notes, "settled");
});

test("a sheet's line too long for its box is cut at a word, never mid-word", () => {
  const c = normalizeCharacter({ jobs: [{ name: "Nadia Whitlock's studio", hours: "evenings — filming Tue (after class) and Sat evening sessions; mornings kept for lectures and tutorials at Balliol, and the gym with Katya on alternate days, weather permitting, which it rarely does in Oxford" }] });
  const hours = c.jobs[0].hours;
  assert.ok(hours.length <= 160);
  assert.match(hours, /^evenings — filming Tue/);
  assert.ok(/(Balliol|days|permitting)$/.test(hours), hours);
});

test("a business he founds is setting up and earns nothing until the story opens it; one bought, or money work, runs at once", () => {
  const c = applyCharacterOps(emptyCharacter(), readCharacterLines([
    "[CHARACTER] business add | name: Clem's Cafe | kind: café | income: 40000",
    "[CHARACTER] business add | name: The Bear | kind: pub | price: 250000 | income: 60000",
    "[CHARACTER] business add | name: JAX Markets | kind: trading | income: 120000",
    "[CHARACTER] business add | name: Night Club | kind: club | status: opening soon | income: 90000",
  ].join("\n")), { date: "2016-01-08" }).character;
  assert.deepEqual(c.businesses.map((business) => [business.name, business.status]), [["Clem's Cafe", "setting up"], ["The Bear", "running"], ["JAX Markets", "running"], ["Night Club", "setting up"]]);
  assert.equal(yearlyIncome(c), 180000);
  // The skip is told which are not open yet, and opens them.
  assert.match(skipCharacterBlock(c, { player: "Zandar" }), /Setting up, not open yet \(earning nothing\): Clem's Cafe; Night Club/);
  const opened = applyCharacterOps(c, readCharacterLines("business update | name: Clem's Cafe | status: running".replace(/^/, "[CHARACTER] ")), { date: "2016-02-01" }).character;
  assert.equal(yearlyIncome(opened), 220000);
});

test("a plan or routine that names one of his identities is played as that identity in the time skip, never as him", async () => {
  const { skipIdentitiesBlock } = await import("./character.js");
  const c = { identities: [{ name: "Nightshade", status: "active", cover: "a masked vigilante" }, { name: "Max Vane", status: "dormant" }] };
  const block = skipIdentitiesBlock(c, {
    plans: [{ date: "2016-01-15", part: "night", what: "Patrol Hackney as Nightshade", where: "Hackney" }, { date: "2016-01-16", what: "Dinner with Clem" }, { date: "2016-01-17", what: "Drinks at the Nightshaded bar" }, { date: "2016-01-18", what: "Nightshade at the docks", status: "missed" }],
    routines: [{ what: "Nightshade: rooftop watch", every: "Fri", active: true }, { what: "Max Vane meetings", every: "Mon" }],
  });
  assert.match(block, /Done as them this period, by his plans: Nightshade \(2016-01-15 night: Patrol Hackney as Nightshade \(Hackney\); Fri: Nightshade: rooftop watch\)\./);
  assert.match(block, /never as him/);
  assert.doesNotMatch(block, /Nightshaded|docks|Max Vane meetings/);
  // No plan naming one, and nothing else known of it: nothing told.
  assert.equal(skipIdentitiesBlock({ identities: [{ name: "Nightshade", status: "active" }] }, { plans: [{ date: "2016-01-15", what: "Gym" }] }), "");
});

test("money spent or earned with nothing bought or sold moves his Fortune with a ledger line; an identity's comes from its own account", async () => {
  const { applyCharacterOps, readCharacterLines, fileCharacterReply } = await import("./character.js");
  const done = applyCharacterOps({ identities: [{ name: "Max Vane", fortune: 100 }] }, readCharacterLines([
    "[CHARACTER] spend | amount: 9.40 | on: two pints at the Fox and Feather",
    "[CHARACTER] earn | amount: 5k | from: a bet on Leicester",
    "[CHARACTER] spent | amount: £12 | on: a taxi home",
    "[CHARACTER] spend | on: nothing said",
    "[CHARACTER] spend | amount: 30 | on: a balaclava | held by: Max Vane",
  ].join("\n")), { date: "2016-01-02" });
  assert.equal(done.delta, 4978.6);
  assert.deepEqual(done.character.ledger.map((line) => [line.text, line.amount]), [["Spent on two pints at the Fox and Feather", -9.4], ["Earned from a bet on Leicester", 5000], ["Spent on a taxi home", -12], ["Max Vane: Spent on a balaclava, 30", 0]]);
  assert.equal(done.character.identities[0].fortune, 70);
  assert.ok(done.warnings.some((note) => /no amount/.test(note)));
  // Filed from a reply, his Fortune moves and the lines leave what is shown.
  const filed = fileCharacterReply(world({}, 3000), "I get a pint.\n[CHARACTER] spend | amount: 4.70 | on: a pint", { player: P, date: "2016-01-01" });
  assert.equal(fortuneOf(filed.world, P), 2995.3);
  assert.equal(filed.reply.trim(), "I get a pint.");
});

test("cash: a wallet apart from his bank, filled from the bank, by cash work and cash businesses, and never below nothing", async () => {
  const { applyCharacterOps, readCharacterLines, withMoneyIn, settleCharacterPeriod, normalizeCharacter, netWorthOf, yearlyIncome, yearlyCashIncome } = await import("./character.js");
  const run = (c, text) => applyCharacterOps(c, readCharacterLines(text), { date: "2016-01-05" });
  // Start: set only while he has none.
  let done = run({}, "[CHARACTER] cash set | amount: 60");
  assert.equal(done.character.cash, 60);
  assert.ok(run(done.character, "[CHARACTER] cash set | amount: 9000").warnings.some((note) => /never set/.test(note)));
  // From the bank and back, a pint in cash, cash work, a watch past what he has (the rest by card), a mugging.
  done = run(done.character, [
    "[CHARACTER] cash withdraw | amount: 100",
    "[CHARACTER] spend | amount: 9 | on: two pints | with: cash",
    "[CHARACTER] earn | amount: 300 | from: a cash job | in: cash",
    "[CHARACTER] spend | amount: 1000 | on: a watch | with: cash",
    "[CHARACTER] cash lose | amount: 50 | how: mugged",
  ].join("\n"));
  assert.equal(done.character.cash, 0);
  assert.equal(done.delta, -100 - 549);
  assert.ok(done.warnings.some((note) => /none on you to lose/.test(note)));
  // The bank's statement is what moved the bank; cash lines carry their own amount.
  assert.deepEqual(done.character.ledger.filter((line) => !line.cash).map((line) => [line.text, line.amount]), [["Cash withdrawn", -100], ["Spent on a watch (the rest by card)", -549]]);
  assert.deepEqual(done.character.ledger.filter((line) => line.cash).map((line) => line.cash), [60, 100, -9, 300, -451]);
  done = run({ cash: 200 }, "[CHARACTER] cash deposit | amount: 150");
  assert.deepEqual([done.character.cash, done.delta], [50, 150]);
  // Turf and cash businesses pay the wallet, never the bank.
  const world = { character: { businesses: [{ name: "The Corner", kind: "dealing", income: 36500, cash: true }, { name: "Shop", income: 3650 }] } };
  const c = normalizeCharacter(world.character);
  assert.deepEqual([yearlyIncome(c), yearlyCashIncome(c)], [3650, 36500]);
  const settled = settleCharacterPeriod(world, "Zandar", "2016-01-22", "2016-02-01");
  assert.equal(normalizeCharacter(settled.world.character).cash, 1000);
  const paid = withMoneyIn({ character: {} }, "Zandar", { amount: 400, text: "Turf: Mare Street", date: "2016-01-11", cash: true });
  assert.deepEqual([normalizeCharacter(paid.world.character).cash, paid.cash], [400, true]);
  assert.equal(netWorthOf({ cash: 400 }, 1000).total, 1400);
});

test("while he wears an identity, what he buys, spends and earns is its own unless a line says it is his", async () => {
  const { applyCharacterOps, readCharacterLines } = await import("./character.js");
  const c = { wearing: "identity-1", identities: [{ id: "identity-1", name: "Max Vane", fortune: 500, cash: 0 }] };
  const done = applyCharacterOps(c, readCharacterLines([
    "[CHARACTER] item add | name: Black suit | category: Wardrobe | price: 200",
    "[CHARACTER] earn | amount: 900 | from: a robbery | in: cash",
    "[CHARACTER] spend | amount: 5 | on: a coffee | held by: him",
  ].join("\n")), { date: "2016-01-05" });
  const vane = done.character.identities[0];
  assert.deepEqual([vane.fortune, vane.cash, done.delta], [300, 900, -5]);
  assert.deepEqual(done.character.possessions.map((item) => [item.name, item.heldBy]), [["Black suit", "Max Vane"]]);
});

// Homes and property (runtime/property.js; HazePURPLEx, 2026-12-15, "How can we improve buildings and ownership of
// homes?"): the home he lives in, prices that move, letting, mortgages, company-held property and work done on it.
test("a home bought with a mortgage, let, grown and sold: his Fortune moves by the deposit, the payments, the rent and the equity", async () => {
  const { fileCharacterReply, settleCharacterPeriod, normalizeCharacter, yearlyMoney, netWorthOf } = await import("./character.js");
  const world = (character, fortune) => ({ character, schedule: { settings: { home: "Hackney" } }, person: { stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 0 }], values: { fortune } } });
  let w = fileCharacterReply(world({ settings: { propertyGrowth: 5 } }, 200000), "[CHARACTER] item add | name: Islington flat | category: Properties | location: Islington | value: 600000 | price: 120000 | mortgage: 480000 | interest: 3 | term: 25 | home: yes", { player: "Z", date: "2016-01-01" }).world;
  let flat = normalizeCharacter(w.character).possessions[0];
  assert.equal(w.person.values.fortune, 80000, "only the deposit is paid");
  assert.deepEqual([flat.boughtFor, flat.owed, flat.payment, flat.home], [600000, 480000, 2276.21, true]);
  assert.equal(w.schedule.settings.home, "Islington", "his Schedule's home follows the home he lives in");
  w = fileCharacterReply(w, "[CHARACTER] item update | name: Islington flat | let: 9125 | tenant: Sam", { player: "Z", date: "2016-01-01" }).world;
  assert.deepEqual(yearlyMoney(w.character), { in: 9125, out: 27314.52 + 2737.5, tax: 2737.5 }); // (with its rent's income tax, 30%, 2026-12-16)
  const settled = settleCharacterPeriod(w, "Z", "2017-01-01", "2018-01-01");
  flat = normalizeCharacter(settled.world.character).possessions[0];
  // (The tax of eleven of its twelve paydays is paid in it; the last month's follows with settleTaxes. His Fortune is kept in whole pounds.)
  assert.ok(Math.abs(settled.world.person.values.fortune - (80000 + 9125 - 27314.52 - (0.3 * 9125 * 334) / 365)) < 5, "a year: rent in, payments out, tax on the rent");
  assert.equal(flat.value, 630000, "5% a year");
  assert.ok(flat.owed > 466000 && flat.owed < 468000, `paid down: ${flat.owed}`);
  assert.equal(netWorthOf(settled.world.character, 0).possessions, Math.round((630000 - flat.owed) * 100) / 100, "worth less what is owed");
  const sold = fileCharacterReply(settled.world, "[CHARACTER] item remove | name: Islington flat | price: 640000", { player: "Z", date: "2018-01-01" });
  assert.equal(sold.world.person.values.fortune, Math.round(settled.world.person.values.fortune + 640000 - flat.owed), "the mortgage paid off first");
});

test("a mortgage he cannot pay falls into arrears, told to the Advisor; one paid to the end is cleared", async () => {
  const { fileCharacterReply, settleCharacterPeriod, normalizeCharacter, characterSheetText } = await import("./character.js");
  const world = (fortune) => ({ character: {}, person: { stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 0 }], values: { fortune } } });
  let w = fileCharacterReply(world(30000), "[CHARACTER] item add | name: Flat | category: Properties | value: 300000 | price: 30000 | owed: 270000 | rate: 3 | years: 25", { player: "Z", date: "2016-01-01" }).world;
  const short = settleCharacterPeriod(w, "Z", "2016-01-01", "2016-04-01");
  assert.equal(Math.round(normalizeCharacter(short.world.character).possessions[0].arrears * 10) / 10, 3);
  // Day by day it is the same: his years run down, and he falls behind.
  let day = w;
  for (let at = 0; at < 91; at += 1) day = settleCharacterPeriod(day, "Z", new Date(Date.UTC(2016, 0, 1 + at)).toISOString().slice(0, 10), new Date(Date.UTC(2016, 0, 2 + at)).toISOString().slice(0, 10)).world;
  const [one, many] = [short.world, day].map((it) => normalizeCharacter(it.character).possessions[0]);
  assert.ok(Math.abs(one.arrears - many.arrears) < 0.1 && Math.abs(one.years - many.years) < 0.01 && Math.abs(one.owed - many.owed) < 20, JSON.stringify([one, many]));
  assert.ok(short.unpaid > 3800);
  assert.match(characterSheetText(short.world.character), /Behind on the mortgage of Flat: 3 months unpaid/);
  w = fileCharacterReply(world(100000), "[CHARACTER] item add | name: Shed | category: Properties | value: 20000 | price: 10000 | owed: 1000 | rate: 0 | years: 0.25", { player: "Z", date: "2016-01-01" }).world;
  const paid = settleCharacterPeriod(w, "Z", "2016-01-01", "2016-07-01");
  const shed = normalizeCharacter(paid.world.character).possessions[0];
  assert.equal(shed.owed, undefined, "paid off: the mortgage is gone");
});

test("a property held by his company is paid for, kept and let through its account; one home at a time; work done adds to it", async () => {
  const { fileCharacterReply, settleCharacterPeriod, normalizeCharacter, withProjectOnProperty } = await import("./character.js");
  const company = { name: "Halden Holdings Ltd", account: true, bank: 500000, status: "running", stake: 100 };
  let w = { character: { businesses: [company] }, person: { stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 0 }], values: { fortune: 1000 } } };
  w = fileCharacterReply(w, "[CHARACTER] item add | name: Shoreditch office | category: Properties | value: 400000 | price: 400000 | held by: Halden Holdings Ltd | upkeep: 3650 | let: 36500", { player: "Z", date: "2016-01-01" }).world;
  assert.equal(w.person.values.fortune, 1000, "his own money untouched");
  assert.equal(normalizeCharacter(w.character).businesses[0].bank, 100000);
  const year = settleCharacterPeriod(w, "Z", "2017-01-01", "2017-01-11");
  assert.equal(normalizeCharacter(year.world.character).businesses[0].bank, 100000 + 1000 - 100, "rent in, upkeep out, ten days");
  assert.equal(year.world.person.values.fortune, 1000);
  let c = normalizeCharacter({ possessions: [{ name: "Room", category: "Properties", home: true }, { name: "Mayfair flat", category: "Properties", value: 2000000 }] });
  c = fileCharacterReply({ character: c }, "[CHARACTER] item update | name: Mayfair flat | home: yes | residents: Mia", { player: "Z", date: "2016-02-01" }).world.character;
  assert.deepEqual(normalizeCharacter(c).possessions.map((item) => [item.name, Boolean(item.home)]), [["Room", false], ["Mayfair flat", true]]);
  const done = withProjectOnProperty(c, { name: "Panic room at the Mayfair flat", spent: 80000 });
  assert.deepEqual(normalizeCharacter(done.character).possessions[1].features, ["Panic room at the Mayfair flat"]);
  assert.equal(normalizeCharacter(done.character).possessions[1].value, 2080000);
  assert.equal(withProjectOnProperty(done.character, { name: "Panic room at the Mayfair flat", spent: 80000 }).note, "", "once");
});

test("work done on a property adds to what earlier work added, by a line or by his own hand", async () => {
  const { fileCharacterReply, normalizeCharacter, advisorCharacterBlock: block } = await import("./character.js");
  let c = normalizeCharacter({ possessions: [{ name: "Hackney flat", category: "Properties", value: 400000, features: ["A gym"] }] });
  c = fileCharacterReply({ character: c }, "[CHARACTER] item update | name: Hackney flat | value: 440000 | features: A new kitchen", { player: "Z", date: "2016-03-01" }).world.character;
  assert.deepEqual(normalizeCharacter(c).possessions[0].features, ["A gym", "A new kitchen"]);
  assert.equal(normalizeCharacter(c).possessions[0].value, 440000);
  c = fileCharacterReply({ character: c }, "[CHARACTER] item update | name: Hackney flat | features: A new kitchen", { player: "Z", date: "2016-03-02" }).world.character;
  assert.deepEqual(normalizeCharacter(c).possessions[0].features, ["A gym", "A new kitchen"], "said twice, kept once");
  assert.match(block(c), /features: <what the work added>, which the game adds to the list/, "the Advisor is told");
});

test("a property saved from the Properties tab: its mortgage worked out again when it changes, one home, the Schedule's home following", async () => {
  const { normalizeCharacter, withPropertyEdit, withHomeFollowed, livingHomeOf } = await import("./character.js");
  const { normalizeSchedule } = await import("./schedule.js");
  const before = normalizeCharacter({ possessions: [
    { name: "Room", category: "Properties", location: "Hackney", home: true },
    { name: "Islington house", category: "Properties", location: "Islington", value: 900000, owed: 600000, rate: 4, years: 25 },
  ] });
  const house = before.possessions[1];
  assert.ok(house.payment > 3000 && house.payment < 3300, `${house.payment}`);
  // Untouched mortgage, a new note: the payment stands.
  const noted = withPropertyEdit(before, { ...house, notes: "Three floors" }, house);
  assert.equal(noted.possessions[1].payment, house.payment);
  // Half paid off: the payment is worked out again; and it is made his home.
  const after = withPropertyEdit(before, { ...house, owed: "300000", home: true }, house);
  assert.ok(after.possessions[1].payment < house.payment / 1.9);
  assert.deepEqual(after.possessions.map((item) => Boolean(item.home)), [false, true]);
  assert.equal(livingHomeOf(after).name, "Islington house");
  const world = withHomeFollowed({ schedule: normalizeSchedule({ home: "Hackney" }) }, before, after);
  assert.equal(normalizeSchedule(world.schedule).settings.home, "Islington");
  // Mortgage cleared by hand: nothing owed is kept.
  const cleared = withPropertyEdit(after, { ...after.possessions[1], owed: "" }, after.possessions[1]);
  assert.equal(cleared.possessions[1].owed, undefined);
  assert.equal(cleared.possessions[1].payment, undefined);
});

test("one thing told as money spent and as a purchase with its price is paid for once (BUGS.md B-35)", () => {
  const file = (lines) => fileCharacterReply(world({}, 30000), lines.map((line) => `[CHARACTER] ${line}`).join("\n"), { player: P, date: "2016-01-01" });
  const left = (lines) => fortuneOf(file(lines).world, P);
  const spent = "spend | amount: 20000 | on: a Mini hatchback", bought = "item add | name: Mini hatchback | category: Vehicles | price: 20000";
  const once = file([spent, bought]);
  assert.equal(fortuneOf(once.world, P), 10000);
  assert.deepEqual(once.world.character.possessions.map(({ name }) => name), ["Mini hatchback"]);
  assert.equal(once.world.character.ledger.length, 1);
  assert.equal(left([bought, spent]), 10000);
  // Two things, another sum, another payer or no price: each is paid as written.
  assert.equal(left([bought, "spend | amount: 20000 | on: the deposit on a flat"]), -10000);
  assert.equal(left([bought, "spend | amount: 500 | on: Mini hatchback"]), 9500);
  assert.equal(left([spent, "item add | name: Mini hatchback | category: Vehicles"]), 10000);
  // Two bought and paid for, two told: both paid once each.
  assert.equal(left(["spend | amount: 5000 | on: Watch", "item add | name: Watch | price: 5000", "spend | amount: 5000 | on: Ring", "item add | name: Ring | price: 5000"]), 20000);
  // "The Mini" is the Mini Cooper; and however the spend line says it was cash, his cash pays.
  assert.equal(left(["spend | amount: 20000 | on: the Mini", "item add | name: Mini Cooper | category: Vehicles | price: 20000"]), 10000);
  const cash = file(["cash withdraw | amount: 5000", "spend | amount: 5000 | on: Watch | method: cash", "item add | name: Watch | price: 5000"]);
  assert.equal(fortuneOf(cash.world, P), 25000);
  assert.equal(cash.world.character.cash, 0);
});

test("the year of his course goes up on the day he began it, once a year and never twice", async () => {
  const { settleCharacterPeriod } = await import("./character.js");
  const law = { name: "University of Manchester", kind: "university", subject: "Law", year: "1", started: "2016-09-19", ends: "2019-06-30", status: "attending" };
  const yearAfter = (study, from, to) => settleCharacterPeriod({ character: { studies: [study] } }, "Zandar", from, to).world.character.studies[0].year;
  assert.equal(yearAfter(law, "2016-09-01", "2017-09-18"), "1");
  assert.equal(yearAfter(law, "2017-09-18", "2017-09-19"), "2");
  assert.equal(yearAfter({ ...law, year: "2" }, "2017-10-01", "2018-09-01"), "2", "nothing between");
  assert.equal(yearAfter({ ...law, year: "2" }, "2017-09-01", "2017-10-01"), "2", "the story had said so in June");
  assert.equal(yearAfter(law, "2016-10-01", "2018-10-01"), "3", "a skip of two years");
  assert.equal(yearAfter(law, "2018-09-01", "2018-10-01"), "2", "a year at a time, where he was left behind");
  assert.equal(yearAfter({ ...law, kind: "school", year: "9", started: "2011-09-05" }, "2016-09-01", "2016-10-01"), "9");
  assert.equal(yearAfter({ ...law, year: "Masters" }, "2017-09-01", "2017-10-01"), "Masters");
  assert.equal(yearAfter({ ...law, status: "dropped out" }, "2017-09-01", "2017-10-01"), "1");
  assert.equal(settleCharacterPeriod({ character: { studies: [law] } }, "Zandar", "2019-06-01", "2019-07-01").world.character.studies[0].status, "finished");
});

test("what the bank can't pay of his bills comes out of the cash on him; the bank pays first (B-129)", async () => {
  const { settleCharacterPeriod } = await import("./character.js");
  const world = (fortune, cash, more = {}) => ({ character: { cash, regular: [{ name: "Rent", kind: "cost", amount: 365 / 12 }], ...more }, person: { stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 0 }], values: { fortune } } });
  const month = (w) => settleCharacterPeriod(w, "Zandar", "2016-01-02", "2016-02-01"), of = (done) => [done.world.person.values.fortune, done.world.character.cash, done.unpaid];
  assert.deepEqual(of(month(world(0, 42099))), [0, 42069, 0]);
  const some = month(world(10, 100)); assert.deepEqual(of(some), [0, 80, 0]);
  const paidIn = some.world.character.ledger.find((line) => line.cash); assert.deepEqual([paidIn.amount, paidIn.cash], [20, -20]);
  assert.ok(!some.world.character.ledger.some((line) => /money ran out/.test(line.text)));
  assert.deepEqual(of(month(world(500, 100))), [470, 100, 0], "a bank that can pay leaves his cash alone");
  assert.deepEqual(of(month(world(10, 5))), [0, 0, 15], "with neither, the rest is unpaid as before");
  assert.deepEqual(of(month(world(0, 0, { businesses: [{ name: "Stall", status: "active", stake: 100, income: 365, cash: true }] }))), [0, 0, 0], "this month's cash takings count");
});

test("what was in a home he gave up comes with him (B-177)", async () => {
  const { fileCharacterReply } = await import("./character.js");
  const at = (location, more = {}) => ({ name: more.name || location, category: "Gear", location, ...more });
  const w = { character: { possessions: [{ name: "Rented room in a shared house in Hackney", category: "Properties", location: "London", home: true }, { name: "Flat in Camden", category: "Properties", location: "London" },
    at("His room in Hackney", { name: "Laptop" }), at("London", { name: "Van" }), at("A lock-up in Hackney", { name: "Bike" }), at("Flat in Camden", { name: "Sofa" }), { name: "Phone", category: "Gear", carried: true }] } };
  const where = (world) => Object.fromEntries(world.character.possessions.map((item) => [item.name, item.location]));
  const moved = fileCharacterReply(w, "[CHARACTER] item update | name: Flat in Camden | home: yes\n[CHARACTER] item remove | name: Rented room in a shared house in Hackney", { player: "p", date: "2016-03-04" }).world;
  assert.deepEqual([where(moved).Laptop, where(moved).Van, where(moved).Bike, where(moved).Sofa], ["", "London", "A lock-up in Hackney", "Flat in Camden"]);
  // Kept as well as the new one: what is in it stays there.
  const both = fileCharacterReply(w, "[CHARACTER] item update | name: Flat in Camden | home: yes", { player: "p", date: "2016-03-04" }).world; assert.equal(where(both).Laptop, "His room in Hackney");
});

// Played, 2026-12-27: £100,000 put into an identity's account left his Fortune with no line in his bank, and "this month" on You counted it as still his.
test("money between him and an identity has a line in his bank, as with a company", () => {
  const start = { character: { identities: [{ name: "Nightshade", fortune: 50 }] }, countryStats: { "Rowan Marsh": { customStats: { fortune: 1000 } } } };
  const options = { player: "Rowan Marsh", date: "2016-01-02" };
  const told = (world) => normalizeCharacter(world.character).ledger.filter((line) => line.amount).map((line) => [line.text, line.amount]);
  const put = fileCharacterReply(start, "[CHARACTER] identity money | name: Nightshade | amount: 400 | from: him", options).world;
  assert.deepEqual(told(put), [["Into Nightshade", -400]]);
  const back = fileCharacterReply(put, "[CHARACTER] identity money | name: Nightshade | amount: 450 | to: him", options).world;
  assert.deepEqual(told(back), [["Into Nightshade", -400], ["From Nightshade", 450]]);
  assert.equal(fortuneOf(back, "Rowan Marsh"), 1050);
  // What it earned itself is its own, and never on his.
  assert.deepEqual(told(fileCharacterReply(start, "[CHARACTER] identity money | name: Nightshade | amount: 70 | from: a client", options).world), []);
});

test("a life without a business of its own is told nothing of business income, rather than none", () => {
  assert.doesNotMatch(characterSheetText(normalizeCharacter({ cash: 5 }), { fortune: 100 }), /business income/);
  assert.match(characterSheetText(normalizeCharacter({ businesses: [{ name: "Rose Media", income: 5e6 }] }), { fortune: 100 }), /cash on him: 0; business income 5m a year; living costs/);
});

test("a job written with its name and its employer is that role there, in either order", () => {
  for (const line of ["job add | name: Tutor | employer: Birkbeck | pay: 12000", "job add | employer: Birkbeck | name: Tutor | pay: 12000"]) {
    const [op] = readCharacterLines(`[CHARACTER] ${line}`);
    assert.deepEqual([op.fields.name, op.fields.role], ["Birkbeck", "Tutor"], line);
  }
  const [plain] = readCharacterLines("[CHARACTER] job add | name: Birkbeck | employer: Birkbeck | role: Tutor");
  assert.deepEqual([plain.fields.name, plain.fields.role], ["Birkbeck", "Tutor"]);
});

test("his money's lines are read newest day first, and within a day the last written first", () => {
  const lines = [["2016-02-15", "rent"], ["2016-02-21", "groceries"], ["2016-02-15", "shop, a week"], ["2016-02-21", "tax"], ["", "undated"]].map(([date, text]) => ({ date, text }));
  assert.deepEqual(newestFirst(lines.slice(0, 4)).map((one) => one.text), ["tax", "groceries", "shop, a week", "rent"]);
  assert.equal(newestFirst(lines).length, 5); assert.deepEqual(newestFirst(undefined), []);
});
