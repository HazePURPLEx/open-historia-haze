/*! Open Historia — what he does builds him: people, learning and his three lives © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The other half of growing.js (docs/integration/your-stats/plan.md, "He never sets one by hand"): who he has met and is owed by, what he has
// learned, found and built, and what belongs to each of his three lives, off the records the game keeps of them. What a routine of his trains is
// counted day by day where it is kept (schedule.js settleRoutines); a session he planned himself, here.
//
//   lifeGrown(before, after)      what is new between two worlds, each on its day
//   lifeReached(after, once)      what counts once and for good, however often it comes and goes
//   formGrown(before, after, …)   what puts him on form
//   withEased(world, …)           the one way down: a bar left alone for 35 days, with nothing of his behind it
//
// His nights are read by none of it (whoever wants a row of theirs has yourStats.js `counted`). Pure; nothing of it is told to the AI.
import { countriesHeLeads, takenByArmy } from "./leadersChanged.js";
import { compareGameDates, diffGameDays, isGameDate } from "./gameDates.js";
import { childrenByLedger } from "./hisChildren.js";
import { HOME_ORDER, homeKindOf } from "./homeRise.js";
import { neverMet } from "./circle.js";
import { REACHES } from "./household.js";
import { mirrorNamed, mirrorsOf } from "./mirrors.js";
import { movementsOf } from "./movements.js";
import { pressOfficerOf } from "./press.js";
import { seatsOf } from "./races.js";
import { religionsOf } from "./religions/kept.js";
import { buildsOf, keepsSchedule, plannedSessions, progressKey, weeklyTrains } from "./schedule.js";
import { crewsOf, fleetsOver } from "./space/age/aloft.js";
import { LEVELS, openDoors } from "./theWeb.js";
import { CITIES } from "./turf/areas.js";
import { gangsOf, menWithHim } from "./turf/ground.js";
import { EARNING_STAGES } from "./ventures.js";
import { withThe } from "./withThe.js";
import { ruleHolds, ruleNumber } from "./rules/numbers.js";
import { barValue, eased, EASES_A_WEEK } from "./yourStats.js";
import { byACourse, courseOf, worksAt } from "./workAndStudy.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 80) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => clean(value, 200).toLowerCase();
const idOf = (one) => one?.id || fold(one?.name);
const alive = (person) => person?.status !== "dead";
const peopleOf = (world) => list(world?.circle?.people).filter((person) => clean(person?.name));
const metOf = (world) => peopleOf(world).filter((person) => !neverMet(person));
const owedBy = (world) => peopleOf(world).filter((person) => clean(person.owes) && fold(person.owes) !== "settled");
const RISING = new Set(["released", "spreading", "changed the world"]);
const secretAffairs = (world) => list(world?.household?.lovers).filter((lover) => lover?.cheatingOn && lover.status === "ongoing" && lover.partnerKnows !== "knows");
const boroughs = (world) => list(world?.character?.turf).filter((one) => one?.area && one.status !== "lost");

// Who matters, by records alone and never by what a card says they do: whoever leads or heads a country, runs a gang, or has put money in or
// offered to.
const powerfulNames = (world) => new Set([
  ...Object.values(world?.politicalActors?.byPolity || {}).flatMap((actor) => [actor?.leader, actor?.government?.headOfGovernment, actor?.government?.headOfState].map((one) => (typeof one === "string" ? one : one?.name))),
  ...CITIES.flatMap((city) => city.gangs.map((gang) => gang.boss)),
  ...list(world?.deals?.offers).map((offer) => String(offer?.who || "").split(",")[0]),
].map(fold).filter(Boolean));

// ("See Harriet Penrose with Harriet Penrose": her name is said once.)
const timeWith = (what, name) => (clean(what).toLowerCase().includes(name.toLowerCase()) ? clean(what) : `${clean(what) || "Time"} with ${name}`);
export const lifeGrown = (before, after) => {
  const facts = [], were = (rows, key = idOf) => new Map(list(rows).map((one) => [key(one), one]));
  if (before?.circle !== after?.circle) {
    const met = were(metOf(before)), owed = were(owedBy(before));
    for (const person of metOf(after)) if (!met.has(idOf(person)) && alive(person)) facts.push({ what: "met", why: `Met ${person.name}` });
    for (const person of owedBy(after)) if (!owed.has(idOf(person))) facts.push({ what: "favourOwed", why: `${person.name} owes you` });
  }
  if (before?.schedule !== after?.schedule) {
    facts.push(...plannedSessions(before, after));
    const plans = were(before?.schedule?.plans);
    for (const plan of list(after?.schedule?.plans)) if (plan?.status === "done" && clean(plan.with) && plans.get(idOf(plan))?.status !== "done") {
      facts.push({ what: "dateKept", date: plan.date, why: timeWith(plan.what, clean(plan.with)) });
      // (With one of the women from his past lives who knows him, her life grows too.)
      const known = mirrorsOf(after).filter((one) => one.knows === "yes"), mirror = mirrorNamed(known, clean(plan.with)) || known.find((one) => clean(plan.with).toLowerCase().includes(one.name.toLowerCase()));
      if (mirror) facts.push({ stat: mirror.form, by: 2, date: plan.date, why: timeWith(plan.what, mirror.name) });
    }
  }
  const studies = were(before?.character?.studies);
  for (const study of list(after?.character?.studies)) if (study?.status === "finished" && studies.get(idOf(study))?.status !== "finished") { const taken = courseOf(study); facts.push({ ...(taken ? { stat: taken.builds, by: byACourse(taken) } : { what: "course" }), date: study.ends, why: `${taken ? taken.subject : study.name}, finished` }); }
  const found = were(before?.science?.discoveries, (one) => fold(one.name));
  if (before?.science !== after?.science) for (const one of list(after?.science?.discoveries)) if (!one?.known && !found.has(fold(one?.name))) facts.push({ what: "research", date: one.date, why: `${one.name}, found` });
  // (And what he found in the space tree: space/age/tree.js.)
  if (before?.hisSpace !== after?.hisSpace) { const had = were(before?.hisSpace?.age?.tree?.found, (one) => one.name); for (const one of list(after?.hisSpace?.age?.tree?.found)) if (!had.has(one.name)) facts.push({ what: "research", date: one.on, why: `${one.name}, found` }); }
  const mark = (build) => `${idOf(build)}|${build.mark || 1}`, builds = were(before?.character?.builds, mark);
  for (const build of list(after?.character?.builds)) if (build?.status === "ready" && [undefined, "building"].includes(builds.get(mark(build))?.status)) facts.push({ what: "built", size: { gadget: "small", robot: "medium" }[build.size] || "large", date: build.ready, why: `${build.name}, built` });
  return facts;
};

// `once(key, fact)`: counts it, where that key never was before.
export const lifeReached = (after, once) => {
  const powerful = powerfulNames(after);
  for (const person of metOf(after).filter(alive)) {
    if (powerful.has(fold(person.name))) once(`p:${idOf(person)}`, { what: "metPowerful", why: `You know ${person.name}` });
    if (person.standing === "close") once(`c:${idOf(person)}`, { what: "grownClose", why: `${person.name} is close to you` });
  }
  // The Warlord takes.
  for (const rival of list(after?.character?.rivals)) if (rival?.status === "broken") once(`e:${fold(rival.name)}`, { what: "enemyBroken", why: `${rival.name} is broken` });
  for (const country of takenByArmy(after)) once(`n:${fold(country)}`, { what: "nationTaken", why: `You took ${withThe(country)}` });
  // (And what his fleets do for each of them, on Earth: space/age/fleets.js, sales.js.)
  const up = after?.hisSpace?.age;
  if (up) {
    const over = (country, date) => fleetsOver(after, country, date);
    for (const { id, race, result } of list(after?.votes)) if (race?.kind === "rule" && result?.side === race.who && over(race.country, result.date).some((one) => one.do !== "guard")) once(`nf:${id}`, { what: "fleetFeared", date: result.date, why: `${race.country} gave in to your fleet` });
    for (const war of list(after?.wars)) if (war?.status === "ended") for (const name of list(war.outcome?.lost)) if (over(name, war.endedDate).some((one) => one.do === "fight")) once(`fw:${war.id}`, { what: "fleetWar", date: war.endedDate, why: `Your fleet beat ${name}` });
    for (const one of list(up.sells)) if (one.country && one.on <= (up.on || "")) once(`sn:${fold(one.country)}`, { what: "neededBy", date: one.on, why: `${withThe(one.country)} needs what you have in space` });
    for (const [country, one] of Object.entries(up.helped || {})) once(`sh:${fold(country)}`, { what: "helpCarried", date: one.on, why: `Your ships carried help to ${withThe(country)}` });
  }
  const h = after?.household;
  if (h) {
    const { shadow, legitimate, bastards } = childrenByLedger(h), child = (rows, key, fact) => { for (const one of rows.children) once(`${key}:${one.id || `${fold(one.mother)}|${fold(one.name)}|${one.born}`}`, fact(one)); };
    child(bastards, "kw", (one) => ({ what: "bastard", date: one.born, why: `${one.name || `${one.mother}'s child`} is born` }));
    // The Architect arranges.
    child(shadow, "ka", (one) => ({ what: "childPlaced", why: `${one.name || `${one.mother}'s child`}, brought up as another man's` }));
    for (const lover of secretAffairs(after)) once(`a:${idOf(lover)}`, { what: "affair", why: `You and ${lover.name}, and nobody knows` });
    const his = list(h.lovers).filter((lover) => lover?.voice === "architect" && lover.status !== "ended");
    for (const kind of REACHES) if (his.some((lover) => list(lover.reach).includes(kind))) once(`r:${kind}`, { what: "powerReached", why: `Your reach: ${kind}` });
    // (And the doors of his web that work for him: each the first time, and each level above the first it comes to.)
    for (const one of openDoors(after)) { once(`r:${one.door}`, { what: "powerReached", why: `Your reach: ${one.door}` }); for (let level = 2; level <= one.level; level += 1) once(`l:${one.door}:${level}`, { what: "doorHigher", why: `Your reach: ${one.door}, ${LEVELS[level].toLowerCase()}` }); }
    // The Paragon is loved, and hides the rest.
    child(legitimate, "kp", (one) => ({ what: "childNamed", why: `${one.name || `${one.mother}'s child`} has your name` }));
    for (const bride of list(h.brides)) once(`w:${idOf(bride)}`, { what: "wedding", date: bride.since, why: `You married ${bride.name}` });
    for (const cult of list(h.cults)) if (cult?.secret) once(`h:${idOf(cult)}`, { what: "hidden", why: `${cult.name}, which nobody knows of` });
    for (const mirror of mirrorsOf(after)) if (mirror.hidden > 0 && mirror.husband && !mirror.husband.left && mirror.knows === "yes") once(`h:${fold(mirror.name)}`, { what: "hidden", why: `What ${mirror.name} puts away` });
  }
  for (const gift of list(after?.character?.gifts)) if (RISING.has(gift?.status)) once(`g+:${idOf(gift)}`, { what: "gift", why: `${gift.name}, given to the world` });
};

// What puts him on form, in points of a hundred, of which it eases off three or four a day (yourStats.js FORM_DAYS). The figures are the
// builder's: the plan names what does it, and no amounts. (Rest is days away: an empty day in his diary is most days, and would keep him at
// his best for nothing.)
export const PUTS_ON_FORM = Object.freeze({ monthPaid: 30, family: 15, dayAway: 6, betterHome: 50 });
// (Good nights are named by the plan too, and are left to whoever keeps those.)
export const formGrown = (before, after, { from = "", to = "" } = {}) => {
  const facts = [], plans = new Map(list(before?.schedule?.plans).map((plan) => [idOf(plan), plan]));
  const family = new Set(peopleOf(after).filter((person) => alive(person) && (["family", "wife"].includes(person.stage) || person.standing === "close")).map((person) => fold(person.name)));
  if (before?.schedule !== after?.schedule) for (const plan of list(after?.schedule?.plans)) if (plan?.status === "done" && plans.get(idOf(plan))?.status !== "done" && String(plan.with || "").split(/\s*(?:,|&|\band\b)\s*/i).some((name) => family.has(fold(name)))) facts.push({ form: PUTS_ON_FORM.family, date: plan.date });
  if (isGameDate(from) && isGameDate(to) && keepsSchedule(after)) for (const day of list(after.schedule?.diary)) if (!day.month && isGameDate(day.date) && compareGameDates(day.date, from) > 0 && compareGameDates(day.date, to) <= 0 && day.status === "away") facts.push({ form: PUTS_ON_FORM.dayAway, date: day.date });
  const home = (world) => HOME_ORDER.indexOf(homeKindOf(world?.character));
  if (home(after) > home(before)) facts.push({ form: PUTS_ON_FORM.betterHome });
  return facts;
};

// --- What he still has behind each bar ------------------------------------------------------------------------------------------
const routineFor = (world, key) => list(world?.schedule?.entries).some((entry) => entry?.active !== false && (weeklyTrains(world, entry) === key || (entry?.builds && buildsOf(entry.builds).some((build) => build.change > 0 && progressKey(world, build.stat) === key.toLowerCase()))));
// How many buy from his companies, and how many follow a religion of his. From a million of either on, his name keeps.
export const customersOf = (world) => list(world?.ventures?.ventures).reduce((sum, one) => sum + (EARNING_STAGES.includes(one?.stage) ? Math.max(0, Number(one.audience) || 0) : 0), 0);
export const followersOfHis = (world) => religionsOf(world).founded.reduce((sum, one) => sum + Object.values(one.by).reduce((all, n) => all + n, 0), 0);
const KEEPS_KNOWN = 1e6;
const nameKeeps = (world, player) => ruleHolds(world, "l-stays") && (customersOf(world) >= KEEPS_KNOWN || followersOfHis(world) >= KEEPS_KNOWN || countriesHeLeads(world, player).length > 0);
const STANDS = {
  charm: (world) => peopleOf(world).some((person) => alive(person) && person.standing === "close"),
  connections: (world) => { const powerful = powerfulNames(world); return owedBy(world).length > 0 || metOf(world).some((person) => alive(person) && ["warm", "close"].includes(person.standing) && powerful.has(fold(person.name))); },
  reputation: (world, { from }) => !isGameDate(world.person.yours.unpaid) || compareGameDates(world.person.yours.unpaid, from) <= 0,
  business: (world) => list(world?.ventures?.ventures).some((one) => EARNING_STAGES.includes(one?.stage)),
  leadership: (world) => menWithHim(world) > 0 || crewsOf(world) > 0 || list(world?.ventures?.ventures).some((one) => one?.stage !== "closed" && !one?.aiRun && Number(one?.staff) > 0),
  politicalInfluence: (world, { player }) => seatsOf(world).some((seat) => seat.him) || movementsOf(world).length > 0 || countriesHeLeads(world, player).length > 0,
  underworld: (world) => boroughs(world).length > 0 || list(world?.gangs?.dealers).length > 0 || Object.values(gangsOf(world).stands).some((stand) => stand?.how),
  publicProfile: (world, { player }) => nameKeeps(world, player) || Boolean(pressOfficerOf(world)) || list(world?.character?.businesses).some((firm) => !["closed", "sold"].includes(firm?.status) && list(firm?.directors).some((director) => list(director?.posts).length > 0)),
  warlord: (world) => boroughs(world).length > 0 || takenByArmy(world).length > 0 || list(world?.character?.rivals).some((rival) => rival?.status === "at war"),
  architect: (world) => secretAffairs(world).length > 0 || childrenByLedger(world?.household).shadow.children.length > 0,
  paragon: (world) => movementsOf(world).length > 0 || list(world?.character?.gifts).some((gift) => RISING.has(gift?.status)) || childrenByLedger(world?.household).legitimate.children.length > 0 || secretAffairs(world).length > 0 || list(world?.household?.cults).some((cult) => cult?.secret),
};
export const standsBehind = (world, key, { from = "", player = "" } = {}) => routineFor(world, key) || worksAt(world, key) || Boolean(STANDS[key]?.(world, { from, player }));

// A skip's end: whatever has something of his behind it is as good as built today; anything else, left alone past its days, eases by the week,
// never under where he began, and the same however the days are cut. (`away`: the Earth was stopped for these days, and nothing of his was left alone.)
const weeksGone = (days, free) => Math.max(0, Math.floor((days - free) / 7));
export const withEased = (world, { from = "", to = "", player = "", away = false } = {}) => {
  if (!isGameDate(from) || !isGameDate(to) || compareGameDates(to, from) <= 0) return world;
  // (Deleted, that rule holds no more: nothing eases.)
  if (!ruleHolds(world, "n-left")) return world;
  const free = ruleNumber(world, "n-left");
  return Object.keys(world.person.yours.began).reduce((next, key) => {
    const last = next.person.yours.last[key] || from;
    if (away || standsBehind(world, key, { from, player })) return eased(next, key, { last: to });
    const weeks = weeksGone(diffGameDays(last, to), free) - weeksGone(Math.max(0, diffGameDays(last, from)), free), room = barValue(next, key) - next.person.yours.began[key];
    return eased(next, key, { last, by: Math.max(0, Math.min(room, weeks * EASES_A_WEEK)), date: to, why: "Left alone for a while", over: diffGameDays(from, to) });
  }, world);
};
