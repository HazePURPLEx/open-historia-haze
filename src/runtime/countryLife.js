/*! Open Historia — what the country he lives in changes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Right, what happens if you move to other countries like u.s.a" / "Yes fix it" (HazePURPLEx, 2026-12-17): the tax he and
// his companies pay, how many people his apps can find, and the names of what he is asked to. By the country's name as the
// map has it. The figures are about what each took in 2016: company tax is the headline rate, what he earns one flat
// figure for a good income. A country not listed has the usual (character.js TAX_DEFAULTS, Britain's). Pure.

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase().replace(/^the /, "");
const ALSO = { usa: "united states", "united states of america": "united states", uk: "united kingdom", "great britain": "united kingdom", czechia: "czech republic", "russian federation": "russia", "people's republic of china": "china", "republic of korea": "south korea", uae: "united arab emirates" };
const keyOf = (country) => ALSO[fold(country)] || fold(country);

// [on a company's profits, on what he earns], percent.
const TAXES = {
  "united kingdom": [20, 30], "united states": [38, 30], canada: [27, 33], mexico: [30, 28], brazil: [34, 25], argentina: [35, 32], chile: [24, 25], colombia: [34, 28],
  ireland: [12.5, 38], france: [33, 41], germany: [30, 42], netherlands: [25, 44], belgium: [34, 48], luxembourg: [29, 38], switzerland: [18, 25], austria: [25, 43], italy: [31, 42], spain: [25, 38], portugal: [23, 42], greece: [29, 40],
  denmark: [22, 47], sweden: [22, 46], norway: [25, 37], finland: [20, 45], iceland: [20, 40], poland: [19, 28], "czech republic": [19, 22], hungary: [19, 33], romania: [16, 27], bulgaria: [10, 20], croatia: [20, 38], ukraine: [18, 20], russia: [20, 13], turkey: [20, 30],
  "united arab emirates": [0, 0], qatar: [10, 0], "saudi arabia": [20, 0], kuwait: [15, 0], bahrain: [0, 0], israel: [25, 38], egypt: [22, 22], "south africa": [28, 35], nigeria: [30, 22], kenya: [30, 28], morocco: [31, 32],
  japan: [30, 40], "south korea": [24, 33], china: [25, 30], taiwan: [17, 28], india: [34, 30], singapore: [17, 15], malaysia: [24, 22], thailand: [20, 25], vietnam: [20, 28], indonesia: [25, 25], philippines: [30, 30],
  australia: [30, 37], "new zealand": [28, 30], bahamas: [0, 0], monaco: [33, 0], cyprus: [12.5, 28], malta: [35, 30],
};
export const taxOfCountry = (country) => { const row = TAXES[keyOf(country)]; return row ? { company: row[0], personal: row[1] } : null; };

// Millions of people, for the countries with more of them than Britain (66).
const PEOPLE = { "united states": 323, china: 1379, india: 1325, indonesia: 261, brazil: 206, pakistan: 193, nigeria: 186, bangladesh: 163, russia: 144, japan: 127, mexico: 123, philippines: 103, ethiopia: 102, egypt: 96, vietnam: 93, germany: 82, iran: 80, turkey: 80, "dr congo": 79, thailand: 69, france: 67 };
export const MARKET_MOST = 2;
// How much faster what he puts online finds people where he lives: 1 in Britain and anywhere smaller, never less.
export const marketOf = (country) => Math.round(Math.min(MARKET_MOST, Math.max(1, ((PEOPLE[keyOf(country)] || 0) / 66) ** 0.3)) * 100) / 100;

// The city he lives in, from where his schedule says home is; "" where it says no more than a country.
export const cityOf = (home, country) => { const city = clean(String(home ?? "").split(",")[0]); return city && fold(city) !== fold(country) && keyOf(city) !== keyOf(country) && !TAXES[keyOf(city)] ? city : ""; };
export const inBritain = (country) => !clean(country) || keyOf(country) === "united kingdom";
