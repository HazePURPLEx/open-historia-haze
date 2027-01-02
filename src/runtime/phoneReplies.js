/*! Open Historia — what a text on his phone changes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Plans made by text go nowhere … they text like novelists … a text doesn't change how someone feels about you" (the
// phone plan, HazePURPLEx, 2026-12-16). Whoever answers a text (AI/gameplay.js answerPhoneText, sendPhoneTextFirst)
// gives, in that same answer: up to three texts sent together, a plan the two of them have settled, changed or called
// off, whether he has just gone up or down with them and why, how they text, and, where asked, what they remember of
// older texts. Here is what they are told of it (textAskLines) and what is made of it (withTextAnswer).
//
// The game decides what stands: a plan is for a real day from today on, at most PLAN_DAYS_MOST ahead; how they see him
// moves one step, once a day; and none of it touches what they are to him, which is his word (circle.js STAGES).
//
// Pure, and runs in bare node.

import { addGameDays, diffGameDays, isGameDate } from "./gameDates.js";
import { STANDINGS, normalizeCircle, withPerson } from "./circle.js";
import { normalizeSchedule, timeOf, withPlan, withoutPlan } from "./schedule.js";
import { textThreadWith, textsToFold, withText, withThreadKept } from "./phoneTexts.js";
import { TALK_FACES } from "./talk/faces.js";

export const PLAN_DAYS_MOST = 400;
export const MORE_TEXTS_MOST = 2;
export const PLAN_ACTIONS = Object.freeze(["none", "made", "changed", "cancelled"]);
export const FEELING_MOVES = Object.freeze(["same", "warmer", "colder"]);

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 400) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => clean(value, 120).toLocaleLowerCase();
const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const weekday = (date) => WEEKDAYS[((diffGameDays("2001-01-01", date) % 7) + 7) % 7];

// His plans with someone still to come, soonest first.
export const plansWith = (schedule, name, today) => normalizeSchedule(schedule).plans
  .filter((plan) => plan.status === "planned" && isGameDate(today) && diffGameDays(today, plan.date) >= 0
    && plan.with.split(/\s*(?:,|&|\band\b)\s*/i).some((who) => fold(who) === fold(name)));

// What whoever writes is told of the rest of the answer. i18n-ignore: the model's instructions, never shown.
export const textAskLines = (world, author, { date = "", him = "him", first = false, call = false, robot = false, face = "" } = {}) => {
  const thread = author ? textThreadWith(world?.phone, author) : null;
  const others = list(world?.phone?.threads).filter((entry) => entry?.style && fold(entry.author) !== fold(author)).slice(-6);
  const foldable = textsToFold(thread, { player: him });
  const days = isGameDate(date) ? [0, 1, 2, 3, 4, 5, 6, 7].map((step) => addGameDays(date, step)).map((day, step) => `${step === 0 ? "today " : step === 1 ? "tomorrow " : ""}${weekday(day)} ${day}`).join(", ") : "";
  return [
    face ? face : call ? "HOW YOU SPEAK: you are on the phone with him, talking, not texting. Say what you say aloud, one to three short sentences, as people really talk: half-finished thoughts, a laugh, a silence put in words. No texting style, no emojis. \"more\" stays empty. \"endsCall\" is true only when you hang up or say goodbye with this." : "HOW LONG: text as people do. Most texts are one short line, often under 12 words, and hardly any run past 30. \"more\" holds a second or third text only where you would send them separately, straight after. A one-word answer is fine. No speeches, no string of clever lines, no joke or comeback in every text, and not always a question at the end. Earlier texts above may be far longer than that: never copy their length.",
    face ? "\"style\": leave it empty." : !author && others.length
      ? `THEIR TEXTING STYLES, which never change: ${others.map((entry) => `${entry.author}: ${entry.style}`).join("; ")}. Whoever writes keeps to theirs, given back in "style"; someone not listed gets one of their own, unlike these, in under 15 words.`
      : thread?.style
      ? `YOUR TEXTING STYLE, which never changes: ${thread.style}. Give it back in "style" as it is.`
      : `"style": how you always text, in under 15 words, from who you are, your age and your work (length, capitals, punctuation, emojis or none, abbreviations, how quickly you get to the point).${others.length ? ` Plainly unlike these: ${others.map((entry) => `${entry.author}: ${entry.style}`).join("; ")}.` : ""}`,
    // (A robot he built has none of a person's: robotPeople.js.)
    robot ? "\"planAction\": \"none\". \"feeling\": \"same\". \"photo\": leave it empty." : `PLANS: "planAction" is "made" only when both of you have now agreed, ${face ? "in this talk" : "in these texts"}, to meet or do something on a particular day, and your own ${face ? "words" : "text"} may be ${face ? "what" : "the one that"} agrees. An offer, a maybe, or a question nobody has answered is "none". "changed" when you both move one you have, "cancelled" when either of you calls it off. Then planWhat (a few words: "Dinner at Lokal"), planDate (YYYY-MM-DD), planTime ("21:00", or morning, afternoon, evening or night where no time was said) and planWhere. Otherwise "none" and the rest empty.${first ? " He has not answered yet, so never \"made\" here." : ""}${days ? ` The days: ${days}.` : ""}`,
    robot ? "" : `FEELINGS: "feeling" is "warmer" or "colder" only where what he has just ${face ? "said" : "texted"} truly changes how you see him; most ${face ? "talk changes" : "texts change"} nothing ("same"). feelingWhy: why, in a few words, as you would put it yourself.`,
    robot || face ? "" : call ? "\"photo\": leave it empty." : "PHOTOS: \"photo\" is what a photo you send with this shows, in one plain sentence, only where he asked for one or you would truly send one (your dog, the view, what you are wearing out): most texts have none. Everyday and clothed, never nude or sexual.",
    foldable
      ? `"memory": some of your older texts with him are about to be put away. Write, in under 120 words, what you would still remember of them together with what you remember already: what was said that matters, promises, jokes you share, anything he told you about himself. The texts:\n${foldable.lines}`
      : "\"memory\": leave it empty.",
  ].filter(Boolean).join("\n\n");
};

// The same of a plan, for a group chat. i18n-ignore: the model's instructions, never shown.
export const groupPlanLine = (date) => `PLANS: "planAction" is "made" only when he and at least one of them have now agreed to do something on a particular day; an offer or a maybe is "none". "changed" when one they have is moved, "cancelled" when it is called off. Then planWhat, planWith (who is coming, by their names as listed), planDate (YYYY-MM-DD), planTime and planWhere; otherwise "none" and the rest empty. Today is ${isGameDate(date) ? `${weekday(date)} ${date}` : date}.`;

// Their answer, read: whatever is missing or not one of its words is nothing.
export const readTextAnswer = (payload) => {
  const said = payload && typeof payload === "object" ? payload : {};
  const pick = (value, words) => (words.includes(fold(value)) ? fold(value) : words[0]);
  const texts = [said.text, ...list(said.more).slice(0, MORE_TEXTS_MOST)].map((text) => String(text ?? "").trim()).filter(Boolean);
  return {
    texts,
    photo: clean(said.photo, 300),
    // (Face to face: what they do, and how they look.)
    does: clean(said.does, 400),
    face: TALK_FACES.includes(fold(said.face)) ? fold(said.face) : "",
    endsCall: said.endsCall === true,
    style: clean(said.style, 160),
    memory: clean(said.memory, 1200),
    plan: { action: pick(said.planAction, PLAN_ACTIONS), what: clean(said.planWhat, 120), date: clean(said.planDate, 20), time: clean(said.planTime, 20), where: clean(said.planWhere, 120) },
    feeling: pick(said.feeling, FEELING_MOVES),
    why: clean(said.feelingWhy, 200),
  };
};

// The schedule with the plan they settled: { schedule, id (the plan made or changed, "" for none), did }.
// `names`: whoever may have had it with him already (a group's members); by default the one it is with.
export const settledPlan = (schedule, author, plan, { date, kind, names = [author] }) => {
  const s = normalizeSchedule(schedule);
  const none = { schedule: s, id: "", did: "" };
  if (plan.action === "none" || !isGameDate(date)) return none;
  const theirs = [...new Map(names.flatMap((name) => plansWith(s, name, date)).map((entry) => [entry.id, entry])).values()];
  const ahead = isGameDate(plan.date) ? diffGameDays(date, plan.date) : NaN;
  const real = ahead >= 0 && ahead <= PLAN_DAYS_MOST;
  // Which of their plans it is: the one of that day, else the one that says the same, else the next.
  const known = theirs.find((entry) => entry.date === plan.date) || theirs.find((entry) => plan.what && fold(entry.what) === fold(plan.what)) || (plan.action === "made" ? null : theirs[0]) || null;
  if (plan.action === "cancelled") return known ? { schedule: withoutPlan(s, known.id), id: "", did: `${known.what} called off` } : none;
  if (known && (real || !plan.date)) {
    const time = timeOf(plan.time);
    const next = withPlan(s, { ...known, date: real ? plan.date : known.date, what: plan.what || known.what, where: plan.where || known.where, ...(plan.time ? { time, part: time ? "" : plan.time } : {}) });
    return { schedule: next, id: known.id, did: `${plan.what || known.what} changed` };
  }
  if (!real || !plan.what) return none;
  const before = new Set(s.plans.map((entry) => entry.id));
  const next = withPlan(s, { date: plan.date, part: plan.time, time: timeOf(plan.time), what: plan.what, where: plan.where, with: author, kind, source: "text" });
  const made = next.plans.find((entry) => !before.has(entry.id));
  return made ? { schedule: next, id: made.id, did: `${made.what} on ${made.date}` } : none;
};

// The world after someone's text to him (or their answer): their texts in the conversation, the plan on his schedule,
// how they see him a step up or down, how they text and what they remember kept. { world, texts, did: [what changed] }
// `call`: the call it was said on (its id), where they are speaking; `here`: the place, where that was face to face.
export const withTextAnswer = (world, person, payload, { date = "", round = 0, call = "", here = "" } = {}) => {
  const answer = readTextAnswer(payload);
  const author = person.author;
  const did = [];
  // (What somebody in front of him does comes before what they say, and may be all there is.)
  const lines = [...(here && answer.does ? [{ text: answer.does, done: true }] : []), ...answer.texts.map((text) => ({ text }))];
  if (!lines.length) return { world, texts: [], did };
  const circle = normalizeCircle(world?.circle);
  const card = circle.people.find((entry) => fold(entry.name) === fold(author)) || null;
  const before = textThreadWith(world?.phone, author);
  const settled = settledPlan(world?.schedule, author, answer.plan, { date, kind: ["dating", "girlfriend", "wife"].includes(card?.stage) ? "date" : "social" });
  if (settled.did) did.push(settled.did);
  let phone = world?.phone;
  lines.forEach((line, index) => {
    phone = withText(phone, person, { from: "them", ...line, date, round, ...(call ? { call } : {}), ...(here ? { here } : {}), ...(index ? { more: true } : {}), ...(settled.id && index === lines.length - 1 ? { plan: settled.id } : {}) });
  });
  if (answer.photo && !call) phone = withText(phone, person, { from: "them", text: answer.photo, date, round, photo: true, more: true });
  const kept = {};
  if (!call && !before?.style && answer.style) kept.style = answer.style;
  const foldable = textsToFold(before);
  if (foldable && answer.memory) Object.assign(kept, { memory: answer.memory, remembered: foldable.to });
  // One step, once a day, and only for someone on his cards.
  let people = null;
  if (card && answer.feeling !== "same" && before?.felt !== date) {
    const at = STANDINGS.indexOf(card.standing || "neutral");
    const next = STANDINGS[Math.max(0, Math.min(STANDINGS.length - 1, at + (answer.feeling === "warmer" ? 1 : -1)))];
    if (next !== card.standing || answer.why) {
      people = withPerson(circle, { ...card, standing: next, ...(answer.why ? { feels: answer.why } : {}) });
      if (next !== card.standing) did.push(`${card.name}: ${card.standing || "neutral"} → ${next}`);
      kept.felt = date;
    }
  }
  if (Object.keys(kept).length) phone = withThreadKept(phone, author, kept);
  return {
    world: { ...world, phone, ...(settled.did ? { schedule: settled.schedule } : {}), ...(people ? { circle: people } : {}) },
    texts: answer.texts,
    did,
  };
};
