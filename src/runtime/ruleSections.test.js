import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gameStarted, hasMarkedSections, rulesForTurn, turnAbout } from "./ruleSections.js";

const RULES = [
  "PART 2: THE GM",
  "2.5 Records",
  "- The records are the truth.",
  "2.6 Starting the Game [START ONLY]",
  "- Confirm his start in one line.",
  "- File his clothes and documents.",
  "PART 3: HIM",
  "3.2 JAX [WHEN NAMED: JAX, the ring]",
  "In short: JAX is a quantum intelligence in his ring that answers only to him.",
  "- How JAX speaks, in full.",
  "3.2.1 Trace",
  "- trace > [Name]: JAX finds them.",
  "3.3 Identities",
  "- His secret identities.",
].join("\n");

test("unmarked rules are sent as they are", () => {
  assert.equal(rulesForTurn("1.1 World\n- Real history runs."), "1.1 World\n- Real history runs.");
  assert.equal(hasMarkedSections("1.1 World\n- Real history runs."), false);
  assert.equal(hasMarkedSections(RULES), true);
});

test("a START ONLY section goes until the game has started, and never after", () => {
  const before = rulesForTurn(RULES, { started: false, about: "" });
  assert.match(before, /2\.6 Starting the Game\n- Confirm his start in one line\.\n- File his clothes and documents\./);
  assert.doesNotMatch(before, /\[START ONLY\]/);
  const after = rulesForTurn(RULES, { started: true, about: "" });
  assert.doesNotMatch(after, /Starting the Game|Confirm his start/);
  assert.match(after, /2\.5 Records\n- The records are the truth\.\nPART 3: HIM/);
});

test("a WHEN NAMED section is whole only when the turn names it, its subsections with it, else its In short lines", () => {
  const quiet = rulesForTurn(RULES, { started: true, about: "He goes to his tutorial on Mill." });
  assert.match(quiet, /3\.2 JAX\nIn short: JAX is a quantum intelligence in his ring that answers only to him\.\n\(The rest of this section is sent when JAX, the ring come up\.\)/);
  assert.doesNotMatch(quiet, /How JAX speaks|trace > \[Name\]/);
  assert.match(quiet, /3\.3 Identities\n- His secret identities\./);
  for (const about of ["jax, what's the weather", "He twists THE RING on his finger.", "JAX"]) {
    const full = rulesForTurn(RULES, { started: true, about });
    assert.match(full, /3\.2 JAX\nIn short: [^\n]+\n- How JAX speaks, in full\.\n3\.2\.1 Trace\n- trace > \[Name\]: JAX finds them\.\n3\.3 Identities/, about);
    assert.doesNotMatch(full, /WHEN NAMED/);
  }
  // A name inside another word is not the name: "Ajax" is not JAX.
  assert.doesNotMatch(rulesForTurn(RULES, { started: true, about: "Ajax won at home." }), /How JAX speaks/);
  // Nothing known of the turn: every section whole, never held back blind.
  assert.match(rulesForTurn(RULES, { started: true, about: null }), /How JAX speaks/);
});

test("the game has started once the Advisor answered the start form's message, or answered at all without a form", () => {
  const thread = [{ role: "advisor", text: "Welcome." }, { role: "user", text: "[NEW LIFE]\nHis start: Oxford" }];
  assert.equal(gameStarted(thread, { heading: "[NEW LIFE]" }), false);
  assert.equal(gameStarted([...thread, { role: "advisor", text: "Confirmed." }], { heading: "[NEW LIFE]" }), true);
  assert.equal(gameStarted([], {}), false);
  assert.equal(gameStarted([{ role: "advisor", text: "Hello." }], {}), true);
});

test("what a turn is about: the message, the latest messages and events, and who speaks", () => {
  const about = turnAbout({ question: "trace > Mira", messages: [{ text: "old" }, { text: "new" }], events: [{ title: "Storm in Oxford", description: "Floods." }], speaker: "JAX" });
  assert.match(about, /trace > Mira[\s\S]*new[\s\S]*Storm in Oxford\nFloods\.[\s\S]*JAX/);
});

test("in a life sim's talk the world's news brings nothing up; his own life does", () => {
  const events = [
    { life: "world", title: "North Korea tests a bomb", description: "The UN meets." },
    { life: "country", title: "A business fair in London", description: "Firms buy robots." },
    { life: "life", title: "Sophie calls", description: "She wants dinner." },
    { life: "life", public: true, title: "Papers name Katya", description: "They were seen together." },
    { title: "Saved before kinds", description: "Ingrid came by." },
  ];
  const his = turnAbout({ question: "What's happening?", events, hisLife: true });
  assert.doesNotMatch(his, /\bUN\b|business|buy/);
  assert.match(his, /Sophie calls[\s\S]*Papers name Katya[\s\S]*Ingrid came by/);
  assert.match(turnAbout({ question: "The UN again?", events, hisLife: true }), /The UN again/);
  // Never more than was told before: the same latest events, less the news.
  const old = [{ life: "life", title: "Long ago", description: "Livia." }, ...Array.from({ length: 8 }, () => events[0])];
  assert.doesNotMatch(turnAbout({ events: old, hisLife: true }), /Livia/);
  // Everyone else's prompt reads them all.
  assert.match(turnAbout({ events }), /The UN meets[\s\S]*business fair/);
  const context = readFileSync(new URL("../Game/AI/promptContext.js", import.meta.url), "utf8");
  assert.match(context, /rulesApart = lifeView && conversation;[\s\S]*hisLife: rulesApart/);
});

test("every prompt sends the rules through it, the Advisor with its current question", () => {
  const context = readFileSync(new URL("../Game/AI/promptContext.js", import.meta.url), "utf8");
  assert.match(context, /rulesForTurn\(normalizeString\(bundle\.world\.simulationRules\), standingTurn\)/);
  assert.match(context, /rulesForTurn\(chatOnlyRules\(bundle\.world, \{ conversation, speakingAs: respondingPolityName \}\), standingTurn\)/);
  const main = readFileSync(new URL("../Game/AI/main.jsx", import.meta.url), "utf8");
  assert.match(main, /question: String\(currentQuestion \|\| ""\),/);
  assert.match(main, /rulesQuestion: question,/);
});

test("Fate's rules: its start-up only at the start, JAX and the six women only when named, country rules only for a country", () => {
  const fate = JSON.parse(readFileSync(new URL("../../server/seed/bundled/fate/scenario.json", import.meta.url), "utf8")).data.world;
  const ordinary = rulesForTurn(fate.chatRules, { started: true, about: "He goes to his tutorial and has lunch with a friend." });
  assert.doesNotMatch(ordinary, /2\.6 Starting the Game|\[START ONLY\]|\[WHEN NAMED/);
  assert.match(ordinary, /2\.7 His Arrival\n- His arrival: a week before the game starts\./);
  assert.match(ordinary, /3\.2 JAX\nIn short: JAX is a quantum intelligence/);
  assert.doesNotMatch(ordinary, /The Armoury: a hidden, climate-controlled armoury/);
  assert.match(rulesForTurn(fate.chatRules, { started: true, about: "JAX, open the ring's link" }), /The Armoury: a hidden, climate-controlled armoury/);
  assert.match(rulesForTurn(fate.chatRules, { started: true, about: "Is that Katya at the bar?" }), /KATYA VORONOVA \("Kate Vaughn" on paper\), 29/);
  assert.match(rulesForTurn(fate.chatRules, { started: false, about: "" }), /2\.6 Starting the Game\n- He starts as the player set him up/);
  assert.ok(ordinary.length < fate.chatRules.length * 0.62, `${ordinary.length} of ${fate.chatRules.length}`);
  const world = rulesForTurn(fate.simulationRules, { started: true, about: "Floods in Oxford." });
  // (No Nation Mode: he leads a country only as a person. "just remove nation mode", HazePURPLEx, 2026-12-15.)
  assert.match(world, /1\.8 Country Rules\nIn short: how countries, their recognition, diplomacy, wars and stats work\./);
  assert.doesNotMatch(JSON.stringify(fate), /Nation Mode/);
  assert.doesNotMatch(world, /Every polity without the Rebels tag is a nation-state/);
  // The job contradiction is gone: a job is a job line the game pays, never a business.
  assert.doesNotMatch(fate.chatRules, /A job is a business of his own kind/);
});
