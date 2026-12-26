/*! Open Historia — countries whose provinces have figures of their own © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One line for each: the engine names no country.
import { AMERICA } from "./america.js";
import { BRITAIN } from "./britain.js";
import { CHINA } from "./china.js";
import { FRANCE } from "./france.js";
import { GERMANY } from "./germany.js";
import { ITALY } from "./italy.js";
import { NETHERLANDS } from "./netherlands.js";
import { POLAND } from "./poland.js";
import { RUSSIA } from "./russia.js";
import { SAUDI_ARABIA } from "./saudi.js";
import { UKRAINE } from "./ukraine.js";
import { ROMANIA } from "./romania.js";
import { BELGIUM } from "./belgium.js";
import { GREECE } from "./greece.js";
import { PORTUGAL } from "./portugal.js";
import { HUNGARY } from "./hungary.js";
import { AUSTRIA } from "./austria.js";
import { BULGARIA } from "./bulgaria.js";
import { CZECH_REPUBLIC } from "./czechia.js";
import { DENMARK } from "./denmark.js";
import { SLOVAKIA } from "./slovakia.js";
import { SPAIN } from "./spain.js";
import { SWEDEN } from "./sweden.js";
import { FINLAND } from "./finland.js";
import { IRELAND } from "./ireland.js";
import { NORWAY } from "./norway.js";
import { SWITZERLAND } from "./switzerland.js";
import { BELARUS } from "./belarus.js";
import { SERBIA } from "./serbia.js";
import { CROATIA } from "./croatia.js";
import { ALBANIA } from "./albania.js";
import { MACEDONIA } from "./macedonia.js";
import { BOSNIA } from "./bosnia.js";
import { MOLDOVA } from "./moldova.js";
import { SLOVENIA } from "./slovenia.js";
import { LITHUANIA } from "./lithuania.js";
import { LATVIA } from "./latvia.js";
import { ESTONIA } from "./estonia.js";

const LIST = [BRITAIN, AMERICA, CHINA, FRANCE, GERMANY, ITALY, NETHERLANDS, POLAND, RUSSIA, SAUDI_ARABIA, UKRAINE,
  ROMANIA, BELGIUM, GREECE, PORTUGAL, HUNGARY, AUSTRIA, BULGARIA, CZECH_REPUBLIC, DENMARK, SLOVAKIA, SPAIN,
  SWEDEN, FINLAND, IRELAND, NORWAY, SWITZERLAND, BELARUS, SERBIA, CROATIA,
  ALBANIA, MACEDONIA, BOSNIA, MOLDOVA, SLOVENIA, LITHUANIA, LATVIA, ESTONIA];
const byCountry = new Map(LIST.map((one) => [one.country, one]));
// The figures of the country a province began in, and the province's own; null for one that goes by the rule.
export const realCountry = (from) => byCountry.get(from) || null;
// Whether his AI is told of its places (told.js, countryTold.js): not where a country says it isn't (italy.js), unless he leads it (told.js).
export const toldOf = (from) => Boolean(byCountry.get(from)) && byCountry.get(from).told !== false;
export const realCountries = () => [...byCountry.keys()];
export const realProvince = (id) => { const [from, name] = String(id).split("|"); return byCountry.get(from)?.provinces[name] || null; };
export const realVote = (from, vote) => byCountry.get(from)?.votes[vote] || null;
export const realNames = () => LIST.flatMap(({ country, names }) => Object.entries(names || {}).flatMap(([name, others]) => others.map((other) => [other, `${country}|${name}`])));
// How much of a vote is cast in one of its country's provinces, 0 to 1; 0 where nobody counted it by province.
export const castIn = (from, vote, name) => {
  const real = realVote(from, vote), sides = real?.cast || Object.values(real?.sides || {}), all = Object.entries(byCountry.get(from)?.provinces || {}).map(([each, one]) => [each, sides.reduce((sum, key) => sum + (one[key] || 0), 0)]);
  const sum = all.reduce((total, [, n]) => total + n, 0);
  return sum ? (all.find(([each]) => each === name)?.[1] || 0) / sum : 0;
};
