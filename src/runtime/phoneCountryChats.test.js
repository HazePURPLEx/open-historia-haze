// A chat with a country, brought to his phone, is the country's conversation, never a person's ("people text me under
// kingdom kingdom", HazePURPLEx, 2026-12-21). Invented data only.
import test from "node:test";
import assert from "node:assert/strict";
import { withChatsOnPhone } from "./phoneChats.js";
import { peopleOfHisLife, phoneTextsPromptBlock, waitingOnHim, withSkipTexts } from "./phoneTexts.js";
import { syncPeople } from "./people.js";

const letter = (id, title, text, country = "United Kingdom") => ({ id, title, countries: [{ code: country, name: country }], messages: [{ role: "leader", speaker: country, text, time: "2016-02-22" }] });
const world = () => ({ character: { settings: { country: "United Kingdom" } }, phone: { threads: [], brought: { old: 1 } }, circle: { people: [] } });

test("a country's chats are conversations of their own, under their titles, marked with the country", () => {
  const out = withChatsOnPhone(world(), [letter("c1", "Trading standards request", "Dear Mr Test, a complaint."), letter("c2", "Licence renewal", "Your licence is due.")], { mine: ["Test Player"], round: 2 });
  assert.deepEqual(out.world.phone.threads.map((t) => [t.author, t.country, t.messages.length]).sort(), [["Licence renewal", "United Kingdom", 1], ["Trading standards request", "United Kingdom", 1]]);
  assert.deepEqual(out.news.map((one) => one.from).sort(), ["Licence renewal", "Trading standards request"]);
});

test("a country is no person: no card, not among his people, never waiting on him", () => {
  const out = withChatsOnPhone(world(), [letter("c1", "Trading standards request", "Dear Mr Test, a complaint."), letter("c3", "Embassy notice", "A notice.", "France")], { mine: ["Test Player"], round: 2 });
  const synced = syncPeople(out.world, { date: "2016-02-22" });
  assert.deepEqual(synced.circle?.people || [], []);
  assert.deepEqual(peopleOfHisLife(out.world), []);
  assert.deepEqual(waitingOnHim(out.world.phone), []);
});

test("a chat with someone who is no country is still a text from them", () => {
  const out = withChatsOnPhone(world(), [letter("c4", "Coffee?", "Free on Sunday?", "Imogen Hale")], { mine: ["Test Player"], round: 2 });
  assert.deepEqual(out.world.phone.threads.map((t) => [t.author, t.country]), [["Imogen Hale", ""]]);
});

test("every time skip tells the AI that anyone writing to him sends a text under their own name", () => {
  const block = phoneTextsPromptBlock({ phone: {}, circle: { people: [] } }, { skip: true, player: "Test Player" });
  assert.match(block, /Nobody reaches him by a diplomatic note/);
  assert.match(block, /under their own name, with who they write for in its role/);
});

test("a letter titled with one of his people's names never joins their texts, nor another country's letter", () => {
  const known = { ...world(), circle: { people: [{ id: "p1", name: "Imogen Hale", group: "people", stage: "talking" }] } };
  const chats = [letter("c1", "Imogen Hale", "A letter about her visa."), letter("c2", "Notice", "One."), letter("c3", "Notice", "Two.", "France")];
  const out = withChatsOnPhone(known, chats, { mine: ["Test Player"], round: 2 }).world;
  assert.deepEqual(out.phone.threads.map((t) => t.author).sort(), ["Imogen Hale (United Kingdom)", "Notice", "Notice (France)"]);
  const more = withChatsOnPhone(out, chats.map((c) => (c.id === "c3" ? { ...c, messages: [...c.messages, { role: "leader", speaker: "France", text: "Three.", time: "2016-02-23" }] } : c)), { mine: ["Test Player"], round: 3 }).world;
  assert.deepEqual(more.phone.threads.map((t) => [t.author, t.messages.length]).sort(), [["Imogen Hale (United Kingdom)", 1], ["Notice (France)", 2], ["Notice", 1]], "the next message joins its own");
});

test("someone new who texts for an office keeps who they write for, on the phone and on their card", () => {
  const texted = withSkipTexts(world(), ["text | from: Rowan Ellery | role: writes for Example Council | says: Your licence is due."], { date: "2016-01-08", round: 1 }).world;
  const synced = syncPeople(texted, { date: "2016-01-08" });
  assert.equal(synced.circle.people[0].role, "writes for Example Council");
  assert.match(synced.phone.threads[0].role, /writes for Example Council/);
});

test("a friend known only as Georgia is herself; a country he knows nobody by the name of is still a country (B-9)", () => {
  const friend = { ...world(), circle: { people: [{ id: "g", name: "Georgia", group: "people", stage: "friend" }, { id: "k", name: "United Kingdom", group: "people" }] } };
  const out = withChatsOnPhone(friend, [letter("c1", "Georgia", "Pub later?", "Georgia"), letter("c2", "Chad", "A notice.", "Chad"), letter("c3", "Your licence", "It is due.")], { mine: ["Test Player"], round: 2 });
  assert.deepEqual(out.world.phone.threads.map((t) => [t.author, t.country]).sort(), [["Chad", "Chad"], ["Georgia", ""], ["Your licence", "United Kingdom"]], "and his own country is never a person");
});
