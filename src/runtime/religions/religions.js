/*! Open Historia — religions: who follows what, and what he does for one © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "a religion mechanic with all major religions included, and options to found new religions" · "religion should change over time" (HazePURPLEx, 2026-12-27; the
// rules he said yes to: docs/integration/religions/). Each place always adds up to a hundred: how it changes by itself (natural.js), what somebody
// did on top of that (kept.js `moved`), and the followers of the religions he founded, who left the others. One he founds has its followers counted
// by region and grows on the 1st of each month, at a part of the speed of his movements (movements.js). No religion has a good or bad side of its
// own, and different ones in one place cause no trouble by themselves. Every number is on the Rules & AI page, under "Religion".
//
// Pure, and no chance in it.
import { fortuneOf, withMoneyOut } from "../character.js";
import { compareGameDates, isGameDate } from "../gameDates.js";
import { famed, paceOf, pullOf } from "../movements.js";
import { feelingOf } from "../countrySums.js";
import { countryNowOf, figuresOf } from "../regions/figures.js";
import { mapKnown, placeNamed, provincesOf, tableProvince } from "../regions/provinces.js";
import { ruleNumber } from "../rules/numbers.js";
import { lookedUp } from "../worldLookups.js";
import { withPush } from "../votes.js";
import { liveWars, leadsOf } from "../wars.js";
import { CONTROLLED, OFFICIAL } from "./branches.js";
import { LAWS, NAME_MOST, TEACHES_MOST, calmedOn, clean, personKey, religionsOf, withKept } from "./kept.js";
import { GROUPS, NONE, ORDER, OTHER, groupNamed, groupOf, sameName } from "./names.js";
import { naturalOf } from "./natural.js";
import { religionsSay } from "./says.js";

export const SIZES = Object.freeze({ small: "r-small", medium: "r-medium", large: "r-large", huge: "r-huge" });
const countryOf = (id) => id.slice(0, id.indexOf("|"));
const sum = (row) => Object.values(row).reduce((all, n) => all + n, 0);
const same = (a, b) => clean(a).toLowerCase() === clean(b).toLowerCase();

// --- Who follows what -----------------------------------------------------------------------------------------------------------
// Every religion of this game, his own first: { key, name, said, colour, own? }.
export const religionsIn = (world) => [...religionsOf(world).founded.map((one) => ({ key: one.id, name: one.name, colour: one.colour, own: one })), ...GROUPS];
export const religionBy = (world, key) => { const own = religionsOf(world).founded.find((one) => one.id === key); return own ? { key, name: own.name, colour: own.colour, own } : groupOf(key); };
export const religionNamed = (world, name) => { const own = religionsOf(world).founded.find((one) => sameName(one.name, name)); return own ? religionBy(world, own.id) : groupNamed(name); };

const figuresIn = (world, from, date) => lookedUp(world, "religions:figures", () => figuresOf(world, from, date), `${from}:${date}`);
export const peopleOf = (world, id, date) => figuresIn(world, countryOf(id), date).at.get(id)?.people || 0;
// A place's groups without those he founded, a hundred in all.
const othersAt = (world, id, date) => {
  const natural = naturalOf(world, id, date), { moved } = religionsOf(world), pushes = [moved[countryOf(id)], moved[id]].filter(Boolean);
  if (!pushes.length) return natural;
  const next = { ...natural };
  for (const by of pushes) for (const [key, n] of Object.entries(by)) next[key] = (next[key] || 0) + n;
  for (const key of Object.keys(next)) next[key] = Math.max(0, next[key]);
  const all = sum(next) || 1;
  return Object.fromEntries(Object.entries(next).map(([key, n]) => [key, (100 * n) / all]));
};
// { "<religion>": of a hundred of its people } for a region.
export const sharesAt = (world, id, date) => {
  const others = othersAt(world, id, date), { founded } = religionsOf(world), people = founded.some((one) => one.by[id]) ? peopleOf(world, id, date) : 0;
  if (!people) return others;
  const own = founded.filter((one) => one.by[id]).map((one) => [one.id, (100 * one.by[id]) / people]), all = own.reduce((total, [, n]) => total + n, 0), fits = all > 100 ? 100 / all : 1;
  return { ...Object.fromEntries(Object.entries(others).map(([key, n]) => [key, (n * (100 - all * fits)) / 100])), ...Object.fromEntries(own.map(([key, n]) => [key, n * fits])) };
};
const landOf = (world, country) => lookedUp(world, "religions:land", () => { const by = new Map(); for (const one of provincesOf(world)) { if (!by.has(one.country)) by.set(one.country, []); by.get(one.country).push(one.id); } return by; }).get(country) || [];
// The same for a country as it is now, by how many live in each region; `people` how many in all. null where it has no land.
export const sharesIn = (world, country, date) => {
  if (!mapKnown(world)) return null;
  const shares = {};
  let people = 0;
  for (const id of landOf(world, country)) { const n = peopleOf(world, id, date); people += n; for (const [key, share] of Object.entries(sharesAt(world, id, date))) shares[key] = (shares[key] || 0) + (share * n) / 100; }
  return people ? { people, shares: Object.fromEntries(Object.entries(shares).map(([key, n]) => [key, (100 * n) / people])) } : null;
};
export const shareIn = (world, key, country, date) => sharesIn(world, country, date)?.shares[key] || 0;
// The most first, what is only "other religions" last: [{ key, name, said, colour, share }].
export const ranked = (world, shares) => Object.entries(shares).filter(([, share]) => share > 0).map(([key, share]) => ({ ...religionBy(world, key), share })).sort((a, b) => (a.key === OTHER) - (b.key === OTHER) || b.share - a.share || (ORDER[a.key] ?? -1) - (ORDER[b.key] ?? -1));
export const followersOf = (world, key, { country = "" } = {}) => { const by = religionsOf(world).founded.find((one) => one.id === key)?.by || {}, land = country ? new Set(landOf(world, country)) : null; return Object.entries(by).reduce((all, [id, n]) => all + (!land || land.has(id) ? n : 0), 0); };
// Of a hundred of a country's people, those who follow a religion he founded.
export const hisShareIn = (world, country, date) => { const { founded } = religionsOf(world); if (!founded.length) return 0; const all = sharesIn(world, country, date)?.shares; return all ? Math.min(100, founded.reduce((total, one) => total + (all[one.id] || 0), 0)) : 0; };

// --- Joining and leaving ---------------------------------------------------------------------------------------------------------
const withFollowers = (world, id, by) => withKept(world, { founded: religionsOf(world).founded.map((one) => (one.id === id ? { ...one, by } : one)) });
// So many points of a place's people to a religion there was already, or away from it: the others lose or gain them, each by its size.
const withPoints = (world, place, key, points, shares) => {
  const now = shares[key] || 0, by = Math.max(-now, Math.min(100 - now, points)), rest = 100 - now, had = religionsOf(world).moved[place] || {}, next = { ...had, [key]: (had[key] || 0) + by };
  if (!by) return world;
  if (rest > 0) for (const [other, share] of Object.entries(shares)) { if (other !== key) next[other] = (next[other] || 0) - (by * share) / rest; }
  else next[NONE] = (next[NONE] || 0) - by; // (All of them followed it: whoever leaves follows none.)
  return withKept(world, { moved: { ...religionsOf(world).moved, [place]: next } });
};
// So many people of one region join it, or leave.
const joined = (world, key, id, n, date) => {
  const people = peopleOf(world, id, date), own = religionsOf(world).founded.find((one) => one.id === key);
  if (!people) return world;
  if (own) return withFollowers(world, key, { ...own.by, [id]: Math.max(0, Math.min(people, (own.by[id] || 0) + n)) });
  return withPoints(world, id, key, (100 * n) / people, othersAt(world, id, date));
};
// Something done for it or against it: { religion, country or id, way, size }. In one region alone, all of the country's number is of that region, as many as live there.
export const withReligionPush = (world, { key, country, id = "", way, size }, date) => {
  const land = landOf(world, country), people = land.reduce((all, one) => all + peopleOf(world, one, date), 0), part = ruleNumber(world, SIZES[size]), n = (people * part) / 100 * (way === "down" ? -1 : 1), own = religionsOf(world).founded.find((one) => one.id === key);
  if (!people || !n) return world;
  if (id) return joined(world, key, id, n, date);
  if (!own) {
    // (Kept by the country these regions began as, so that a country that has taken others' land moves with all of it.)
    const all = sharesIn(world, country, date).shares, shares = Object.fromEntries(Object.entries(all).filter(([one]) => groupOf(one))), whole = sum(shares) || 1, others = Object.fromEntries(Object.entries(shares).map(([one, share]) => [one, (100 * share) / whole]));
    return [...new Set(land.map(countryOf))].filter((from) => countryNowOf(world, from) === country).reduce((next, from) => withPoints(next, from, key, (n / people) * 100, others), world);
  }
  // So much of it where it is already, by how many follow it there, and the rest everywhere, by who lives there; those who leave, where they are.
  const there = ruleNumber(world, "r-where") / 100, now = followersOf(world, key, { country }), next = { ...own.by };
  for (const one of land) { const lives = peopleOf(world, one, date), had = own.by[one] || 0, weigh = n < 0 ? (now ? had / now : 0) : now ? there * (had / now) + (1 - there) * (lives / people) : lives / people; next[one] = Math.max(0, Math.min(lives, had + n * weigh)); }
  return withFollowers(world, key, next);
};

// --- What he does for one ----------------------------------------------------------------------------------------------------------
export const comesAtFirst = (world) => ruleNumber(world, "r-start") + ruleNumber(world, "r-known") * famed(world);
const idFor = (world, name) => { const plain = clean(name).normalize("NFD").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "one", had = new Set(religionsOf(world).founded.map((one) => one.id)); let id = `own-${plain}`; for (let at = 2; had.has(id); at += 1) id = `own-${plain}-${at}`; return id; };
const placeId = (world, place) => { const said = clean(place), own = provincesOf(world).find((one) => one.id === said || same(one.name, said)); return own?.id || placeNamed(said)?.id || ""; };
// Founded: { world, note } or { world, problem }.
export const withReligion = (world, { name = "", colour = "", teaches = "", place = "" } = {}, { date = "" } = {}) => {
  const called = clean(name, NAME_MOST), id = placeId(world, place);
  if (!mapKnown(world) || !isGameDate(date)) return { world, problem: "This game's map can't hold a religion." };
  if (!called) return { world, problem: "What is it called?" };
  if (religionNamed(world, called)) return { world, problem: `There is a religion called ${called} already.` };
  if (!id) return { world, problem: `"${clean(place) || "?"}" isn't a place on the map.` };
  const own = { id: idFor(world, called), name: called, colour, teaches: clean(teaches, TEACHES_MOST), at: id, place: tableProvince(id) && same(clean(place), id) ? tableProvince(id).name : clean(place), began: date, by: {} };
  const next = withKept(world, { founded: [...religionsOf(world).founded, own], begun: [...religionsOf(world).begun, `${own.id}@${id}`] });
  return { world: joined(next, own.id, id, comesAtFirst(world), date), id: own.id, note: `You founded ${called}, in ${own.place}` };
};
// Whether a thing has been done as often as the rules let it be (rules/numbers.js); and what is said where they let nobody.
const spent = (world, rule, rows) => rows.length >= ruleNumber(world, rule);
export const NOT_ALLOWED = "This scenario's rules don't let a religion do that.";
export const hasBegun = (world, key, id) => spent(world, "r-places", religionsOf(world).begun.filter((one) => one === `${key}@${id}`));
// Begun in one place more, any religion there is.
export const withReligionIn = (world, { key = "", id = "" } = {}, { date = "" } = {}) => {
  const religion = religionBy(world, key), name = tableProvince(id)?.name;
  if (!religion || !name) return { world, problem: "Choose a religion and a place." };
  if (hasBegun(world, key, id)) return { world, problem: ruleNumber(world, "r-places") ? `You have begun it in ${name} already.` : NOT_ALLOWED };
  return { world: withKept(joined(world, key, id, comesAtFirst(world), date), { begun: [...religionsOf(world).begun, `${key}@${id}`] }), note: `${religion.name}: begun in ${name}` };
};
export const worshipOf = (world, id, date) => ({ cost: ruleNumber(world, "r-worship"), brings: Math.round(peopleOf(world, id, date) / Math.max(1, ruleNumber(world, "r-brings"))) });
export const withWorship = (world, { key = "", id = "" } = {}, { date = "", player = "" } = {}) => {
  const religion = religionBy(world, key), name = tableProvince(id)?.name;
  if (!religion || key === NONE || !name) return { world, problem: "Choose a religion and a place." };
  const { cost, brings } = worshipOf(world, id, date), holds = fortuneOf(world, player);
  if (holds !== null && holds < cost) return { world, problem: `It costs £${cost.toLocaleString("en-GB")}, and you have £${Math.floor(holds).toLocaleString("en-GB")}.` };
  const paid = cost ? withMoneyOut(world, player, { amount: cost, text: `A place of worship in ${name} (${religion.name})`, date }).world : world;
  return { world: joined(paid, key, id, brings, date), note: `${religion.name}: a place of worship in ${name}, ${brings.toLocaleString("en-GB")} more followers` };
};

// --- The law ---------------------------------------------------------------------------------------------------------------------
const firstLaw = (from) => { const official = Object.keys(OFFICIAL).find((name) => OFFICIAL[name].includes(from)); return official ? { law: "official", of: official } : CONTROLLED.includes(from) ? { law: "controlled", of: "" } : { law: "free", of: "" }; };
export const lawOf = (world, country) => religionsOf(world).laws[country] || firstLaw(country);
export const withReligionLaw = (world, { country, law, of = "", why = "" }, date) => {
  const about = religionNamed(world, of);
  if (!LAWS.includes(law) || !landOf(world, country).length) return { world, problem: `No such law on religion in "${clean(country) || "?"}".` };
  if (["official", "banned"].includes(law) && !about) return { world, problem: `Which religion is ${law} in ${country} couldn't be read.` };
  return { world: withKept(world, { laws: { ...religionsOf(world).laws, [country]: { law, of: about && ["official", "banned"].includes(law) ? about.name : "", date, why } } }) };
};
export const bansIn = (world) => Object.entries(religionsOf(world).laws).filter(([, one]) => one.law === "banned").map(([country]) => country);
// What a ban does to a country's own numbers for as long as it holds (countrySums.js).
export const banParts = (world, country, date) => {
  const { law, of } = religionsOf(world).laws[country] || {}, key = law === "banned" ? religionNamed(world, of)?.key : "";
  if (!key || !mapKnown(world)) return {};
  const points = Math.round(ruleNumber(world, "r-ban") * Math.min(1, shareIn(world, key, country, date) / 50) * 10) / 10;
  return points ? { leader: -points, unity: -points } : {};
};

// --- What its followers do ----------------------------------------------------------------------------------------------------------
const step = (world, share, froms) => froms.reduce((best, from, at) => (share >= ruleNumber(world, from) ? at : best), -1);
// (Each time after the first has its number, as a vote counts the same thing told twice in a day as one.)
const cameOut = (name, time = 1) => `${name} came out for it${time > 1 ? ` (${time})` : ""}`;
const sidesTaken = (name, vote) => vote.pushes.filter(({ what }) => what === cameOut(name) || what.startsWith(`${cameOut(name)} (`));
const nextSide = (name, vote) => { const had = new Set(vote.pushes.map(({ what }) => what)); let time = 1; while (had.has(cameOut(name, time))) time += 1; return cameOut(name, time); };
export const religionSide = (world, religion, vote) => spent(world, "r-sides", sidesTaken(religion.name, vote));
const WORTH = Object.freeze(["small", "medium", "large", "huge"]);
export const withReligionSide = (world, { key = "", vote = "", side = "" } = {}, { date = "", open = [] } = {}) => {
  const religion = religionBy(world, key), about = open.find((one) => one.id === vote || same(one.name, vote));
  if (!religion || !about) return { world, problem: "That vote isn't open to it." };
  if (religionSide(world, religion, about)) return { world, problem: ruleNumber(world, "r-sides") ? `${religion.name} has taken a side in it already.` : NOT_ALLOWED };
  const share = shareIn(world, key, about.country, date), at = step(world, share, ["r-from2", "r-from3", "r-from4"]) + 1;
  if (!(share > 0)) return { world, problem: `Nobody in ${about.country} follows ${religion.name}.` };
  return withPush(world, { vote: about.name, side, size: WORTH[at], points: ruleNumber(world, `r-vote${at + 1}`), starts: 0, what: nextSide(religion.name, about) }, { date, open });
};
// What they add to his say in a country (grip.js).
const SAYS = ["r-say1from", "r-say2from", "r-say3from", "r-say4from"];
export const sayFrom = (world, country, date) => { const share = hisShareIn(world, country, date), at = share > 0 ? step(world, share, SAYS) : -1; return at < 0 ? 0 : ruleNumber(world, `r-say${at + 1}`); };
export const sayMost = (world) => Math.max(...SAYS.map((_, at) => ruleNumber(world, `r-say${at + 1}`)));
// The countries where any follow one of his.
export const hisCountries = (world) => { const { founded } = religionsOf(world); if (!founded.length) return []; const at = new Set(founded.flatMap((one) => Object.keys(one.by))); return [...new Set(provincesOf(world).filter((one) => at.has(one.id)).map((one) => one.country))]; };

// --- Its month ---------------------------------------------------------------------------------------------------------------------
const monthOf = (world, one, date) => {
  const next = {}, speed = (ruleNumber(world, "r-grows") / 100) * paceOf(world, date), full = ruleNumber(world, "r-full") / 100, from = ruleNumber(world, "r-next"), carries = ruleNumber(world, "r-carries") / 100, add = (id, n) => { next[id] = (next[id] || 0) + n; };
  for (const [id, n] of Object.entries(one.by)) {
    const here = figuresIn(world, countryOf(id), date).at.get(id), people = here?.people || 0, table = tableProvince(id);
    if (!people || !table) { add(id, n); continue; }
    const happy = here.happy ?? feelingOf(world, countryNowOf(world, countryOf(id)))?.support ?? 50;
    add(id, n * (1 + (pullOf(happy) * speed) / (full ? 1 + n / people / full : 1)));
    if (n >= from) for (const other of table.near) add(other, (n * carries) / table.near.length);
  }
  return { ...one, by: Object.fromEntries(Object.keys(next).sort().map((id) => [id, Math.round(Math.min(next[id], peopleOf(world, id, date)))])) };
};
const grown = (world, date) => withKept(world, { founded: religionsOf(world).founded.map((one) => (compareGameDates(date, one.began) > 0 ? monthOf(world, one, date) : one)) });
// A day of the loop (countryDays.js): what the story and his Actions did to one that day, then, on the 1st of a month, how those he founded grow.
export const religionsDay = (state, { date, from, given }) => {
  if (!mapKnown(state.world)) return state;
  let world = state.world;
  for (const row of given.religions || []) world = row.law ? withReligionLaw(world, row, date).world : withReligionPush(world, row, date);
  if (date.endsWith("-01") && compareGameDates(date, from) > 0 && religionsOf(world).founded.length) world = grown(world, date);
  return world === state.world ? state : { ...state, world };
};
// What those who follow his give him between two days, on the 1st of each month: [{ text, amount }]. As many as there are by then, with nothing else done meanwhile.
const HOME = "United Kingdom";
// What each of his religions' followers give on a day, by its name.
const givenOn = (world, on) => { const each = ruleNumber(world, "r-gives"), british = figuresIn(world, HOME, on).made; return religionsOf(world).founded.map((one) => [one.name, Object.entries(one.by).reduce((all, [id, n]) => { const made = figuresIn(world, countryOf(id), on).made; return all + n * each * (made && british ? Math.min(1, made / british) : 1); }, 0)]); };
export const followersYear = (world, date) => (religionsOf(world).founded.length && mapKnown(world) && isGameDate(date) ? 12 * givenOn(world, date).reduce((all, [, amount]) => all + amount, 0) : 0);
export const followersPay = (world, from, to) => {
  const months = [];
  if (!ruleNumber(world, "r-gives") || !religionsOf(world).founded.length || !mapKnown(world) || !isGameDate(from) || !isGameDate(to)) return [];
  for (let year = Number(from.slice(0, 4)), month = Number(from.slice(5, 7)) + 1; ; month += 1) { if (month > 12) { month = 1; year += 1; } const on = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-01`; if (compareGameDates(on, to) > 0) break; months.push(on); }
  const paid = new Map();
  let now = world;
  for (const on of months) {
    for (const [name, amount] of givenOn(now, on)) paid.set(name, (paid.get(name) || 0) + amount);
    now = grown(now, on);
  }
  return [...paid].map(([name, amount]) => ({ text: `From the followers of ${name}`, amount: Math.round(amount * 100) / 100 })).filter(({ amount }) => amount > 0);
};

// --- In a war ------------------------------------------------------------------------------------------------------------------------
// How many followers of his in a country would come to a war there, and whether they have gone as often as they can.
export const fightersIn = (world, key, country) => Math.floor(followersOf(world, key, { country }) / Math.max(1, ruleNumber(world, "r-fight")));
export const haveGone = (world, key, war, country) => spent(world, "r-called", religionsOf(world).sent.filter((one) => one.of === key && one.war === war && same(one.country, country)));
export const withSentNoted = (world, one) => withKept(world, { sent: [...religionsOf(world).sent, one] });
// The wars a religion can call for peace in: enough of the people of both sides follow it.
export const canCalm = (world, key, war, date) => { const from = ruleNumber(world, "r-peace"); return leadsOf(war).every((country) => { const share = shareIn(world, key, country, date); return share > 0 && share >= from; }); };
export const calledEnough = (world, war, date) => calmedOn(world, war, date) >= ruleNumber(world, "r-calls");
export const withCallForPeace = (world, { key = "", war = "" } = {}, { date = "" } = {}) => {
  const religion = religionBy(world, key), about = liveWars(world).find((one) => one.id === war);
  if (!religion || !about) return { world, problem: "That war is over." };
  if (calledEnough(world, war, date)) return { world, problem: ruleNumber(world, "r-calls") ? "They are fighting less hard already." : NOT_ALLOWED };
  if (!canCalm(world, key, about, date)) return { world, problem: `Not enough people on both sides follow ${religion.name}.` };
  return { world: withKept(world, { calm: [...religionsOf(world).calm, { war, of: key, date }] }), note: `${religion.name} calls for peace: ${about.title}` };
};

// --- What somebody believes ----------------------------------------------------------------------------------------------------------
// Empty until he writes it: the game never fills it in, his own or anybody's. A name nobody has is not taken; "" takes it out again.
export const beliefOf = (world, name) => { const said = religionsOf(world).people[personKey(name)] || ""; return religionNamed(world, said)?.name || said; };
export const hisBelief = (world) => { const { his } = religionsOf(world); return religionNamed(world, his)?.name || his; };
export const withBelief = (world, { name = "", his = false, religion = "" } = {}) => {
  const said = clean(religion, NAME_MOST), about = religionNamed(world, said), { people } = religionsOf(world), key = personKey(name);
  if (said && !about) return { world, problem: `There is no religion called ${said}.` };
  if (his) return { world: withKept(world, { his: said }) };
  if (!key) return { world, problem: "Whose religion is it?" };
  const { [key]: _was, ...rest } = people;
  return { world: withKept(world, { people: said ? { ...rest, [key]: said } : rest }) };
};

// --- For the list of recent changes (recordChanges.js) --------------------------------------------------------------------------------
export const religionsMoved = (before, after) => {
  const was = religionsOf({ religions: before }), now = religionsOf({ religions: after }), had = new Set(was.founded.map((one) => one.id)), fresh = now.founded.filter((one) => !had.has(one.id)).map((one) => `${one.name} founded in ${one.place}`);
  if (fresh.length) return fresh;
  if (now.his !== was.his || JSON.stringify(now.people) !== JSON.stringify(was.people)) return ["What somebody believes was written down"];
  if (now.calm.length > was.calm.length) return ["A call for peace"];
  if (now.sent.length > was.sent.length) return ["Followers called to a war"];
  if (JSON.stringify(now.laws) !== JSON.stringify(was.laws)) return ["A law on religion changed"];
  return ["How many follow a religion changed"];
};

religionsSay({ bansIn, banParts, followersPay, followersYear, hisCountries, sayFrom, sayMost });
