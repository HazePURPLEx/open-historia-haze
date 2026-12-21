// A chat with a country, brought to his phone, is the country's conversation, never a person's ("people text me under
// kingdom kingdom", HazePURPLEx, 2026-12-21). Invented data only.
import test from "node:test";
import assert from "node:assert/strict";
import { withChatsOnPhone } from "./phoneChats.js";
import { peopleOfHisLife, phoneTextsPromptBlock, waitingOnHim } from "./phoneTexts.js";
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
