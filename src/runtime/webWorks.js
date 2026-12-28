/*! Open Historia — what those of his web do for him, a day at a time © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Architect's web (theWeb.js), part 3 of docs/integration/the-architect/plan.md: once she is his, each woman does one of four things. A step of the
// loop of a skip's days (countryDays.js), so the same time cut into other skips comes to the same.
//
//   open       her door works for him (doorsAtWork): nothing here
//   introduce  one a month she has another woman for him to meet: beside her, a level up, or behind another door. She counts among the two that
//              may wait for his answer (waiting.js); with no room for her yet, she waits for it. HE STILL DOES THE SEDUCING, and he classes her
//   rise       the level above in a season, and for one who is nobody special a place of her own in the class he helps her up into;  each other door he has open where she is making it a month sooner, but never under a month; then the next, and at the top she
//              opens her door
//   watch      one thing a month she finds out about a woman of the web he has picked, in words the AI gives with its next answer (webTold.js); or,
//              with nobody picked, what is coming his way
//
// With three of them at work in a region one may be its head: what the others there do he hears from her, once a month.
//
// Two more, part 9. The one of the three from his past lives whose life is the Architect's: once she is his again she is on the web by herself, does all
// four at once in Britain, and speaks for any region he gives her. NOTHING OF IT BEFORE SHE IS HIS. And a child of his brought up in its mother's house
// keeps that house's door open for good, whatever becomes of him and her; grown, the child has a place of their own in that door, and rises.
//
// IT MOVES NO SEDUCTION: nobody's warmth, and nobody who isn't his. What a skip's story was told of it is the skip's own (`given.web`): the turn that
// saves it does those very things and works nothing out again. Pure, and no chance in it.
import { ageOn } from "./ages.js";
import { findPerson, withPerson } from "./circle.js";
import { GROWN, livesWith } from "./expecting.js";
import { foundOf } from "./foundPeople.js";
import { homeIntroducers, homeOne } from "./onBoard.js";
import { compareGameDates, diffGameDays, isGameDate } from "./gameDates.js";
import { normalizeHousehold } from "./household.js";
import { AWAY, DOORS, HIS, INSIDE, LEARNED, LEVELS, LOCAL, WORLD, classOf, doesJob, doorsAtWork, herArchitect, normalizeWeb, placeFrom, placeMissing, putOnWeb, withJob, withWeb, withWoman, womanOf, womenOf } from "./theWeb.js";
import { isAuthored, openVotes, sharesOf } from "./votes.js";
import { roomToAsk } from "./waiting.js";

// --- Every figure of it (the planner's own) ---
export const EVERY = 30, HOME_EVERY = 15, RISES_IN = 90, DOOR_SAVES = 30, RISES_LEAST = 30, HEAD_FROM = 3;
export const GROWN_RISES = 4; // years a grown child of his is at each level, from 18: local, at 22 regional, at 26 national, at 30 known anywhere
const AHEAD = 60;

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 200) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => clean(value).toLowerCase();
const atWork = (world) => womenOf(world).filter((one) => one.step === INSIDE && one.job && !AWAY.has(one.card.status));
const later = (a, b) => (!a || (b && compareGameDates(b, a) > 0) ? b : a);
const since = (from, date) => (isGameDate(from) ? diffGameDays(from, date) ?? 0 : 0);

// --- A head of a place -------------------------------------------------------------------------------------------------------------------------
const inRegion = (world, province) => atWork(world).filter((one) => one.place.province === province);
// Who speaks for a region today, or null: she is at work there, and so are two more.
export const headOf = (world, province) => { const row = list(normalizeWeb(world?.web).heads).find((one) => one.province === province), there = row ? inRegion(world, province) : [], hers = row && there.length ? architectOf(world) : null; if (hers?.id === row?.id && hers) return hers; return there.length >= HEAD_FROM ? there.find((one) => one.id === row.id) || null : null; };
export const mayHead = (world, who) => { const her = womanOf(world, who); return Boolean(her?.place.province) && her.step === INSIDE && inRegion(world, her.place.province).length >= HEAD_FROM; };
const architectOf = (world) => atWork(world).find((one) => one.architect) || null;
// The regions she of the Architect's life may speak for, wherever she is herself: where anybody else is at work for him.
export const regionsFor = (world, who) => { const her = womanOf(world, who); return her?.architect && her.step === INSIDE ? [...new Set(atWork(world).filter((one) => one.id !== her.id && one.place.province).map((one) => one.place.province))].sort() : []; };
export const withHead = (world, who, province = "") => {
  const her = womanOf(world, who), heads = list(normalizeWeb(world?.web).heads);
  if (province && regionsFor(world, who).includes(province)) return { world: withWeb(world, { heads: [...heads.filter((one) => one.province !== province), { province, id: her.id, kept: heads.find((one) => one.province === province)?.kept || [] }] }), problem: "" };
  if (!mayHead(world, who)) return { world, problem: her ? `It takes ${HEAD_FROM} women at work for you in her region.` : "She isn't on your web." };
  const had = heads.find((one) => one.province === her.place.province);
  return { world: withWeb(world, { heads: [...heads.filter((one) => one !== had), { province: her.place.province, id: her.id, kept: had?.kept || [] }] }), problem: "" };
};
export const withoutHead = (world, province) => withWeb(world, { heads: list(normalizeWeb(world?.web).heads).filter((one) => one.province !== province) });

// --- Whom she could introduce -------------------------------------------------------------------------------------------------------------------
// Whoever brings: a woman of the web, or one at home who is on board and brings her friends.
const bringer = (world, id) => womanOf(world, id) || homeIntroducers(world).find((one) => one.id === id) || homeOne(world, id);
// Those waiting for his word: [{ id, by, date, way, her }], `her` who brings her.
export const introductionsOf = (world) => list(normalizeWeb(world?.web).brought).flatMap((one) => { const her = one.met || one.over ? null : bringer(world, one.by); return her ? [{ ...one, her }] : []; });
const placeText = ({ area, town, province, country }) => town || (area ? province.split("|")[1] : "") || province.split("|")[1] || country;
// What she would be, as he might class her: { class, level, place }.
export const introducedAs = (world, { by, way, abroad }) => { const her = womanOf(world, by), home = her ? null : homeIntroducers(world).find((one) => one.id === by) || (homeOne(world, by) && { place: placeFrom("") }); return home ? { class: "", level: 0, place: home.place } : her ? { class: Object.hasOwn(DOORS, way) ? way : her.class, level: way === "up" ? Math.min(WORLD, her.level + 1) : her.level, place: abroad ? placeFrom(abroad) || her.place : her.place } : null; };
// The words for "Somebody new, who fits this" (foundPeople.js), by which his own AI makes her up when he presses it. In English, as he might have typed them.
// i18n-ignore-start: told to the AI.
export const introductionWords = (world, one) => {
  const as = introducedAs(world, one), her = bringer(world, one.by);
  if (!as) return "";
  const kind = classOf(world, as.class)?.name.toLowerCase();
  return clean([`A grown woman ${her.name} knows well and would introduce`, kind && `in ${kind}`, as.level ? (kind ? `${LEVELS[as.level].toLowerCase()} level` : "somebody of some standing") : "", placeText(as.place)].filter(Boolean).join(", "), 200);
};
// i18n-ignore-end
// He met her: she is on the web, by whoever brought her, and he says what she is: { world, problem, needsAge }.
export const metBy = (world, id, name, what = {}, { date = "" } = {}) => {
  const one = introductionsOf(world).find((each) => each.id === id);
  if (!one) return { world, problem: "Nobody is waiting to meet you there.", needsAge: [] };
  const known = womanOf(world, name), done = known ? { world, problem: "", needsAge: [] } : putOnWeb(world, name, { ...what, by: one.by }, { date });
  if (done.problem) return done;
  const her = womanOf(done.world, name);
  return { ...done, world: withWeb(done.world, { brought: list(normalizeWeb(done.world.web).brought).map((each) => (each.id === id ? { ...each, met: her.id } : each)) }) };
};
// The one his AI made up for it (foundPeople.js): she has a card by it, met through whoever brought her, and is on the web with no class till he gives
// her one. Somebody who truly lives is on no web.
export const withIntroduced = (world, id, name, { date = "" } = {}) => {
  const one = introductionsOf(world).find((each) => each.id === id), found = foundOf(world).find((each) => fold(each.name) === fold(name));
  if (!one) return { world, problem: "Nobody is waiting to meet you there.", needsAge: [] };
  if (found?.real) return { world, problem: `${found.name} can't be on your web.`, needsAge: [] };
  const card = findPerson(world.circle, name, { loose: false });
  const known = card || !found ? world : { ...world, circle: withPerson(world.circle, { name: found.name, role: found.job, born: found.born, where: found.place, notes: found.known, group: "people", stage: "met", since: date, met: `${one.her.name} introduced you` }) };
  const done = metBy(known, id, name, {}, { date });
  return done.problem ? { ...done, world } : done;
};
// Not now: she brings somebody else in her own time.
export const notNow = (world, id) => withWeb(world, { brought: list(normalizeWeb(world?.web).brought).map((one) => (one.id === id ? { ...one, over: true } : one)) });

// --- What a day comes to ------------------------------------------------------------------------------------------------------------------------
// How many days it takes her to rise: a season, a month less for each other door he has open where she is, and never under a month (his word, 26 December 2026).
export const risesIn = (world, who) => { const her = womanOf(world, who); if (!her) return 0; const own = classOf(world, her.class || her.into)?.helps, others = Object.keys(doorsAtWork(world, her.place)).filter((door) => door !== own).length; return Math.max(RISES_LEAST, RISES_IN - DOOR_SAVES * others); };
// What nobody has said of her yet, that isn't found out already.
const unknown = (web, her) => LEARNED.find((key) => !her.learned[key] && !list(web.finds).some((one) => one.of === her.id && one.key === key)) || "";
export const FOUND_OUT = Object.freeze({ missing: "what she is missing at home", wants: "what she wants", likes: "what she likes", alone: "when she is alone" });
// What is found out and has no words yet: [{ by, of, key, date }], `by` and `of` the women.
export const foundOut = (world) => list(normalizeWeb(world?.web).finds).flatMap((one) => { const by = womanOf(world, one.by), of = womanOf(world, one.of); return by && of && !of.learned[one.key] ? [{ ...one, by, of }] : []; });
// What is coming his way that one of them would hear of, by his records alone, and that he hasn't been told: { key, says } or null.
const comingUp = (world, her, date, beats) => {
  const heard = new Set(list(normalizeWeb(world.web).heard));
  for (const lover of normalizeHousehold(world.household).lovers) if (lover.cheatingOn && lover.status === "ongoing" && lover.partnerKnows === "suspects" && !heard.has(`suspects:${fold(lover.name)}`)) return { key: `suspects:${fold(lover.name)}`, says: `${lover.cheatingOn} has begun to wonder about ${lover.name}.` };
  for (const vote of openVotes(world, { date, beats }).filter((vote) => !isAuthored(vote))) {
    const key = `vote:${vote.id}`;
    if (heard.has(key) || !isGameDate(vote.date) || compareGameDates(vote.date, date) <= 0 || (diffGameDays(date, vote.date) ?? 0) > AHEAD || (vote.country && her.place.country && fold(vote.country) !== fold(her.place.country) && her.level < WORLD)) continue;
    const [first, second] = sharesOf(vote, world);
    if (first) return { key, says: `${vote.name || "The vote"} is on ${vote.date}. The people who count such things have ${first.name} on ${Math.round(first.share)}%${second ? `, ${second.name} on ${Math.round(second.share)}%` : ""}.` };
  }
  return null;
};
// The things of one day: [{ do, id, … }], decided on the world as that day finds it.
const decided = (world, date, beats) => {
  const web = normalizeWeb(world.web), ops = [], women = atWork(world);
  let room = null;
  // (Whoever has waited longest first, so that with room for one it is hers.)
  const lastOf = (her) => lastBrought(world, her);
  for (const her of introducers(world).sort((a, b) => since(lastOf(b), date) - since(lastOf(a), date) || (a.id < b.id ? -1 : 1))) {
    if (since(lastOf(her), date) < her.every || introductionsOf(world).some((one) => one.by === her.id)) continue;
    room ??= roomToAsk(world, { date });
    if (room <= 0) break;
    room -= 1; ops.push({ do: "bring", id: her.id, way: her.brings || "beside", ...(her.abroad ? { abroad: her.abroad } : {}) });
  }
  for (const her of women.filter((one) => doesJob(one, "rise"))) if ((her.class || her.into) && her.level < WORLD && (!her.four || (her.level && !placeMissing(her.level + 1, her.place))) && since(her.risen || her.jobSince, date) >= risesIn(world, her.id)) ops.push({ do: "rise", id: her.id, level: her.level + 1 });
  for (const her of women.filter((one) => doesJob(one, "watch"))) {
    const last = list(web.finds).filter((one) => one.by === her.id).reduce((day, one) => later(day, one.date), her.told || her.jobSince), of = her.watches && womanOf(world, her.watches);
    if (since(later(last, her.jobSince), date) < EVERY) continue;
    const key = of ? unknown(web, of) : "", coming = of ? null : comingUp(world, her, date, beats);
    if (key) ops.push({ do: "find", id: her.id, of: of.id, key }); else if (coming) ops.push({ do: "hear", id: her.id, ...coming });
  }
  return ops;
};
// How many of them will have somebody for him in a skip, so that what else would wait for him leaves them room (waiting.js roomIn).
const lastBrought = (world, her) => list(normalizeWeb(world.web).brought).filter((one) => one.by === her.id).reduce((last, one) => later(last, one.date), her.jobSince);
// Those who bring him somebody: of the web once a month, and one at home who is on board twice.
const introducers = (world) => [...atWork(world).filter((one) => doesJob(one, "introduce")).map((one) => ({ ...one, every: EVERY })), ...homeIntroducers(world).map((one) => ({ ...one, jobSince: one.since, every: HOME_EVERY }))];
export const introductionsDue = (world, { from = "", to = "" } = {}) => (world?.web && isGameDate(from) && isGameDate(to) ? introducers(world).filter((one) => since(lastBrought(world, one), to) >= one.every && !introductionsOf(world).some((each) => each.by === one.id)).length : 0);
const IN = (world, one) => { const as = introducedAs(world, one), door = classOf(world, as.class)?.name.toLowerCase(); return [door ? `in ${door}` : "a friend of hers", one.way === "up" ? "a step above her" : "", placeText(as.place)].filter(Boolean).join(", "); };
// One of them done: { world, title, says }, or null where it can't be any more (she has been given something else to do since).
const did = (world, op, date) => {
  const her = op.do === "bring" ? bringer(world, op.id) : womanOf(world, op.id), web = normalizeWeb(world.web), job = { bring: "introduce", rise: "rise", find: "watch", hear: "watch" }[op.do];
  if (!her) return null;
  if (op.do === "bring") { const one = { id: `brought-${her.id}-${date}`, by: her.id, date, way: op.way, ...(op.abroad ? { abroad: op.abroad } : {}) }; return { world: withWeb(world, { brought: [...list(web.brought).filter((each) => each.id !== one.id && ((!each.met && !each.over) || since(each.date, date) < 2 * EVERY)), one] }), title: `${her.name} knows somebody`, says: `There is a woman he should meet, ${IN(world, one)}. She'll bring them together when he says so.` }; }
  if (op.do === "rise") return op.level <= her.level ? null : { world: withWoman(world, her.id, { level: op.level, ...(her.class ? {} : { class: her.into }), ...(her.four ? { risen: date } : her.job === job ? { jobSince: date, ...(op.level >= WORLD ? { job: "open" } : {}) } : {}) }), title: `${her.name} has risen`, says: her.level === 0 ? `She has a place of her own now, in ${classOf(world, her.class || her.into).name.toLowerCase()}, in ${placeText(her.place)}.` : `In ${classOf(world, her.class).name.toLowerCase()}, ${op.level >= WORLD ? "her word counts anywhere in the world" : `she is ${LEVELS[op.level].toLowerCase()} now`}.` };
  if (op.do === "find") { const of = womanOf(world, op.of); return of && { world: withWeb(world, { finds: [...list(web.finds).filter((one) => since(one.date, date) < 2 * EVERY || !womanOf(world, one.of)?.learned[one.key]), { by: her.id, of: of.id, key: op.key, date }] }), title: `${her.name} has found something out`, says: `She knows ${FOUND_OUT[op.key].replace("she", of.name)} now.` }; }
  return { world: withWeb(withWoman(world, her.id, { told: date }), { heard: [...list(web.heard), op.key] }), title: `${her.name} has heard something`, says: op.says };
};
const word = (date, title, description, who) => ({ date, title, description, importance: "minor", kind: "world", tags: [], playerRelated: true, knownBy: [who], life: "life", concerns: [], impacts: {}, web: true });
const wordFrom = (world, row, kept, date) => word(date, `${womanOf(world, row.id).name}'s word from ${row.province.split("|")[1]}`, kept.join(" "), womanOf(world, row.id).name);
const CAME = "came by herself";
const read = new WeakMap(), householdOf = (world) => { if (!read.has(world.household)) read.set(world.household, normalizeHousehold(world.household)); return read.get(world.household); };
// She of the Architect's life, his again: on the web by herself from the next day, in Britain, and all four at once. What she is, he says.
const withArchitect = (world, date) => {
  const name = herArchitect(world);
  if (!name) return null;
  const had = womanOf(world, name), on = had ? { world, problem: "" } : putOnWeb(world, name, { place: "United Kingdom" }, { date }), her = on.problem ? null : womanOf(on.world, name);
  // (Put there by him already, or taken off again: that is his word, and stands.)
  const heard = list(normalizeWeb(world.web).heard);
  if (!her || had || heard.includes(CAME)) return null;
  return { world: withWeb(withWoman(on.world, her.id, { all: true, job: "open", jobSince: date }), { heard: [...heard, CAME] }), title: `${her.name} is on your web`, says: "She opens doors, introduces him, rises and watches, all at once, in Britain. What she is there he says himself.", who: her.name };
};
// The houses his children are brought up in, as they stand on a day: { houses, grown: [{ title, says, who }] }.
const housesOn = (world, date) => {
  const had = list(normalizeWeb(world.web).houses), h = householdOf(world), born = h.children.filter((one) => one.id && one.mother && isGameDate(one.born) && compareGameDates(one.born, date) <= 0), mothers = new Map(), grown = [];
  for (const child of born) {
    const key = fold(child.mother), kept = had.find((one) => fold(one.mother) === key), her = womanOf(world, child.mother), door = her && her.step >= HIS && her.level >= LOCAL ? classOf(world, her.class)?.helps : "";
    // (Of a house of hers, not of his own home; one that was there stays, wherever the child lives since.)
    if (!mothers.has(key)) { if (!kept && (!door || livesWith(world, h, child) === "you")) continue; mothers.set(key, { mother: child.mother, ...(door ? { door, level: her.level, place: her.place } : { door: kept.door, level: kept.level, place: kept.place }), since: kept?.since || date, children: [] }); }
    const house = mothers.get(key), age = ageOn(child.born, date) ?? 0, level = age >= GROWN ? Math.min(WORLD, LOCAL + Math.floor((age - GROWN) / GROWN_RISES)) : 0, was = kept?.children.find((one) => one.id === child.id)?.grown || 0, name = child.name || `${child.mother}'s child`;
    house.children.push({ id: child.id, name: child.name, grown: level });
    if (level > was) grown.push(was ? { title: `${name} has risen`, says: `In ${DOORS[house.door].toLowerCase()}, ${level >= WORLD ? "and known anywhere in the world" : `${LEVELS[level].toLowerCase()} now`}.`, who: name } : { title: `${name} has a place in the world`, says: `Grown up, and in ${DOORS[house.door].toLowerCase()}, as ${child.mother}'s house has always been.`, who: name });
  }
  return { houses: [...mothers.values()], grown };
};
const byFamily = (world, date) => {
  const events = [], joined = list(world.household?.mirrors).length ? withArchitect(world, date) : null;
  if (joined) { world = joined.world; events.push(word(date, joined.title, joined.says, joined.who)); }
  const web = normalizeWeb(world.web);
  if (list(world.household?.children).length && (web.women.length || web.houses)) {
    const { houses, grown } = housesOn(world, date);
    if (JSON.stringify(houses) !== JSON.stringify(list(web.houses))) world = withWeb(world, { houses });
    events.push(...grown.map((one) => word(date, one.title, one.says, one.who)));
  }
  return { world, events };
};
export const webDay = (state, { date, from, beats, given }) => {
  if (compareGameDates(date, from) <= 0) return state;
  const family = byFamily(state.world, date), done = family.world?.web ? worksDay({ ...state, world: family.world }, { date, beats, given }) : { ...state, world: family.world };
  // (A day with nothing in it leaves everything as it was.)
  return family.world === state.world && !family.events.length && done.world === state.world && done.events === state.events ? state : { ...done, events: family.events.length ? [...state.events, ...family.events, ...done.events.slice(state.events.length)] : done.events };
};
const worksDay = (state, { date, beats, given }) => {
  let { world } = state;
  // (`given.web`: what the story was told those of his web did, by the day; null where nothing has been told yet.)
  const settled = Array.isArray(given?.web), ops = settled ? given.web.filter((one) => one.date === date) : decided(world, date, beats), events = [], done = [];
  for (const op of ops) {
    const her = bringer(world, op.id), now = did(world, op, date);
    if (!now) continue;
    world = now.world; done.push({ ...op, date });
    const head = womanOf(world, op.id) ? headOf(world, her.place.province) : null;
    if (head && head.id !== her.id) { const says = clean(`${now.title}: ${now.says.charAt(0).toLowerCase()}${now.says.slice(1)}`, 300); world = withWeb(world, { heads: normalizeWeb(world.web).heads.map((one) => (one.province === her.place.province ? { ...one, kept: [...one.kept, says] } : one)) }); } else events.push(word(date, now.title, now.says, her.name));
  }
  // What a head has kept, on the 1st; and at once where she speaks for nobody any more.
  for (const row of list(normalizeWeb(world.web).heads)) if (row.kept.length && (date.endsWith("-01") || !headOf(world, row.province))) { events.push(wordFrom(world, row, row.kept, date)); world = withWeb(world, { heads: normalizeWeb(world.web).heads.map((one) => (one.province === row.province ? { ...one, kept: [] } : one)) }); }
  if (world === state.world && !events.length) return state;
  return { ...state, world, events: [...state.events, ...events], web: [...list(state.web), ...done], notes: [...state.notes, ...done.map((op) => `${bringer(world, op.id)?.name}: ${op.do}`)] };
};
