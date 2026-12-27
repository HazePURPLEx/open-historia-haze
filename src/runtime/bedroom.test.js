// Run the tests: node --test src/runtime/bedroom.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ADULTS_ONLY, bedroomBlock, everydayVoicesBlock, keepsBedroom, normalizeBedroom, withBedroomCard, withBedroomText, withoutBedroomCard, favoursOf, whereOf } from "./bedroom.js";
import { advisorHouseholdBlock, herRecordBlock, keeperBlock, keepsHousehold, normalizeHousehold } from "./household.js";
import { withRecordChange } from "./recordChanges.js";

// "a sex tab where we can put sex rules and how sex works", "where u can remind advisor who talks with you"
// (HazePURPLEx, 2026-12-10). The texts here stand for the player's own.
const BEDROOM = {
  rules: "RULE TEXT\n\n1. first rule",
  scenes: "SCENE TEXT",
  voices: [
    { name: "Voice A", is: "his inner voice", hears: "only him", when: "always", lines: "two a reply", sounds: "loud", everywhere: true },
    { name: "Voice B", is: "her side", when: "sex", sounds: "teasing" },
  ],
  practices: [{ name: "Practice One", does: "DESCRIPTION", counts: "one" }, { name: "Practice Two" }],
};

test("the Bedroom keeps the player's text as written, its paragraphs too", () => {
  const b = normalizeBedroom(BEDROOM);
  assert.equal(b.rules, "RULE TEXT\n\n1. first rule");
  assert.deepEqual(b.voices.map((voice) => [voice.name, voice.when, voice.everywhere]), [["Voice A", "always", true], ["Voice B", "sex", false]]);
  assert.deepEqual(normalizeBedroom(b), b, "the same every read");
  assert.equal(keepsBedroom({}), false);
  assert.equal(keepsBedroom(BEDROOM), true);
  assert.equal(normalizeBedroom({ voices: [{ name: "X", when: "in bed" }] }).voices[0].when, "sex");
});

test("the tab's edits", () => {
  let b = withBedroomText({}, "rules", "R");
  b = withBedroomCard(b, "voices", { name: "Voice A", when: "always" });
  const id = b.voices[0].id;
  b = withBedroomCard(b, "voices", { id, name: "Voice A", when: "woman" });
  assert.equal(b.voices.length, 1);
  assert.equal(b.voices[0].when, "woman");
  b = withBedroomCard(b, "practices", { name: "P" });
  assert.equal(withoutBedroomCard(b, "voices", id).voices.length, 0);
  assert.equal(withBedroomText(b, "nonsense", "x").rules, "R");
});

test("who is told what: the Advisor all, a woman her side, the keeper the rules and practices", () => {
  const advisor = bedroomBlock(BEDROOM, { for: "advisor" });
  for (const text of ["RULE TEXT", "SCENE TEXT", "Voice A", "Voice B", "Practice One: DESCRIPTION", "counted in the log as \"one\"", ADULTS_ONLY]) assert.ok(advisor.includes(text), text);
  const keeper = bedroomBlock(BEDROOM, { for: "keeper" });
  assert.ok(keeper.includes("RULE TEXT") && keeper.includes("Practice Two") && keeper.includes("Count a night in the log by these names"));
  assert.ok(!keeper.includes("SCENE TEXT") && !keeper.includes("Voice A"));
  assert.match(bedroomBlock(BEDROOM, { for: "her" }), /she is always free to say no/);
  assert.equal(bedroomBlock({}), "");
  // His other chats hear only the voices marked to be heard everywhere.
  const everyday = everydayVoicesBlock(BEDROOM, { leader: "Zandar" });
  assert.ok(everyday.includes("Voice A") && !everyday.includes("Voice B") && everyday.includes(ADULTS_ONLY));
  assert.equal(everydayVoicesBlock({ voices: [{ name: "B" }] }), "");
});

test("in the household: kept, told to the Advisor, a woman, the log's keeper; never a woman under 18 or his child", () => {
  const h = normalizeHousehold({
    bedroom: BEDROOM,
    brides: [{ name: "Mia", age: "24" }, { name: "Tess", age: "17" }],
    children: [{ name: "Lily", mother: "Mia" }],
    lovers: [{ name: "Lily" }],
    settings: { logKeeper: "Scarlet" },
  });
  assert.equal(keepsHousehold({ household: { bedroom: BEDROOM } }), true);
  assert.match(advisorHouseholdBlock(h), /\[The Bedroom: His Own Rules for Sex/);
  const hers = herRecordBlock(h, "Mia", { leader: "Zandar" });
  assert.match(hers, /\[The Bedroom: Zandar's Own Rules for Sex[\s\S]*RULE TEXT[\s\S]*Practice One/);
  // The scenes are the Advisor's to play, and the voices only he hears.
  assert.doesNotMatch(hers, /SCENE TEXT|Voice A/);
  assert.doesNotMatch(herRecordBlock(h, "Tess", { leader: "Zandar" }), /Bedroom/);
  assert.doesNotMatch(herRecordBlock(h, "Lily", { leader: "Zandar" }), /Bedroom/);
  assert.match(keeperBlock(h, "Scarlet"), /Practice One/);
  // A scenario's household keeps its Bedroom (server/scenarioRecords.js keeps all but the log and chronicle).
});

test("its changes are told in the history of changes", () => {
  const world = { household: {} };
  const changed = withRecordChange(world, { ...world, household: { bedroom: BEDROOM } }, { id: "x", source: "You (Household)" });
  const notes = changed.recordChanges.at(-1).notes;
  for (const note of ["Bedroom: rules changed", "Bedroom: how scenes are played changed", "Bedroom: + voice Voice A", "Bedroom: + practice Practice One"]) assert.ok(notes.includes(note), notes.join("; "));
});

test("wired in: his other chats hear the everyday voices, the tab is in the Household panel", () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  assert.match(read("../Game/AI/main.jsx"), /everydayVoicesBlock\(worldData\?\.household\?\.bedroom/);
  assert.match(read("../Game/AI/gameplay.js"), /everydayVoicesBlock\(bundle\.world\?\.household\?\.bedroom/);
  assert.match(read("../Game/GameUI/people/model.js"), /\["bedroom", "The bedroom"\]/);
});

test("a scenario that retires its log's keeper: one keeper keeps all of it, and [NIGHT LOG] files as [FOR SCARLET] did", async () => {
  const { keeperRole, readReports } = await import("./household.js");
  const h = normalizeHousehold({ settings: { recordsKeeper: "Velvet", logKeeper: "Velvet" }, bedroom: BEDROOM, lovers: [{ name: "Mia" }], brides: [{ name: "Ava" }] });
  assert.equal(keeperRole("Velvet", h), "both");
  const block = keeperBlock(h, "Velvet");
  for (const text of ["Ava", "Mia", "The Advisor's night reports", "Secret children's suspicion", "RULE TEXT"]) assert.ok(block.includes(text), text);
  assert.equal(keeperRole("Scarlet", h), "");
  // The order's channel lives by the Bedroom's rules too.
  assert.match(keeperBlock(normalizeHousehold({ bedroom: BEDROOM, order: [{ name: "Ava", rank: "Bud" }] }), "The Order of the Rose"), /RULE TEXT/);
  const report = (tag) => readReports(`[${tag}]\n2016-02-01 | Rosehaven\nMia: lover | single | first night\nActs: vaginal 1, she came 2`, { date: "2016-02-01" });
  assert.ok(report("NIGHT LOG").some((op) => op.kind === "night"));
  assert.deepEqual(report("NIGHT LOG"), report("FOR SCARLET"));
  const filing = readFileSync(new URL("../Game/AI/householdFiling.js", import.meta.url), "utf8");
  assert.match(filing, /FOR SCARLET\|NIGHT LOG\|NIGHT REPORT/);
  assert.match(readFileSync(new URL("./household.js", import.meta.url), "utf8"), /FOR SCARLET\|NIGHT LOG\|NIGHT REPORT\|FOR VELVET/);
});

test("the voices' roll call: every card by when it speaks, the cards the whole list, and last in the Advisor's prompt", async () => {
  const { voicesRollCall } = await import("./bedroom.js");
  const call = voicesRollCall({ voices: [...BEDROOM.voices, { name: "A clown", when: "always" }, { name: "Lefty", when: "woman" }] });
  assert.match(call, /In EVERY reply, each of these speaks at least once[^.]*: Voice A, A clown\./);
  assert.match(call, /Whenever a woman is in the scene, also: Lefty\./);
  assert.match(call, /In sex scenes, also: Voice B\./);
  assert.match(call, /where any other rule names fewer regular voices, the cards win/);
  assert.equal(voicesRollCall({}), "");
  assert.ok(bedroomBlock(BEDROOM).includes("[His Voices]"));
  assert.match(readFileSync(new URL("../Game/AI/main.jsx", import.meta.url), "utf8"), /circleDirective, venturesDirective, governmentDirective, rulesNow, todayLast, unfinishedLast, filingLast, powersLast, dealsDirective, settledLast, voicesLast\]/);
});

test("outside a sex scene the Advisor is sent the Bedroom without the scenes and the sex-only voices", async () => {
  const { sceneUnderWay } = await import("./bedroom.js");
  assert.equal(sceneUnderWay({ question: "SEX > Mia" }), true);
  assert.equal(sceneUnderWay({ question: "auto > Mia, Ava" }), true);
  assert.equal(sceneUnderWay({ question: "REPORT" }), true);
  assert.equal(sceneUnderWay({ question: "2", lastReply: "…she gasps.\n[Her: 2 | Him: 1]\n1. Lefty: …" }), true);
  assert.equal(sceneUnderWay({ question: "2", lastReply: "[Mia: 2 | Ava: 1 | Him: 3]" }), true);
  assert.equal(sceneUnderWay({ question: "Call Jax", lastReply: "[Friday 1 January 2016 | Rosehaven, New Republica]\nThe dome glows." }), false);
  const outside = bedroomBlock(BEDROOM, { scene: false });
  assert.ok(outside.includes("RULE TEXT") && outside.includes("Voice A") && outside.includes("[His Voices]"));
  assert.ok(!outside.includes("SCENE TEXT") && !outside.includes("- Voice B:"));
  assert.match(outside, /are sent once one starts \(SEX > or AUTO >, or a reply ending on its tally line\)/);
  // A scene begun without SEX > stops where it begins, on a tally with nothing counted, never played through
  // (HazePURPLEx, 2026-12-13); that tally makes the next message a scene's, with the full rules.
  assert.match(outside, /do not play it: stop at the moment it begins/);
  assert.match(outside, /\[Her: 0 \| Him: 0\]/);
  assert.match(outside, /Never write a scene through, its end or a night report in this reply/);
  assert.equal(sceneUnderWay({ question: "1", lastReply: "She closes the door behind her.\n[Her: 0 | Him: 0]\n1. Warlord: …" }), true);
  assert.ok(bedroomBlock(BEDROOM, { scene: true }).includes("SCENE TEXT"));
  // The other readers are not affected.
  assert.equal(bedroomBlock(BEDROOM, { for: "keeper", scene: false }), bedroomBlock(BEDROOM, { for: "keeper" }));
  const main = readFileSync(new URL("../Game/AI/main.jsx", import.meta.url), "utf8");
  assert.match(main, /const scene = sceneUnderWay\(\{ question: currentQuestion, lastReply \}\);/);
  assert.match(main, /advisorHouseholdBlock\(worldData\?\.household, \{ date: gameData\?\.gameDate \|\| "", scene, call: Boolean\(call\), focus: `\$\{currentQuestion \|\| ""\}\\n\$\{lastReply\}`, circle: worldData\?\.circle, wants: /);
});

// Review, 2026-12-10: the age on any record of hers counts, not a Bride's alone.
test("review: never sent to a girlfriend under 18, nor one whose profile, notes or contact says so", () => {
  const h = normalizeHousehold({
    bedroom: BEDROOM,
    girlfriends: [{ name: "Gia", age: "17" }, { name: "Ola", age: "22", notes: "Her 15-year-old son lives with her" }],
    profiles: [{ name: "Pia", life: "A 16-year-old student" }, { name: "Uma", personality: "aged 17, shy" }],
    contacts: [{ name: "Pia" }, { name: "Uma" }, { name: "Eve", notes: "She is 16 years old" }, { name: "Ida", notes: "28 years old" }],
  });
  for (const name of ["Gia", "Pia", "Uma", "Eve"]) assert.doesNotMatch(herRecordBlock(h, name), /Bedroom/, name);
  for (const name of ["Ola", "Ida"]) assert.match(herRecordBlock(h, name), /Bedroom/, name);
});

test("review: a card is found by its id first, a rename onto another's name is refused, and 'in every reply' is always", async () => {
  const { bedroomCardClash, normalizeBedroom } = await import("./bedroom.js");
  let b = withBedroomCard({}, "voices", { name: "Lefty" });
  b = withBedroomCard(b, "voices", { name: "Dick" });
  const lefty = b.voices.find((voice) => voice.name === "Lefty");
  assert.equal(bedroomCardClash(b, "voices", { ...lefty, name: "dick" }), "Dick");
  assert.deepEqual(withBedroomCard(b, "voices", { ...lefty, name: "Dick" }).voices.map((voice) => voice.name), ["Lefty", "Dick"]);
  assert.deepEqual(withBedroomCard(b, "voices", { ...lefty, name: "Righty" }).voices.map((voice) => voice.name), ["Righty", "Dick"]);
  assert.equal(normalizeBedroom({ voices: [{ name: "X", when: "in every reply" }] }).voices[0].when, "always");
  assert.equal(normalizeBedroom({ voices: [{ name: "X", when: "with a woman" }] }).voices[0].when, "woman");
  assert.match(readFileSync(new URL("../Game/GameUI/bedroom.jsx", import.meta.url), "utf8"), /bedroomCardClash\(bedroom, collection, values\)/);
});

// "His body" as its own section (HazePURPLEx, 2026-12-11): sent with the scenes and to a woman of his, never a keeper.
test("his body goes to the scene screen and to her own chat, never to a keeper, and the Advisor's chat makes none up", () => {
  const bedroom = { rules: "RULE TEXT", scenes: "SCENE TEXT", body: "BODY TEXT" };
  assert.equal(normalizeBedroom(bedroom).body, "BODY TEXT");
  assert.ok(bedroomBlock(bedroom, { for: "advisor", scene: true }).includes("His body:\nBODY TEXT"));
  const outside = bedroomBlock(bedroom, { for: "advisor", scene: false });
  // (It went always while scenes began in the chat: held back then, it was made up. None is played there now, and one
  // line says so: HazePURPLEx, 2026-12-17.)
  assert.ok(!outside.includes("BODY TEXT"));
  assert.match(outside, /never describe or measure it here/);
  assert.ok(bedroomBlock(bedroom, { for: "her" }).includes("BODY TEXT"));
  assert.ok(!bedroomBlock(bedroom, { for: "keeper" }).includes("BODY TEXT"));
  assert.equal(withBedroomText({}, "body", "Edited").body, "Edited");
  assert.equal(keepsBedroom({ body: "only this" }), true);
});

// Review (2026-12-11): what waits for a scene is named in plain words, however many of the parts wait.
test("outside a scene the Advisor is told in one plain sentence what waits for it", () => {
  assert.match(bedroomBlock({ rules: "R", scenes: "S", body: "B" }, { scene: false }), /How a sex scene is played is sent once one starts/);
  assert.match(bedroomBlock({ rules: "R", scenes: "S" }, { scene: false }), /How a sex scene is played is sent once one starts/);
  const notes = withRecordChange({ household: {} }, { household: { bedroom: { body: "new" } } }, { source: "test" });
  assert.ok(JSON.stringify(notes).includes("Bedroom: his body changed"));
});

// Review (2026-12-11): Fate's scenes end each beat on an arousal tracker, not on [Her: N | Him: N].
test("a scene that ends its beats on a percentage tracker is still a scene for its next reply", async () => {
  const { sceneUnderWay } = await import("./bedroom.js");
  assert.equal(sceneUnderWay({ question: "2", lastReply: "She pulls him closer.\n\nHim [######----] 60% | Her [########--] 80%\n\n1. Slow and deep 2. Harder" }), true);
  assert.equal(sceneUnderWay({ question: "1", lastReply: "Sarah [####------] 40% | Kate [######----] 60% | Him [###-------] 30%" }), true);
  assert.equal(sceneUnderWay({ question: "1", lastReply: "Him: 45% | Her: 70%" }), true);
  assert.equal(sceneUnderWay({ question: "what next?", lastReply: "Turnout rose to 60% in his ward. Him and his friends watched it." }), false);
  assert.equal(sceneUnderWay({ question: "what next?", lastReply: "His Fortune is up 12% this month." }), false);
});

// Her nights under the labels, for the Advisor and her own chat (HazePURPLEx, 2026-12-15: totals the model reads, never
// adds up): labelled columns added, orgasms kept, unlabelled and stray columns left out; as counted with no labels.
test("a woman's nights go to the Advisor under the Bedroom's labels", async () => {
  const { countsByLabel } = await import("./bedroom.js");
  const { personLines, personOf } = await import("./household.js");
  const bedroom = { labels: "Oral (him), Sex, Cum inside (anal)", practices: [
    { name: "Cowgirl", label: "Sex" }, { name: "Doggy", label: "Sex" }, { name: "Blowjob", label: "Oral (him)" },
    { name: "Inside her (anal)", counts: "cum inside anal", label: "Cum inside (anal)", finish: true }, { name: "On her back", counts: "cum on her", finish: true }] };
  const counts = { cowgirl: 3, doggy: 2, blowjob: 1, "cum on her": 1, foreplay: 4, orgasm: 5 };
  assert.deepEqual(countsByLabel(bedroom, counts), [["Oral (him)", 1], ["Sex", 5], ["Cum inside (anal)", 0], ["orgasm", 5]]);
  assert.equal(countsByLabel({ practices: bedroom.practices }, counts), null);
  assert.deepEqual(countsByLabel(bedroom, { orgasm: 5, "down her throat": 2 }).slice(3), [["orgasm", 5], ["down her throat", 2]], "her own two, after the labels");
  const household = { bedroom, lovers: [{ name: "Mia Hart", firstNight: "2016-01-02" }], log: { columns: Object.keys(counts), rows: [{ name: "Mia Hart", times: 4, lastNight: "2016-01-09", counts }] } };
  assert.ok(personLines(household, personOf(household, "Mia Hart")).includes("Nights with him: 4 (Oral (him) 1, Sex 5, Cum inside (anal) 0, orgasm 5), the last on 2016-01-09."));
  const plain = { ...household, bedroom: { practices: bedroom.practices } };
  assert.match(personLines(plain, personOf(plain, "Mia Hart")).join("\n"), /Nights with him: 4 \(cowgirl 3, doggy 2, blowjob 1, cum on her 1, foreplay 4, orgasm 5\)/);
});

test("the finish down her throat is known by its exact name, or as he sets it, and is swallowed to the bars", async () => {
  const { isThroat, normalizeBedroom, whereOf } = await import("./bedroom.js");
  const [named, set, other, moved, act] = normalizeBedroom({ practices: [{ name: "Down her throat", counts: "cum swallow", finish: true }, { name: "Deep", finish: true, where: "throat" },
    { name: "On her tongue", counts: "cum swallow", finish: true }, { name: "On her chin", label: "Down her throat", finish: true, where: "elsewhere" }, { name: "Throat first" }] }).practices;
  assert.deepEqual([named, set, other, moved, act].map(isThroat), [true, true, false, false, false]);
  assert.deepEqual([named, set, other].map(whereOf), ["swallowed", "swallowed", "swallowed"]);
});

test("whose bar a practice moves and where a finish goes: his to set, and for the names we know one to start from", () => {
  const b = normalizeBedroom({ practices: [{ name: "Doggy" }, { name: "Cowgirl", favours: "both" }, { name: "Mine", favours: "everyone" }, { name: "Inside her", finish: true }, { name: "Deep", finish: true, where: "inside" }, { name: "Last", finish: true, label: "Swallowed cum" }, { name: "Not one", where: "inside" }] });
  assert.deepEqual(b.practices.slice(0, 3).map(favoursOf), ["him", "both", "both"]);
  assert.deepEqual(b.practices.slice(3, 6).map(whereOf), ["inside", "inside", "swallowed"]);
  assert.deepEqual([b.practices[1].favours, b.practices[2].favours, b.practices[6].where], ["both", undefined, undefined]);
  assert.equal(whereOf(null), "elsewhere");
  assert.deepEqual(normalizeBedroom(b), b);
});
