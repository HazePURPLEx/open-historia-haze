/*! Open Historia — wars in words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the wars that play out by themselves (wars.js) say: to the story, as facts with their dates; to him, on the Wars page and
// the "what changed" page; and in an event of the game's own, for what a war did after an Action of his that the story could not
// have known. And how the story writes what a government or his Action does in one: "army | do: …" lines.
//
// Nothing here reads the story's words: a line's named parts alone. Pure.
import { addGameDays, compareGameDates, diffGameDays, formatGameDateReadable, isGameDate } from "./gameDates.js";
import { withCountriesNow } from "./countryNow.js";
import { SIZES, readPowerLine } from "./powerLines.js";
import { armyOf, armyText, conditionWord } from "./warForces.js";
import { contentWarId, mintWarId } from "./warRecord.js";
import { leaderOf, samePerson } from "./leadersChanged.js";
import { sumIn } from "./hisActionLines.js";
import { armyGrammar, awayOf, forcesOf, formNow, HELP, membersNow, neededFor, ownWar, partIn, partText, toSend, whoGoes, whyNobody } from "./hisPart.js";
import { normalizeFormations, withFormation } from "./formations.js";
import { normalizeUnits, readyOf, unitNamed } from "./units.js";
import { normalizeWarOrders } from "./warOrders.js";
import { designOf, settleUnits, unitsGrammar, unitsSaid } from "./unitsMade.js";
import { hiddenDays, hisArmies, isOwn, isQuiet, isTold, leadsOf, liveWars, normalizeFight, ownArmy, sideIn, standingOf, takenByHim } from "./wars.js";
import { warSaid, withThe } from "./withThe.js";
import { fleetsOver, isHushed } from "./space/age/aloft.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
const upper = (text) => text.replace(/^./, (first) => first.toUpperCase());
const day = (date) => formatGameDateReadable(date, "D MMMM") || date;
const dayYear = (date) => formatGameDateReadable(date, "D MMMM YYYY") || date;
const and = (names) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);
const FULL = 2;     // wars told in full
const LINES = 3;    // and in a line each
const NEWS = 6;     // things that happened, of one war, in one skip
const EFFORT_SAID = { small: "a tenth of its army", medium: "a quarter of its army", large: "half its army", huge: "nearly all its army" };
const WHY_SAID = { troops: "more troops", quality: "better trained and armed", effort: "putting more into it", fresh: "fresher troops", friends: "friends fighting beside it", help: "help from outside", home: "fighting on its own ground" };

// Whether a war has to do with where he lives, with what he has put into it, or with an Action of his by name.
const near = (war, { home = "", about = "" } = {}) => list(war.fight?.help).some((one) => one.his && !one.to) || (home && sideIn(war, home) >= 0) || (about && [war.title, ...leadsOf(war)].some((name) => fold(about).includes(fold(name))));
const wars = (world) => liveWars(world).map((war) => ({ ...war, fight: normalizeFight(war.fight) })).filter((war) => war.fight);
// Who is winning, in a sentence.
export const howItGoes = (war, date) => {
  const { fight } = war, leads = leadsOf(war);
  if (war.status === "ceasefire") return "The guns are silent: a ceasefire holds.";
  if (fight.asked) return `${leads[fight.asked.side]} has asked for peace. The guns are silent while they talk, until ${day(addGameDays(fight.asked.date, 30))}.`;
  const side = [0, 1].find((one) => standingOf(fight, one, date) === "winning");
  if (side === undefined) return isQuiet(war, date) ? "It has gone quiet: nobody has taken ground for six months." : "Nobody is winning.";
  if (Object.values(fight.going).some((one) => one.by !== side) && !Object.values(fight.going).some((one) => one.by === side)) return `${leads[side]} took ground last, but ${leads[1 - side]}'s side is pushing back.`;
  const lately = fight.news.filter((one) => ["took", "freed"].includes(one.did) && one.side === side && diffGameDays(one.date, date) <= 30).length;
  return `${leads[side]} is winning${lately >= 5 ? ", and fast" : lately <= 1 ? ", slowly" : ""}.`;
};
const heldText = (war) => {
  const leads = leadsOf(war);
  return [0, 1].filter((side) => war.fight.held[side].lost).map((side) => `${leads[1 - side]} holds ${war.fight.held[side].lost} of ${leads[side]}'s ${war.fight.held[side].of} regions`).join(", and ");
};
const whyText = (war, side) => and(war.fight.why.filter((one) => one.side === side).slice(0, 3).map((one) => WHY_SAID[one.what]));
const friendsOf = (war, side, date) => war.fight.came.filter((one) => one.side === side && compareGameDates(one.from, date) <= 0).map((one) => one.who);
// An army of his own, in words; and, for the AI, what it is and what it holds, where there is one.
export const ownText = (force) => (force.size ? `Yours, worth about ${Math.max(1, Math.round(force.size * 1000)).toLocaleString("en-GB")} soldiers. ${conditionWord(force.condition).replace(/^./, (first) => first.toUpperCase())}.` : "Yours. Nobody is fighting for it now.");
// The same with his fleets that fight that country from above, for the pages that show it.
export const ownSaid = (world, force, target, date) => {
  const over = target ? fleetsOver(world, target, date).filter((one) => one.do === "fight") : [], worth = over.reduce((sum, one) => sum + one.soldiers, 0).toLocaleString("en-GB"), names = and(over.map((one) => one.name));
  return !over.length ? ownText(force) : force.size ? `${ownText(force)} ${names} ${over.length > 1 ? "fight" : "fights"} beside it, worth about ${worth} more.` : `Yours. ${names} ${over.length > 1 ? "fight" : "fights"} for it, worth about ${worth} soldiers.`;
};
// i18n-ignore: the model's own data, never shown.
export const hisArmiesSaid = (world) => {
  const owners = world?.regionOwnershipOverrides || {}, sovereigns = world?.regionSovereigntyOverrides || {};
  return hisArmies(world).flatMap((name) => {
    const held = new Map();
    for (const [id, holder] of Object.entries(owners)) if (fold(holder) === fold(name)) { const of = sovereigns[id] || holder; held.set(of, (held.get(of) || 0) + 1); }
    const live = liveWars(world).some((war) => war.own && fold(leadsOf(war)[0]) === fold(name));
    return held.size || live ? [`${name} is his own army: no country, and nobody's but his.${held.size ? ` It holds ${and([...held.keys()].map((of) => { const all = Object.entries(owners).filter(([id, holder]) => fold(sovereigns[id] || holder) === fold(of)).length; return held.get(of) >= all ? `all of ${of}` : `${held.get(of)} of ${of}'s ${all} regions`; }))}, and what he says goes there.` : ""}`] : [];
  }).join(" ");
};
// Several of them, the ones that count for most first.
const some = (names, world, most = 3) => {
  const ranked = [...names].sort((a, b) => armyOf(world, b).size * armyOf(world, b).quality ** 2 - armyOf(world, a).size * armyOf(world, a).quality ** 2);
  return ranked.length > most ? `${ranked.slice(0, most).join(", ")} and ${ranked.length - most} more` : and(ranked);
};
// What happened in it from `from` (not on it) to `to`, in lines: what matters most, in the order it happened.
const happened = (war, { from = "", to = "" } = {}, { most = NEWS, world = {} } = {}) => {
  const rows = war.fight.news.filter((one) => (!from || compareGameDates(one.date, from) > 0) && (!to || compareGameDates(one.date, to) <= 0));
  const came = rows.filter((one) => one.did === "joined"), ground = rows.filter((one) => ["took", "freed"].includes(one.did)), rest = rows.filter((one) => ["asked", "ended", "began", "left", "home"].includes(one.did));
  const first = came[0] ? [{ date: came[0].date, order: 1, text: `${some(came.map((one) => one.who), world)} came in on ${leadsOf(war)[came[0].side]}'s side`, last: came.at(-1).date === came[0].date ? "" : came.at(-1).date }] : [];
  const places = Math.max(1, most - rest.length - first.length);
  // A capital always, then the first and the newest.
  const kept = ground.length <= places ? ground : [...new Set([...ground.filter((one) => one.capital), ground[0], ...ground.slice(-places)])].slice(0, places);
  const said = { began: (one) => `${one.who} attacked`, asked: (one) => `${one.who}'s government asked for peace`, left: (one) => `${one.who}'s army went home`, home: (one) => `${one.who} came home, worn out`, ended: () => `the war ended${war.note ? `: ${war.note}` : ""}` };
  const lines = [...rest.map((one) => ({ date: one.date, order: one.did === "began" ? 0 : 3, text: said[one.did](one) })), ...first,
    ...kept.map((one) => ({ date: one.date, order: 2, text: `${one.who} ${one.did === "freed" ? "took back" : "took"} ${one.place}${one.capital ? ", the capital" : ""}` }))]
    .sort((a, b) => compareGameDates(a.date, b.date) || a.order - b.order);
  return { lines: lines.map((one) => `${day(one.date)}${one.last ? ` to ${day(one.last)}` : ""}: ${one.text}`), more: ground.length - kept.length, rows };
};

// --- To the story ---------------------------------------------------------------------------------------------------------
// i18n-ignore: the model's instructions, never shown.
const inFull = (war, world, { from, to, orders = false, news = NEWS, names = 4 }) => {
  const { fight } = war, leads = leadsOf(war), { lines, more } = happened(war, { from, to }, { most: news, world });
  const doing = (side) => `${leads[side]} ${fight.aims[side].do === "attack" ? "attacks" : fight.aims[side].do === "leave" ? "is leaving" : "holds"}, putting in ${isOwn(war, side) ? "all of it that is there" : EFFORT_SAID[fight.aims[side].size]}`;
  const friends = [0, 1].map((side) => friendsOf(war, side, to)).map((names, side) => (names.length ? `Beside ${leads[side]}: ${some(names, world)}.` : ""));
  const side = [0, 1].find((one) => standingOf(fight, one, to) === "winning");
  const why = side === undefined ? "" : [whyText(war, side) ? `Why: ${whyText(war, side)}.` : "", whyText(war, 1 - side) ? `For ${leads[1 - side]}: ${whyText(war, 1 - side)}.` : ""].filter(Boolean).join(" ");
  // (Its id, for an Action of his that ends it or brings somebody in: warUpdates.)
  return [`${war.title}${orders ? ` (${war.id})` : ""}, since ${dayYear(war.startedDate)}. ${doing(0)}; ${doing(1)}.`, ...friends, war.status === "ended" ? "" : howItGoes(war, to), why,
    lines.length ? `${lines.join(". ")}${more > 0 ? `, and ${more} more place${more > 1 ? "s" : ""}` : ""}.` : "Nothing changed hands.", heldText(war) ? `Now: ${heldText(war)}.` : "", partText(world, war, { date: to, most: names }) ? `His part: ${partText(world, war, { date: to, most: names })}.` : ""].filter(Boolean).join(" ");
};
const inALine = (war, world, { from, to, orders = false }) => {
  const { lines } = happened(war, { from, to }, { most: 1, world });
  return `${war.title}${orders ? ` (${war.id})` : ""}, since ${String(war.startedDate).slice(0, 4)}: ${and([leadsOf(war)[0]])} against ${leadsOf(war)[1]}. ${war.status === "ended" ? "" : howItGoes(war, to)} ${lines.length ? `${lines.at(-1)}.` : "Nothing changed hands."}`.replace(/\s+/g, " ");
};
const LINES_RULE = "Write in characterUpdates, only for what his Action does or what a government in one of your events decides: army | do: <attack, hold or leave> | war: <its name> | country: <whose army> | size: <small, medium, large or huge: how much of its army> | place: <what it goes for> | action: <his Action's id>. Help sent from outside: army | do: help | war: | country: <whose side> | by: <who sends it> | what: | size: | action:.";
const SEND_RULE = (own) => `His own robots or guards, only where his Action sends them (${own.map((one) => `${one.name}: ${one.free}`).join(", ")}): army | do: send | war: | country: <whose side> | name: | count: | action: <its id>.`;
const MARCH_RULE = "His own army going into a country, only by his Action: army | do: march | country: <whose land> | name: <which of his, or all> | as: <what it is called> | action: <its id>.";
const FORM_RULE = (formed) => `His formations, sent by name (${formed.map((one) => `${one.name}: ${one.shape}`).join(", ")}): army | do: form | name | as: line, spearhead, pincer, wall or reserve | action.`;
const START_RULE = "A government goes to war only for a reason already in this story, and seldom: army | do: start | by: <attacker> | against: <defender> | on: <the day> | why: <a few words>. Tell how it began; the game plays out the rest.";
const SKIP_MOST = 1990;
// `before`, `after`: the world as the period finds it and as the game has worked it out to `to` with nothing more done to it.
// How it is made to fit in what he agreed the wars may take (war-rework/plan.md: 1,990 characters of a skip and 1,770 of an Advisor message),
// a step at a time: the wars furthest from him go first, then how a government may begin one, then what matters least in his own.
const STEPS = [{}, { far: 2 }, { far: 1 }, { far: 0 }, { start: false }, { news: 4 }, { names: 3 }, { full: 1 }, { news: 2 }, { short: true }, { names: 2 }, { names: 1 }, { bare: true }, { full: 0 }].reduce((all, step) => [...all, { ...all.at(-1), ...step }], [{ far: LINES, start: true, news: NEWS, names: 6, full: FULL, short: false }]);
const fitted = (make, most) => { let said = ""; for (const step of STEPS) { said = make(step); if (said.length <= most) break; } return said; };
const HIS_RULE = (own, formed) => `His own, only by his Action (${own}): army | do: send | war | country: <whose side> | name | count | action; into a country, do: march | country | name | as: <his army's name>${formed ? `; a formation (${formed}), do: form | name | as: line, spearhead, pincer, wall or reserve` : ""}.`;
export const skipWarsBlock = (before, after, { from = "", to = "", home = "", about = "", orders = false } = {}) => {
  const was = new Set(liveWars(before).map((war) => war.id));
  const all = list(after?.wars).map((war) => ({ ...war, fight: normalizeFight(war.fight) })).filter((war) => war.fight && was.has(war.id));
  // (One with a side that holds no land on the map, a movement or a militia, can't be worked out: it is the story's own. Those he has a part in first, then the widest.)
  const part = (war, most) => partText(after, war, { date: to, most });
  const untold = list(after?.wars).filter((war) => was.has(war.id) && !war.fight).sort((a, b) => Number(Boolean(part(b))) - Number(Boolean(part(a))) || list(b.zones).length - list(a.zones).length).slice(0, LINES);
  const formations = orders ? normalizeFormations(before?.hisFormations) : [], free = orders ? forcesOf(before, { date: from }).filter((one) => one.free > 0) : [];
  // (And what the units he made are, in his words: 150 characters of a skip at most, with how an Action makes some, hisActionLines.js.)
  const units = unitsSaid(before, orders ? 74 : 150), his = [hisArmiesSaid(before), units].filter(Boolean).join("\n");
  const ranked = [...all].sort((a, b) => Number(near(b, { home, about })) - Number(near(a, { home, about })) || happened(b, { from, to }).rows.length - happened(a, { from, to }).rows.length || (a.id < b.id ? -1 : 1));
  return fitted(({ far: others, start, news, names, full: most, short }) => {
    const own = free.slice(0, names), formed = formations.slice(-Math.min(3, names)), nearby = ranked.filter((war) => near(war, { home, about })), full = nearby.slice(0, most), far = [...nearby.slice(most), ...ranked.filter((war) => !nearby.includes(war)).slice(0, others)].slice(0, Math.max(others, nearby.length - most));
    const send = own.length && !short ? SEND_RULE(own) : "", rules = short ? (own.length || formed.length ? [HIS_RULE(own.map((one) => `${one.name}: ${one.free}`).join(", ") || "nobody free", formed.map((one) => `${one.name}: ${one.shape}`).join(", "))] : []) : [own.length ? MARCH_RULE : "", formed.length ? FORM_RULE(formed) : ""];
    const story = untold.filter((war, at) => at < others || part(war)).map((war) => `- ${war.title}${orders ? ` (${war.id})` : ""}, since ${String(war.startedDate).slice(0, 4)}: ${leadsOf(war).join(" against ")}. The game does not work this one out: it stands as the story has it.${part(war) ? ` His part: ${part(war, names)}: say what comes of it.` : ""}`);
    if (!all.length) return ["[Wars]", start ? START_RULE : "", untold.length ? send : "", ...rules, his, ...story].filter(Boolean).join("\n");
    const rule = nearby.length || orders
      ? `The game settles these wars. What stands here happened, on these dates: tell it, and give no battle, capture, retreat or ending of your own. His Action comes first: from its day on, tell the war as his Action leaves it, and give nothing listed here after that day. ${LINES_RULE}${send ? ` ${send}` : ""}`
      : "The game settles these. Say how one stands only as it stands here, and only where it fits.";
    return ["[Wars]", rule, start ? START_RULE : "", ...rules, his, ...full.map((war) => `- ${inFull(war, after, { from, to, orders, news, names })}`), ...far.map((war) => `- ${inALine(war, after, { from, to, orders })}`), ...story].filter(Boolean).join("\n");
  }, SKIP_MOST + (units ? units.length + 1 : 0));
};
// The Advisor's: how each stands today. Nothing where there is none.
export const advisorWarsBlock = (world, { date = "", home = "", about = "", others = LINES, news = NEWS, most = FULL, names = 4 } = {}) => {
  const all = wars(world);
  if (!all.length) return "";
  const from = addGameDays(date, -45), nearby = all.filter((war) => near(war, { home, about })), full = nearby.slice(0, most), far = [...nearby.slice(most), ...all.filter((war) => !nearby.includes(war)).slice(0, others)].slice(0, Math.max(others, nearby.length - most));
  return ["[Wars, as the game has them]", "They play out by themselves, day by day, in a time skip. Say how one stands only as it stands here; what comes next is the skip's to tell.",
    ...full.map((war) => `- ${inFull(war, world, { from, to: date, news, names })}`), ...far.map((war) => `- ${inALine(war, world, { from, to: date })}`)].join("\n");
};
// And what he can do in one (hisPart.js), in the room the two of them have together.
const ADVISOR_MOST = 1770;
export const warsForAdvisor = (world, { about = "", ...when } = {}) => {
  const his = hisArmiesSaid(world), more = normalizeUnits(world?.hisUnits).length ? unitsGrammar(world, when.date).length + 1 : 0;
  return fitted(({ far, news, names, full, short, bare }) => {
    const told = advisorWarsBlock(world, { date: when.date, home: when.home, about, others: far, news, most: full, names });
    return [told, his, armyGrammar(world, { ...when, names, short, bare, room: Math.max(400, ADVISOR_MOST - told.length - his.length - 2) })].filter(Boolean).join("\n");
  }, ADVISOR_MOST + more);
};

// --- From the story -------------------------------------------------------------------------------------------------------
// A country as the map has it, by its exact name; "" for none.
const countryOn = (world, name) => { const wanted = fold(name); return wanted ? Object.values(world?.regionOwnershipOverrides || {}).find((owner) => fold(owner) === wanted) || "" : ""; };
const warNamed = (world, row) => {
  const live = liveWars(world), by = [row.war, row.country].map(fold);
  return live.find((war) => fold(war.id) === by[0] || fold(war.title) === by[0]) || live.find((war) => by[0] && leadsOf(war).some((lead) => fold(lead) === by[0]))
    || (by[1] ? live.filter((war) => sideIn(war, row.country) >= 0).slice(0, 2).reduce((found, war, at) => (at ? null : war), null) : null) || (live.length === 1 && !by[0] ? live[0] : null);
};
// A skip's army lines apart from the rest: { ops, rest, refused, units }. `units`: what fighters of his own his Actions make (unitsMade.js). `ops` as wars.js reads them, each with its day; a war begun by one
// is a record of its own. `orders`: his Actions' ids; `events`: the skip's, for the day of the one that carries an Action out.
// `sizes`: how many thousand ordinary soldiers a size of help from outside counts for.
export const splitArmyLines = (world, lines, { events = [], orders = [], from = "", to = "", land = null } = {}) => {
  const dates = new Map(list(events).flatMap((event) => list(event?.impacts?.actionIds).map((id) => [clean(id), clean(event.date)])));
  const ordered = new Set(list(orders).map(clean)), ops = [], rest = [], refused = [], units = [];
  let begun = 0, now = world;
  // (Its countries by the names the map has: "the United States" is the United States.)
  const asNow = (row) => (row?.kind === "army" ? withCountriesNow(world, row, ["country", "against", ...(row.do === "form" ? [] : ["by"])]) : row);
  // (Who he makes is there for his formations, and those for where they go, in whatever order an Action's lines were written.)
  const FIRST = { make: 0, lose: 0, form: 1 }, rank = (line) => { const row = readPowerLine(line); return row?.kind === "army" ? FIRST[row.do] ?? 2 : 2; };
  // (His Actions' lines alone, by their days: the story's stay where they were written.)
  const dayOf = (line) => { const row = readPowerLine(line); return row?.kind === "army" && ordered.has(row.action) ? dates.get(row.action) || "" : ""; };
  const written = list(lines).map(String), mine = written.filter(dayOf).sort((a, b) => compareGameDates(dayOf(a), dayOf(b)) || rank(a) - rank(b));
  // (And whoever an Action has sent somewhere is there, and free for nothing else.)
  const goes = (op, as) => { ops.push(op); now = { ...now, warOrders: [...normalizeWarOrders(now?.warOrders), ...normalizeWarOrders([{ ...op, do: as, id: `said-${ops.length}` }])] }; };
  // How many an Action's line says, "10,000" or "10 thousand"; 0 where it gives no figure.
  const figureOf = (row) => Math.max(0, Math.round(sumIn(row.count))), sentBy = new Set();
  // Whoever an Action of his sends goes as he wrote it: those he hasn't got, or not yet, are his that day (BUGS.md B-585).
  const goingBy = (row, date) => {
    const needed = neededFor(now, row, date, figureOf(row));
    if (needed.length) { units.push(...needed); now = settleUnits(now, "", needed).world; }
    return whoGoes(now, row, date, { figure: figureOf(row) });
  };
  for (const line of written.map((one) => (dayOf(one) ? mine.shift() : one))) {
    const row = asNow(readPowerLine(line));
    if (row?.kind !== "army") { rest.push(line); continue; }
    // (The same sending written twice for one Action is one.)
    if (dayOf(line) && ["send", "march"].includes(row.do)) { if (sentBy.has(clean(line))) continue; sentBy.add(clean(line)); }
    const his = Boolean(row.action) && ordered.has(row.action) && dates.has(row.action), no = (why) => refused.push({ line, why, his });
    const said = his ? dates.get(row.action) : clean(row.on), date = isGameDate(said) && compareGameDates(said, from) >= 0 && (!to || compareGameDates(said, to) <= 0) ? said : to;
    if (row.do === "start") {
      const [by, against] = [countryOn(world, row.by), countryOn(world, row.against)];
      if (!by || !against || by === against) { no(`"${clean(row.by)}" and "${clean(row.against)}" are not two countries on the map.`); continue; }
      if (liveWars(world).some((war) => sideIn(war, by) >= 0 && sideIn(war, against) >= 0 && sideIn(war, by) !== sideIn(war, against))) { no("They are at war already."); continue; }
      if (!his && begun) { no("One war a skip at most begins in the news."); continue; }
      if (!his) begun += 1;
      const war = { title: `The war between ${by} and ${against}`, status: "active", sideA: [by], sideB: [against], startedDate: date, lastUpdatedDate: date, cause: clean(row.why), ...(his ? { his: true } : {}) };
      ops.push({ do: "record", date, war: { ...war, id: mintWarId(contentWarId(war), new Set([...list(world?.wars).map((one) => one.id), ...ops.filter((op) => op.do === "record").map((op) => op.war.id)])) } });
      continue;
    }
    // Fighters an Action of his says he has, or has no more: his that day, whatever he can pay, and there for the lines after it. (The turn
    // makes them when it is saved: unitsMade.js settleUnits.)
    if (["make", "lose"].includes(row.do)) {
      if (!his) { no("It names no Action of his that was carried out."); continue; }
      const one = { do: row.do, date, count: figureOf(row) ? String(figureOf(row)) : row.count || (row.do === "make" ? "1" : ""), ...(row.do === "make" ? { design: designOf(row) } : { name: row.name }) }, done = settleUnits(now, "", [one]);
      if (done.problems.length) { no(done.problems[0]); continue; }
      // (Those he let go who were away at a war are gone from there too.)
      if (row.do === "lose") { const unit = unitNamed(normalizeUnits(now?.hisUnits), row.name), all = readyOf(unit), away = awayOf(now, unit.name), gone = all - readyOf(unitNamed(normalizeUnits(done.world.hisUnits), row.name)), fewer = gone - Math.max(0, all - away); if (fewer > 0) ops.push({ do: "fewer", date, id: unit.id, count: fewer }); }
      units.push(one); now = done.world;
      continue;
    }
    // A formation of his made, or fighting another way, from the day of the Action.
    if (row.do === "form") {
      if (!his) { no("It names no Action of his that was carried out."); continue; }
      const done = withFormation(now, { name: row.name, as: row.as, who: row.who, by: row.by }, forcesOf(now, { date }));
      if (done.problem) { no(done.problem); continue; }
      units.push({ do: "form", date, formation: done.formation }); now = done.world;
      ops.push({ do: "shape", date, force: { id: done.formation.id, form: formNow(now, done.formation) }, members: membersNow(now, done.formation, date) });
      if (done.missed.length) no(`You have nobody called ${done.missed.join(" or ")} for ${done.formation.name}.`);
      continue;
    }
    // An army of his own takes a country on, by an Action of his: whatever weapons it has, and whoever stands by it.
    if (row.do === "march") {
      const target = countryOn(world, row.country), going = his && target ? goingBy(row, date) : [];
      if (!his) { no("It names no Action of his that was carried out."); continue; }
      if (!target) { no(`"${clean(row.country) || "?"}" isn't a country on the map.`); continue; }
      if (!going.length) { no(whyNobody(now, row.name, date)); continue; }
      const mine = ownWar(now, target, { date, player: clean(world?.person?.name), as: row.as });
      const hidden = hiddenDays(going.map((one) => ({ ...toSend(one, one.goes) })));
      for (const one of going) goes({ do: "march", date, war: mine.id, title: mine.title, as: mine.as, country: target, by: "", hidden, ...toSend(one, one.goes), ...(clean(row.place) ? { place: clean(row.place) } : {}) }, "march");
      continue;
    }
    const war = warNamed(world, row) || ops.find((op) => op.do === "record" && [op.war.title, ...leadsOf(op.war)].some((name) => fold(name) === fold(row.war)))?.war;
    if (!war) { no(`No war called "${clean(row.war) || clean(row.country) || "?"}".`); continue; }
    const side = sideIn(war, row.country);
    if (row.do === "help") {
      if (side < 0) { no(`${clean(row.country) || "Nobody"} is on neither side of ${war.title}.`); continue; }
      ops.push({ do: "help", date, war: war.id, side, by: clean(row.by), what: clean(row.what) || clean(row.why), thousands: HELP[SIZES.includes(row.size) ? row.size : "small"], ...(his ? { his: true } : {}) });
      continue;
    }
    // (His own, sent by an Action of his: counted from what he has, as when he tells his Advisor.)
    if (row.do === "send") {
      if (side < 0) { no(`${clean(row.country) || "Nobody"} is on neither side of ${war.title}.`); continue; }
      const going = his && clean(row.name) ? goingBy(row, date) : [];
      if (!going.length) { no(his ? clean(row.name) ? whyNobody(now, row.name, date) : "It doesn't say who goes." : "It names no Action of his that was carried out."); continue; }
      for (const one of going) goes({ do: "help", date, war: war.id, side, by: "", his: true, ...toSend(one, one.goes) }, "send");
      continue;
    }
    if (!["attack", "hold", "leave"].includes(row.do)) { no(`An army can attack, hold or leave, not "${clean(row.do) || "?"}".`); continue; }
    if (side < 0 || fold(leadsOf(war)[side]) !== fold(row.country)) { no(`${clean(row.country) || "Nobody"} leads neither side of ${war.title}.`); continue; }
    const place = row.place && land ? land.ids.find((id) => fold(land.at(id).name) === fold(row.place)) : "";
    ops.push({ do: "order", date, war: war.id, side, aim: { do: row.do, ...(SIZES.includes(row.size) ? { size: row.size } : {}), ...(place ? { place } : {}), ...(his ? { into: true } : {}) } });
  }
  return { ops, rest, refused, units };
};

// A war one side of which holds no country on this map (Syria, Yemen, the east of Ukraine: `zones`, warRecord.js) is told by the
// story, not worked out: its card says since when and over what.
const storyCard = (world, war, date) => {
  const over = war.status === "ended", yours = over ? [] : partIn(world, war, { date });
  return {
    id: war.id, title: war.title, said: warSaid(war), since: war.startedDate, over, open: yours.length > 0, held: "", why: [], friends: [], armies: [], yours, told: true, leads: leadsOf(war).filter((name) => countryOn(world, name)), news: [], last: war.startedDate,
    how: over ? `Over since ${dayYear(war.endedDate)}${war.note ? `: ${war.note}` : ""}.` : [`Since ${dayYear(war.startedDate)}.`, war.cause ? `${clean(war.cause).replace(/[.]$/, "")}.` : "", war.status === "ceasefire" ? "There's a ceasefire, on paper." : ""].filter(Boolean).join(" "),
  };
};

// --- To him ---------------------------------------------------------------------------------------------------------------
// An army of his own that takes no ground, in words of his page's own; "" where it does, or isn't told to. (The AI is told howItGoes.)
const stuck = (war, world) => {
  const { fight } = war, [army, target] = leadsOf(war);
  if (!isOwn(war, 0) || war.status !== "active" || fight.asked || fight.gained[0] || (fight.aims[0].do !== "attack" && !isQuiet(war, fight.on)) || (!ownArmy(fight, fight.on).size && !fleetsOver(world, target, fight.on).some((one) => one.do === "fight"))) return "";
  return Object.values(fight.going || {}).some((one) => one.by === 0) ? "" : `${army} has taken no ground: ${withThe(target)} is too strong for it. Send more of yours, or bring it home.`;
};
const leadsIt = (world, country, player) => Boolean(player) && samePerson(leaderOf(world, country).name, player);
// Whether a war has to do with him: his own army's, one of a country he lives in or leads, or one he has sent somebody to.
export const isHisWar = (world, war, player = "") => { const home = clean(world?.person?.home); return war.own === true || (home && sideIn(war, home) >= 0) || leadsOf(war).some((country) => leadsIt(world, country, player)) || normalizeFight(war.fight)?.help.some((one) => one.his && !one.to) || false; };
// Who won one that is over, and what they hold of the other's land.
export const warEnd = (war) => {
  const leads = leadsOf(war), lost = list(war.outcome?.lost), side = [0, 1].find((at) => lost.includes(leads[at]) && !lost.includes(leads[1 - at])), fight = normalizeFight(war.fight), held = fight ? heldText({ ...war, fight }) : "";
  return side === undefined ? "" : `${upper(withThe(leads[1 - side]))} won.${held ? ` ${held}.` : ""}`;
};
// The wars' part of the "what changed" page (whatChanged.js): those of his own country first.
export const warsChanged = (before, after, { player = "" } = {}) => {
  const had = new Map(list(before?.wars).map((war) => [war.id, war]));
  return list(after?.wars).flatMap((war) => {
    const fight = normalizeFight(war.fight), was = had.get(war.id), old = normalizeFight(was?.fight);
    if (!fight || (was && !["active", "ceasefire"].includes(was.status))) return [];
    const own = war.own === true, target = leadsOf(war)[1], said = warSaid(war);
    const his = isHisWar(after, war, player);
    const { rows } = happened({ ...war, fight }, { from: old?.on || "" }), ground = rows.filter((one) => ["took", "freed"].includes(one.did)), held = heldText({ ...war, fight });
    const back = rows.filter((one) => one.did === "home").map((one) => `${one.who} came home from the war, worn out.`).join(" ");
    const news = war.status === "ended" ? `${own ? `The war between ${withThe(leadsOf(war)[0])} and ${withThe(target)}` : said} is over${war.note ? `: ${war.note}` : ""}.${own && takenByHim(after, target) ? ` ${upper(withThe(target))} is yours.` : ""}${his && !own && warEnd(war) ? ` ${warEnd(war)}` : ""}`
      : !was ? own ? `${upper(withThe(leadsOf(war)[0]))} went to war with ${withThe(target)}.${held ? ` ${held}.` : ""}` : `${said} has begun.${held ? ` ${held}.` : ""}`
      : rows.some((one) => one.did === "asked") ? `${said}: ${howItGoes({ ...war, fight }, fight.on)}`
      : ground.some((one) => one.capital) ? `${said}: ${ground.find((one) => one.capital).place} has ${ground.find((one) => one.capital).did === "freed" ? "been taken back" : "fallen"}. ${held}${held ? "." : ""}`
      : ground.length ? `${said}: ${ground.length} place${ground.length > 1 ? "s" : ""} changed hands. ${held || "Nobody holds the other's land"}.${his && !own && war.status !== "ended" ? ` ${howItGoes({ ...war, fight }, fight.on)}` : ""}`
      // (An army of his own that gets nowhere says so: BUGS.md B-582.)
      : own ? stuck({ ...war, fight }, after) || `${said}: ${fight.gained[0] ? "no ground changed hands" : "no ground taken yet"}.`
      // (And one of a country he lives in or leads, or that he has sent somebody to, says so too: a month of it went by without a word.)
      : his && !isQuiet({ ...war, fight }, fight.on) ? `${said}: no place changed hands. ${howItGoes({ ...war, fight }, fight.on)}` : "";
    // (Who has come into a war of his own: twenty-six countries against him stood on the Wars page only.)
    const came = !own || war.status === "ended" ? "" : [0, 1].map((side) => rows.filter((one) => one.did === "joined" && one.side === side).map(({ who }) => who)).map((names, side) => (names.length ? `${some(names, after)} came in on ${leadsOf(war)[side]}'s side.` : "")).filter(Boolean).join(" ");
    const text = [back, news, came].filter(Boolean).join(" ");
    return text ? [{ text, rank: (back || his ? 0 : 10) + (war.status === "ended" ? 0 : !was ? 1 : 2) }] : [];
  }).sort((a, b) => a.rank - b.rank).map(({ text }) => text.trim());
};
// An army that can't fight, on the Wars page only.
const hushedSaid = (world, who, date) => (isHushed(world, who, date) ? "The Hush hangs over it, and it can't fight." : "");
// The Wars page: { id, title, said (its name as a page says it), since, open, how, why: [text], held, news: [text], friends: [text], armies: [{ who, text }], yours: his part (hisPart.js partIn), ended }.
// Open: what has to do with his country, or changed in the last skip. `date`: today, or the last day any war was worked out.
export const warCards = (world, { date = list(world?.wars).map((war) => clean(war.fight?.on)).filter(isGameDate).sort(compareGameDates).at(-1) || "" } = {}) => {
  const home = clean(world?.person?.home), changed = clean(world?.whatChanged?.from);
  return list(world?.wars).map((war) => ({ ...war, fight: normalizeFight(war.fight) })).filter((war) => war.fight || list(war.zones).length).map((war) => {
    if (!war.fight) return storyCard(world, war, date);
    const leads = leadsOf(war), over = war.status === "ended", { lines, rows } = happened(war, { from: over ? "" : addGameDays(date, -120), to: date }, { most: 8, world });
    const lately = Boolean(changed) && rows.some((one) => compareGameDates(one.date, changed) > 0);
    return {
      id: war.id, title: war.title, said: warSaid(war), since: war.startedDate, over, open: !over && ((home && sideIn(war, home) >= 0) || partIn(world, war, { date }).length > 0 || lately || !isQuiet(war, date)),
      how: over ? `Over since ${dayYear(war.endedDate)}${war.note ? `: ${war.note}` : ""}.` : stuck(war, world) || howItGoes(war, date), held: heldText(war),
      why: [0, 1].flatMap((side) => (whyText(war, side) ? [`${leads[side]}: ${whyText(war, side)}`] : [])),
      friends: [0, 1].flatMap((side) => { const names = friendsOf(war, side, date); return names.length ? [`Beside ${leads[side]}: ${some(names, world, 5)}`] : []; }),
      armies: leads.map((who, side) => ({ who, text: isOwn(war, side) ? (over ? ownText(ownArmy(null, war.fight.on)) : ownSaid(world, ownArmy(war.fight, war.fight.on), leads[1 - side], date)) : [armyText(armyOf(world, who)), over ? "" : hushedSaid(world, who, date)].filter(Boolean).join(" ") })), own: war.own === true, yours: over ? [] : partIn(world, war, { date }), leads, news: lines, last: rows.at(-1)?.date || war.startedDate,
    };
  }).sort((a, b) => Number(a.over) - Number(b.over) || Number(b.open) - Number(a.open) || compareGameDates(b.last, a.last));
};
// Events of the game's own for what a war did that the story was never told: after an Action of his, or a war begun in the skip.
// (One his Action ended is told by the event that ends it.) `told`: the wars as the story had them for the same days; `after`: as they came out. One a war, on the day of the last of it.
export const warEvents = (told, after, { from = "", home = "" } = {}) => {
  const said = new Map(list(told?.wars).map((war) => [war.id, new Set(list(war.fight?.news).map((one) => `${one.date}|${one.did}|${one.id || one.who}`))]));
  return list(after?.wars).flatMap((raw) => {
    const war = { ...raw, fight: normalizeFight(raw.fight) };
    if (!war.fight) return [];
    const fresh = war.fight.news.filter((one) => compareGameDates(one.date, from) > 0 && one.did !== "began" && !(one.did === "ended" && !one.who) && !said.get(war.id)?.has(`${one.date}|${one.did}|${one.id || one.who}`));
    if (!fresh.length) return [];
    const { lines, more } = happened({ ...war, fight: { ...war.fight, news: fresh } }, {}, { world: after }), date = fresh.at(-1).date, leads = leadsOf(war), capital = fresh.find((one) => one.capital);
    const title = war.status === "ended" ? `${war.title} Is Over` : capital ? `${capital.place} ${capital.did === "freed" ? "Is Taken Back" : "Falls"}` : fresh.some((one) => one.did === "asked") ? `${leads[war.fight.asked?.side ?? 1]} Asks for Peace` : `${war.title}: How It Goes`;
    return [{ date, title, description: `${lines.join(". ")}${more > 0 ? `, and ${more} more place${more > 1 ? "s" : ""}` : ""}. ${war.status === "ended" ? "" : howItGoes(war, date)} ${heldText(war) ? `${heldText(war)}.` : ""}`.replace(/\s+/g, " ").trim(),
      importance: capital || war.status === "ended" ? "major" : "minor", kind: "world", tags: ["War"], playerRelated: false, knownBy: [], life: home && sideIn(war, home) >= 0 ? "country" : "world", concerns: leads, impacts: {}, war: war.id }];
  });
};
export const conditionOf = (world, country) => conditionWord(armyOf(world, country).condition);
