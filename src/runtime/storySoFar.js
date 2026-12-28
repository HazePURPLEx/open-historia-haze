/*! Open Historia — his campaign told back to him, month by month © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "YOU HAVE MY PERMISSION TO CRATE A BRAND NEW FEATURE" (HazePURPLEx, 2026-12-27; docs/integration/story-so-far/plan.md). The records keep the
// days things happened on, each on a page of its own, and nothing told them as one story. This reads them, a row each:
//
//   { id, date, part: "people" | "work" | "power" | "science" | "world", sign, text, name?, link?, secret? }
//     sign   which small picture stands for it          name   whose face stands there instead, where it is about somebody
//     secret only he knows it                           link   what a press opens: a name (GameUI/window/spots.js) or a screen (trail.js)
//
// Nothing is saved, asked of the AI or told to it, so it works on a game begun long ago, and what is undone is gone from here by itself.
//
//   never early    while a skip is still being shown (`unseen`), nothing from the day it began on is here. Nor somebody he has only heard of,
//                  nor a pregnancy nobody has told him of.
//   nothing of bed the log, the nights, the scenes and the household's chronicle are not read. An event of his private life may be about one
//                  of them, and only its words would say so: such events are counted and never quoted.
//   no guesses     what counts is the kind of record it is, never what is written in it; and one with no day to it is left out.
//
// Pure, and runs in bare node.
import { fortuneOf, normalizeCharacter } from "./character.js";
import { isFamily, normalizeCircle } from "./circle.js";
import { compareGameDates, isGameDate, normalizeGameDate } from "./gameDates.js";
import { inShape } from "./household.js";
import { normalizeLaws } from "./laws.js";
import { countriesHeLeads, hisOffices } from "./leadersChanged.js";
import { publicEvents } from "./lifeEvents.js";
import { MOMENTS, momentWent } from "./moments.js";
import { normalizeNet } from "./net/kept.js";
import { polityDisplayName } from "./polityNames.js";
import { normalizePress } from "./press.js";
import { partyText } from "./races.js";
import { normalizeSchedule } from "./schedule.js";
import { normalizeScience } from "./science.js";
import { ageOf } from "./space/age/record.js";
import { bigFirst } from "./space/age/whatHappened.js";
import { happened, saidOf } from "./space/program.js";
import { normalizeVentures } from "./ventures.js";
import { normalizeVotes } from "./votes.js";
import { normalizeWarRecords } from "./warRecord.js";
import { warSaid } from "./withThe.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
const day = (value) => (isGameDate(value) ? normalizeGameDate(value) : "");
const many = (count, one, more = `${one}s`) => `${count.toLocaleString("en-GB")} ${count === 1 ? one : more}`;

// The page's buttons: what each narrows it to.
export const STORY_PARTS = Object.freeze([["people", "People"], ["work", "Work and money"], ["power", "Power"], ["science", "Science and space"], ["world", "The world"]]);
// How many of the world's own great events a month has room for.
const WORLD_A_MONTH = 2;
const CROWDS = [10_000, 100_000, 1_000_000, 10_000_000, 100_000_000, 1_000_000_000];
const FORTUNES = [10_000, 100_000, 1_000_000, 10_000_000, 100_000_000, 1_000_000_000, 10_000_000_000, 100_000_000_000];

// --- The people ------------------------------------------------------------------------------------
const STAGE_SAYS = {
  met: (name) => `You met ${name}`,
  dating: (name) => `You and ${name} began seeing each other`,
  girlfriend: (name) => `You and ${name} became a couple`,
  wife: (name) => `You married ${name}`,
  friend: (name) => `${name} became a friend`,
  ex: (name) => `You and ${name} parted`,
};
const STAGE_SIGN = { met: "met", dating: "heart", girlfriend: "heart", wife: "ring", friend: "met", ex: "parted" };
const peopleRows = (world, { start }) => {
  const h = inShape(world?.household), people = normalizeCircle(world?.circle).people, rows = [];
  const add = (row) => rows.push({ part: "people", ...row });
  const told = new Set(), key = (name, stage) => `${fold(name)}|${stage}`;
  for (const person of people) {
    const { name } = person, link = { kind: "person", id: person.id, name }, secret = person.hush === true || h.girlfriends.some((one) => one.secret === true && fold(one.name) === fold(name));
    const steps = list(person.stages).filter(({ stage }) => STAGE_SAYS[stage]);
    // (Since when he has known them says the day they met, where no step of theirs does; not his own family, whom he has always known.)
    if (person.since && !steps.some(({ stage, date }) => stage === "met" && date) && !isFamily(person) && (!start || compareGameDates(person.since, start) >= 0)) add({ id: `met:${person.id || name}`, date: person.since, sign: "met", text: STAGE_SAYS.met(name), name, link });
    for (const { stage, date } of steps) { told.add(key(name, stage)); add({ id: `${stage}:${person.id || name}:${date}`, date, sign: STAGE_SIGN[stage], text: STAGE_SAYS[stage](name), name, link, secret: secret && !["met", "friend"].includes(stage) }); }
  }
  // (A Bride or a girlfriend on the household's list alone.)
  for (const [records, stage] of [[h.brides, "wife"], [h.girlfriends, "girlfriend"]]) for (const { id, name, since, secret } of records) if (!told.has(key(name, stage))) add({ id: `${stage}:${id || name}`, date: since, sign: STAGE_SIGN[stage], text: STAGE_SAYS[stage](name), name, link: { kind: "person", name }, secret: secret === true });
  for (const { id, mother, kind, life, secret } of h.pregnancies) { const tells = list(life?.told).find((one) => one.k === "tells"); if (tells) add({ id: `expecting:${id}`, date: tells.on, sign: "child", text: `${mother} told you she is expecting`, name: mother, link: { kind: "family" }, secret: secret === true || kind === "secret" }); }
  for (const { id, name, mother, born, secret } of h.children) add({ id: `born:${id}`, date: born, sign: "child", text: name ? `${name} was born${mother ? `, to you and ${mother}` : ""}` : `Your child with ${mother} was born`, link: { kind: "family" }, secret });
  for (const { name, form, back, since } of h.mirrors) if (back) add({ id: `mirror:${form}`, date: since, sign: "heart", text: `${name} is yours again`, name, link: { kind: "mirror", id: form }, secret: true });
  return rows;
};

// --- His work and his money ------------------------------------------------------------------------
// The day the money in his bank first went past each great sum, worked back from what is there now through the bank's own lines. A skip's
// recap has what was there on its last day: where the lines come to something else, the story moved it past them, and nothing older is said.
const fortuneRows = (world, player, sheet, fmt) => {
  const now = fortuneOf(world, player), lines = sheet.ledger.filter((line) => line.amount);
  if (now === null || !lines.length || lines.some((line) => !line.date)) return [];
  const known = normalizeSchedule(world?.schedule).recaps.flatMap((recap) => { const row = recap.stats.find((one) => fold(one.stat) === fold(sheet.settings.fortuneStat || "fortune")); return row ? [{ on: recap.to, was: row.to }] : []; }).reverse();
  const passed = new Map(); let sum = now, at = 0;
  for (const line of [...lines].reverse()) {
    while (known[at] && compareGameDates(line.date, known[at].on) <= 0) { if (Math.abs(known[at].was - sum) > Math.max(1, Math.abs(sum) * 0.005)) return rowsOf(passed); at += 1; }
    const before = sum - line.amount; if (before < -1) break;
    // (The greatest of those one line went past.)
    const mark = FORTUNES.findLast((one) => before < one && sum >= one); if (mark) passed.set(mark, line.date);
    sum = before;
  }
  // (What was already past it on the first day there is a line for isn't news.)
  return rowsOf(passed);
  function rowsOf(marks) { return [...marks].map(([mark, date]) => ({ id: `fortune:${mark}`, date, part: "work", sign: "money", text: `Your bank reached ${fmt(mark)}`, link: { screen: "business", tab: "wealth" } })); }
};
const workRows = (world, { player, start, fmt }) => {
  const sheet = normalizeCharacter(world?.character), { ventures } = normalizeVentures(world?.ventures), rows = [];
  const add = (row) => rows.push({ part: "work", ...row }), began = (date) => date && (!start || compareGameDates(date, start) >= 0);
  for (const job of sheet.jobs) if (began(job.started)) add({ id: `job:${job.id || job.name}`, date: job.started, sign: "work", text: job.role ? `You started as ${job.role} at ${job.name}` : `You started work at ${job.name}`, link: { screen: "you", tab: "work" } });
  for (const study of sheet.studies) if (began(study.started)) add({ id: `study:${study.id || study.name}`, date: study.started, sign: "work", text: `You began ${study.subject ? `${study.subject} at ${study.name}` : study.name}`, link: { screen: "you", tab: "work" } });
  for (const one of ventures) {
    const link = { kind: "company", id: one.id, name: one.name }, had = new Set();
    if (began(one.started)) add({ id: `venture:${one.id}`, date: one.started, sign: "business", text: one.branchOf ? `${one.name} opened in ${polityDisplayName(one.country)}` : `You began ${one.name}`, link });
    // (How many it had is kept for its last two dozen counts: a crowd it already had at the first of them came before, on a day nobody knows.)
    one.history.forEach(({ date, audience }, at) => { const past = CROWDS.filter((crowd) => audience >= crowd && !had.has(crowd)), most = past.at(-1); for (const crowd of past) had.add(crowd); if (at && most) add({ id: `crowd:${one.id}:${most}`, date, sign: "business", text: `${one.name} reached ${many(most, "person", "people")}`, link }); });
  }
  for (const entry of normalizePress(world?.deals?.press)) {
    if (entry.status !== "out" || !(entry.kind === "moment" || ["national", "global"].includes(entry.size))) continue;
    const moment = entry.kind === "moment" && entry.size, went = moment ? momentWent(moment, entry.verdict) : "", won = moment && MOMENTS[moment].sort === "award" && ["good", "great"].includes(entry.verdict);
    add({ id: `press:${entry.id}`, date: entry.date, sign: won ? "prize" : "press", text: moment ? `${entry.outlet || MOMENTS[moment].title}: ${went.toLowerCase()}` : entry.headline ? `${entry.outlet}: “${entry.headline}”` : `${entry.outlet} had you in it`, link: { screen: "business", tab: "press" } });
  }
  return [...rows, ...fortuneRows(world, player, sheet, fmt)];
};

// --- Power ------------------------------------------------------------------------------------------
const raceSays = ({ kind, him, who, title, place, town, party, country, front }, won) => {
  const whose = him ? "You" : who, land = polityDisplayName(country);
  if (kind === "rule") return won ? `${land} gave in to you${front ? `, with ${front} in front` : ""}` : `${land} held out against you`;
  if (kind === "party") return won ? `${whose} won the lead of ${partyText(party)}` : `${whose} lost the vote to lead ${partyText(party)}`;
  const seat = title || place || town; return won ? `${whose} won the vote: ${seat}` : `${whose} lost the vote: ${seat}`;
};
// The offices a skip's events gave him and took from him, each as the event itself recorded it.
const officeRows = (world, events, player) => {
  const rows = [], holds = new Set(), his = (country, office, leader) => hisOffices({ ...world, politicalActors: { byPolity: { [country]: { government: { [office]: leader } } } } }, player).length > 0;
  for (const event of [...events].filter((one) => day(one?.date)).sort((a, b) => compareGameDates(a.date, b.date))) for (const { op, polityKey: country, argsJson } of list(event.impacts?.politicalActorOps)) {
    if (op !== "replace-leader") continue;
    let args = null; try { args = JSON.parse(argsJson); } catch { /* not written as it should be: nothing is known of it */ }
    const { office, leader } = args || {}, name = clean(leader?.name ?? leader); if (!name || !office) continue;
    const key = `${fold(country)}|${office}`, other = [...holds].some((one) => one !== key && one.startsWith(`${fold(country)}|`)), row = { date: day(event.date), part: "power", link: { kind: "place", name: country }, id: `office:${event.id}:${fold(country)}` };
    if (his(country, office, leader)) { if (!holds.has(key) && !other) rows.push({ ...row, sign: "office", text: `You took office as the leader of ${polityDisplayName(country)}`, secret: ![player, world?.person?.name].some((one) => clean(one) && fold(one) === fold(name)) }); holds.add(key); } else if (holds.delete(key) && !other) rows.push({ ...row, id: `lost-${row.id}`, sign: "vote", text: `${name} took over from you as the leader of ${polityDisplayName(country)}` });
  }
  return rows;
};
const powerRows = (world, { player }) => {
  const rows = [], add = (row) => rows.push({ part: "power", ...row }), leads = new Set(countriesHeLeads(world, player).map(fold));
  const votes = (country) => ({ screen: "power", place: country, tab: "votes" });
  for (const { id, race, result, pushes } of normalizeVotes(world?.votes)) {
    if (!result) continue;
    // One he or somebody of his stood in, and a country he demanded; and a country's own election or a great vote he had a hand in.
    // (A general election is won by his party, where that is what stood.)
    if (race?.kind === "country" && (race.who || race.party)) {
      const mine = race.sides.some((side) => side.name === race.who) ? race.who : race.party, won = result.side === mine;
      add({ id: `race:${id}`, date: result.date, sign: won ? "office" : "vote", text: `${mine === race.who && race.him ? "You" : partyText(mine)} ${won ? "won" : "lost"} the ${race.president ? "presidential" : "general"} election in ${polityDisplayName(race.country)}`, link: votes(race.country) });
    } else if (race?.who) { const won = result.side === race.who; add({ id: `race:${id}`, date: result.date, sign: won ? "office" : "vote", text: raceSays(race, won), link: votes(race.country) }); if (won && race.left) add({ id: `left:${id}`, date: race.left, sign: "vote", text: race.kind === "rule" ? `You gave ${polityDisplayName(race.country)} up` : `${race.him ? "You" : race.who} gave up the seat: ${race.title}`, link: votes(race.country) }); }
    else if (list(pushes).length) add({ id: `vote:${id}`, date: result.date, sign: "vote", text: `${result.side} won a vote you had a hand in`, link: { kind: "vote", id }, secret: pushes.every((push) => push.secret) });
  }
  for (const law of normalizeLaws(world?.laws)) if (leads.has(fold(law.country))) {
    add({ id: `law:${law.id}`, date: day(law.enacted), sign: "law", text: `${law.title} became law in ${polityDisplayName(law.country)}`, link: { kind: "law", id: law.id, country: law.country } });
    if (law.repealed) add({ id: `repealed:${law.id}`, date: day(law.repealed), sign: "law", text: `${law.title} was repealed`, link: { kind: "law", id: law.id, country: law.country } });
  }
  const home = fold(world?.person?.home);
  for (const war of normalizeWarRecords(list(world?.wars))) {
    const ours = [...war.sideA, ...war.sideB].some((one) => leads.has(fold(one)) || (home && fold(one) === home));
    if (!war.his && !war.own && !ours && !list(war.part).length) continue;
    const link = { screen: "power", tab: "wars" }, lost = list(war.outcome?.lost), title = warSaid(war);
    add({ id: `war:${war.id}`, date: war.startedDate, sign: "war", text: `${title} began`, link });
    if (war.status === "ended") add({ id: `peace:${war.id}`, date: war.endedDate, sign: "war", text: `${title} ended${lost.length ? `: ${lost.map((name) => polityDisplayName(name)).join(" and ")} lost` : ""}`, link });
  }
  for (const site of normalizeNet(world?.net).sites) add({ id: `site:${site.id}`, date: site.since, sign: "net", text: `${site.name || "A data centre"} was built${site.town || site.country ? ` in ${site.town || polityDisplayName(site.country)}` : ""}`, link: { kind: "place", lng: site.lng, lat: site.lat } });
  return rows;
};

// --- Science and space -------------------------------------------------------------------------------
const GREAT_UP_THERE = new Set(["vault", "star", "gate", "world", "you", "great", "galaxy", "full"]);
const scienceRows = (world, { start, today }) => {
  const rows = [], add = (row) => rows.push({ part: "science", ...row });
  for (const { id, name, date, secret, stolenFrom } of normalizeScience(world?.science).discoveries) if (date && (!start || compareGameDates(date, start) > 0)) add({ id: `found:${id}`, date, sign: "science", text: stolenFrom ? `You took ${name} from ${stolenFrom}` : `You discovered ${name}`, link: { screen: "science", tab: "found" }, secret });
  if (!world?.hisSpace) return rows;
  const age = ageOf(world);
  // Each place reached the first time, each base, and the first thing of his up there.
  const been = new Set(); for (const row of happened(world, "", today)) { const first = `${row.what}:${row.kind === "satellites" ? "satellites" : row.place}`; if (row.what === "founded" || (["launched", "arrived"].includes(row.what) && (row.what === "arrived" || row.kind === "satellites") && !been.has(first))) add({ id: `space:${row.what}:${row.id}`, date: row.date, sign: "space", text: saidOf(row), link: { screen: "space", place: row.place } }); been.add(first); }
  // (The tree gives a dozen in some months: more than two in one are a line together, the last found first.)
  const found = {}; for (const { name, on } of age.tree.found) if (day(on)) (found[day(on).slice(0, -3)] ||= []).push({ name, on: day(on) });
  for (const [month, all] of Object.entries(found)) { const [last, next, ...more] = [...all].sort((a, b) => compareGameDates(b.on, a.on)), link = { screen: "space", tree: true }; if (more.length) add({ id: `tech:${month}`, date: last.on, sign: "space", text: `You discovered ${last.name}, ${next.name} and ${many(more.length, "more thing", "more things")}`, link }); else for (const { name, on } of all) add({ id: `tech:${name}`, date: on, sign: "space", text: `You discovered ${name}`, link }); }
  // The great days up there: the Vault, a star, a world made green, his own first steps, the galaxy.
  for (const row of bigFirst(world, { to: today })) if (GREAT_UP_THERE.has(row.what) && row.size >= 8.5) add({ id: `up:${row.what}:${row.id || row.place}:${row.stage || ""}:${row.on}`, date: day(row.on), sign: "space", text: row.says, link: { screen: "space" } });
  for (const { id, name, since, place } of age.colonies) if (since && name) add({ id: `colony:${id}`, date: day(since), sign: "space", text: `${name} was founded`, link: { screen: "space", place: clean(place) } });
  return rows;
};

// --- The world ----------------------------------------------------------------------------------------
// The great ones of its events, as the skip that wrote them marked them, that anybody may know of. Not one he played out himself.
const worldRows = (events, unseen) => {
  const rows = publicEvents(events).filter((event) => event?.id && !unseen.has(event.id) && ["major", "critical"].includes(event.importance) && !list(event.audience).length && event.life !== "life" && !event.interactiveTranscript).map((event) => ({ id: `event:${event.id}`, date: day(event.date), part: "world", sign: "world", text: clean(event.title), link: { kind: "event", id: event.id } }));
  const had = {}; return rows.filter(({ date }) => { const month = date.slice(0, -3); had[month] = (had[month] || 0) + 1; return had[month] <= WORLD_A_MONTH; });
};

// The day from which nothing may be told yet: the one the skip still being shown began on, or "".
const notYet = (world, unseen) => (unseen.size ? day(world?.simulationHistory?.[0]?.fromDate) || day(world?.simulationHistory?.[0]?.date) || "" : "");
// Newest month first, and in each the newest day first: { months: [{ month: "2016-05", rows, own }], count: { … }, from, to, held }.
//   own    how many events of his own life that month has, which are not quoted here        held   a skip is still being shown
export const storySoFar = ({ world, events = [], game = {}, unseen = new Set(), fmt = (sum) => String(sum) } = {}) => {
  const player = clean(game?.country), today = day(game?.gameDate), start = day(game?.startDate), before = notYet(world, unseen);
  if (!world || !today) return { months: [], count: null, from: start, to: today, held: false };
  const now = (date) => Boolean(date) && compareGameDates(date, today) <= 0 && (!start || compareGameDates(date, start) >= 0) && !(unseen.size && (!before || compareGameDates(date, before) >= 0));
  const about = { player, start, today, fmt };
  const had = new Set(), rows = [...peopleRows(world, about), ...workRows(world, about), ...powerRows(world, about), ...officeRows(world, list(events).filter((event) => !unseen.has(event?.id)), player), ...scienceRows(world, about), ...worldRows(list(events), unseen)]
    .map((row) => { const { secret, ...rest } = row; return { ...rest, date: day(row.date), ...(secret ? { secret: true } : {}) }; })
    .filter((row) => now(row.date) && row.text && !had.has(row.id) && had.add(row.id));
  const own = {}; for (const event of list(events)) { const date = day(event?.date); if (event?.life === "life" && now(date) && !unseen.has(event.id)) { const month = date.slice(0, -3); own[month] = (own[month] || 0) + 1; } }
  const by = {}; for (const row of rows) (by[row.date.slice(0, -3)] ||= []).push(row);
  const months = [...new Set([...Object.keys(by), ...Object.keys(own)])].sort((a, b) => compareGameDates(`${b}-01`, `${a}-01`)).map((month) => ({ month, rows: (by[month] || []).map((row, at) => [row, at]).sort(([a, x], [b, y]) => compareGameDates(b.date, a.date) || x - y).map(([row]) => row), own: own[month] || 0 }));
  const of = (sign) => rows.filter((row) => row.id.startsWith(`${sign}:`)).length;
  return { months, from: start, to: before && unseen.size ? before : today, held: unseen.size > 0,
    count: { met: of("met"), won: rows.filter((row) => row.sign === "office").length, leads: unseen.size ? 0 : countriesHeLeads(world, player).length, businesses: of("venture"), born: of("born"), found: of("found") + (world.hisSpace ? ageOf(world).tree.found.filter(({ on }) => now(day(on))).length : 0) } };
};
