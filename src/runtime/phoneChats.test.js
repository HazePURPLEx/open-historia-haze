// His Diplomacy conversations on his phone, and the panel gone (HazePURPLEx, 2026-12-16).
import test from "node:test";
import assert from "node:assert/strict";
import { withChatsOnPhone } from "./phoneChats.js";
import { groupOf } from "./phoneGroups.js";
import { textThreadWith, unreadTexts, withText } from "./phoneTexts.js";
import { dockLaunchers } from "../Game/GameUI/hudDock.js";
import { sentLetterDate } from "../Game/GameUI/advisorDrafts.js";

const MINE = { mine: ["Zandar Zandarian"], round: 5 };
const side = (name) => ({ name });
const said = (role, text, time, speaker) => ({ role, text, time, speaker });
const world = (phone) => ({ circle: { people: [{ name: "JAX", group: "secret" }, { name: "Clemency Ashworth", group: "people" }, { name: "Nell Draycott", group: "people" }] }, phone });
const JAX = { id: "c1", countries: [side("Zandar Zandarian"), side("JAX")], messages: [said("user", "Find her.", "2016-01-08"), said("leader", "Done.", "2016-01-08", "JAX"), said("system", "Memory", "2016-01-08")] };

test("what he said in Diplomacy is on his phone once, read, with the texts already there", () => {
  const phone = withText(withText({}, { author: "JAX" }, { from: "player", text: "Morning", date: "2016-02-01" }), { author: "JAX" }, { from: "them", text: "Morning.", date: "2016-02-01" });
  const first = withChatsOnPhone(world(phone), [JAX], MINE);
  const thread = textThreadWith(first.world.phone, "JAX");
  assert.deepEqual(thread.messages.map((message) => [message.from, message.text]), [["player", "Find her."], ["them", "Done."], ["player", "Morning"], ["them", "Morning."]]);
  assert.equal(first.news.length, 0);
  assert.equal(thread.readTo, 3, "Morning. is still to be read");
  assert.equal(withChatsOnPhone(first.world, [JAX], MINE).world, first.world, "nothing new, nothing written");
});

test("what is written to a chat afterwards arrives as a text to read, and a rollback does not repeat it", () => {
  const { world: start } = withChatsOnPhone(world({}), [], MINE);
  const came = withChatsOnPhone(start, [JAX], MINE);
  assert.deepEqual(came.news, [{ from: "JAX", text: "Done." }]);
  assert.equal(unreadTexts(came.world.phone), 1);
  const more = { ...JAX, messages: [...JAX.messages, said("leader", "She is in Soho.", "2016-01-09", "JAX")] };
  const next = withChatsOnPhone(came.world, [more], MINE);
  assert.deepEqual(next.news, [{ from: "JAX", text: "She is in Soho." }]);
  const back = withChatsOnPhone(next.world, [JAX], MINE);
  assert.equal(back.news.length, 0);
  assert.deepEqual(withChatsOnPhone(back.world, [more], MINE).news.map((entry) => entry.text), ["She is in Soho."]);
});

test("a chat with several is a group on his phone, and a council is none of it", () => {
  const { world: start } = withChatsOnPhone(world({}), [], MINE);
  const table = { id: "c2", title: "Friday", countries: [side("Zandar Zandarian"), side("Clemency Ashworth"), side("Nell Draycott")], messages: [said("leader", "late", "2016-01-08", "Nell Draycott")] };
  const { world: done } = withChatsOnPhone(start, [table, { ...JAX, id: "c3", institutionId: "nato" }], MINE);
  assert.deepEqual(groupOf(done.phone, "chat-c2").messages.map((message) => message.from), ["Nell Draycott"]);
  assert.equal(done.phone.threads.length, 0);
});

test("the dock has no Diplomacy and no bell where his phone holds his conversations", () => {
  assert.deepEqual(dockLaunchers({ social: true, laws: false, diplomacy: false }), ["actions", "social"]);
  const phone = withText({}, { author: "JAX" }, { from: "player", text: "Find her.", date: "2016-02-06", fromDraft: "r1#0" });
  assert.equal(sentLetterDate({ id: "r1#0" }, [], phone), "2016-02-06");
});
