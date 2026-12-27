/*! Open Historia — the Architect's web: the women he finds, wins and has work for him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "a ever expqnding web of women hes got workijg dor him" · "I'd rather the player does the seudctin manually" · "the player shoule find npc and then
// class them hiselr" (HazePURPLEx, 2026-12-25; docs/integration/the-architect/). The records alone: what each part of the game takes from it is that
// part's own (doorsAtWork). A new game has nobody on it, and nobody is ever made for it.
//
//   world.web  { women: [{ id, name, class, level, place, by, on, warmth, today, learned, job, jobSince, watches }], classes: [{ id, name, helps }] }
//     id        her card's (circle.js), `name` as it was when it was last written; without a card she is on no web
//     class     what she is to him: one of DOORS or of his own classes, or "" (nobody special). HIS TO SAY: never guessed, and no AI sets it
//     level     how high: 0 nobody special, 1 local, 2 regional, 3 national, 4 the world. His to say
//     place     { country, province, area, town }: `province` a region's id, `area` a borough of a city's streets (turf/areas.js)
//     by        whoever introduced her, by id        on   the day he put her there
//     warmth    0 to 100, `today` { date, gained }   learned   { missing, wants, likes, alone }, in words
//     job       what she does for him once she is his: one of JOBS, `jobSince`; `watches` whom, by id; `brings` whom she introduces, `abroad` in which other country: "beside" her,
//               "up" a level, or the door she is behind; `into` the class one who is nobody special is helped up into, and `how`, in his words
//   and, only where there are any (webWorks.js, which does what a day of theirs comes to):
//     brought   [{ id, by, date, way, met, over }] whom she could introduce; `met` the woman's id once he has met her, or `over` where he said not now
//     finds     [{ by, of, key, date }] what one who watches has found out of another, whose words are still to come
//     heads     [{ province, id, kept }] who speaks for a region, and what she has kept to tell him on the 1st
//     heard     [key] what one who watches has told him already
//     home      [{ id, name, knows, on, telling, parts }] what his wife, a girlfriend or a Mirror knows of it (onBoard.js)
//   and on a woman of it `husband`: "lives", once hers knows and lives with it
//
// Her step is worked out and never kept, so it can't say something else than the rest: his when the household has them together, else by her
// warmth and what he has learned. NOTHING HERE MOVES BY ITSELF, and a time skip calls none of it.
//
// Pure, and runs in bare node.
import { findPerson, normalizeCircle, withPerson } from "./circle.js";
import { isGameDate } from "./gameDates.js";
import { normalizeHousehold } from "./household.js";
import { realPolitician } from "./inPower/index.js";
import { cityLike, placeNamed, placeWithin, tableProvince } from "./regions/provinces.js";
import { countryNamed } from "./regions/whereSaid.js";
import { sceneGate } from "./sceneGate.js";
import { CITIES, areaById, areaNamed } from "./turf/areas.js";
import { normalizeMirrors } from "./mirrorsRecords.js";
import { countryNow } from "./countryNow.js";
import { barValue, hasYourStats } from "./yourStats.js";
import { formBonus } from "./lust.js";

// --- Every figure of it (the planner's own: a change is one line) --------------------------------------------------------------------------
// How it went, in the one word she gives with her reply, and what it adds.
export const WARMER = Object.freeze({ colder: 0, same: 3, warmer: 10, "much warmer": 20 });
export const CLOSE_AT = 20, TEMPTED_AT = 60;
// Charm makes up to half as much again, and a night as the Architect more for a week (lust.js).
const CHARM_ADDS = 0.5;
// A second woman at the same door in the same place makes it half as strong again.
export const SECOND_ADDS = 0.5;

// The ten things the game counts. A class of his own helps with one of them.
export const DOORS = Object.freeze({ police: "Police", politics: "Politics", media: "Media", money: "Money", business: "Business", crime: "Crime", fame: "Fame", law: "Law", army: "Army", science: "Science" });
export const LEVELS = Object.freeze(["Nobody special", "Local", "Regional", "National", "The world"]);
export const LOCAL = 1, REGIONAL = 2, NATIONAL = 3, WORLD = 4;
export const STEPS = Object.freeze(["", "Picked", "Studied", "Close", "Tempted", "His", "Inside"]);
export const STUDIED = 2, CLOSE = 3, TEMPTED = 4, HIS = 5, INSIDE = 6;
export const JOBS = Object.freeze({ open: "Opens her door", introduce: "Introduces him", rise: "Goes for the level above", watch: "Watches" });
// What those at home know of it, and the parts one on board may take (onBoard.js).
export const KNOWS = Object.freeze({ knows: "Knows", fine: "Is fine with it", board: "Is on board" });
export const PARTS = Object.freeze({ cover: "Covers for him", introduce: "Brings her friends", together: "Comes along" });
export const LEARNED = Object.freeze(["missing", "wants", "likes", "alone"]);

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 80) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => clean(value, 200).toLowerCase();
const day = (value) => (isGameDate(value) ? value : "");
const whole = (value, low, high) => Math.max(low, Math.min(high, Math.trunc(Number(value)) || 0));

// --- As it is kept ------------------------------------------------------------------------------------------------------------------------
const ownId = (name) => `own-${fold(name).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "")}`;
const classRow = (raw) => { const name = clean(raw?.name, 40), helps = Object.hasOwn(DOORS, raw?.helps) ? raw.helps : ""; return name && helps ? { id: clean(raw.id, 60) || ownId(name), name, helps } : null; };
const placeRow = (raw) => { const area = areaById(raw?.area)?.id || "", province = clean(raw?.province), country = clean(raw?.country) || province.split("|")[0]; return { country, province, area, town: clean(raw?.town, 60) }; };
const womanRow = (raw, classes) => {
  const id = clean(raw?.id, 60), name = clean(raw?.name, 60), level = whole(raw?.level, 0, WORLD), job = Object.hasOwn(JOBS, raw?.job) ? raw.job : "";
  if (!id) return null;
  return {
    id, name, class: Object.hasOwn(DOORS, raw.class) || classes.some((one) => one.id === raw.class) ? raw.class : "", level, place: placeRow(raw.place), by: clean(raw.by, 60) === id ? "" : clean(raw.by, 60), on: day(raw.on),
    warmth: Math.round(Math.max(0, Math.min(100, Number(raw.warmth) || 0)) * 10) / 10, ...(day(raw.today?.date) ? { today: { date: raw.today.date, gained: Math.max(0, Number(raw.today.gained) || 0) } } : {}),
    ...(raw.husband === "lives" ? { husband: "lives" } : {}), ...(day(raw.favour?.date) ? { favour: { date: raw.favour.date, what: clean(raw.favour.what, 160) } } : {}),
    learned: Object.fromEntries(LEARNED.map((key) => [key, clean(raw.learned?.[key], 200)]).filter(([, said]) => said)), ...(job ? { job, jobSince: day(raw.jobSince), ...((job === "introduce" || raw.all === true) && raw.brings && raw.brings !== "beside" && (raw.brings === "up" || Object.hasOwn(DOORS, raw.brings)) ? { brings: raw.brings } : {}), ...((job === "introduce" || raw.all === true) && clean(raw.abroad, 60) ? { abroad: clean(raw.abroad, 60) } : {}), ...(job === "rise" && level === 0 && (Object.hasOwn(DOORS, raw.into) || classes.some((one) => one.id === raw.into)) ? { into: raw.into } : {}), ...(job === "rise" && clean(raw.how, 120) ? { how: clean(raw.how, 120) } : {}), ...((job === "watch" || raw.all === true) && clean(raw.watches, 60) ? { watches: clean(raw.watches, 60) } : {}), ...((job === "watch" || raw.all === true) && day(raw.told) ? { told: raw.told } : {}), ...(raw.all === true ? { all: true, ...(day(raw.risen) ? { risen: raw.risen } : {}) } : {}) } : {}),
  };
};
const some = (key, rows) => (rows.length ? { [key]: rows } : {});
const broughtRow = (raw, has) => { const id = clean(raw?.id, 80); return id && has(raw.by) && day(raw.date) ? { id, by: raw.by, date: raw.date, way: raw.way === "up" || Object.hasOwn(DOORS, raw.way) ? raw.way : "beside", ...(clean(raw.abroad, 60) ? { abroad: clean(raw.abroad, 60) } : {}), ...(clean(raw.met, 60) ? { met: clean(raw.met, 60) } : raw.over === true ? { over: true } : {}) } : null; };
const findRow = (raw, has) => (has(raw?.by) && has(raw?.of) && LEARNED.includes(raw.key) ? { by: raw.by, of: raw.of, key: raw.key, date: day(raw.date) } : null);
const headRow = (raw, has) => (has(raw?.id) && clean(raw?.province) ? { province: clean(raw.province), id: raw.id, kept: list(raw.kept).map((one) => clean(one, 300)).filter(Boolean) } : null);
const homeRow = (raw) => {
  const id = clean(raw?.id, 60), knows = Object.hasOwn(KNOWS, raw?.knows) ? raw.knows : "", telling = day(raw?.telling) || (raw?.telling ? "yes" : ""), parts = knows === "board" ? Object.fromEntries(Object.keys(PARTS).filter((part) => raw.parts?.[part]).map((part) => [part, day(raw.parts[part]) || "yes"])) : {};
  return id && (knows || telling) ? { id, ...(clean(raw.name, 60) ? { name: clean(raw.name, 60) } : {}), knows, ...(day(raw.on) ? { on: raw.on } : {}), ...(telling ? { telling } : {}), parts } : null;
};
// The house a child of his is brought up in: whose, and the door it keeps for him; each child of it, and how high a grown one is (webWorks.js).
const houseRow = (raw) => (clean(raw?.mother) && Object.hasOwn(DOORS, raw.door) && whole(raw.level, 0, WORLD) ? { mother: clean(raw.mother), door: raw.door, level: whole(raw.level, 0, WORLD), place: placeRow(raw.place), since: day(raw.since), children: list(raw.children).flatMap((one) => (clean(one?.id, 60) ? [{ id: clean(one.id, 60), name: clean(one.name), grown: whole(one.grown, 0, WORLD) }] : [])) } : null);
const kept = new WeakMap(), EMPTY = Object.freeze({ women: Object.freeze([]), classes: Object.freeze([]) });
export const normalizeWeb = (raw) => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return EMPTY;
  if (kept.has(raw)) return kept.get(raw);
  const once = (rows) => { const seen = new Set(); return rows.filter((one) => one && !seen.has(one.id) && seen.add(one.id)); };
  const classes = once(list(raw.classes).map(classRow)), women = once(list(raw.women).map((one) => womanRow(one, classes))), ids = new Set(women.map((one) => one.id)), has = (id) => ids.has(id), home = once(list(raw.home).map(homeRow)), brings = (id) => has(id) || home.some((one) => one.id === id);
  const heads = list(raw.heads).map((one) => headRow(one, has)).filter((one, at, all) => one && all.findIndex((each) => each?.province === one.province) === at);
  const web = { women, classes, ...some("brought", once(list(raw.brought).map((one) => broughtRow(one, brings)))), ...some("finds", list(raw.finds).map((one) => findRow(one, has)).filter(Boolean)), ...some("heads", heads), ...some("behind", list(raw.behind).flatMap((one) => (clean(one?.country) && clean(one?.front) ? [{ country: clean(one.country), front: clean(one.front), since: day(one.since), ...(one.house === true ? { house: true } : {}) }] : []))), ...some("heard", [...new Set(list(raw.heard).map((one) => clean(one, 120)).filter(Boolean))].slice(-200)), ...some("home", home), ...some("houses", list(raw.houses).map(houseRow).filter(Boolean)) };
  kept.set(raw, web); kept.set(web, web);
  return web;
};
export const withWeb = (world, change) => ({ ...world, web: normalizeWeb({ ...normalizeWeb(world?.web), ...change }) });
export const withWoman = (world, id, change) => withWeb(world, { women: normalizeWeb(world?.web).women.map((one) => (one.id === id ? { ...one, ...change } : one)) });

// --- Who is on it ---------------------------------------------------------------------------------------------------------------------------
export const AWAY = new Set(["dead", "missing", "captured"]);
// The one of the three from his past lives whose life is the Architect's, once she is his again (mirrors.js): her name, or "". In Britain she does all
// four jobs at once ("Valeria, once she's his, does all four jobs at once in Britain and is the head of any place he gives her").
const BRITAIN = "United Kingdom";
export const herArchitect = (world) => (list(world?.household?.mirrors).length ? normalizeMirrors(world.household.mirrors).find((one) => one.form === "architect" && one.back)?.name || "" : "");
export const doesJob = (her, job) => her.job === job || her.four === true;
// Whether they are together, by his own records of it: his wife or his girlfriend, or an affair that is on. (One found out is on: what comes of it is his to say, onBoard.js.)
const togetherIn = (household) => new Set([...household.brides, ...household.girlfriends, ...household.lovers.filter((one) => ["ongoing", "paused", "found out"].includes(one.status))].map((one) => fold(one.name)));
// An affair with somebody on his web is the Architect's, unless it has a voice already: nobody sets that by hand any more.
export const withWebVoices = (world) => {
  const women = normalizeWeb(world?.web).women, lovers = world?.household?.lovers;
  if (!women.length || !Array.isArray(lovers)) return world;
  const on = new Set(womenOf(world).map((her) => fold(her.name))), mute = (one) => one && !one.voice && on.has(fold(one.name));
  return lovers.some(mute) ? { ...world, household: { ...world.household, lovers: lovers.map((one) => (mute(one) ? { ...one, voice: "architect" } : one)) } } : world;
};
const NEVER = Object.freeze([]);
const read = new WeakMap();
// Everybody on his web, by their cards: [{ …her row, name, card, step }]. (Read once for one and the same records: it is asked at every sum of a skip.)
export const womenOf = (world) => {
  const web = normalizeWeb(world?.web);
  if (!web.women.length) return NEVER;
  const had = read.get(web);
  if (had && had.circle === world.circle && had.household === world.household && had.called === world.polityOverrides) return had.women;
  const cards = new Map(normalizeCircle(world.circle).people.map((one) => [one.id, one])), together = togetherIn(normalizeHousehold(world.household)), architect = fold(herArchitect(world)), britain = landNow(world, { country: BRITAIN });
  const women = web.women.flatMap((row) => {
    const card = cards.get(row.id);
    if (!card) return [];
    const own = Boolean(architect) && fold(card.name) === architect, his = own || together.has(fold(card.name)), learned = Object.keys(row.learned).length > 0, land = landNow(world, row.place), four = own && Boolean(row.job) && (!land || land === britain);
    return [{ ...row, name: card.name, card, ...(own ? { architect: true } : {}), ...(four ? { four } : {}), step: his ? (row.job ? INSIDE : HIS) : row.warmth >= TEMPTED_AT ? TEMPTED : row.warmth >= CLOSE_AT ? CLOSE : learned ? STUDIED : 1 }];
  });
  read.set(web, { circle: world.circle, household: world.household, called: world.polityOverrides, women });
  return women;
};
// One of them, by her name or her card's id, or null.
export const womanOf = (world, who) => { const all = womenOf(world); return all.find((one) => one.id === who) || all.find((one) => fold(one.name) === fold(who)) || (all.length && all.find((one) => one.id === findPerson(world.circle, who, { loose: false })?.id)) || null; };
export const introducedBy = (world, id) => womenOf(world).filter((one) => one.by === id);

// Who may be there: grown, nobody of his family, and nobody who truly lives (docs/agents/adult-content.md). Asked when she is put there and at
// every step after it. { ok, problem, needsAge }, as sceneGate gives it.
export const webGate = (world, name, { date = "" } = {}) => {
  const lives = realPolitician(name);
  return lives ? { ok: false, problem: `${lives.name} is a real person, so not on your web.`, needsAge: [] } : sceneGate(world, [name], { date });
};

// --- What he says of her ----------------------------------------------------------------------------------------------------------------------
export const classOf = (world, id) => (Object.hasOwn(DOORS, id) ? { id, name: DOORS[id], helps: id } : normalizeWeb(world?.web).classes.find((one) => one.id === id) || null);
// A class of his own, or one changed: { world, problem, id }.
export const withClass = (world, { id = "", name = "", helps = "" }) => {
  const web = normalizeWeb(world?.web), said = clean(name, 40), all = [...Object.entries(DOORS).map(([key, label]) => ({ id: key, name: label })), ...web.classes];
  if (!said) return { world, problem: "Give it a name." };
  if (!Object.hasOwn(DOORS, helps)) return { world, problem: "Pick what it helps with." };
  if (all.some((one) => one.id !== id && fold(one.name) === fold(said))) return { world, problem: `You have a class called ${said}.` };
  const known = web.classes.some((one) => one.id === id), row = { id: known ? id : web.classes.some((one) => one.id === ownId(said)) ? `${ownId(said)}-${web.classes.length}` : ownId(said), name: said, helps };
  return { world: withWeb(world, { classes: known ? web.classes.map((one) => (one.id === id ? row : one)) : [...web.classes, row] }), problem: "", id: row.id };
};
// Gone: whoever was in it is nobody special till he says otherwise.
export const withoutClass = (world, id) => withWeb(world, { classes: normalizeWeb(world?.web).classes.filter((one) => one.id !== id) });

// A place as he says it ("Hackney", "Leeds", "Bavaria", "France"), or one picked: { country, province, area, town }, or null where no map knows it.
export const placeFrom = (said, home = "") => {
  if (said && typeof said === "object") return placeRow(said);
  const text = clean(said), whole = countryNamed(text), area = areaNamed(text);
  if (!text) return placeRow({});
  if (whole) return placeRow({ country: whole });
  if (area) return placeRow({ country: area.city.country, province: area.city.province, area: area.id });
  const parts = text.split(",").map((part) => clean(part)), last = parts.length > 1 ? countryNamed(parts.at(-1)) : "", name = parts[0], borough = parts.length > 1 ? areaNamed(name) : null, id = (last ? placeWithin(name, last) : placeWithin(name, countryNamed(home)) || placeNamed(name))?.id;
  // ("Hackney, London" is the borough, as his own home is said.)
  if (borough && (borough.city.province === id || fold(borough.city.name) === fold(parts[1]))) return placeRow({ country: borough.city.country, province: borough.city.province, area: borough.id });
  return id ? placeRow({ province: id, town: fold(tableProvince(id)?.name) === fold(name) ? "" : name }) : null;
};
// What is missing of a place for a level to work anywhere, for him to read; "" for nothing.
export const placeMissing = (level, place) => (level === LOCAL && !place?.area && !place?.town ? "Say which town or borough." : level === REGIONAL && !place?.province ? "Say which region." : level === NATIONAL && !place?.country ? "Say which country." : "");
// Local in a region that has its city's name is in that city (Berlin, New York); London stays asked for, as it has its boroughs.
const inTown = (level, place) => (level === LOCAL && place?.province && !place.area && !place.town && !CITIES.some((city) => city.province === place.province) ? { ...place, town: cityLike(place.province) } : place);
const said = (world, { class: kind, level, place }, was = {}) => {
  const next = { class: kind ?? was.class ?? "", level: level === undefined ? was.level ?? 0 : whole(level, 0, WORLD), place: place === undefined ? was.place || placeRow({}) : placeFrom(place, world?.person?.home) };
  if (next.class && !classOf(world, next.class)) return { problem: "Pick a class for her." };
  if (!next.place) return { problem: "The map doesn't know that place." };
  if (next.class) next.place = inTown(next.level, next.place);
  return { next, problem: next.class ? placeMissing(next.level, next.place) : "" };
};

// She is put on the web: { world, problem, needsAge }. Somebody with no card gets one.
export const putOnWeb = (world, name, { class: kind, level, place, by = "" } = {}, { date = "" } = {}) => {
  const card = findPerson(world?.circle, name, { loose: false }), web = normalizeWeb(world?.web);
  if (card && web.women.some((one) => one.id === card.id)) return { world, problem: `${card.name} is on your web already.`, needsAge: [] };
  const gate = webGate(world, card?.name || name, { date });
  if (!gate.ok) return { world, problem: gate.problem, needsAge: gate.needsAge };
  const { next, problem } = said(world, { class: kind, level, place });
  if (problem) return { world, problem, needsAge: [] };
  const known = card ? world : { ...world, circle: withPerson(world?.circle, { name, group: "people" }) }, her = card || findPerson(known.circle, name, { loose: false });
  if (!her) return { world, problem: `There is no room for a card for ${name}.`, needsAge: [] };
  return { world: withWebVoices(withWeb(known, { women: [...web.women, { id: her.id, name: her.name, ...next, by: womanOf(world, by)?.id || (list(normalizeWeb(world?.web).home).some((one) => one.id === by) ? by : ""), on: day(date), warmth: 0, learned: {} }] })), problem: "", needsAge: [] };
};
export const offWeb = (world, who) => { const her = womanOf(world, who); return her ? withWeb(world, { women: normalizeWeb(world.web).women.filter((one) => one.id !== her.id) }) : world; };
// Her class, how high and where, any day: { world, problem }.
export const classed = (world, who, what) => {
  const her = womanOf(world, who);
  if (!her) return { world, problem: "She isn't on your web." };
  const { next, problem } = said(world, what, her);
  return problem ? { world, problem } : { world: withWoman(world, her.id, next), problem: "" };
};
// What he has learned of her: { missing, wants, likes, alone }, each in words; an empty one takes it away.
export const withLearned = (world, who, what) => { const her = womanOf(world, who); return her ? withWoman(world, her.id, { learned: { ...her.learned, ...Object.fromEntries(LEARNED.filter((key) => what?.[key] !== undefined).map((key) => [key, what[key]])) } }) : world; };

// --- He wins her himself ----------------------------------------------------------------------------------------------------------------------
// How it went, by her own word (one of WARMER) with the reply she gave: { world, problem, gained, step }. Once a day: a better word later the
// same day makes up the difference. Colder takes nothing away.
export const warmed = (world, who, word, { date = "" } = {}) => {
  const her = womanOf(world, who), key = fold(word);
  if (!her || !Object.hasOwn(WARMER, key) || her.step >= HIS) return { world, problem: "", gained: 0, step: her?.step || 0 };
  const gate = webGate(world, her.name, { date });
  if (!gate.ok) return { world, problem: gate.problem, gained: 0, step: her.step };
  const today = her.today?.date === day(date) ? her.today.gained : 0, worth = WARMER[key] * (1 + (CHARM_ADDS * barValue(world, "charm")) / 100) * (hasYourStats(world) ? 1 + formBonus(world, "architect", day(date)) : 1), gained = Math.max(0, Math.round((worth - today) * 10) / 10);
  if (!gained) return { world, problem: "", gained: 0, step: her.step };
  const next = withWoman(world, her.id, { warmth: her.warmth + gained, ...(day(date) ? { today: { date, gained: today + gained } } : {}) });
  return { world: next, problem: "", gained, step: womanOf(next, her.id).step };
};

// --- She works for him ------------------------------------------------------------------------------------------------------------------------
// What she does for him from today, his to ask and hers to agree to (whoever calls this has her yes): { world, problem }. "" for nothing.
// `into` a class, and `how`, for one who is nobody special and whom he helps up; `brings` whom she introduces and `abroad` in which other country (left out: as it was, "": her own), `watches` a woman of the web she finds out about ("" for what is coming his way).
export const withJob = (world, who, job, { date = "", watches = "", brings = "", abroad, into = "", how = "" } = {}) => {
  const her = womanOf(world, who);
  if (!her) return { world, problem: "She isn't on your web." };
  if (!job) return her.four ? { world, problem: "" } : { world: withWoman(world, her.id, { job: "" }), problem: "" };
  if (!Object.hasOwn(JOBS, job)) return { world, problem: "Pick what she does for you." };
  const gate = webGate(world, her.name, { date });
  if (!gate.ok) return { world, problem: gate.problem };
  if (her.step < HIS) return { world, problem: `${her.name} isn't yours yet.` };
  const whom = watches ? womanOf(world, watches)?.id || "" : "";
  if (watches && (!whom || whom === her.id)) return { world, problem: `${whom ? "She can't watch herself" : `${clean(watches)} isn't on your web`}.` };
  // (She does all four already: this says whom she introduces, or watches.)
  const said = clean(abroad), over = said ? placeFrom(said)?.country || "" : "", land = abroad === undefined ? her.abroad || "" : over && fold(over) !== fold(her.place.country) ? over : "";
  if (job === "introduce" && said && !over) return { world, problem: `There is no country called ${said} on the map.` };
  if (her.four) return { world: withWoman(world, her.id, { all: true, ...(job === "introduce" ? { brings, abroad: land } : job === "watch" ? { watches: whom } : {}) }), problem: "" };
  const spot = job === "rise" ? inTown(her.level + 1, her.place) : her.place;
  if (job === "rise") { const problem = !her.class && !classOf(world, into || her.into) ? "Pick what you help her up into." : her.level >= WORLD ? "There is nothing above her." : placeMissing(her.level + 1, spot); if (problem) return { world, problem }; }
  const same = her.job === job && (job !== "rise" || !into || into === her.into);
  return { world: withWoman(world, her.id, { ...(her.architect ? { all: true } : {}), ...(spot === her.place ? {} : { place: spot }), job, jobSince: same ? her.jobSince || day(date) : day(date), watches: whom, brings, abroad: job === "introduce" ? land : "", ...(job === "rise" ? { into: into || her.into || (her.level ? "" : her.class), how: clean(how, 120) || her.how || "" } : { into: "", how: "" }) }), problem: "" };
};

// --- What it opens ----------------------------------------------------------------------------------------------------------------------------
// A place's country by the name it goes by now, as his own empire may be another's old land; one no map of the game knows, as it was said.
const landNow = (world, { country = "", province = "" } = {}) => { const said = country || province.split("|")[0]; return countryNow(world, said) || said; };
// The houses a child of his was brought up in keep their door open for good, whatever became of him and her; and the child, once grown, is somebody in
// that door. A house whose own door is open by her is that one door, not two.
const byChildren = (world, open) => list(normalizeWeb(world?.web).houses).flatMap((house) => {
  const place = { ...house.place, country: landNow(world, house.place) }, card = findPerson(world.circle, house.mother, { loose: false }), there = !card || !AWAY.has(card.status);
  return [
    ...(open.some((one) => fold(one.name) === fold(house.mother) && one.door === house.door) ? [] : [{ id: `house:${fold(house.mother)}`, name: there ? house.mother : `Somebody in ${house.mother}'s house`, level: house.level, place, door: house.door, house: true }]),
    ...house.children.filter((one) => one.grown).map((one) => ({ id: `child:${one.id}`, name: one.name || `${house.mother}'s child`, level: one.grown, place, door: house.door, child: true })),
  ];
});
// And a House or a circle that is his, or Europe, is Politics there, whoever of his sits in it (theHouse.js `withHeld` says which).
const byHouses = (world) => list(world?.house?.holds).flatMap((held) => { const her = womenOf(world).find((one) => one.id === held.by); return her ? [{ id: `held:${fold(held.country)}`, name: her.name, level: held.level, place: { country: landNow(world, { country: held.country }) || held.country, province: "", area: "", town: "" }, door: "politics", held: true }] : []; });
// Those whose door works for him today: his, inside, asked to open it, in a class, high enough, and there to do it.
export const openDoors = (world) => { const open = opened(world); return [...open, ...(normalizeWeb(world?.web).houses ? byChildren(world, open) : []), ...byHouses(world)]; };
// Whoever it is that opens one, by the id a sum was given (`women`): { id, name, level, place, door }, or null.
export const openerOf = (world, id) => openDoors(world).find((one) => one.id === id) || null;
const opened = (world) => womenOf(world).flatMap((one) => { const door = one.step === INSIDE && doesJob(one, "open") && one.level >= LOCAL && !AWAY.has(one.card.status) ? classOf(world, one.class)?.helps : ""; return door ? [{ ...one, door, place: { ...one.place, country: landNow(world, one.place) } }] : []; });
const sameTown = (a, b) => Boolean(a) && fold(a) === fold(b);
// Whether hers works in a place: her own town or borough, her region, her country, or anywhere.
export const worksIn = ({ level, place: her }, { country = "", province = "", area = "", town = "" } = {}) => {
  const land = country || province.split("|")[0];
  if (level >= WORLD) return true;
  if (level === NATIONAL) return Boolean(her.country) && fold(her.country) === fold(land);
  if (level === REGIONAL) return Boolean(her.province) && her.province === province;
  return level === LOCAL && (her.area ? her.area === area : sameTown(her.town, town) && (!her.province || !province || her.province === province));
};
// What works for him in a place: { police: { level, strength, women: [id] }, … }, only the doors that are open there. `level` the highest that reaches
// it, and `strength` 1, or more where there is a second. `place`: { country, province, area, town }, as much of it as is known.
export const doorsAtWork = (world, place = {}) => {
  const open = {}, doors = openDoors(world), where = doors.length ? { ...place, country: landNow(world, place) } : place;
  // (A House of his is no second woman at the door: it only takes it higher.)
  for (const one of doors) if (worksIn(one, where)) { const had = open[one.door]; open[one.door] = { level: Math.max(had?.level || 0, one.level), strength: had ? (one.held ? had.strength : 1 + SECOND_ADDS) : 1, women: [...(had?.women || []), one.id] }; }
  return open;
};
const SHUT = Object.freeze({ level: 0, strength: 0, women: Object.freeze([]) });
export const doorAt = (world, door, place) => doorsAtWork(world, place)[door] || SHUT;

// --- What changed, for the record of changes (recordChanges.js) -------------------------------------------------------------------------------
const placeText = ({ country, province, area, town }) => areaById(area)?.name || town || province.split("|")[1] || country;
export const webMoved = (before, after) => {
  const was = normalizeWeb(before), now = normalizeWeb(after), notes = [], nameIn = (web, id) => (Object.hasOwn(DOORS, id) ? DOORS[id] : web.classes.find((one) => one.id === id)?.name || LEVELS[0]);
  const about = (web, one) => [nameIn(web, one.class), ...(one.class && one.level ? [LEVELS[one.level].toLowerCase()] : []), placeText(one.place)].filter(Boolean).join(", "), old = new Map(was.women.map((one) => [one.id, one]));
  for (const one of now.women) {
    const had = old.get(one.id);
    if (!had) { notes.push(`${one.name} is on your web: ${about(now, one)}`); continue; }
    if (about(was, had) !== about(now, one)) notes.push(`${one.name} on your web: ${about(now, one)}`);
    if (one.warmth !== had.warmth) notes.push(`${one.name} is ${one.warmth > had.warmth ? "warmer to" : "less sure of"} you`);
    if (one.favour?.date !== had.favour?.date && one.favour) notes.push(`${one.name}: ${one.favour.what}`);
    if (JSON.stringify(one.learned) !== JSON.stringify(had.learned)) notes.push(`What you know of ${one.name} changed`);
    if ((one.job || "") !== (had.job || "") || (one.watches || "") !== (had.watches || "")) notes.push(one.job ? `${one.name}: ${JOBS[one.job].toLowerCase()}` : `${one.name} does nothing for you now`);
  }
  const called = (id) => now.women.find((one) => one.id === id)?.name || list(now.home).find((one) => one.id === id)?.name || "Somebody at home", had = new Map(list(was.brought).map((one) => [one.id, one]));
  for (const one of list(now.brought)) if (!had.has(one.id)) notes.push(`${called(one.by)} has somebody for you to meet`); else if (one.met && !had.get(one.id).met) notes.push(`${called(one.by)} introduced you to ${called(one.met)}`);
  for (const one of list(now.home)) { const had = list(was.home).find((each) => each.id === one.id); if (one.knows && one.knows !== had?.knows) notes.push(`${one.name || "Somebody at home"} ${KNOWS[one.knows].toLowerCase()}`); for (const part of Object.keys(PARTS)) if (Boolean(one.parts[part]) !== Boolean(had?.parts[part])) notes.push(`${one.name || "Somebody at home"}: ${PARTS[part].toLowerCase()}${one.parts[part] ? "" : ", no more"}`); }
  for (const one of list(now.heads)) if (!list(was.heads).some((each) => each.province === one.province && each.id === one.id)) notes.push(`${called(one.id)} speaks for ${one.province.split("|")[1]} now`);
  for (const one of list(was.heads)) if (!list(now.heads).some((each) => each.province === one.province)) notes.push(`Nobody speaks for ${one.province.split("|")[1]} now`);
  for (const one of list(now.behind)) { const old = list(was.behind).find((each) => each.country === one.country); if (!old) notes.push(`${one.country} is yours, with ${one.front} in front and nobody knowing`); else if (old.front !== one.front) notes.push(`${one.front} leads ${one.country} for you now`); }
  for (const one of was.women) if (!now.women.some((each) => each.id === one.id)) notes.push(`${one.name} is off your web`);
  for (const one of now.classes) if (!was.classes.some((each) => each.id === one.id && each.name === one.name && each.helps === one.helps)) notes.push(`Your class ${one.name} helps with ${DOORS[one.helps]}`);
  for (const one of was.classes) if (!now.classes.some((each) => each.id === one.id)) notes.push(`Your class ${one.name} is gone`);
  return notes;
};
