/*! Open Historia — what is coming up in his life © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Plan's "Coming up" (GameUI/plan/, docs/integration/one-look/plan.md): every day ahead that his records already give, in one list. His plans
// and appearances, what he has promised for a day, the days away, votes, birthdays, a baby due, research and a build nearly done, a course that ends, a launch he has
// planned, a deal's next step. Nothing is reckoned here that the game doesn't reckon elsewhere, nothing is saved, and the AI is told none of
// it. Pure.
import { compareGameDates, addGameDays, diffGameDays, isGameDate } from "./gameDates.js";
import { normalizeCharacter } from "./character.js";
import { normalizeDeals } from "./deals.js";
import { normalizeHousehold } from "./household.js";
import { ageOn, hasStopped } from "./ages.js";
import { birthdayOf } from "./expectingRecords.js";
import { birthdaysAhead } from "./phoneLife.js";
import { normalizeSchedule, weeksPlan, whenInDay } from "./schedule.js";
import { daysLeft, normalizeScience, withKnownTechs } from "./science.js";
import { normalizeVentures } from "./ventures.js";

export const AHEAD_DAYS = 366;
const APPEARANCE_DAYS = 56;
// Where a part of the day stands among the times of it.
const PART_AT = Object.freeze({ morning: "08:00", afternoon: "12:00", evening: "18:00", night: "22:00" });
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();

// [{ date, kind, what, more, to }], soonest first. `what`: what it is, in the records' own words where they have some, and `more` what stands
// beside it; `say`: the game's own words for what has none. `to`: where its name leads (GameUI/window/spots.js). `votes`: votes.js voteDays.
export const comingUp = (world, today, { votes = [], player = "", days = AHEAD_DAYS } = {}) => {
  if (!isGameDate(today)) return [];
  const rows = [], add = (date, kind, what, more = {}) => { if (isGameDate(date) && clean(what) && diffGameDays(today, date) >= 0 && diffGameDays(today, date) <= days) rows.push({ date, kind, what: clean(what), ...more }); };
  const schedule = normalizeSchedule(world?.schedule);
  for (const plan of schedule.plans) if (plan.status === "planned") add(plan.date, "plan", plan.what, { id: plan.id, at: plan.time || PART_AT[plan.part] || "", more: [clean(plan.where), whenInDay(plan)].filter(Boolean).join(", "), with: clean(plan.with) });
  // (An appearance comes round as his calendar says it does: the next two months of them, and any that begin after that.)
  // (One that comes round more than once a week is said by its next day alone: a daily show filled the page.)
  const said = new Set(), rounds = [];
  if (schedule.entries.length) for (const day of weeksPlan(world, today, APPEARANCE_DAYS / 7)) for (const item of day.items) if (item.kind === "appearance") { said.add(item.id); rounds.push({ id: item.id, date: day.date, what: item.what, more: clean(item.where) }); }
  for (const one of rounds) { const all = rounds.filter((other) => other.id === one.id); if (all.length <= APPEARANCE_DAYS / 7 + 1 || one === (all.find((other) => diffGameDays(today, other.date) >= 0) || all[0])) add(one.date, "appearance", one.what, { more: one.more }); }
  for (const entry of schedule.entries) if (entry.kind === "appearance" && entry.active && !said.has(entry.id)) add(entry.from, "appearance", entry.what, { more: clean(entry.where) });
  // (One he is on already stands under today.)
  for (const away of schedule.away) add(isGameDate(away.until) && diffGameDays(away.date, today) > 0 && diffGameDays(today, away.until) >= 0 ? today : away.date, "away", away.where || away.why || "Away", { until: away.until });
  // (His days in space, as his journey there wrote them: space/age/him.js. `up`: its name leads to the map of space.)
  for (const one of schedule.there || []) if (!one.until || diffGameDays(today, one.until) >= 0) add(diffGameDays(one.date, today) > 0 ? today : one.date, "away", one.where, { until: one.until, up: true });
  for (const vote of votes) add(vote.date, "vote", vote.name, { more: clean(vote.country), to: { kind: "vote", id: vote.id, name: vote.name }, stands: vote.stands === true, ...(vote.won && { won: vote.won }) });
  for (const { name, date, turns } of birthdaysAhead(world?.circle, today, days)) add(date, "birthday", name, { more: String(turns ?? ""), to: { kind: "person", name } });
  const household = world?.household ? normalizeHousehold(world.household) : null;
  // (His children who have no card of their own, as his phone's Calendar has them: expecting.js familyDays.)
  const carded = new Set((world?.circle?.people || []).filter((person) => person?.born).map((person) => clean(person.name).toLowerCase()));
  for (const child of household?.children || []) {
    const age = child.name && !child.died && child.life?.stance !== "letgo" && !carded.has(child.name.toLowerCase()) && !hasStopped(child, today) ? ageOn(child.born, today) : null;
    const turns = age === null ? undefined : [age, age + 1].find((years) => years > 0 && isGameDate(birthdayOf(child.born, years)) && diffGameDays(today, birthdayOf(child.born, years)) >= 0);
    if (turns) add(birthdayOf(child.born, turns), "birthday", child.name, { more: String(turns), to: { kind: "family", name: child.name } });
  }
  // (One he has let go is nobody's to wait for.)
  for (const baby of (household?.pregnancies || []).filter((one) => one.life?.stance !== "letgo")) add(baby.due, "baby", baby.mother, { to: { kind: "person", name: baby.mother } });
  // (A line of his log with a day still to come is something he has promised for that day: household.js dueSoon.)
  // (Not one that is among his plans for that day already: the same words, or the plan's and whom it is with.)
  const planned = (line) => rows.some((row) => { const text = clean(line.text).toLowerCase(), what = row.what.toLowerCase(); return row.kind === "plan" && row.date === line.date && (text === what || (Boolean(row.with) && text.includes(what) && text.includes(row.with.toLowerCase()))); });
  for (const line of household?.chronicle || []) if (line.date !== today && !planned(line)) add(line.date, "promise", line.text);
  const character = normalizeCharacter(world?.character);
  // (His own, which nobody else's list has.)
  for (const own of birthdaysAhead({ people: [{ name: "you", group: "circle", born: character.born }] }, today, days)) add(own.date, "own-birthday", String(own.turns));
  for (const study of character.studies) if (study.status === "attending") add(study.ends, "study", study.name);
  for (const build of character.builds || []) add(build.ready, "build", build.name, { to: { kind: "build", id: build.id, name: build.name } });
  if (world?.science) {
    const science = withKnownTechs(world.science, { world, player });
    for (const project of science.research) {
      const left = project.stalled ? null : daysLeft(science, project, { world, player });
      if (Number.isFinite(left)) add(addGameDays(today, Math.max(0, left)), "research", project.tech, { more: clean(project.lab), to: { kind: "research", name: project.tech } });
    }
  }
  for (const venture of normalizeVentures(world?.ventures).ventures) for (const release of venture.releases || []) if (release.status === "planned") add(release.date, "release", release.what, { more: venture.name, to: { kind: "company", id: venture.id, name: venture.name } });
  for (const deal of normalizeDeals(world?.deals).deals) {
    if (deal.next && !["declined", "ended", "off"].includes(deal.status)) add(deal.next.date, "deal", deal.next.what || deal.about || deal.with, { more: deal.with, to: { kind: "deal", id: deal.id, name: deal.with } });
    if (deal.status === "accepted") add(deal.ends, "deal-ends", deal.about || deal.with, { more: deal.with, to: { kind: "deal", id: deal.id, name: deal.with } });
  }
  return rows.sort((a, b) => compareGameDates(a.date, b.date) || KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || (a.at || "").localeCompare(b.at || "") || a.what.localeCompare(b.what));
};
// His word to other people, of those: what he has said he will do, and what he has planned with somebody.
// (`stranger(name)`: a plan to meet somebody he never has is his word to nobody yet.)
export const promisedAhead = (rows, stranger = () => false) => rows.filter((row) => row.kind === "promise" || (row.kind === "plan" && row.with && !stranger(row.with)));
const KIND_ORDER = ["vote", "plan", "promise", "appearance", "deal", "release", "away", "baby", "birthday", "own-birthday", "research", "build", "study", "deal-ends"];
// The phone's Calendar (GameUI/phoneCalendar.jsx) with all of that in it: `shown` is its own fortnight (phoneLife.js calendarOf), which has his plans,
// votes and birthdays on their days already. Each of its days gets what else there is, `ahead`, days it had nothing for are put in, and `later` is
// everything after the fortnight.
const ON_ITS_DAY = new Set(["plan", "away", "vote", "birthday", "baby", "appearance"]);
export const calendarWith = (shown, ahead, today, span) => {
  // (A plan on a day he is away is not among that day's own: schedule.js weekPlan.)
  const plans = new Set(shown.days.flatMap((day) => day.plans.map((plan) => plan.id)));
  const soon = ahead.filter((row) => (row.kind === "plan" ? !plans.has(row.id) : !ON_ITS_DAY.has(row.kind)) && diffGameDays(today, row.date) < span), had = new Set(shown.days.map((day) => day.date));
  const more = [...new Set(soon.map((row) => row.date))].filter((date) => !had.has(date)).map((date) => ({ date, index: diffGameDays(today, date), where: "", plans: [], items: [], birthdays: [], votes: [] }));
  return {
    days: [...shown.days, ...more].map((day) => ({ ...day, ahead: soon.filter((row) => row.date === day.date) })).sort((a, b) => a.index - b.index),
    later: ahead.filter((row) => diffGameDays(today, row.date) >= span),
  };
};
