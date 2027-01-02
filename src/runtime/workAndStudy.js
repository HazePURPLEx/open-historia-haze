/*! Open Historia — jobs he can take and courses he can start © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What is going where he lives, for the page Work and study (GameUI/you/WorkAndStudy.jsx). A job or a course taken here is an ordinary one of his records
// (character.js): its wages, its last day and what the AI is told of it are as they were for one written by hand. What it is known by is its id.
// The jobs change on the first of each month and are the same however often he looks: which they are goes by the month and the place he lives in. Pure.
import { normalizeCharacter, purseOf, withCharacterRecord, withMoneyOut } from "./character.js";
import { addGameDays, addGameMonths, compareGameDates, diffGameDays, isGameDate } from "./gameDates.js";
import { withFirstDay } from "./lifeCards/firstDay.js";
import { COUNTRY_FACTS } from "./regions/countryFacts.js";
import { barValue, BUILDS, hasYourStats } from "./yourStats.js";

// `pay`: a year, in Britain in 2016, about. `part`: evenings or weekends, beside a full-time one. `needs`: what he has to have on his You page, and `degree`.
// `builds`: the bar a month in it builds. `leads`: the jobs it leads on to, and `after` how many months of it: whoever has worked that long in one is
// taken for the next without the points it asks of anybody else. `space`: where satellites and rockets are made; some of those go every month.
const job = (key, role, pay, hours, builds, needs, at, more = {}) => Object.freeze({ key, role, pay, hours, builds, needs: Object.freeze(needs), at: Object.freeze(at), part: false, degree: false, space: false, leads: Object.freeze([]), after: 0, ...more });
const PART = { part: true }, leads = (after, ...keys) => ({ after, leads: Object.freeze(keys) }), SPACE = { space: true };
export const JOBS = Object.freeze([
  job("barista", "Barista", 5900, "Saturdays and Sundays", "charm", {}, ["Blue Door Coffee", "The Corner Cup", "Harbour Roast"], PART),
  job("bar", "Bar staff", 6200, "Friday and Saturday evenings", "charm", {}, ["The Old Anchor", "The Lamplighter", "The Three Bells"], PART),
  job("cleaner", "Cleaner", 6000, "Mornings, 6 to 9", "fitness", {}, ["Brightside Cleaning", "Early Bird Services", "Clearview Cleaning"], PART),
  job("tutor", "Maths tutor", 7800, "Two evenings a week", "intellect", { intellect: 40 }, ["Next Step Tutors", "Greenleaf Tuition", "Open Book Tutors"], PART),
  job("coach", "Fitness instructor", 7500, "Weekend classes", "fitness", { fitness: 40 }, ["Ironworks Gym", "The Yard Gym", "Northside Fitness"], PART),
  job("door", "Doorman", 8400, "Friday and Saturday nights", "fitness", { fitness: 30 }, ["Club Meridian", "The Vault Room", "Nine Lives"], PART),
  job("warehouse", "Warehouse worker", 17500, "Monday to Friday, 6 to 2", "fitness", {}, ["Northgate Storage", "Longline Logistics", "Redbrick Warehousing"], leads(1, "team")),
  job("courier", "Delivery driver", 18000, "Monday to Friday, 8 to 5", "fitness", {}, ["Swiftway Parcels", "Doorstep Delivery", "Greyline Couriers"], leads(1, "team")),
  job("shop", "Shop assistant", 15500, "Tuesday to Saturday, 9 to 5", "charm", {}, ["Hartwell Stores", "Finch and Fable", "Market Street Clothing"], leads(1, "manager")),
  job("office", "Office assistant", 18500, "Monday to Friday, 9 to 5", "connections", {}, ["Alder and Stone", "Westbridge Partners", "Kestrel Services"], leads(1, "sales")),
  job("lab", "Laboratory technician", 21500, "Monday to Friday, 9 to 5", "intellect", { intellect: 40 }, ["Clearwater Laboratories", "Foxglove Research", "Tandem Biosciences"], leads(3, "satellites")),
  job("team", "Team leader", 24000, "Monday to Friday, 6 to 2", "leadership", { leadership: 20 }, ["Northgate Storage", "Longline Logistics", "Redbrick Warehousing"], leads(12, "director")),
  job("reporter", "Reporter", 24000, "Monday to Friday, 10 to 6", "connections", { charm: 30, intellect: 30 }, ["The Morning Ledger", "The City Record", "The Evening Post Bag"], leads(3, "research")),
  job("sales", "Sales representative", 25000, "Monday to Friday, 9 to 5", "business", { charm: 30 }, ["Beacon Office Supplies", "Orchard Telecom", "Summit Fittings"], leads(6, "adviser")),
  job("research", "Political researcher", 25500, "Monday to Friday, 9 to 6", "politicalInfluence", { intellect: 50, connections: 15 }, ["The Fairway Institute", "The Civic Forum", "The Bridge Foundation"]),
  job("manager", "Shop manager", 28000, "Tuesday to Saturday, 8 to 6", "leadership", { leadership: 40 }, ["Hartwell Stores", "Finch and Fable", "Market Street Clothing"], leads(12, "director")),
  job("software", "Software developer", 36000, "Monday to Friday, 9 to 5", "intellect", { intellect: 55 }, ["Papercrane Software", "Lighthouse Systems", "Quarry Digital"], leads(6, "flight")),
  job("robots", "Robotics engineer", 43000, "Monday to Friday, 9 to 6", "intellect", { intellect: 70 }, ["Halyard Robotics", "Copperfield Automation", "Stride Machines"], { degree: true }),
  job("adviser", "Business adviser", 48000, "Monday to Friday, 8 to 7", "business", { business: 50, intellect: 60 }, ["Crane and Mallory", "Westbridge Partners", "The Tiller Group"]),
  job("director", "Operations director", 85000, "Monday to Friday, 8 to 7", "leadership", { leadership: 70, business: 60 }, ["Longline Logistics", "Orchard Telecom", "Hartwell Stores"]),
  job("parts", "Parts packer", 17800, "Monday to Friday, 7 to 3", "fitness", {}, ["Larkfield Satellites", "Tern Space Systems", "Hollin Propulsion"], { ...SPACE, ...leads(1, "clean", "stand") }),
  job("clean", "Clean room assistant", 20500, "Monday to Friday, 8 to 4", "intellect", { intellect: 30 }, ["Larkfield Satellites", "Tern Space Systems"], { ...SPACE, ...leads(3, "satellites") }),
  job("stand", "Engine test hand", 22500, "Monday to Friday, 7 to 4", "fitness", { fitness: 30 }, ["Hollin Propulsion", "Greyfriars Rocket Works"], { ...SPACE, ...leads(3, "satellites") }),
  job("satellites", "Satellite technician", 29000, "Monday to Friday, 8 to 5", "intellect", { intellect: 50 }, ["Larkfield Satellites", "Tern Space Systems"], { ...SPACE, ...leads(6, "flight") }),
  job("flight", "Flight controller", 41000, "Four days on, four days off", "leadership", { intellect: 60, leadership: 20 }, ["Tern Space Systems", "Meridian Mission Control"], { ...SPACE, ...leads(12, "launch") }),
  job("launch", "Launch director", 88000, "Monday to Friday, 8 to 7", "leadership", { intellect: 65, leadership: 60 }, ["Greyfriars Rocket Works", "Meridian Mission Control"], SPACE),
]);
// `builds`: the bar it builds the day it is finished, by as much as any course does (yourStats.js BUILDS.course).
const course = (key, subject, school, weeks, fee, when, builds) => Object.freeze({ key, subject, school, weeks, fee, when, builds });
export const COURSES = Object.freeze([
  course("speaking", "Public speaking", "The Speakers' Room", 6, 180, "One evening a week", "charm"),
  course("boxing", "Boxing for beginners", "Eastside Boxing Club", 8, 160, "Two evenings a week", "fitness"),
  course("press", "Writing for the press", "The City Writing School", 6, 210, "One evening a week", "connections"),
  course("politics", "How government works", "The Open Evening College", 10, 220, "One evening a week", "politicalInfluence"),
  course("leading", "Leading a team", "The Open Evening College", 8, 390, "Two evenings a week", "leadership"),
  course("accounts", "Bookkeeping and accounts", "The Open Evening College", 10, 420, "Two evenings a week", "business"),
  course("programming", "Programming", "Keystone Coding School", 12, 480, "Two evenings a week", "intellect"),
]);

const list = (value) => (Array.isArray(value) ? value : []);
const JOB_ID = "going-", COURSE_ID = "course-";
const known = (rows, start, record) => { const id = String(record?.id ?? ""); return id.startsWith(start) ? rows.find((row) => id.startsWith(`${start}${row.key}-`)) || null : null; };
// Which of these a record of his is, or null for one he or the story wrote.
const working = (world) => list(world?.character?.jobs).filter((record) => record?.status === "working");
export const jobOf = (record) => known(JOBS, JOB_ID, record);
export const courseOf = (record) => known(COURSES, COURSE_ID, record);

// What a month in a job from here builds its bar by; and what a course that is finished is counted as (growing.js, growingLife.js).
export const byAMonth = (one) => BUILDS.jobMonth[one.builds] / (one.part ? 2 : 1);
export const byACourse = (one) => BUILDS.courseTaken[one.builds] || BUILDS.course[one.builds];
// (Counted from the day he began, so that the first comes a month after it, and the same however the days are cut.)
export const workedMonths = (world, from, to) => working(world).flatMap((record) => {
  const one = jobOf(record), done = [];
  if (!one || !isGameDate(record.started)) return done;
  for (let months = 1; months < 1200; months += 1) { const date = addGameMonths(record.started, months); if (!date || compareGameDates(date, to) > 0) break; if (compareGameDates(date, from) > 0) done.push({ stat: one.builds, by: byAMonth(one), date, why: `A month at ${record.name}` }); }
  return done;
});
/** Whether a job from here keeps that bar up. */
export const worksAt = (world, stat) => working(world).some((record) => jobOf(record)?.builds === stat);

// What people are paid where he lives, against Britain: by what each person there makes a year (countryFacts.js), a little evened out.
export const payLevel = (country) => {
  const made = COUNTRY_FACTS[country]?.made, base = COUNTRY_FACTS["United Kingdom"].made;
  return made > 0 ? Math.min(1.4, Math.max(0.1, (made / base) ** 0.75)) : 1;
};
export const rounded = (sum) => { const step = sum >= 5000 ? 100 : sum >= 500 ? 10 : 1; return Math.max(1, Math.round(sum / step) * step); };
export const countryOf = (world) => String(world?.person?.home ?? "").trim();
export const placeOf = (world) => String(world?.schedule?.settings?.home ?? "").trim() || countryOf(world);
// 0 to 1, the same for the same words.
const lot = (words) => { let h = 2166136261; for (const letter of words) h = Math.imul(h ^ letter.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };

export const hasDegree = (world) => list(world?.character?.studies).some((study) => study?.kind === "university" && study.status === "finished");
// What he still lacks for it: [{ stat, need, has }], and `degree`. In a game without the bars nothing is asked but the degree.
export const lacks = (world, one) => ({
  stats: hasYourStats(world) ? Object.entries(one.needs).map(([stat, need]) => ({ stat, need, has: Math.floor(Number(barValue(world, stat)) || 0) })).filter(({ need, has }) => has < need) : [],
  degree: one.degree && !hasDegree(world),
});
/** The months he has worked in that kind of job, in all he has had from here. */
export const monthsAt = (world, key, date) => list(world?.character?.jobs).filter((record) => jobOf(record)?.key === key && isGameDate(record.started)).reduce((sum, record) => {
  const end = record.status === "working" ? date : record.ended; if (!isGameDate(end)) return sum;
  let months = 0; while (months < 1200 && compareGameDates(addGameMonths(record.started, months + 1), end) <= 0) months += 1;
  return sum + months;
}, 0);
export const jobNamed = (key) => JOBS.find((one) => one.key === key) || null;
/** The jobs that lead to this one: [{ key, role, after, worked }]. */
export const waysTo = (world, one, date) => JOBS.filter((from) => from.leads.includes(one.key)).map((from) => ({ key: from.key, role: from.role, after: from.after, worked: monthsAt(world, from.key, date) }));
const fits = (world, one, date) => { const { stats, degree } = lacks(world, one); return !degree && (!stats.length || waysTo(world, one, date).some((way) => way.worked >= way.after)); };

/** The one he would leave for it: he has one full-time job and one beside it at most, of those taken here. */
export const leavesFor = (world, one) => working(world).find((record) => jobOf(record)?.part === one.part) || null;

const SHOWN = { full: 6, part: 3, space: 3 };
/** What is going this month: [{ ...job, employer, pay, fits, lacks, leaves }], those he can have first and the best paid of them first. */
export const jobsGoing = (world, date) => {
  if (!isGameDate(date)) return [];
  const month = date.slice(0, -3), at = placeOf(world), level = payLevel(countryOf(world)), seed = (words) => lot(`${month}|${at}|${words}`), taken = new Set(working(world).map((record) => `${record.role}|${record.name}`));
  const some = (part, many, space = false) => {
    const all = JOBS.filter((one) => one.part === part && one.space === space).sort((a, b) => seed(a.key) - seed(b.key)), first = all.slice(0, many);
    // (Never a month with nothing for him: at least two he can have, where there are two.)
    const able = all.filter((one) => fits(world, one, date)), wants = Math.min(2, able.length);
    for (const one of able) { if (first.filter((had) => able.includes(had)).length >= wants) break; if (!first.includes(one)) first[first.findLastIndex((had) => !able.includes(had))] = one; }
    return first;
  };
  return [...some(false, SHOWN.full), ...some(true, SHOWN.part), ...some(false, SHOWN.space, true)].map((one) => ({ ...one, employer: one.at[Math.floor(seed(`${one.key}|at`) * one.at.length)], pay: rounded(one.pay * level * (0.95 + 0.1 * seed(`${one.key}|pay`))), lacks: lacks(world, one), fits: fits(world, one, date), ways: waysTo(world, one, date), leaves: leavesFor(world, one) }))
    .filter((one) => !taken.has(`${one.role}|${one.employer}`)).sort((a, b) => Number(b.fits) - Number(a.fits) || b.pay - a.pay);
};
/** The day the list changes. */
export const nextJobs = (date) => { const year = Number(date.slice(0, -6)), month = Number(date.slice(-5, -3)); return month === 12 ? `${year + 1}-01-01` : `${year}-${String(month + 1).padStart(2, "0")}-01`; };

/** What a job pays at that place this month, and where: { ...job, employer, pay }. */
export const jobAt = (world, key, date, employer = "") => { const one = jobNamed(key); return one && isGameDate(date) ? { ...one, employer: employer || one.at[0], pay: rounded(one.pay * payLevel(countryOf(world))), leaves: leavesFor(world, one) } : null; };

/** He takes one of them, from today. { world, left } or { world, problem }. `cards`: the small cards of daily life are on, and his first day is one. */
export const withJobTaken = (world, key, date, { cards = false, seed = "" } = {}) => {
  const one = jobsGoing(world, date).find((going) => going.key === key);
  if (!one) return { world, problem: "That job is gone." };
  if (!one.fits) return { world, problem: "They want more than you have yet." };
  return withJobBegun(world, one, date, { cards, seed });
};
/** He begins that one (jobsGoing's or jobAt's row), whatever the list says. */
export const withJobBegun = (world, one, date, { cards = false, seed = "", by = "" } = {}) => {
  const { key } = one;
  let character = normalizeCharacter(world.character);
  if (one.leaves) character = withCharacterRecord(character, "jobs", { id: one.leaves.id, status: "left", ended: date });
  const before = character.jobs.length;
  character = withCharacterRecord(character, "jobs", { id: `${JOB_ID}${key}-${date}`, name: one.employer, role: one.role, pay: one.pay, hours: one.hours, started: date, status: "working" });
  if (character.jobs.length <= before && !character.jobs.some((record) => record.id === `${JOB_ID}${key}-${date}`)) return { world, problem: "Your list of jobs is full." };
  const begun = { ...world, character };
  const id = `${JOB_ID}${key}-${date}`, next = cards ? withFirstDay(begun, one, id, date, { seed, by }) : begun;
  return { world: next, left: one.leaves?.name || "", firstDay: next !== begun && next.lifeCards.open.some((open) => open.facts.job === id) };
};
export const withJobLeft = (world, id, date = "") => ({ world: { ...world, character: withCharacterRecord(world.character, "jobs", { id, status: "left", ...(isGameDate(date) ? { ended: date } : {}) }) } });

/** The courses he can start: [{ ...course, fee, ends }], none he has done or is on. */
export const coursesGoing = (world, date) => {
  if (!isGameDate(date)) return [];
  const level = payLevel(countryOf(world)), had = new Set(list(world?.character?.studies).filter((study) => study?.status !== "dropped out").map((study) => courseOf(study)?.key).filter(Boolean));
  return COURSES.filter((one) => !had.has(one.key)).map((one) => ({ ...one, fee: rounded(one.fee * level), ends: addGameDays(date, one.weeks * 7) }));
};
/** The course from here that he is on, or null: one at a time. */
export const onCourse = (world) => list(world?.character?.studies).find((study) => study?.status === "attending" && courseOf(study)) || null;
export const withCourseStarted = (world, player, key, date) => {
  const one = coursesGoing(world, date).find((going) => going.key === key);
  if (!one) return { world, problem: "You have done that course." };
  if (onCourse(world)) return { world, problem: "Finish the course you're on first." };
  const { name, bank } = purseOf(world, player);
  if (!(Number(bank) >= one.fee)) return { world, problem: "You don't have that much." };
  const out = withMoneyOut(world, player, { amount: one.fee, text: `Course fee, ${one.school}`, date, from: name });
  if (!(out.paid > 0)) return { world, problem: "You don't have that much." };
  const id = `${COURSE_ID}${key}-${date}`, character = withCharacterRecord(out.world.character, "studies", { id, name: one.school, kind: "course", subject: one.subject, started: date, ends: one.ends, status: "attending" });
  return character.studies.some((study) => study.id === id) ? { world: { ...out.world, character }, paid: out.paid } : { world, problem: "Your list of studies is full." };
};

/** How far along a study is: { part: 0 to 1, left: days }, or null where its days aren't known. */
export const howFar = (study, date) => {
  if (study?.status !== "attending" || ![study.started, study.ends, date].every(isGameDate)) return null;
  const all = diffGameDays(study.started, study.ends), gone = diffGameDays(study.started, date);
  return all > 0 && gone >= 0 ? { part: Math.min(1, gone / all), left: Math.max(0, all - gone) } : null;
};
/** What takes up his every week: the jobs he has whose hours are known, and the course he is on. [{ id, name, role or subject, hours }] */
export const weeklyWork = (character) => [
  ...working({ character }).filter((record) => record.hours).map(({ id, name, role, hours }) => ({ id, name, role, hours })),
  ...list(character?.studies).filter((study) => study?.status === "attending" && courseOf(study)).map((study) => ({ id: study.id, name: study.name, subject: study.subject, hours: courseOf(study).when })),
];
