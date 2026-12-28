/*! Open Historia — religions, as a time skip is told of them and tells of them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The very words HazePURPLEx said yes to (2026-12-27): who follows what in his country and in up to two others the story is in, the religions he founded,
// and the rule, whose two lines are read here by their exact form. A name nobody has is never guessed at. His Advisor is told the same, with an instruction of its own (advisor.js). Nothing else is ever told of them. Pure.
import { compareGameDates, isGameDate } from "../gameDates.js";
import { mapKnown, placeNamed, provincesOf } from "../regions/provinces.js";
import { countryNowOf } from "../regions/figures.js";
import { lineBody, wordLine } from "../recordLine.js";
import { countriesHeLeads } from "../leadersChanged.js";
import { normalizeWarOrders } from "../warOrders.js";
import { leadsOf, liveWars } from "../wars.js";
import { withThe } from "../withThe.js";
import { LAWS, clean, religionsOf } from "./kept.js";
import { followersOf, hisCountries, hisShareIn, lawOf, ranked, religionNamed, shareIn, sharesIn, SIZES } from "./religions.js";
import { OTHER } from "./names.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => clean(value).toLowerCase();
const LEAST = 4.5, MOST = 5; // (of a hundred: what is under it is among "others", and how many are named)
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const countriesOf = (world) => new Set(provincesOf(world).map((one) => one.country));

// --- What it is told ---------------------------------------------------------------------------------------------------------------
const lawText = (world, country) => { const { law, of } = lawOf(world, country); return law === "official" ? "one official, the others free" : law === "banned" ? `${of} banned, the others free` : law === "controlled" ? "controlled" : "all free"; };
export const religionText = (world, country, date) => {
  const found = sharesIn(world, country, date);
  if (!found) return "";
  const all = ranked(world, found.shares).filter((one) => one.key !== OTHER), named = all.filter((one) => one.share >= LEAST).slice(0, MOST), rest = Math.round(100 - named.reduce((sum, one) => sum + Math.round(one.share), 0));
  return `Religion in ${withThe(country)}: ${[...named.map((one) => `${one.said || one.name} ${Math.round(one.share)}%`), ...(rest > 0 ? [`others ${rest}%`] : [])].join(", ")}. By law: ${lawText(world, country)}.`;
};
// The others the story may be in, by the game's own records alone: a country he leads, the two that lead a war he has a part in, and where most follow a
// religion of his.
export const religionCountries = (world, home, { player = "", date = "" } = {}) => {
  const wars = liveWars(world).filter((war) => normalizeWarOrders(world?.warOrders).some((order) => order.war === war.id)).flatMap(leadsOf);
  const his = hisCountries(world).map((country) => [country, hisShareIn(world, country, date)]).sort((a, b) => b[1] - a[1]).map(([country]) => country);
  return [...new Set([...countriesHeLeads(world, player), ...wars, ...his])].filter((name) => name !== home);
};
const RULE = "When an event changes how many follow a religion, or none, in a place, add: RELIGION | name | in: place | way: up or down | size: small, medium, large or huge | why. When a country changes its law on religion, add: RELIGION LAW | country | free, official, controlled or banned | which religion | why. Judge every religion, and having none, by the same measure: by what people do, never by what they believe. Say what a real living person believes only if the game's records say it.";
// Who follows what there, and the religions he founded.
export const religionFacts = (world, home, { date = "", others = [] } = {}) => {
  if (!mapKnown(world) || !isGameDate(date)) return "";
  const here = countriesOf(world), told = [home, ...others.filter((name) => name !== home)].filter((name, at, all) => here.has(name) && all.indexOf(name) === at).slice(0, 3);
  const own = religionsOf(world).founded.map((one) => {
    const n = followersOf(world, one.id), country = provincesOf(world).find((each) => each.id === one.at)?.country || home, share = shareIn(world, one.id, country, date);
    return `The player founded ${one.name} in ${one.place} in ${MONTHS[Number(one.began.slice(5, 7)) - 1]} ${one.began.slice(0, 4)}: ${n.toLocaleString("en-GB")} followers, ${share >= 1 ? Math.round(share) : share >= 0.1 ? share.toFixed(1) : "under 0.1"}% of ${withThe(country)}.${one.teaches ? ` What it teaches: ${one.teaches}` : ""}`;
  });
  return told.length ? [...told.map((name) => religionText(world, name, date)), ...own].join("\n") : "";
};
export const skipReligionBlock = (world, home, given = {}) => { const facts = religionFacts(world, home, given); return facts ? `${facts}\n${RULE}` : ""; };

// --- What it says --------------------------------------------------------------------------------------------------------------------
const LAW = wordLine("RELIGION LAW"), PUSH = wordLine("RELIGION");
const parts = (body) => lineBody(body).split("|").map((one) => clean(one)).filter(Boolean);
const NAMED = /^(name|in|place|way|size|why|country|law|which religion|religion|of|on|action)\s*:\s*(.*)$/i;
const readLine = (line) => {
  const law = LAW.exec(line), found = law || PUSH.exec(line);
  // (A line of the game's always has its parts set off: a sentence that begins with the word is not one.)
  if (!found || !/^\s*\|/.test(found[1])) return null;
  const row = { law: Boolean(law) }, plain = [];
  for (const part of parts(found[1])) { const said = part.match(NAMED); if (said) row[`_${said[1].toLowerCase()}`] = clean(said[2]); else plain.push(part); }
  return { ...row, plain };
};
export const isReligionLine = (line) => readLine(String(line ?? "")) !== null;
// One line as what is to be done: { push } or { law } or { problem }.
export const readReligionLine = (world, line) => {
  const row = readLine(String(line ?? "")), here = countriesOf(world), countryNamed = (name) => [...here].find((one) => fold(one) === fold(name) || fold(withThe(one)) === fold(name)) || "";
  if (!row) return null;
  const { plain } = row, take = (fits) => { const at = plain.findIndex(fits); return at < 0 ? "" : plain.splice(at, 1)[0]; };
  if (row.law) {
    const country = countryNamed(row._country || plain[0]);
    if (!row._country) plain.shift();
    const saidLaw = fold(row._law) || fold(take((part) => LAWS.includes(fold(part)))), law = LAWS.find((one) => one === saidLaw);
    const about = row["_which religion"] || row._religion || row._of || plain.shift() || "";
    return !country ? { problem: "The country of a law on religion couldn't be read." } : !law ? { problem: `Which law on religion ${country} has now couldn't be read.` } : { law: { country, law, of: about, why: row._why || plain.join(". ") } };
  }
  const name = row._name || plain.shift() || "", religion = religionNamed(world, name), way = fold(row._way) || fold(take((part) => ["up", "down"].includes(fold(part)))), size = fold(row._size) || fold(take((part) => Object.hasOwn(SIZES, fold(part)))), said = row._in || row._place || "";
  const country = countryNamed(said), at = country || !said ? "" : provincesOf(world).find((one) => fold(one.name) === fold(said))?.id || placeNamed(said)?.id || "";
  if (!religion || religion.key === OTHER) return { problem: `There is no religion called "${name || "?"}" here.` };
  if (!country && !at) return { problem: `Where ${religion.name} changed couldn't be read ("${said || "?"}").` };
  if (!["up", "down"].includes(way) || !Object.hasOwn(SIZES, size)) return { problem: `How much ${religion.name} changed couldn't be read.` };
  return { push: { key: religion.key, country: country || provincesOf(world).find((one) => one.id === at)?.country || countryNowOf(world, at.slice(0, at.indexOf("|"))), ...(at ? { id: at } : {}), way, size, why: row._why || plain.join(". ") } };
};
// A skip's own lines taken out of the rest: { rows: what its days are given, rest, refused }. One that names no day counts on the last.
export const splitReligionLines = (world, lines, { from = "", to = "" } = {}) => {
  const rows = [], rest = [], refused = [];
  for (const line of list(lines).map(String)) {
    if (!isReligionLine(line)) { rest.push(line); continue; }
    const read = readReligionLine(world, line), on = line.match(/\|\s*on:\s*(\d{4}-\d{2}-\d{2})/i)?.[1] || "";
    if (read.problem) { refused.push({ line, why: read.problem }); continue; }
    rows.push({ ...(read.law || read.push), date: isGameDate(on) && compareGameDates(on, from) >= 0 && compareGameDates(on, to) <= 0 ? on : to });
  }
  return { rows, rest, refused };
};
