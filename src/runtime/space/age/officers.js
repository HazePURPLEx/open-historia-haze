/*! Open Historia — who could lead a fleet of his © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Three for a fleet, made as those who live on a world are (locals.js): the same three for five years, all grown up, and kept nowhere until one is chosen.
// They come from the Earth, or from a colony of his that was a town (`town`, standing.js) when those five years began. Never somebody with the name of one he knows. Pure.
import { WHOLE_HEADS } from "../../../SceneMaker/js/people/heads-list.js";
import { newcomer } from "../../../SceneMaker/js/people/newcomer.js";
import { yearsOf } from "../../../SceneMaker/js/people/anyhead.js";
import { ageOn } from "../../ages.js";
import { normalizeCircle } from "../../circle.js";
import { drawnAs, firstOf, localsAt } from "./locals.js";
import { everNamed, OFFICER_SKILLS } from "./named.js";
import { coloniesOf } from "./standing.js";
import { leftWith } from "./theirs.js";
import { pickOf } from "./waits.js";

const THREE = 3, POOL = 18, NEAR = 15, fold = (value) => String(value ?? "").trim().toLowerCase();
// The town on Earth that goes with a family name, and its country's three letters.
const TOWNS = Object.freeze(Object.fromEntries("Adeyemi Lagos NGA|Almeida Porto PRT|Andersen Aarhus DNK|Banerjee Kolkata IND|Bauer Leipzig DEU|Castillo Valencia ESP|Chen Chengdu CHN|Costa Salvador BRA|Demir Izmir TUR|Diallo Dakar SEN|Eriksen Bergen NOR|Farah Mogadishu SOM|Ferrari Turin ITA|Fischer Hamburg DEU|Garcia Seville ESP|Haddad Beirut LBN|Hansen Odense DNK|Ibrahim Alexandria EGY|Ivanova Sofia BGR|Jansen Rotterdam NLD|Kaur Amritsar IND|Kim Busan KOR|Kowalski Gdansk POL|Larsen Trondheim NOR|Lopez Guadalajara MEX|Mensah Accra GHA|Mbeki Durban ZAF|Moreau Lyon FRA|Nakamura Sapporo JPN|Nguyen Hue VNM|Novak Brno CZE|Okoye Enugu NGA|Olsen Stavanger NOR|Park Incheon KOR|Patel Ahmedabad IND|Pereira Recife BRA|Quispe Cusco PER|Rahman Dhaka BGD|Rossi Naples ITA|Santos Manila PHL|Sato Sendai JPN|Schmidt Bremen DEU|Silva Lisbon PRT|Singh Delhi IND|Suarez Montevideo URY|Tanaka Osaka JPN|Torres Bogota COL|Virtanen Tampere FIN|Weber Zurich CHE|Zhang Wuhan CHN".split("|").map((row) => row.split(" ")).map(([family, ...at]) => [family, at])));
const homeOf = (name) => TOWNS[String(name).split(" ").at(-1)] || ["the Earth", ""];
export const townOf = (name) => homeOf(name)[0];
/** The country their family is from, as its three letters: for how they are drawn. */
export const familyFrom = (name) => homeOf(name)[1];
/** The age they are drawn at: it goes by fives, so that nobody is drawn again every year. */
export const drawnAge = (born, date) => Math.floor((ageOn(born, date) ?? 40) / 5) * 5;
// Whether the face the game has for them is of about their age: there are few heads of fifty, and some families have none. (Those who offer are the ones it can draw well.)
const looksRight = ({ name, born }, date) => { const age = ageOn(born, date) ?? 40, who = drawnAs(name), { head } = newcomer(who, name, { age: drawnAge(born, date), from: familyFrom(name) }).look, its = WHOLE_HEADS.find(({ key }) => key === head); return !its || Math.abs(yearsOf(its) - age) <= NEAR; };
// What somebody is after, by who they are. `fleet`: only an admiral can be given it.
const WISHES = Object.freeze({ fleet: ["job", "glory", "home", "name", "star", "money", "quiet"], post: ["job", "glory", "home", "money", "quiet"] });
export const wishFor = (id, kind) => WISHES[kind][pickOf(`wants ${id}`, WISHES[kind].length)];
/** Somebody new, as they are kept once they begin: `who` as locals.js gives them. */
export const newName = (id, who, date, { kind, from, home = "", good = "" }) => {
  const loyal = 55 + pickOf(`loyal ${id}`, 20), first = 5 + pickOf(`renown ${id}`, 15);
  return { id, name: who.name, born: who.born, who: drawnAs(who.name), from, home, since: date, good: good || OFFICER_SKILLS[pickOf(`leads ${id}`, OFFICER_SKILLS.length)].key, governs: who.good, keen: who.keen ? 1 : 0, wants: wishFor(id, kind), loyal, came: loyal, renown: first, first };
};
// Which of the towns up there they are from, or none (the Earth): each town and the Earth as likely as the other. What becomes of one town changes nothing for whoever is from another.
const homeFor = (id, towns) => towns.reduce((most, town) => { const at = pickOf(`from ${town.id} ${id}`, 1e6); return at > most.at ? { at, town } : most; }, { at: pickOf(`from the Earth ${id}`, 1e6), town: null }).town;
/** The three who offer to lead one of his fleets on a day: rows as they would be kept (named.js), each good at something else and after something else. */
export const officersFor = (world, fleet, date) => {
  const had = new Set([...everNamed(world).flatMap(({ id, name }) => [id, fold(name)]), ...normalizeCircle(world?.circle).people.map(({ name }) => fold(name))]), five = `${firstOf(date)}-01-01`, towns = coloniesOf(world, date).filter((one) => one.town && one.town <= five && !leftWith(world, one.id)), shown = [];
  const pool = localsAt(fleet, date, POOL), right = new Set(pool.filter(({ who }) => looksRight(who, five)).map(({ id }) => id));
  for (const { id, who } of [...pool].sort((a, b) => Number(right.has(b.id)) - Number(right.has(a.id)))) {
    if (shown.length >= THREE) break; if (had.has(id) || had.has(fold(who.name))) continue;
    const town = homeFor(id, towns), one = newName(id, who, date, { kind: "fleet", from: town ? town.name : townOf(who.name), home: town ? town.id : "" });
    const free = (all, taken, now) => (taken.includes(now) ? all.find((key) => !taken.includes(key)) : now);
    shown.push({ ...one, good: free(OFFICER_SKILLS.map(({ key }) => key), shown.map(({ good }) => good), one.good), wants: free(WISHES.fleet, shown.map(({ wants }) => wants), one.wants) });
  }
  return shown;
};
