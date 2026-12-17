import test from "node:test";
import assert from "node:assert/strict";
import { readTiers } from "./ventureTiers.js";
import { devotionAfter } from "./devotion.js";
import { addGameDays } from "./gameDates.js";
import { heatOf, mayTextDirty, withHeat } from "./dirtyTexts.js";
import { normalizePhone, withText } from "./phoneTexts.js";
import { knownWomen, normalizeHousehold, withGifts, withPersonRenamed } from "./household.js";
import { giftedOnCards, withRenamed, withoutFamily } from "./people.js";
import { settleMirrors } from "./mirrors.js";
import { normalizeCharacter } from "./character.js";
import { knownAsText } from "./identityWomen.js";
import { withSceneLeft } from "./sceneHer.js";
import { tallyOf } from "./sexRecords.js";

const DAY = "2016-02-01";
const pairs = (text) => readTiers(text).map((tier) => [tier.name, tier.price]);

test("tiers called Tier 1 and Tier 2 keep their names and prices", () => {
  assert.deepEqual(pairs("Tier 1: £0, Tier 2: £5"), [["Tier 1", 0], ["Tier 2", 5]]);
  assert.deepEqual(pairs("Tier 1 0, Tier 2 5, Tier 3 12"), [["Tier 1", 0], ["Tier 2", 5], ["Tier 3", 12]]);
  assert.deepEqual(pairs("Free, Plus £4.99 a month, Team £1,200 (2%)"), [["Free", 0], ["Plus", 4.99], ["Team", 1200]]);
});

test("a member he ignores drifts the same, however long each skip is", () => {
  const after = (step) => { let devotion = 50; let day = "2016-03-01"; for (let gone = 0; gone < 90; gone += step) { const to = addGameDays(day, step); devotion = devotionAfter(devotion, { seen: "2016-01-01", from: day, to }).devotion; day = to; } return devotion; };
  const month = after(30);
  assert.ok(month < 50);
  for (const step of [1, 3, 9, 45]) assert.equal(after(step), month, `skips of ${step}`);
});

const daisy = { id: "p1", name: "Daisy Holt", stage: "dating", born: "1993-05-01", status: "active" };
const world = (person = {}) => ({ character: { born: "1997-03-19" }, circle: { people: [{ ...daisy, ...person }, { id: "p2", name: "Margaret Hale", stage: "family", status: "active" }] },
  phone: withText(normalizePhone({}), { author: "Daisy Holt" }, { from: "player", text: "Hi", date: DAY }) });

test("an answer that says nothing of her heat does not cool her, and one who has left him does not text that she wants him", () => {
  const warm = withHeat(world(), "Daisy Holt", 30, DAY);
  assert.equal(heatOf(withHeat(warm, "Daisy Holt", 0, DAY), "Daisy Holt", DAY), 30);
  assert.equal(heatOf(withHeat(warm, "Daisy Holt", undefined, DAY), "Daisy Holt", DAY), 30);
  assert.match(mayTextDirty(world(), DAY), /Daisy Holt/);
  assert.equal(mayTextDirty(world({ stage: "ex" }), DAY), "");
  assert.equal(mayTextDirty(world({ standing: "cold" }), DAY), "");
});

test("flowers for his mother do not put her among his women", () => {
  const people = giftedOnCards(world());
  assert.deepEqual(people, ["Daisy Holt"]);
  assert.deepEqual(knownWomen(withGifts({}, [{ item: "Flowers", to: "Margaret Hale" }], { date: DAY, people }).household), []);
  assert.deepEqual(withGifts({}, [{ item: "Flowers", to: "Daisy" }], { date: DAY, people }).household.profiles.map((profile) => profile.name), ["Daisy Holt"]);
});

test("a girlfriend is not fooled for good by a night in disguise; one who met that man is", () => {
  const scene = { with: ["Daisy Holt"], started: DAY, beats: [] };
  const character = (extra = {}) => normalizeCharacter({ identities: [{ id: "i1", name: "Daniel Crane", ...extra }], wearing: "i1" });
  const left = (from) => withSceneLeft({ household: normalizeHousehold({}), ...from }, scene, [], { happened: true }).character.identities[0].women || [];
  assert.deepEqual(left({ ...world(), character: character() }), []);
  assert.equal(left({ ...world(), character: character({ people: "Daisy Holt, Luc Martin" }) }).length, 1);
  assert.equal(left({ ...world({ met: "At a match, as Daniel Crane" }), character: character() }).length, 1);
  assert.equal(left({ character: character() }).length, 1, "a stranger");
  const renamed = withRenamed({ character: character({ women: [{ name: "Daisy Holt", date: DAY, nights: 1 }] }) }, "Daisy Holt", "Daisy Crane");
  assert.match(knownAsText(renamed.character, "Daisy Crane"), /knows him only as Daniel Crane/);
});

test("Sophie asks once and waits a few days; a bet follows a new name; a finish is no position", () => {
  let now = { household: { mirrors: [{ name: "Sophie Sterling", form: "paragon", knows: "yes", craves: "him", fed: "2016-01-01", asks: ["A", "B"] }] }, phone: normalizePhone({}) };
  let day = DAY;
  for (let skip = 0; skip < 5; skip += 1) { const to = addGameDays(day, 1); now = settleMirrors(now, day, to).world; day = to; }
  assert.equal(now.phone.threads[0].messages.length, 1);
  assert.equal(settleMirrors(now, day, addGameDays(day, 7)).world.phone.threads[0].messages.length, 2);
  const bets = normalizeHousehold({ bets: [{ id: "b", name: "Ana Reed", target: 60 }], profiles: [{ name: "Ana Reed" }] });
  assert.equal(withPersonRenamed(bets, "Ana Reed", "Ana Cole").bets[0].name, "Ana Cole");
  assert.equal(tallyOf({ with: ["Ana"], beats: [{ acts: ["Missionary", "On her tits"] }] }, { finishes: ["On her tits"] }).positions.count, 1);
});

test("nobody's mother is on a list of women to pick from", () => {
  assert.deepEqual(withoutFamily(["Margaret Hale", "Daisy Holt", "daisy holt", "Ida Lane", ""], world().circle), ["Daisy Holt", "daisy holt", "Ida Lane"]);
});

test("winning a size bet brings her on further than losing it", async () => {
  const { withBetsFiled } = await import("./sizeBets.js");
  const ease = (won) => withBetsFiled({ bedroom: { body: "Big", inches: 8 }, profiles: [{ name: "Ana", ease: 50 }] }, { id: "s", with: ["Ana"], started: DAY, beats: [{ bet: { step: "offer", name: "Ana", target: 69, his: "a", hers: "b", yes: true } }, { bet: { step: "try", name: "Ana", won } }] }).profiles[0].ease;
  assert.ok(ease(true) > ease(false) && ease(false) > 50);
});

test("one person's time skip does not wait on a second request about world politics", async () => {
  const fs = await import("node:fs");
  const source = fs.readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(source, /if\(!state\.life&&!state\.timelineConsequenceCorrectionAttempted&&/);
  assert.match(source, /life: Boolean\(state\.life\)/);
});
