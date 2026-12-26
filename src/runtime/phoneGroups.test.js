// Group chats, calls, photos and the dating app (the phone plan, HazePURPLEx, 2026-12-16).
import test from "node:test";
import assert from "node:assert/strict";
import { datesToSee, groupEndsWithHis, groupLines, groupOf, normalizeDating, readGroupAnswer, withDateSeen, withDates, withGroupLeft, withGroupMessages, withGroupRead, withNewGroup } from "./phoneGroups.js";
import { normalizePhone, pastWithHimLine, phoneTextsPromptBlock, textThreadLines, textThreadWith, waitingOnHim, withText } from "./phoneTexts.js";
import { settledPlan, textAskLines, withTextAnswer } from "./phoneReplies.js";
import { withMatch } from "./phoneLife.js";
import { syncPeople } from "./people.js";

const DAY = "2016-02-06";
const GROUP = { id: "g1", name: "Friday lot", members: ["Clemency Ashworth", "Nell Draycott"] };

test("a group keeps its people and what each said, and only its own people speak in it", () => {
  let phone = withNewGroup(normalizePhone({}), GROUP);
  phone = withGroupMessages(phone, "g1", [{ from: "player", text: "Friday?", date: DAY, round: 3 }]);
  const said = readGroupAnswer(groupOf(phone, "g1"), { messages: [{ from: "Clemency", text: "yes!!" }, { from: "Nell Draycott", text: "after ten" }, { from: "Rosalind", text: "who is this" }, { from: "Nell Draycott", text: "" }] });
  assert.deepEqual(said, [{ from: "Clemency Ashworth", text: "yes!!" }, { from: "Nell Draycott", text: "after ten" }]);
  phone = normalizePhone(withGroupMessages(phone, "g1", said.map((entry) => ({ ...entry, date: DAY, round: 3 }))));
  const group = groupOf(phone, "g1");
  assert.equal(group.messages.length - group.readTo, 2, "theirs wait to be read");
  assert.equal(groupOf(withGroupRead(phone, "g1"), "g1").readTo, 3);
  assert.match(groupLines(group, { player: "Zandar" }), /^Zandar \(2016-02-06\): Friday\?\nClemency Ashworth/);
  assert.match(phoneTextsPromptBlock({ phone }, { round: 3, player: "Zandar" }), /Group chat "Friday lot" \(Clemency Ashworth, Nell Draycott\)/);
  assert.equal(withNewGroup(phone, { id: "g2", members: ["Only one"] }).groups.length, 1, "one person is no group");
  const plan = settledPlan({}, "Clemency Ashworth, Nell Draycott", { action: "made", what: "Drinks", date: "2016-02-12", time: "9pm", where: "Almack's" }, { date: DAY, kind: "social", names: GROUP.members });
  assert.equal(plan.schedule.plans[0].with, "Clemency Ashworth, Nell Draycott");
});

test("what is said on a call is kept as said on the phone, and leaves nobody waiting for a text", () => {
  const person = { author: "Clemency Ashworth" };
  let phone = withText({}, person, { from: "player", text: "(rang them)", date: DAY, call: "c1" });
  const world = withTextAnswer({ phone }, person, { text: "Hello? Zandar?", photo: "her desk", more: [] }, { date: DAY, call: "c1" }).world;
  const thread = textThreadWith(world.phone, person.author);
  assert.deepEqual(thread.messages.map((message) => [message.call, Boolean(message.photo)]), [["c1", false], ["c1", false]], "no photo on a call");
  assert.match(textThreadLines(thread, { player: "Zandar" }), /\[said on the phone\]: Hello\? Zandar\?/);
  assert.deepEqual(waitingOnHim(world.phone, DAY), []);
  assert.match(textAskLines(world, person.author, { date: DAY, call: true }), /HOW YOU SPEAK/);
  assert.doesNotMatch(textAskLines(world, person.author, { date: DAY, call: true }), /HOW LONG/);
});

test("a photo comes as a message of its own, told in words", () => {
  const person = { author: "Clemency Ashworth" };
  const { world } = withTextAnswer({ phone: {} }, person, { text: "look at this", photo: "The Thames at dusk from Waterloo Bridge" }, { date: DAY });
  assert.deepEqual(textThreadWith(world.phone, person.author).messages.map((message) => [message.text, message.photo === true]), [["look at this", false], ["The Thames at dusk from Waterloo Bridge", true]]);
});

const PERSON = { name: "Priya Nair", age: 22, job: "Junior doctor", bio: "will cancel, will feel bad", looks: "dark hair, tired eyes", personality: "dry", likesHim: true, opener: "is that your real job" };
test("the dating app keeps adults he does not know, and never tells who likes him before he answers", () => {
  const { phone, added } = withDates({}, [PERSON, { ...PERSON, name: "Kid", age: 17 }, { ...PERSON, name: "Nell Draycott" }, { ...PERSON, age: 23 }], { known: ["Nell Draycott"], date: DAY });
  assert.equal(added >= 1, true);
  assert.deepEqual(normalizeDating(phone.dating).profiles.map((entry) => entry.name), ["Priya Nair"]);
  const passed = withDateSeen(phone, datesToSee(phone)[0].id, "passed");
  assert.equal(datesToSee(passed).length, 0);
  assert.equal(withDates(passed, [PERSON], { date: DAY }).added, 0, "never shown twice");
  assert.equal(normalizeDating({ profiles: [{ ...PERSON, age: 16 }] }).profiles.length, 0);
});

test("a match joins his cards with their first message, and is known to be someone he has never met", () => {
  const { phone } = withDates({}, [PERSON], { date: DAY });
  const [entry] = datesToSee(phone);
  const world = syncPeople(withMatch({ phone, circle: { people: [] } }, entry, { date: DAY, round: 4 }));
  const card = world.circle.people.find((person) => person.name === "Priya Nair");
  assert.equal(card.born, "1994");
  assert.equal(card.stage, "", "talking only once he answers");
  assert.equal(world.household.profiles[0].looks, "dark hair, tired eyes");
  assert.equal(textThreadWith(world.phone, "Priya Nair").messages[0].text, "is that your real job");
  assert.match(pastWithHimLine(world, "Priya Nair"), /matched on a dating app and have only texted/);
  const replied = syncPeople({ ...world, phone: withText(world.phone, { author: "Priya Nair" }, { from: "player", text: "sadly", date: DAY }) });
  assert.equal(replied.circle.people[0].stage, "talking");
});

test("his message to a group waits until any of them answer, or all of them read it and leave it", () => {
  const his = { from: "player", text: "Friday?", date: DAY, round: 3 }, begun = withNewGroup(normalizePhone({}), GROUP);
  const asked = normalizePhone(JSON.parse(JSON.stringify(withGroupMessages(begun, "g1", [{ ...his, waits: true }])))), last = (phone) => groupOf(phone, "g1").messages.at(-1);
  assert.equal(last(asked).waits, true, "closed there, it still waits when the game is opened again");
  assert.equal(groupOf(withGroupMessages(asked, "g1", [{ from: "Nell Draycott", text: "after ten", date: DAY, round: 3 }]), "g1").messages.some((message) => message.waits), false, "one answer is the group's");
  assert.equal(last(withGroupLeft(asked, "g1")).waits, undefined);
  const long = "Friday, ".repeat(400), kept = withGroupMessages(begun, "g1", [{ ...his, text: long }]);
  assert.ok(groupEndsWithHis(groupOf(asked, "g1"), "Friday?")); assert.ok(groupEndsWithHis(groupOf(kept, "g1"), long) && groupEndsWithHis(groupOf(kept, "g1"), last(kept).text), "a long one asked about again is known too");
  assert.ok(!groupEndsWithHis(groupOf(asked, "g1"), "Saturday?"));
  const plain = withGroupMessages(begun, "g1", [his]);
  assert.equal(groupLines(groupOf(asked, "g1")), groupLines(groupOf(plain, "g1")));
  assert.equal(phoneTextsPromptBlock({ phone: asked }, { round: 3 }), phoneTextsPromptBlock({ phone: plain }, { round: 3 }), "the AI reads the same words either way");
});
