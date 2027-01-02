/*! Open Historia — his life as the cards ask about it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What a card may ask before it comes (cards.js), read off the records on one day: his home, his job, the people he knows, his firms, his powers, what
// is planned. Everything here is a plain record of the save; nothing is guessed from what somebody wrote. A long skip is worked out at its end, so for
// a day within it whatever has a day of its own (a job's start, a plan, a piece in the paper) goes by that day. Pure.
import { fortuneOf, livingHomeOf, normalizeCharacter, powerIsOff } from "../character.js";
import { compareGameDates, diffGameDays, gameDateDayNumber, isGameDate, parseGameDate } from "../gameDates.js";
import { findPerson, kinOf, neverMet, normalizeCircle, stageSince } from "../circle.js";
import { enterpriseOf } from "../enterprise.js";
import { homeKindOf } from "../homeRise.js";
import { normalizePress } from "../press.js";
import { isProperty } from "../property.js";
import { registryOf } from "../marketRegistry.js";
import { dayPlan, normalizeSchedule, upThere } from "../schedule.js";
import { ageSaid } from "../sceneGate.js";
import { ageOn } from "../ages.js";
import { EARNING_STAGES, normalizeVentures } from "../ventures.js";
import { votesOf } from "../votes.js";
import { orderOf, settleFreight } from "../freight.js";
import { countryOf, jobAt, jobOf, placeOf } from "../workAndStudy.js";
import { barValue } from "../yourStats.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
export const JULIAN = "Sir Julian Marchbank", FIRM = "Haverstock Pryce", GRAHAM = "Graham Marchbank", HARRIET = "Harriet Penrose";
const MOTHER = /^(?:his |your )?(?:mother|mum|mummy|mom|mam|mama)\b(?!-| of| in)/, FATHER = /^(?:his |your )?(?:father|dad|daddy|papa)\b(?!-| of| in)/;
const isOf = (kin, one) => Boolean(one) && [one.title, one.relationship, one.role].some((said) => kin.test(fold(said)));
// Who of his mother and father can ring him: one whose card has them alive and well, says nothing of a death, and with no other card for the same parent
// that has them dead. His parents' deaths are what Rise to Power begins with: where anything speaks against it, nobody rings.
const DEATH = /\b(?:die[ds]?|dead|death|dying|deceased|late|buried|grave|funeral|cemetery|killed|murdered|passed away|widow(?:ed|er)?|lost (?:his|her) life)\b/i;
const livingParent = (people) => [MOTHER, FATHER].map((kin) => people.filter((one) => isOf(kin, one))).filter((cards) => cards.length && cards.every((one) => ["active", "retired"].includes(one.status) && one.human !== false && kinOf(one) && ![one.title, one.relationship, one.role, one.where, one.notes].some((said) => DEATH.test(said))))
  .map((cards) => cards[0])[0] || null;
const TOGETHER = ["dating", "girlfriend", "wife"], KNOWN_MONTHS = 183;
// Where it is winter in the middle of the year; and where it never gets cold enough for a boiler, by the winter months of a place none is asked.
const SOUTH = new Set(["Argentina", "Australia", "Chile", "Lesotho", "New Zealand", "South Africa", "Uruguay"]);
const COLD = new Set([...SOUTH, "Albania", "Andorra", "Armenia", "Austria", "Azerbaijan", "Belarus", "Belgium", "Bosnia and Herzegovina", "Bulgaria", "Canada", "China", "Croatia", "Czech Republic", "Denmark", "Estonia", "Finland", "France", "Georgia", "Germany", "Greece", "Hungary", "Iceland", "Iran", "Ireland", "Italy",
  "Japan", "Kazakhstan", "Kosovo", "Kyrgyzstan", "Latvia", "Liechtenstein", "Lithuania", "Luxembourg", "Moldova", "Mongolia", "Montenegro", "Netherlands", "North Macedonia", "Norway", "Poland", "Portugal", "Romania", "Russia", "Serbia", "Slovakia", "Slovenia", "South Korea", "Spain", "Sweden", "Switzerland", "Turkey", "Ukraine", "United Kingdom", "United States", "Uzbekistan"]);

// How often he has been at the gym, by what built his Fitness (yourStats.js: a row for each reason a month, the oldest let go in time); in one month, by
// a day of it.
const gymRows = (world) => list(world?.person?.yours?.log).filter((row) => row?.stat === "fitness" && row.by > 0 && !/^A month at |^A street fight|, finished$/.test(row.why));
export const gymTimes = (world, day = "") => gymRows(world).filter((row) => !day || row.on.slice(0, -3) === day.slice(0, -3)).reduce((sum, row) => sum + (Number(row.times) || 1), 0);
export const gymSince = (world, { from, on }) => gymTimes(world, on) > from || gymRows(world).some((row) => row.on.slice(0, -3) > on.slice(0, -3));

/** Whether this story is Rise to Power's: Sir Julian's firm is in it, and he is one who wronged him. */
export const isRise = (world) => list(world?.scenarioFirms).some((firm) => fold(firm?.name) === fold(FIRM)) && list(world?.character?.rivals).some((one) => fold(one?.name) === fold(JULIAN));
export const rivalOf = (world, name) => list(world?.character?.rivals).find((one) => fold(one?.name) === fold(name)) || null;

// What doesn't change with the day is read once: { on(date) }.
export const lifeOf = (world, player = "", beats = []) => {
  const character = normalizeCharacter(world?.character), people = normalizeCircle(world?.circle).people, schedule = normalizeSchedule(world?.schedule), home = livingHomeOf(character), kind = homeKindOf(character);
  const place = placeOf(world), city = place.split(",")[0].trim(), rise = isRise(world), alive = people.filter((one) => one.status !== "dead" && one.human !== false && one.ageless !== true);
  const ventures = normalizeVentures(world?.ventures).ventures, press = normalizePress(world?.deals?.press).filter((one) => one.status === "out" && isGameDate(one.date));
  const running = ventures.filter((one) => EARNING_STAGES.includes(one.stage) && !one.soldTo), staffed = running.find((one) => !one.aiRun && Number(one.staff) > 0) || null;
  const withName = (plan, person) => String(plan.with || "").split(/\s*(?:,|&|\band\b)\s*/i).some((name) => fold(name) && findPerson({ people: [person] }, name));
  const he = (key) => barValue(world, key), power = (name) => list(character.powers).some((one) => fold(one.name) === fold(name) && !powerIsOff(one));
  const enterprise = world?.ventures?.enterprise ? enterpriseOf(world) : null, issuer = enterprise ? registryOf(enterprise)?.issuers.find((one) => fold(one.name) === fold(FIRM)) : null;
  const fixed = { world, player, character, people: alive, home, kind, place, city, rise, running, staffed, power, he, country: countryOf(world), london: /\blondon\b/i.test(place),
    // (Rented: what homesNear.js calls so.)
    rented: Boolean(home) && isProperty(home) && !home.value && !home.owed && !home.boughtFor && home.upkeep > 0,
    neighbours: Boolean(home) && ["room", "studio", "flat", "house"].includes(kind), workbench: list(character.possessions).some((one) => !one.heldBy && /work ?bench/i.test(one.name)), has: (name) => list(character.possessions).find((one) => fold(one.name) === fold(name)) || null,
    parent: livingParent(people), gone: (name) => people.some((one) => fold(one.name) === fold(name) && one.status === "dead"),
    julian: rise && !["broken", "bowed", "ended"].includes(rivalOf(world, JULIAN)?.status) && people.find((one) => fold(one.name) === fold(JULIAN))?.status !== "dead",
    shares: Boolean(issuer && list(enterprise.market).some((one) => one.id === issuer.id && one.units > 0)), shown: press.some((one) => one.kind === "show"),
    borough: list(character.turf).find((one) => one.area && one.status !== "lost") || null, mask: list(character.identities).find((one) => one.status !== "burned" && one.fame > 0) || null,
    funds: fortuneOf(world, player), jax: people.some((one) => one.name === "JAX" && one.status !== "dead"),
    sessions: gymTimes(world) };
  let days = null;
  // The days his own country votes on, him with it. (Asked for by one card alone, and it reads the whole calendar.)
  fixed.votes = () => (days ||= votesOf(world, beats).filter((vote) => vote.country && vote.country === fixed.country && !vote.of && (!vote.race || vote.race.kind === "country") && (!vote.city || fold(place).includes(fold(vote.city)))).map((vote) => vote.date));
  fixed.isMother = isOf(MOTHER, fixed.parent);
  const on = (date) => {
    const plan = dayPlan(world, date), { month, day } = parseGameDate(date), weekday = (((gameDateDayNumber(date) - gameDateDayNumber("2016-01-04")) % 7) + 7) % 7;
    const since = (from) => (isGameDate(from) && compareGameDates(from, date) <= 0 ? diffGameDays(from, date) : -1), within = (from, days) => since(from) >= 0 && since(from) <= days;
    const adult = (person) => ageSaid(world, person.name, { date }) === "adult", his = ageOn(character.born, date);
    const jobs = list(character.jobs).filter((one) => one.status === "working" && since(one.started) >= 0), late = plan.items.filter((item) => item.kind === "appearance" || ["evening", "night"].includes(item.part));
    // (Only adults, all of them, and he too: the age of each is on a record, or the card doesn't come.)
    const loves = his !== null && his >= 18, partners = loves ? alive.filter((one) => TOGETHER.includes(one.stage) && adult(one)) : [];
    const plansWith = (person, status) => schedule.plans.filter((one) => withName(one, person) && (!status || one.status === status));
    const winter = SOUTH.has(fixed.country) ? [6, 7, 8] : [12, 1, 2];
    // The job a card is about, as long as he has it; what that one leads on to (the better paid, where there are two), at a place of its own trade and never
    // where he works already; and how the delivery a card is about stands that day.
    const working = (id) => jobs.find((one) => one.id === id) || null, next = (record) => list(jobOf(record)?.leads).map((key) => jobAt(world, key, date)).filter((one) => one && one.pay > (record.pay || 0) && !jobs.some((each) => jobOf(each)?.key === one.key)).sort((a, b) => b.pay - a.pay)
      .map((one) => ({ next: one.key, role: one.role, at: one.at.includes(record.name) ? record.name : one.at[0] }))[0] || null;
    const order = (id) => orderOf(settleFreight(world, date), id);
    return { ...fixed, working, next, order, date, day, month, weekday, since, within, jobs, loves, partners, adult, jobKey: (keys, words) => jobs.find((one) => keys.includes(jobOf(one)?.key) || (!jobOf(one) && words.test(one.role))) || null,
      // At home and about his own city that day: nowhere else, on Earth or off it.
      about: !plan.away && !plan.there && !upThere(world, date), evening: !late.length && !plan.nights.length, cold: COLD.has(fixed.country) && winter.includes(month), weekend: weekday >= 5,
      single: loves && !alive.some((one) => TOGETHER.includes(one.stage)),
      // Three dates that came off with somebody he isn't married to; one he is with and has seen nothing of for three weeks; and one it ended with this half-year.
      threeDates: loves ? alive.find((one) => ["talking", "dating", "girlfriend"].includes(one.stage) && adult(one) && plansWith(one, "done").filter((each) => since(each.date) >= 0).length >= 3) || null : null,
      neglected: partners.find((one) => (!stageSince(one) || since(stageSince(one)) >= 21) && !plansWith(one).some((each) => Math.abs(diffGameDays(each.date, date)) <= 21) && !(since(one.lastSeen) >= 0 && since(one.lastSeen) < 21)) || null,
      ex: loves ? alive.find((one) => one.stage === "ex" && within(stageSince(one), KNOWN_MONTHS) && adult(one)) || null : null,
      friend: alive.find((one) => one.stage === "friend" && !kinOf(one) && city && fold(one.where).includes(fold(city))) || null,
      met: (name) => { const one = alive.find((each) => fold(each.name) === fold(name)); return one ? !neverMet(one) : null; },
      // In the news in the month before; and never on the day itself of something that isn't out yet.
      inNews: press.some((one) => within(one.date, 30)), war: list(world?.wars).some((war) => war?.status === "active" && since(war.startedDate) >= 0 && ![...list(war.sideA), ...list(war.sideB)].includes(fixed.country)),
      building: list(character.builds).find((one) => one.status === "building" && since(one.started) >= 21) || null, walks: list(character.builds).find((one) => one.status === "ready" && one.size !== "gadget" && since(one.ready) >= 0 && since(one.ready) <= 60) || null,
      profits: running.find((one) => { const first = list(one.history).find((row) => (row.operatingResult ?? row.earned) > 0); return first && within(first.date, 31); }) || null,
      unpaidLately: within(world?.person?.yours?.unpaid, 90) };
  };
  return { ...fixed, on };
};
