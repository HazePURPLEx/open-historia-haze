// What a text changes: a plan both agreed, how they see him, how they text, what they remember (the phone plan,
// HazePURPLEx, 2026-12-16).
import test from "node:test";
import assert from "node:assert/strict";
import { plansWith, textAskLines, withTextAnswer } from "./phoneReplies.js";
import { PHONE_MESSAGES_MOST, normalizePhone, textThreadLines, textThreadWith, waitingOnHim, withText } from "./phoneTexts.js";
import { advisorScheduleBlock, applyScheduleOps, nextMeeting, normalizeSchedule, partOfTime, plansWithBlock, readScheduleLines, timeLabel, timeOf } from "./schedule.js";

const DAY = "2016-02-06";
const ROS = { author: "Rosalind Ashworth", role: "Editor" };
const start = (card = {}) => ({
  circle: { people: [{ name: ROS.author, group: "people", met: "Almack's", standing: "neutral", ...card }] },
  schedule: {}, phone: withText({}, ROS, { from: "player", text: "Tonight, 9pm, Lokal?", date: DAY, round: 9 }),
});
const answer = (more = {}) => ({ from: ROS.author, role: "", text: "Fine. 9. Don't be late.", more: [], style: "full stops, no emojis", planAction: "none", planWhat: "", planDate: "", planTime: "", planWhere: "", feeling: "same", feelingWhy: "", memory: "", ...more });
const AGREED = { planAction: "made", planWhat: "Dinner at Lokal", planDate: DAY, planTime: "21:00", planWhere: "Lokal" };
const say = (world, more, date = DAY) => withTextAnswer(world, ROS, answer(more), { date, round: 9 });

test("a dinner they both agree to by text is on his schedule, with its time, place and who", () => {
  const { world, did } = say(start(), AGREED);
  const [plan] = normalizeSchedule(world.schedule).plans;
  assert.deepEqual([plan.date, plan.time, plan.part, plan.what, plan.where, plan.with, plan.source], [DAY, "21:00", "evening", "Dinner at Lokal", "Lokal", ROS.author, "text"]);
  assert.equal(textThreadWith(world.phone, ROS.author).messages.at(-1).plan, plan.id);
  assert.equal(did.length, 1);
  assert.match(plansWithBlock(world, ROS.author, DAY), /\(9pm\): Dinner at Lokal/);
  assert.equal(nextMeeting(world.schedule, DAY), null);
  assert.equal(nextMeeting(world.schedule, DAY, { tonight: true }).days, 0, "tonight's is asked about before a skip");
});

test("moving it moves that plan, agreeing it twice makes no second one, and calling it off takes it out", () => {
  const made = say(start(), AGREED).world;
  const again = say(made, AGREED).world;
  assert.equal(again.schedule.plans.length, 1);
  const moved = say(again, { planAction: "changed", planDate: "2016-02-10", planTime: "8pm" }).world;
  assert.deepEqual(moved.schedule.plans.map((plan) => [plan.date, plan.time, plan.what, plan.where]), [["2016-02-10", "20:00", "Dinner at Lokal", "Lokal"]]);
  assert.deepEqual(say(moved, { planAction: "cancelled" }).world.schedule.plans, []);
});

test("an offer, a day gone by, one years off or one with no day makes no plan", () => {
  for (const more of [{}, { ...AGREED, planDate: "2016-02-01" }, { ...AGREED, planDate: "2019-01-01" }, { ...AGREED, planDate: "Wednesday" }, { ...AGREED, planWhat: "" }, { planAction: "cancelled" }]) {
    assert.equal(normalizeSchedule(say(start(), more).world.schedule).plans.length, 0, JSON.stringify(more));
  }
});

test("a text moves how they see him one step, once a day, and never past the ends", () => {
  const warm = say(start(), { feeling: "warmer", feelingWhy: "he made a decision at last" }).world;
  assert.deepEqual([warm.circle.people[0].standing, warm.circle.people[0].feels], ["warm", "he made a decision at last"]);
  assert.equal(say(warm, { feeling: "warmer" }).world.circle.people[0].standing, "warm", "once a day");
  assert.equal(say(warm, { feeling: "warmer" }, "2016-02-07").world.circle.people[0].standing, "close");
  assert.equal(say(start({ standing: "hostile" }), { feeling: "colder", feelingWhy: "no" }).world.circle.people[0].standing, "hostile");
  assert.equal(say(start({ stage: "talking" }), { feeling: "warmer" }).world.circle.people[0].stage, "talking", "never what they are to him");
});

test("two texts sent together are one answer: nobody is left waiting on him by them", () => {
  const { world, texts } = say(start(), { more: ["And bring a coat.", "It's freezing.", "Third"] });
  assert.equal(texts.length, 3);
  assert.deepEqual(textThreadWith(world.phone, ROS.author).messages.map((message) => Boolean(message.more)), [false, false, true, true]);
  assert.deepEqual(waitingOnHim(world.phone, DAY), []);
});

test("how someone texts is set once and kept, and the next is told to be unlike it", () => {
  const world = say(start()).world;
  assert.equal(textThreadWith(say(world, { style: "lots of emojis" }).world.phone, ROS.author).style, "full stops, no emojis");
  assert.match(textAskLines(world, ROS.author, { date: DAY }), /YOUR TEXTING STYLE, which never changes: full stops/);
  assert.match(textAskLines(world, "Clemency", { date: DAY }), /Plainly unlike these: Rosalind Ashworth: full stops/);
  assert.match(textAskLines(world, ROS.author, { date: DAY }), /today Saturday 2016-02-06, tomorrow Sunday 2016-02-07/);
});

test("nothing is deleted at 80 texts, and the oldest are folded into what they remember", () => {
  let phone = {};
  for (let index = 0; index < 100; index += 1) phone = withText(phone, ROS, { from: index % 2 ? "them" : "player", text: `text ${index}`, date: DAY, round: 1 });
  assert.equal(textThreadWith(phone, ROS.author).messages.length, 100);
  assert.ok(PHONE_MESSAGES_MOST >= 1000);
  const world = { ...start(), phone };
  assert.match(textAskLines(world, ROS.author, { date: DAY }), /about to be put away[\s\S]*text 0\n[\s\S]*text 64$/);
  const folded = say(world, { memory: "He promised her the story." }).world;
  const thread = textThreadWith(folded.phone, ROS.author);
  assert.equal(thread.messages.length, 101);
  assert.equal(thread.remembered, 65);
  const shown = textThreadLines(thread, { player: "Zandar" });
  assert.match(shown, /^What you remember of your older texts with Zandar: He promised her the story\./);
  assert.ok(!shown.includes("text 64\n") && shown.includes("text 65"));
  assert.match(textAskLines(folded, ROS.author, { date: DAY }), /"memory": leave it empty/);
  assert.equal(normalizePhone(normalizePhone(folded.phone)).threads[0].remembered, 65);
});

test("an answer with nothing but its text is still an answer, and an empty one changes nothing", () => {
  const world = start();
  assert.equal(withTextAnswer(world, ROS, { text: "Yes" }, { date: DAY }).texts.length, 1);
  assert.equal(withTextAnswer(world, ROS, { text: "" }, { date: DAY }).world, world);
});

test("a plan's time is read as it is said, and settles its part of the day", () => {
  assert.deepEqual(["9pm", "9.30 pm", "21:00", "12am", "noon", "9", "25:00"].map(timeOf), ["21:00", "21:30", "21:00", "00:00", "", "", ""]);
  assert.deepEqual(["21:30", "09:00", "00:00"].map(timeLabel), ["9:30pm", "9am", "12am"]);
  assert.deepEqual(["21:00", "23:00", "03:00", "13:00"].map(partOfTime), ["evening", "night", "night", "afternoon"]);
  const filed = applyScheduleOps({}, readScheduleLines("[SCHEDULE] plan add | date: 2016-02-12 | time: 7:30pm | what: Dinner | with: Clemency"), { date: DAY });
  const plans = normalizeSchedule(filed.schedule ?? filed).plans;
  assert.deepEqual([plans[0].time, plans[0].part], ["19:30", "evening"]);
  assert.match(advisorScheduleBlock({ schedule: { plans } }, DAY), /7:30pm/);
});

test("a home kept as a country alone gives way to the place he lives", async () => {
  const { homeOf } = await import("./person.js");
  assert.equal(homeOf({ person: { home: "United Kingdom" }, schedule: { settings: { home: "London" } } }), "London");
  assert.equal(homeOf({ person: { home: "14 Frith Street, Soho" }, schedule: { settings: { home: "London" } } }), "14 Frith Street, Soho");
  assert.equal(homeOf({ person: { home: "United Kingdom" } }), "United Kingdom");
});
