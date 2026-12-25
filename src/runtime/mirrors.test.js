import test from "node:test";
import assert from "node:assert/strict";
import { cravingOf, fedTonight, fileMirrorsReply, herMirrorText, herSentence, mirrorsBlock, settleMirrors, withHerReminded } from "./mirrors.js";
import { isSovereign } from "./mirrorsRecords.js";
import { normalizeHousehold } from "./household.js";
import { normalizeCircle } from "./circle.js";

const date = "2016-03-01";
const world = () => ({
  character: { born: "1997-03-19" },
  circle: normalizeCircle({ people: [{ name: "Seraphina Gaskell", born: "1988-08-14", group: "people" }, { name: "Valeria Thorne", born: "1987-02-03", group: "people" }, { name: "Sophie Sterling", born: "1989-06-21", group: "people" }, { name: "Nina Frost", born: "1990-01-01", group: "people" }] }),
  household: normalizeHousehold({ mirrors: [
    { name: "Sophie Sterling", form: "paragon", job: "UN", craves: "what she cannot do without", feeds: "Eating Her Ass", asks: ["I need communion"], code: [{ says: "Prayers?", means: "Tonight?" }], secret: "a fraud", key: "that", husband: { name: "Edmund Harcastle" }, monthly: 30000, hidden: 0, doings: ["Chaired a UN session", "Flew to Geneva"] },
    { name: "Seraphina Gaskell", form: "warlord", job: "mercenaries", key: "rough nights", doings: ["Won a contract", "Trained recruits", "Flew to Erbil"] },
    { name: "Valeria Thorne", form: "architect", job: "head of MI5", key: "being bossed", doings: ["Ran a sweep"] },
  ] }),
});

test("each gets on with her own life in a skip, and only where the story did not say", () => {
  let w = world();
  const said = [];
  for (const [from, to] of [["2016-03-01", "2016-03-08"], ["2016-03-08", "2016-03-15"], ["2016-03-15", "2016-03-22"]]) {
    w = settleMirrors(w, from, to).world;
    said.push(w.circle.people.find((person) => person.name === "Seraphina Gaskell").deeds.at(-1).text);
  }
  assert.equal(new Set(said).size, 3, "never the one she was last at");
  const told = { ...world(), circle: normalizeCircle({ people: [{ name: "Seraphina Gaskell", group: "people", deeds: [{ date: "2016-03-05", text: "Took a hill" }] }] }) };
  assert.equal(settleMirrors(told, "2016-03-01", "2016-03-08").world.circle.people[0].deeds.length, 1);
  assert.equal(w.household.mirrors.find((mirror) => mirror.husband).hidden, 0, "she puts nothing away before she knows him");
});

test("winning them back: she knows, she is his, and all three make him the Emperor", () => {
  const one = fileMirrorsReply(world(), "She sits down.\n[LEDGER] mirror | name: Sophie | knows: convinced\n[LEDGER] mirror | name: Valeria Thorne | back: yes", { date });
  assert.equal(one.reply, "She sits down.");
  assert.deepEqual(one.notes, ["Sophie Sterling knows it is him", "Valeria Thorne knows it is him", "Valeria Thorne is his again"]);
  const month = settleMirrors(one.world, "2016-03-01", "2016-03-31").world;
  const sophie = (w) => w.household.mirrors.find((mirror) => mirror.husband);
  assert.equal(sophie(month).hidden, 30000);
  const all = fileMirrorsReply(month, "[LEDGER] mirror | name: Sophie Sterling | back: yes | left him: yes | hidden: -10k | fed: 2016-03-31\n[LEDGER] mirror | name: Seraphina Gaskell | back: yes", { date: "2016-03-31" });
  assert.ok(isSovereign(all.world.household.mirrors));
  assert.ok(all.notes.includes("All three are his again: he is the Emperor in full") && all.notes.includes("Sophie Sterling has left Edmund Harcastle"));
  assert.equal(sophie(all.world).hidden, 20000);
  assert.equal(sophie(settleMirrors(all.world, "2016-03-31", "2016-04-30").world).hidden, 20000, "nothing more once she has left him");
  assert.equal(cravingOf(sophie(all.world), "2016-04-08").word, "restless");
  assert.match(mirrorsBlock(all.world, { date: "2016-04-08" }), /he is the Emperor in full, Warlord/); assert.match(mirrorsBlock(all.world, { date: "2016-04-08", skip: true }), /he is Warlord, Architect and Paragon at once/); assert.doesNotMatch(mirrorsBlock(all.world, { date: "2016-04-08", skip: true }), /Emperor/);
});

test("one who does not know him is told nothing, and gives nothing away", () => {
  const w = world();
  assert.match(herMirrorText(w, "Sophie Sterling"), /does not know who he is.*has never stopped wanting him/);
  assert.doesNotMatch(herMirrorText(w, "Sophie Sterling"), /cannot do without|wins her/);
  assert.equal(herMirrorText(w, "Nina Frost"), "");
  assert.match(mirrorsBlock(w, { skip: true }), /never finds him by chance/);
  assert.doesNotMatch(mirrorsBlock(w, { skip: true }), /cannot do without|account/);
  const known = fileMirrorsReply(w, "[LEDGER] mirror | name: Sophie Sterling | knows: yes\n[LEDGER] pick | name: Nina Frost | about: barrister, bored | status: asked\n[LEDGER] pick | name: Someone New | status: asked", { date });
  assert.deepEqual(known.world.household.mirrors.find((mirror) => mirror.picks).picks.map((pick) => [pick.name, pick.status]), [["Nina Frost", "asked"]], "only a woman whose age is known");
  assert.match(herMirrorText(known.world, "Sophie Sterling", { date }), /What wins her for good/);
});

test("her craving: a scene that gives it to her counts by itself, and too long without she texts him", () => {
  const known = fileMirrorsReply(world(), "[LEDGER] mirror | name: Sophie Sterling | knows: yes", { date }).world;
  const scene = { with: ["Sophie Sterling"], beats: [{ acts: ["Kissing", "eating her ass"] }] };
  assert.deepEqual(fedTonight(known, scene, date), ["[LEDGER] mirror | name: Sophie Sterling | fed: 2016-03-01 | back: yes"]);
  assert.deepEqual(fedTonight(world(), scene, date), [], "not before she knows him");
  const fed = { ...fileMirrorsReply(known, fedTonight(known, scene, date)[0], { date }).world, phone: { threads: [] } };
  assert.equal(settleMirrors(fed, "2016-03-01", "2016-03-04").world.phone.threads.length, 0);
  const week = settleMirrors(fed, "2016-03-04", "2016-03-11", { round: 3 }).world;
  assert.equal(week.phone.threads[0].messages[0].text, "I need communion");
  assert.match(mirrorsBlock(week, { date: "2016-03-11" }), /"Prayers\?" \(Tonight\?\)/);
  assert.doesNotMatch(mirrorsBlock(week, { date: "2016-03-11", skip: true }), /Prayers|fraud/);
});

test("returned Mirrors send private, record-backed advice once across reload and rejoining", () => {
  const w = world();
  w.phone = { threads: [] };
  w.character.gifts = [{ id: "g", name: "Clinic kit", status: "released", release: "free" }];
  w.character.rivals = [{ id: "r", name: "North", status: "at war" }];
  w.ventures = { ventures: [{ id: "v", name: "Works", owed: 30 }] };
  const set = (x, back) => fileMirrorsReply(x, x.household.mirrors.map(m =>
    "[LEDGER] mirror | name: " + m.name + " | back: " + back).join("\n"), { date }).world;
  const week = x => settleMirrors(x, date, "2016-03-08").world;
  assert.equal(week(w).phone.threads.length, 0);
  const active = set(w, "yes");
  const saved = JSON.parse(JSON.stringify(week(active)));
  assert.equal(saved.phone.threads.length, 3);
  for (const name of ["Clinic kit", "North", "Works"]) assert.ok(saved.phone.threads.some(t => t.messages[0].text.includes(name)));
  assert.deepEqual(saved.character, active.character);
  const again = settleMirrors(set(set(saved, "no"), "yes"), "2016-03-08", "2016-03-18").world;
  assert.equal(again.phone.threads.flatMap(t => t.messages).length, 3);
});

test("savings carry rounding across reload, ignore replay and start on recognition", () => {
  const w = world();
  const sophie = x => x.household.mirrors.find(m => m.husband);
  sophie(w).monthly = 101;
  const known = fileMirrorsReply(w, "[LEDGER] mirror | name: Sophie | knows: yes", { date: "2016-03-11" }).world;
  const tick = (x, end) => settleMirrors(x, date, end).world;
  const full = tick(known, "2016-04-10");
  assert.equal(sophie(full).hidden, 101);
  let current = known;
  for (let i = 11; i <= 31; i++) current = JSON.parse(JSON.stringify(tick(current, "2016-03-" + i)));
  assert.equal(sophie(tick(current, "2016-04-10")).hidden, 101);
  assert.deepEqual(tick(full, "2016-04-10"), full);
});

// The Mirrors plan (HazePURPLEx, 2026-12-20): what each is told, for any of the three who has a craving of her own.
const three = (changes = {}) => {
  const base = world();
  const mirrors = base.household.mirrors.map((mirror) => ({ ...mirror, ...(changes[mirror.name] || {}) }));
  return { ...base, household: normalizeHousehold({ ...base.household, mirrors }) };
};
const fullCode = [{ says: "Have you said your prayers?", means: "Do you need it tonight?" }, { says: "Shall we kneel together?", means: "Now. Find us a room." }, { says: "Bless you, you are too kind.", means: "I can still feel it." }];

test("the Advisor is told every pick of hers, what each said, and never to ask one who refused", () => {
  const w = three({ "Sophie Sterling": { knows: "yes", picks: [{ name: "Ana Reed", about: "a doctor at the gala", status: "agreed", said: "Yes, once" }, { name: "Bea Holt", about: "her assistant", status: "refused", said: "Not my thing" }] } });
  const block = mirrorsBlock(w, { date });
  assert.match(block, /So far: Ana Reed \(agreed; a doctor at the gala; said: "Yes, once"\), Bea Holt \(refused; her assistant; said: "Not my thing"\)\. One who refused is never asked again\./);
});

test("her own chat knows every one of their private words once she knows him, and what they mean not before", () => {
  const known = herMirrorText(three({ "Sophie Sterling": { knows: "yes", code: fullCode } }), "Sophie Sterling", { date });
  for (const line of fullCode) assert.ok(known.includes(`"${line.says}" (${line.means})`), line.says);
  assert.match(known, /When he uses one, answer it as what it means\./);
  // By text or face to face, one of them is how she knows him (HazePURPLEx, 2026-12-25), not sure or not at all.
  for (const knows of ["no", "suspects"]) {
    const texted = herMirrorText(three({ "Sophie Sterling": { knows, code: fullCode } }), "Sophie Sterling", { date });
    for (const line of fullCode) { assert.ok(texted.includes(`"${line.says}"`), line.says); assert.ok(!texted.includes(line.means), line.means); }
    assert.match(texted, /one of these said to her, not in passing, is him\), she knows at once/);
  }
});

test("any of the three with a craving of her own gets her own lines; only the one who picks is told of picks", () => {
  const w = three({
    "Sophie Sterling": { knows: "yes" },
    "Seraphina Gaskell": { knows: "yes", craves: "it rough, as hard as she gives it", feeds: "Rough", asks: ["Off the range too long."], code: [{ says: "Sparring tonight?", means: "Rough tonight?" }], offers: "Gaskell Group men and protection" },
  });
  const block = mirrorsBlock(w, { date });
  assert.match(block, /Between him and Seraphina Gaskell alone: it rough, as hard as she gives it/);
  assert.match(block, /What she puts at his disposal: Gaskell Group men and protection/);
  assert.match(block, /"Sparring tonight\?" \(Rough tonight\?\)/);
  assert.equal((block.match(/The women she picks out/g) || []).length, 1, "Sophie alone picks women");
  assert.equal(w.household.mirrors.find((mirror) => mirror.name === "Seraphina Gaskell").picks, undefined);
  assert.ok(Array.isArray(w.household.mirrors.find((mirror) => mirror.name === "Sophie Sterling").picks), "a record from before the field: the Paragon's Mirror who craves picks");
});

test("what she does while married is told only while she is: by her record, never by the words of a line", () => {
  const married = (left) => three({ "Sophie Sterling": { doings: [], whileMarried: ["Cancelled on Edmund again"], husband: { name: "Edmund Harcastle", left } } });
  const deedsAfter = (w) => settleMirrors(w, "2016-03-01", "2016-03-15").world.circle.people.find((person) => person.name === "Sophie Sterling").deeds || [];
  assert.deepEqual(deedsAfter(married(false)).map((deed) => deed.text), ["Cancelled on Edmund again"]);
  assert.deepEqual(deedsAfter(married(true)), []);
});

// "all 3 should recognise by text" (HazePURPLEx, 2026-12-20): her own chat knows how, and may file that alone.
test("while she does not know him, her own chat knows how she would: her own line, or what only the two of them know", () => {
  const w = three({ "Valeria Thorne": { recognise: "Our child still calls you Mother.", craves: "orders", secret: "JAX's mother." } });
  const stranger = herMirrorText(w, "Valeria Thorne", { date });
  assert.match(stranger, /he is a new man to her/);
  assert.match(stranger, /above all: "Our child still calls you Mother\."/);
  assert.match(stranger, /\[LEDGER\] mirror \| name: Valeria Thorne \| knows: yes \(in a text, in "records"\)/);
  assert.match(stranger, /A riddle, something anyone could have read or guessed, or a public story about her is a stranger's/);
  const known = herMirrorText(three({ "Valeria Thorne": { knows: "yes", recognise: "Our child still calls you Mother." } }), "Valeria Thorne", { date });
  assert.doesNotMatch(known, /stranger's|above all/);
});

test("her own chat files that she knows him, and nothing else: never his again, a night, money, a pick or another's record", async () => {
  const { fileHerRecognition, mirrorLinesIn } = await import("./mirrors.js");
  const w = three();
  const reply = "It's you. It's really you.\n[LEDGER] mirror | name: Sophie Sterling | knows: yes | back: yes | fed: 2016-03-01 | hidden: 900000\n[LEDGER] mirror | name: Valeria Thorne | knows: yes\n[LEDGER] pick | name: Ana Reed | status: agreed";
  const { lines, rest } = mirrorLinesIn(reply);
  assert.equal(rest, "It's you. It's really you.");
  assert.equal(lines.length, 3);
  const knew = fileHerRecognition(w, lines, "Sophie Sterling", { date });
  const after = (name) => knew.world.household.mirrors.find((mirror) => mirror.name === name);
  assert.equal(after("Sophie Sterling").knows, "yes");
  assert.equal(after("Sophie Sterling").knownSince, date);
  assert.equal(after("Sophie Sterling").back, false, "winning her back is not hers to file from a text");
  assert.equal(after("Sophie Sterling").fed, w.household.mirrors.find((mirror) => mirror.name === "Sophie Sterling").fed);
  assert.equal(after("Sophie Sterling").hidden, 0);
  assert.equal(after("Valeria Thorne").knows, "no", "never another's record");
  assert.deepEqual(after("Sophie Sterling").picks, []);
  // Anyone else's chat files none of it.
  assert.equal(fileHerRecognition(w, lines, "Daisy Holt", { date }).changed, false);
  // Only wondering: suspects; and once she knows, nothing goes back.
  assert.equal(fileHerRecognition(w, ["[LEDGER] mirror | name: Sophie Sterling | knows: suspects"], "Sophie", { date }).world.household.mirrors.find((m) => m.name === "Sophie Sterling").knows, "suspects");
  assert.equal(fileHerRecognition(knew.world, ["[LEDGER] mirror | name: Sophie Sterling | knows: no"], "Sophie Sterling", { date }).changed, false);
});

// The Mirrors check (2026-12-20): the same text for four weeks running, and Edmund mentioned after she had left him.
test("she never sends the text she sent lately, and mentions her husband only while she is married", () => {
  const texting = (left) => {
    let w = three({ "Sophie Sterling": { knows: "yes", fed: "2016-01-02", asks: ["A", "B", "C", "D"], marriedAsks: ["Edmund is away"], husband: { name: "Edmund Harcastle", left } } });
    w = { ...w, phone: { threads: [] } };
    let day = "2016-01-02";
    for (let week = 0; week < 8; week++) { const next = new Date(Date.parse(day) + 7 * 864e5).toISOString().slice(0, 10); w = settleMirrors(w, day, next).world; day = next; }
    return w.phone.threads[0].messages.map((message) => message.text);
  };
  const married = texting(false);
  assert.equal(married.length, 8);
  for (let at = 1; at < married.length; at++) assert.notEqual(married[at], married[at - 1], "never the same twice running");
  assert.ok(married.includes("Edmund is away"));
  assert.ok(!texting(true).includes("Edmund is away"), "nothing of him once she has left");
});

test("her one sentence, shown to him, and sent whole she knows him every time (B-121)", () => {
  const w = world(), said = "Our child still calls you Mother.";
  w.household = normalizeHousehold({ ...w.household, mirrors: w.household.mirrors.map((mirror) => (mirror.name === "Valeria Thorne" ? { ...mirror, recognise: said } : mirror)) });
  assert.equal(herSentence(w, "Valeria Thorne"), said);
  assert.equal(herSentence(w, "Seraphina Gaskell"), "", "none written for her here");
  for (const text of [said, "our child still calls you mother", "It's me. Our child still calls you Mother. Come home."]) {
    const out = withHerReminded(w, "Valeria Thorne", text, { date });
    assert.deepEqual([out.changed, out.notes], [true, ["Valeria Thorne knows it is him"]], text);
    assert.match(herMirrorText(out.world, "Valeria Thorne", { date }), /She knows he is the man she lost.*Today is the day she knew/);
    assert.doesNotMatch(herMirrorText(out.world, "Valeria Thorne", { date: "2016-03-02" }), /Today is the day/);
    assert.ok(herMirrorText(out.world, "Valeria Thorne", { date }).length < herMirrorText(w, "Valeria Thorne", { date }).length, "no more is sent than before");
    assert.equal(herSentence(out.world, "Valeria Thorne"), "", "nothing to send her any more");
  }
  for (const [name, text] of [["Valeria Thorne", "Our child is well."], ["Valeria Thorne", ""], ["Sophie Sterling", said], ["Nobody", said]]) assert.equal(withHerReminded(w, name, text, { date }).changed, false, `${name}: ${text}`);
});
