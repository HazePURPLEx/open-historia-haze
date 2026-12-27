/*! Open Historia — setting something up whole, in one reply © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "I want you to review all the systems in place and show/explain to the advisor how to correctly update them. Atm a app
// gets created but i have to send a dozen messages to make it work" (HazePURPLEx, 2026-12-17). Each system's own block
// says which fields a line takes; none said which of them a thing needs before it works. Two helps, both read just before
// the Advisor answers, in one person's life sim:
//
//   SETTING_UP       what each thing needs to work at all, in one reply, with sensible figures for what he left out
//   unfinishedBlock  what the records hold half set up now, for it to finish
//
// Both only ever ask for what is blank; nothing here changes a record.
import { normalizeCharacter, regularTimes } from "./character.js";
import { ageNumber, isAgeless } from "./ages.js";
import { MARKS_ASKED, knowsAge, normalizeCircle } from "./circle.js";
import { normalizeHousehold } from "./household.js";
import { robotNamed } from "./robotPeople.js";
import { GROWING_STAGES, normalizeVentures } from "./ventures.js";
import { diffGameDays, isGameDate } from "./gameDates.js";

export const SETTING_UP = [
  "[Setting Something Up: Whole, in This One Reply]",
  "When he starts, buys, founds, joins or takes on something, file every line it needs to work now, in this reply, so that he never has to send a second message for it. What he did not say you fill in yourself with a sensible figure for that thing, there and then; never ask him for it, and never leave it out. End with one short line in the story's own voice, or JAX's, saying which figures you filled in, so he can change one.",
  "- An app, game, site, channel or other online business: one venture add with kind, stage, owner, about (one or two sentences), tiers (or its price to buy, where it is sold once), cut (70 on an app store, 100 on his own site), costs and quality; stage: building, launched if it is out already, idea only while he is just talking about it. launch: the day he gave, now, or hold. WHEN IT LAUNCHES IS THE ONE THING YOU NEVER FILL IN: where he has not said, leave launch out and ask him when in your closing line, once. Where he wants someone else to run it, auto: yes.",
  "- A café, club, gym, agency or other business: one venture add with its exact kind, stage, owner and about; its price, staff and wages are the kind's usual unless he says otherwise. Where it has not opened, launch: its opening day, if he gave one. A building it uses is an item with used by.",
  "- A company: one character business add with kind, location, status, account: yes, then business money for what he puts into it. What it sells is a venture with owner: <the company>.",
  "- A product update he has made: a venture release with its size and date, never only a note.",
  "- A job or a course: job add with role, pay, hours, started; study add with kind, subject, year, started, ends.",
  "- A home or a building: item add with category Properties, location, price, value and, where it is so, home: yes, residents, owed, rate, years.",
  "- Money in or out that repeats (rent, a loan, a subscription, an allowance): regular add with kind, amount, every.",
  "- Someone new he met: circle add with group, role, born (or their age), met, stage and notes. Someone who now works for him: role, where, orders and, for a secret agent, the deal.",
  "- A cult: cult add with head, ranks (lowest first), rules and duties (place: a town, only where he says to spread it there); then a member line for each who joins, with her rank.",
  "- A false name: identity add with cover, look, voice, known by and status; then its papers as items held by it.",
  "- Something he does regularly: a routine with every, where and builds. Something agreed for one day: plan add with date, time, where and with.",
  "- Research: science research start with the technology's name and funding. Ground he takes: ledger turf add with kind, where, pays and per.",
].join("\n");

// The things half set up, as [what, what it lacks], the ones that stop it working first. Only blanks: a field he or the
// story filled in, however oddly, is never called wrong.
export const unfinishedIn = (world, { date = "" } = {}) => {
  const gaps = [];
  const add = (name, what) => gaps.push({ name, what });
  const sheet = normalizeCharacter(world?.character);
  for (const venture of normalizeVentures(world?.ventures).ventures) {
    if (venture.stage === "closed") continue;
    if (!venture.about && (venture.stage === "building" || GROWING_STAGES.includes(venture.stage))) add(venture.name, "nothing says what it is: about, on a [VENTURE] update line");
  }
  for (const business of sheet.businesses) {
    if (/closed|sold/.test(business.status)) continue;
    const blank = [business.kind ? "" : "kind", business.location ? "" : "location"].filter(Boolean);
    if (blank.length) add(business.name, `${blank.join(" and ")}, on a [CHARACTER] business update line`);
  }
  // (A job in its first month: one still unpaid after it is meant to be.)
  const fresh = (started) => !isGameDate(started) || !isGameDate(date) || diffGameDays(started, date) <= 31;
  for (const job of sheet.jobs) if (job.status === "working" && !(job.pay > 0) && fresh(job.started)) add(job.name, "a job with no pay, so it pays him nothing: pay a year, on a [CHARACTER] job update line");
  for (const regular of sheet.regular) if (!(regular.amount > 0)) add(regular.name, "no amount, so nothing is paid: amount, on a [CHARACTER] regular update line");
    else if (!regularTimes(regular.every)) add(regular.name, "how often isn't clear, so nothing is paid: every, on a [CHARACTER] regular update line");
  for (const person of normalizeCircle(world?.circle).people) {
    if (["dead", "retired"].includes(person.status)) continue;
    if (person.group === "secret" && !person.deal && !person.loyalty) add(person.name, "a secret agent with no deal: deal, on a [CIRCLE] update line");
  }
  for (const cult of normalizeHousehold(world?.household).cults) {
    const blank = [cult.ranks ? "" : "ranks", cult.rules ? "" : "rules", cult.duties ? "" : "duties"].filter(Boolean);
    if (blank.length) add(cult.name, `a cult with no ${blank.join(", ")}: on a [HOUSEHOLD] cult update line`);
  }
  return gaps;
};

// Everybody whose age is on no record: those he is with or talking to first, then the newest. (One marked an adult or a child is asked of only once he knows them well enough to be told. A robot has no age, nor has somebody ageless, and the dead need none.)
const CLOSE = ["wife", "girlfriend", "dating", "talking"];
export const agelessIn = (world) => {
  const household = normalizeHousehold(world?.household), fold = (value) => String(value ?? "").trim().toLowerCase();
  const said = new Set([household.brides, household.girlfriends, household.profiles, household.lovers, household.contacts].flat().filter((record) => ageNumber(record.age) !== null).map((record) => fold(record.name)));
  return normalizeCircle(world?.circle).people.filter((person) => !person.born && !isAgeless(person) && (!person.grown || knowsAge(person)) && person.status !== "dead" && !said.has(fold(person.name)) && !robotNamed(world, person.name))
    .map((person, at) => [CLOSE.includes(person.stage) ? CLOSE.indexOf(person.stage) : CLOSE.length, -at, person.name]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([, , name]) => name);
};

const TOLD = 6;
// Their ages apart from the rest: of anything else a sensible figure will do, and of an age never.
export const agesAsked = (world, marks = MARKS_ASKED) => {
  const names = agelessIn(world).slice(0, TOLD);
  return names.length ? `[No Age on Their Card]\n${names.join(", ")}. Where the story has said or plainly shown how old one of them is, file it in this reply: [CIRCLE] update | name: <name> | age: <years>${marks ? ", or grown: <adult or child> where only that is plain" : ""}. Their true age, never a guess; where it isn't clear, leave them out and say nothing of it.` : "";
};
export const unfinishedBlock = (world, { date = "" } = {}) => {
  const gaps = unfinishedIn(world, { date }), ages = agesAsked(world);
  if (!gaps.length) return ages;
  return [
    "[Half Set Up: Finish These in This Reply]",
    "These were set up with something missing. Fill each in with its line, with what the story has said of it or else a sensible figure, whatever he is talking about, and leave out of the story that you did:",
    ...gaps.slice(0, TOLD).map(({ name, what }) => `- ${name}: ${what}.`),
    ...(ages ? ["", ages] : []),
  ].join("\n");
};
