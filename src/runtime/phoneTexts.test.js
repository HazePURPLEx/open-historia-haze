import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  textThreadLines,
  withTextLeft,
  cardLineOf, latestSceneText, normalizePhone, peopleOfHisLife, peopleOthersKnow, phoneTextsPromptBlock, placesOfHisLife, readTextLines, textChancePerMinute,
  textThreadWith, unreadTexts, withSkipTexts, withText, withTextOften, withTextsRead,
} from "./phoneTexts.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const world = {
  circle: { people: [{ name: "Margaret Hale", group: "friend", title: "Mum", role: "Nurse", notes: "Worries about him" }] },
  household: { girlfriends: [{ name: "Ava Moreno", job: "Barista" }], brides: [], contacts: [{ name: "Ellie Ward", met: "at the gym" }] },
  character: { studies: [{ name: "UCL", subject: "Economics", year: "2", status: "attending" }], jobs: [{ name: "The Crown", role: "Barman", status: "working" }] },
  person: { stats: [] },
};

test("texts are kept per person, read when opened, and counted unread", () => {
  let phone = withText({}, { author: "Margaret Hale", role: "Mum" }, { from: "them", text: "Sunday lunch?", date: "2016-01-01", round: 1 });
  assert.equal(unreadTexts(phone), 1);
  phone = withText(phone, { author: "Margaret Hale" }, { from: "player", text: "Yes!", date: "2016-01-01", round: 1 });
  assert.equal(unreadTexts(phone), 0, "his own text reads the thread");
  phone = withText(phone, { author: "Margaret Hale" }, { from: "them", text: "Lovely", date: "2016-01-01", round: 1 });
  assert.equal(unreadTexts(phone), 1);
  phone = withTextsRead(phone, "Margaret Hale");
  assert.equal(unreadTexts(phone), 0);
  assert.equal(textThreadWith(phone, "margaret hale").messages.length, 3);
  assert.equal(textThreadWith(phone, "margaret hale").role, "Mum");
});

test("who texted him last, newest first", async () => {
  const { lastSenders } = await import("./phoneTexts.js");
  let phone = withText({}, { author: "Mum" }, { from: "them", text: "a", date: "2016-01-01", round: 1 });
  phone = withText(phone, { author: "Ava" }, { from: "them", text: "b", date: "2016-01-03", round: 1 });
  phone = withText(phone, { author: "Dad" }, { from: "player", text: "c", date: "2016-01-04", round: 1 });
  assert.deepEqual(lastSenders(phone), ["Ava", "Mum"]);
});

test("how often people text him first is his to set", () => {
  assert.equal(normalizePhone({}).settings.often, "sometimes");
  assert.equal(textChancePerMinute({}), 1 / 15);
  assert.equal(textChancePerMinute(withTextOften({}, "never")), 0);
  assert.equal(textChancePerMinute(withTextOften({}, "often")), 1 / 8);
  assert.equal(textChancePerMinute(withTextOften({}, "rarely")), 1 / 40);
  assert.equal(withTextOften({}, "whenever").settings.often, "sometimes");
});

test("the people in his life and where he studies and works come from his cards", () => {
  const people = peopleOfHisLife(world);
  assert.deepEqual(people.map((p) => p.name), ["Margaret Hale", "Ava Moreno", "Ellie Ward"]);
  assert.match(cardLineOf(world, "Ava Moreno"), /his girlfriend, Barista/);
  assert.match(cardLineOf(world, "margaret hale"), /Mum.*Worries about him/);
  // With the day given, their age then, where it is known.
  const aged = { circle: { people: [{ id: "p1", name: "Ines Calder", group: "people", role: "Pilot", born: "1990-05-02", status: "active" }, { id: "p2", name: "Otto Finch", group: "people", role: "Cook", status: "active" }] } };
  assert.match(cardLineOf(aged, "Ines Calder", { date: "2023-07-17" }), /^Ines Calder, 33: Pilot/);
  assert.match(cardLineOf(aged, "Ines Calder", { date: "2024-05-03" }), /^Ines Calder, 34: /);
  assert.match(cardLineOf(aged, "Ines Calder"), /^Ines Calder: Pilot/);
  assert.match(cardLineOf(aged, "Otto Finch", { date: "2023-07-17" }), /^Otto Finch: Cook/);
  assert.deepEqual(placesOfHisLife(world), ["studies at UCL (Economics, year 2)", "works at The Crown as Barman"]);
  // A graduate studies nowhere now, and the people who text him are told so (Fate London's mum asked when term starts).
  const graduate = { character: { studies: [
    { name: "Imperial College London", subject: "BSc Mathematics and Computer Science", status: "finished", ends: "2014-06-20" },
    { name: "London School of Economics", subject: "MSc Finance", status: "finished", ends: "2015-08-31" },
  ] } };
  assert.deepEqual(placesOfHisLife(graduate), ["is not a student any more: he finished BSc Mathematics and Computer Science at Imperial College London in 2014 and MSc Finance at London School of Economics in 2015"]);
});

test("a time skip's texts are read from its lines and filed, and the skip is told how to send them", () => {
  const lines = ["item add | name: Watch | value: 100", "text | from: Ava Moreno | role: his girlfriend | says: Miss you. Tonight?", "[TEXT] from: Dave | role: his manager | says: Can you cover Saturday?", "text | from: Nobody"];
  assert.deepEqual(readTextLines(lines).map((t) => t.from), ["Ava Moreno", "Dave"]);
  const { world: after, texts } = withSkipTexts(world, lines, { date: "2016-01-08", round: 2 });
  assert.equal(texts.length, 2);
  assert.equal(unreadTexts(after.phone), 2);
  assert.equal(textThreadWith(after.phone, "Dave").role, "his manager");
  const told = phoneTextsPromptBlock(after, { round: 2, player: "Zandar", skip: true });
  assert.match(told, /\[Texts on His Phone\]/);
  assert.match(told, /With Ava Moreno, his girlfriend, Barista:\n  Ava Moreno: Miss you\. Tonight\?/);
  assert.match(told, /text \| from: <their name> \| role: <who they are to him> \| says:/);
  assert.match(told, /a boss, a colleague or a classmate there may text too/);
  assert.equal(phoneTextsPromptBlock({}, { round: 1 }), "", "nothing to say and nobody to send");
});

test("the phone text task is wired: its schema, tool, prompt and requests", () => {
  const gameplay = read("../Game/AI/gameplay.js");
  assert.match(gameplay, /runJsonTask\("phoneText", \{/);
  assert.match(gameplay, /requestKind: BACKGROUND_REQUEST,\n\s+userMessage: "Would anyone in his life text him now/);
  assert.match(gameplay, /withSkipTexts\(worldWithImpacts/);
  assert.match(gameplay, /phoneTextsPromptBlock\(world, \{ round: Number\(game\?\.round\) \|\| 0, player: leaderOf/);
  assert.match(read("../Game/AI/main.jsx"), /phoneTextsPromptBlock\(worldData/);
  const schemas = read("../Game/AI/gameplaySchemas.js");
  // (What may come back; what is asked for is the tool. Face to face two more may come: what they do and their face.)
  assert.match(schemas, /phoneText: PHONE_TEXT_ANSWER_SCHEMA,/);
  assert.match(schemas, /phoneText: PHONE_TEXT_TOOL,/);
  const prompts = JSON.parse(read("../Game/AI/defaultPrompts.json"));
  assert.match(prompts.tasks.phoneText, /\$\{phoneTextCard\}/);
  // The last events, not the whole history; only the rules about the person; anyone with a natural reason texts.
  assert.match(prompts.tasks.phoneText, /\$\{phoneTextRecent\}/);
  assert.doesNotMatch(prompts.tasks.phoneText, /ALL_EVENTS_WITH_CONSOLIDATION/);
  assert.match(gameplay, /const rules = author \? rulesOfPerson\(world, author, /);
  assert.doesNotMatch(gameplay, /Most of the time nobody needs to/);
  assert.match(gameplay, /Texted him last, newest first/);
  assert.match(read("../Game/AI/providerConfig.js"), /key: "phoneText", label: "Phone Texts"/);
  assert.match(read("../Game/GameUI/phoneText.js"), /export \{ findDates, sendPhoneTextFirst, speakOnPhone \} from "\.\.\/AI\/gameplayLazy\.js";/);
  assert.match(read("../Game/GameUI/phoneText.js"), /import \{ answerPhoneGift as askAboutGift, answerPhoneGroup as askGroup, answerPhoneText as ask \} from "\.\.\/AI\/gameplayLazy\.js";/);
});

test("a text is filed under the person on his cards, by a first name or by who they are to him", async () => {
  const { resolveTextName } = await import("./phoneTexts.js");
  assert.equal(resolveTextName(world, "Mum"), "Margaret Hale");
  assert.equal(resolveTextName(world, "margaret"), "Margaret Hale");
  assert.equal(resolveTextName(world, "his girlfriend"), "Ava Moreno");
  assert.equal(resolveTextName(world, "Dave"), "Dave");
  const { world: after } = withSkipTexts(world, ["text | from: Mum | role: his mother | says: Ring me"], { date: "2016-01-08", round: 2 });
  const thread = textThreadWith(after.phone, "Margaret Hale");
  assert.equal(thread.messages[0].text, "Ring me");
  assert.match(thread.role, /Mum/, "his card's word for her, not the skip's");
});

test("a woman of his household is told her own record, and a private channel its rules, when texting", () => {
  const gameplay = read("../Game/AI/gameplay.js");
  assert.match(gameplay, /herRecordBlock\(world\.household, author, \{ date: normalizeString\(bundle\.game\?\.gameDate\), leader: him, bedroom: false, adult: !saidUnderAge\(world, author, .*?\), wants: wantsLine\(world, author, /);
  assert.match(gameplay, /const told = chatOnlyRules\(world, \{ conversation: true, speakingAs: name \}\);\n\s*if \(told\) \{ const about = rulesAbout\(rulesForTurn\(told\), namesOf\(name\)\)/);
  // (Anyone else: their own entry alone, HazePURPLEx, 2026-12-17.)
  assert.match(gameplay, /const own = ownRules\(rulesForTurn\(normalizeString\(world\?\.chatRules\)\), name\);/);
  assert.match(gameplay, /const from = resolveTextName\(world, normalizeString\(payload\?\.from\)\);/);
});

test("what he has seen on the phone and his wallpaper are kept with the game, tidily", async () => {
  const { withSeen, withSeenAll, withWallpaper, PHONE_SEEN_MOST } = await import("./phoneTexts.js");
  let phone = withSeen({}, "chat:1", { n: 3, last: "2016-01-01|hi" });
  phone = withSeen(phone, "news", ["2016-01-01|Storm", 7, null]);
  phone = withSeen(phone, "rostraPosts", 12);
  phone = withWallpaper(phone, "ember");
  const kept = normalizePhone(JSON.parse(JSON.stringify(phone)));
  assert.deepEqual(kept.seen["chat:1"], { n: 3, last: "2016-01-01|hi" });
  assert.deepEqual(kept.seen.news, ["2016-01-01|Storm", "7"]);
  assert.equal(kept.seen.rostraPosts, 12);
  assert.equal(kept.wallpaper, "ember");
  // Texting keeps them.
  const texted = withText(kept, { author: "Mum" }, { from: "them", text: "hi", date: "2016-01-02", round: 1 });
  assert.equal(texted.wallpaper, "ember");
  assert.equal(texted.seen.rostraPosts, 12);
  // Capped.
  const many = withSeenAll({}, Object.fromEntries(Array.from({ length: PHONE_SEEN_MOST + 50 }, (_, i) => [`k${i}`, i])));
  assert.equal(Object.keys(many.seen).length, PHONE_SEEN_MOST);
});

test("a text is told the scene the Advisor last wrote, without its record lines", () => {
  const messages = [
    { role: "advisor", text: "[1 January 2016 | The flat]\nOld scene." },
    { role: "user", text: "Lock the door." },
    { role: "advisor", text: "[1 January 2016 | His room]\nHe locks the door.\n[HOUSEHOLD] contact add | name: Danny\nHis mum is at her sister's." },
    { role: "advisor", threadId: "someone-else", text: "Not the story." },
  ];
  const scene = latestSceneText(messages);
  assert.match(scene, /His room/);
  assert.match(scene, /mum is at her sister's/);
  assert.doesNotMatch(scene, /HOUSEHOLD|Old scene|Not the story/);
  assert.equal(latestSceneText([]), "");
  const long = latestSceneText([{ role: "advisor", text: `[Header]\n${"a".repeat(5000)}\nThe end.` }], { most: 400 });
  assert.ok(long.length <= 410 && long.startsWith("[Header]") && long.endsWith("The end."));
});

test("the Advisor is told that what was texted holds", () => {
  const world = { phone: { threads: [{ author: "Mum", role: "his mother", messages: [{ from: "them", text: "On till 4.", date: "2016-01-01", round: 0 }] }] } };
  assert.match(phoneTextsPromptBlock(world, { round: 0, player: "Zandar" }), /never against it/);
});

test("nobody texts twice before he answers, and a time skip files one text a person", async () => {
  const { waitingOnHim, isWaitingOnHim } = await import("./phoneTexts.js");
  const at = (from, text) => ({ from, text, date: "2016-01-08", round: 1 });
  const phone = { threads: [
    { author: "Clem", messages: [at("player", "Dinner?"), at("them", "Yes!")] },
    { author: "Nadia", messages: [at("them", "Call sheet attached")] },
    { author: "Mum", messages: [at("player", "Hi"), at("them", "Hello love"), at("them", "Sunday lunch?")] },
    { author: "Dave", messages: [at("them", "Cover Saturday?"), at("player", "Sure")] },
  ] };
  assert.deepEqual(waitingOnHim(phone), ["Nadia", "Mum"]);
  assert.equal(isWaitingOnHim(phone, "nadia"), true);
  assert.equal(isWaitingOnHim(phone, "Clem"), false);
  const lines = ["text | from: Dave | says: First", "text | from: Ava Moreno | says: Tonight?", "text | from: Dave | says: Second"];
  const { world: after, texts } = withSkipTexts(world, lines, { date: "2016-01-08", round: 2 });
  assert.deepEqual(texts.map((t) => t.text), ["Tonight?", "Second"]);
  assert.equal(textThreadWith(after.phone, "Dave").messages.length, 1);
  const told = phoneTextsPromptBlock({ ...world, phone }, { round: 1, skip: true });
  assert.match(told, /at most one text each, the people closest to him first/);
  assert.match(told, /Still waiting for his answer.*Nadia, Mum/);
  const gameplay = read("../Game/AI/gameplay.js");
  assert.match(gameplay, /if \(isWaitingOnHim\(world\.phone, from, date\)\) return null;/);
  assert.deepEqual(waitingOnHim(phone, "2016-01-10"), ["Nadia", "Mum"], "two days on, still waiting");
  assert.deepEqual(waitingOnHim(phone, "2016-01-11"), [], "three days on, they may write again");
  assert.match(gameplay, /Never text just to check in, banter or say they miss him/);
});

test("nobody texts him while a scene is under way in the Advisor's conversation", async () => {
  const { sceneHoldsTexts } = await import("./phoneTexts.js");
  const scene = [{ role: "user", text: "SEX > Joanne" }, { id: "a", role: "advisor", text: "Begins.\n[Her: 0 | Him: 0]" }];
  assert.equal(sceneHoldsTexts(scene), true);
  assert.equal(sceneHoldsTexts([...scene, { role: "user", text: "REPORT" }, { id: "b", role: "advisor", text: "Report." }]), false);
  assert.equal(sceneHoldsTexts([{ id: "c", role: "advisor", text: "Morning." }]), false);
  const warm = (him, her) => [{ role: "user", text: "Kiss her" }, { id: "w", role: "advisor", text: `[A beat.]\n\nHim [##--] ${him}% | Her [###-] ${her}%\n\n1. Go on` }];
  assert.equal(sceneHoldsTexts(warm(22, 70)), true, "a warm beat he could open the screen on");
  assert.equal(sceneHoldsTexts(warm(10, 30)), false, "a tracker at its low ebb on a coffee");
  assert.match(read("../Game/AI/gameplay.js"), /if \(world\.scene \|\| sceneHoldsTexts\(await readAdvisorMessages\(\)\.catch\(\(\) => \[\]\)\)\) return null;/);
});

test("a note a time skip wrote from someone in his life goes to his phone, not to Diplomacy as from his country", async () => {
  const { knownPersonNamed, notesFromPeople } = await import("./phoneTexts.js");
  const w = { circle: { people: [{ name: "Clemency Ashworth", group: "people" }, { name: "Nadia Whitlock", group: "people" }] } };
  assert.equal(knownPersonNamed(w, "Clem Ashworth"), "Clemency Ashworth");
  assert.equal(knownPersonNamed(w, "Nadia Whitlock"), "Nadia Whitlock");
  assert.equal(knownPersonNamed(w, "United Kingdom"), "");
  const notes = [
    { title: "Clem Ashworth: the piece is in", countries: [{ name: "United Kingdom" }], messages: [{ text: "It's filed." }] },
    { title: "Nadia Whitlock — one sheet, two choices", countries: [{ name: "United Kingdom" }], messages: [{ text: "Two evenings." }, { text: "And money." }] },
    { title: "Home Office: your visa", countries: [{ name: "United Kingdom" }], messages: [{ text: "A letter." }] },
  ];
  const split = notesFromPeople(w, notes, { person: true });
  assert.deepEqual(split.texts.map((t) => `${t.author}: ${t.text}`), ["Clemency Ashworth: It's filed.", "Nadia Whitlock: Two evenings.", "Nadia Whitlock: And money."]);
  assert.deepEqual(split.chats.map((c) => c.title), ["Home Office: your visa"]);
  assert.equal(notesFromPeople(w, notes, { person: false }).texts.length, 0, "a game of nations keeps its notes");
  const gameplay = read("../Game/AI/gameplay.js");
  assert.equal((gameplay.match(/movePeopleNotesToPhone\(nextWorld, generatedChats/g) || []).length, 2);
  assert.match(phoneTextsPromptBlock(world, { round: 1, skip: true }), /Nobody reaches him by a diplomatic note/);
});

test("a skip that tells her last text over again doesn't send it twice", () => {
  const world = { circle: { people: [{ name: "Ana Ruiz", group: "lover", status: "active", born: "1984-06-02" }] } }, line = (says) => [`text | from: Ana Ruiz | says: ${says}`];
  let now = withSkipTexts(world, line("Tom asked where I was."), { date: "2016-01-10", round: 2 }).world;
  now = withSkipTexts(now, line("Tom asked where I was."), { date: "2016-01-17", round: 3 }).world;
  assert.equal(textThreadWith(now.phone, "Ana Ruiz").messages.length, 1);
  now = withSkipTexts(now, line("He believed me."), { date: "2016-01-24", round: 4 }).world;
  assert.equal(textThreadWith(now.phone, "Ana Ruiz").messages.length, 2);
});

test("a text of his waits for its answer until one comes, or it is read and left; what it waits for is told to nobody", () => {
  const his = (phone, more = {}) => withText(phone, { author: "Ana Ruiz" }, { from: "player", text: "Are you up?", date: "2016-01-10", round: 2, ...more });
  const last = (phone) => normalizePhone(JSON.parse(JSON.stringify(phone))).threads[0].messages.at(-1);
  const asked = his(null, { waits: true });
  assert.equal(last(asked).waits, true, "closed there, it still waits when the game is opened again");
  assert.equal(last(his(null, { waits: "wine-1" })).waits, "wine-1", "with what he offered them in it");
  assert.equal(last(withTextLeft(asked, "ana ruiz")).waits, undefined, "read, and left at that");
  const answered = withText(asked, { author: "Ana Ruiz" }, { from: "them", text: "Yes.", date: "2016-01-10", round: 2 });
  assert.deepEqual(textThreadWith(answered, "Ana Ruiz").messages.map((m) => Boolean(m.waits)), [false, false]);
  assert.equal(last(withText(null, { author: "Ana Ruiz" }, { from: "them", text: "Hey", waits: true })).waits, undefined);
  const told = (phone) => [textThreadLines(textThreadWith(phone, "Ana Ruiz")), phoneTextsPromptBlock({ phone }, { round: 2 })];
  assert.deepEqual(told(asked), told(his(null)), "the AI reads the same words either way");
});

test("whoever writes with him is told nothing of his secret agents or a secret girlfriend, nor which of his past lives a woman is from", () => {
  const world = {
    circle: { people: [
      { name: "Jax", group: "secret", title: "Quantum intelligence", role: "Lives in his ring" }, { name: "Mia Cole", group: "people", stage: "girlfriend", hush: true, role: "Barrister" },
      { name: "Seraphina Gaskell", group: "people", title: "The Warlord's Mirror", role: "Head of Gaskell Group" }, { name: "Ann Bell", group: "friend", title: "Pilot", role: "Flies for a small line" },
    ] },
    household: { mirrors: [{ name: "Seraphina Gaskell", form: "warlord" }], girlfriends: [{ name: "Mia Cole" }] },
  };
  const told = (to) => peopleOthersKnow(world, to);
  assert.deepEqual(told("Ann Bell").map((one) => one.name), ["Seraphina Gaskell", "Ann Bell"]);
  assert.equal(told("Ann Bell")[0].role, "Head of Gaskell Group");
  assert.ok(told("Mia Cole").some((one) => one.name === "Mia Cole"), "she knows of herself");
  assert.equal(told("Mia Cole").some((one) => one.name === "Jax"), false);
  assert.equal(peopleOfHisLife(world).length, 4, "and his own list still has them all");
});

test("a card's own words for somebody are kept whole on his phone", () => {
  const role = "Parliamentary researcher, Researcher for a backbench MP at Westminster, someone in his life";
  assert.equal(normalizePhone({ threads: [{ author: "Imogen", role, messages: [] }] }).threads[0].role, role);
});
