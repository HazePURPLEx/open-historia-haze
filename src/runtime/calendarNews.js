/*! Open Historia — what the calendar's own events do to a country © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The real events a scenario's calendar holds (its scripted events) move the countries they touched, by their id, with no AI in it
// (BUGS.md B-52; HazePURPLEx, 2026-12-22: stats "need to change over time based on events"). In his own game Britain hardly moved
// from January to July 2016: it all hung on the AI writing a line, and it seldom did. The AI's own lines come on top.
//
// Each counts once, on its day, where it happened in this game. `leader`: only while that person leads the country. `on`: a later
// day, for what took its time. One the calendar's votes settle is votes.js's. The sizes are first guesses, as every size is. Pure.
import { compareGameDates } from "./gameDates.js";
import { leaderOf, samePerson } from "./leadersChanged.js";

const down = (country, stat, size, kind = "fades", more = {}) => ({ country, stat, way: "down", size, kind, ...more });
const up = (country, stat, size, kind = "fades", more = {}) => ({ country, stat, way: "up", size, kind, ...more });
const UK = "United Kingdom";
export const CALENDAR_NEWS = Object.freeze({
  "cal-2016-01-16-sanctions-on-iran-lifted": { what: "The sanctions on Iran were lifted", moves: [up("Iran", "trade", "large", "lasts"), up("Iran", "friends", "medium", "lasts")] },
  "cal-2016-03-22-bombings-in-brussels": { what: "The bombings in Brussels", moves: [down(UK, "safety", "medium"), down(UK, "order", "small"), down("Belgium", "safety", "huge", "heals"), down("Belgium", "order", "large", "heals"), down("France", "safety", "medium")] },
  "cal-2016-04-03-the-panama-papers": { what: "The Panama Papers", moves: [down(UK, "trust", "medium"), down(UK, "leader", "medium", "fades", { leader: "David Cameron" }), down("Iceland", "trust", "large"), down("Iceland", "leader", "huge")] },
  "cal-2016-06-12-orlando-nightclub-shooting": { what: "The shooting in Orlando", moves: [down("United States", "safety", "medium")] },
  "cal-2016-06-24-britain-votes-to-leave-the-eu": { what: "The pound fell after the vote", moves: [down(UK, "prices", "medium", "heals")] },
  "cal-2016-07-14-lorry-attack-in-nice": { what: "The attack in Nice", moves: [down(UK, "safety", "small"), down("France", "safety", "huge", "heals"), down("France", "order", "medium")] },
  "cal-2016-07-15-coup-attempt-in-turkey": { what: "The coup that failed", moves: [down("Turkey", "loyalty", "huge", "heals"), down("Turkey", "order", "large", "heals"), down("Turkey", "name", "large", "heals")] },
  "cal-2016-08-05-rio-olympics-open": { what: "The best Olympics for British athletes in a century", moves: [up(UK, "unity", "medium", "fades", { on: "2016-08-21" }), up(UK, "name", "small", "fades", { on: "2016-08-21" })] },
  "cal-2016-12-19-attack-on-a-berlin-christmas-market": { what: "The attack on a Berlin Christmas market", moves: [down(UK, "safety", "small"), down("Germany", "safety", "large", "heals"), down("Germany", "order", "medium")] },
  // The years after (laterYears.js), those the size of a country: told since 23 December, and no country felt one, the pandemic among them.
  "cal-2017-05-12": { what: "WannaCry stopped the hospitals", moves: [down(UK, "services", "small")] },
  "cal-2017-05-22": { what: "The bombing in Manchester", moves: [down(UK, "safety", "medium"), down(UK, "order", "small")] },
  "cal-2017-06-14": { what: "The fire at Grenfell Tower", moves: [down(UK, "trust", "medium"), down(UK, "leader", "medium", "fades", { leader: "Theresa May" })] },
  "cal-2018-03-04": { what: "The poisoning in Salisbury", moves: [down(UK, "safety", "small"), down("Russia", "name", "medium", "heals"), down("Russia", "friends", "medium", "heals")] },
  "cal-2018-07-15": { what: "France won the World Cup", moves: [up("France", "unity", "medium")] },
  "cal-2018-08-14": { what: "The bridge that fell in Genoa", moves: [down("Italy", "trust", "medium", "heals")] },
  "cal-2018-10-02": { what: "The killing of Jamal Khashoggi", moves: [down("Saudi Arabia", "name", "large", "heals"), down("Saudi Arabia", "friends", "medium", "heals")] },
  "cal-2019-03-15": { what: "The attack in Christchurch", moves: [down("New Zealand", "safety", "large", "heals")] },
  "cal-2019-04-21": { what: "The Easter bombings", moves: [down("Sri Lanka", "safety", "huge", "heals"), down("Sri Lanka", "order", "large", "heals")] },
  "cal-2019-06-09": { what: "The marches in Hong Kong", moves: [down("China", "order", "small", "heals"), down("China", "name", "medium", "heals")] },
  "cal-2019-09-14": { what: "The drones that hit Saudi oil", moves: [down("Saudi Arabia", "trade", "medium"), down("Saudi Arabia", "safety", "small")] },
  "cal-2020-01-23": { what: "The new virus", moves: [down("China", "growth", "large", "heals"), down("China", "trust", "small", "heals")] },
  "cal-2020-03-11": { what: "The pandemic", moves: ["United States", "France", "Germany", "Italy", "Spain", "Russia", "Saudi Arabia"].flatMap((country) => [down(country, "growth", "large", "heals"), down(country, "jobs", "medium", "heals"), down(country, "trade", "medium", "heals")]) },
  "cal-2020-03-23": { what: "The lockdown", moves: [down(UK, "growth", "large", "heals"), down(UK, "jobs", "medium", "heals"), down(UK, "trade", "medium", "heals"), down(UK, "services", "medium", "heals")] },
  "cal-2020-04-20": { what: "Oil below nothing", moves: [down("Saudi Arabia", "money", "medium", "heals"), down("Russia", "money", "small", "heals")] },
  "cal-2020-05-25": { what: "The killing of George Floyd", moves: [down("United States", "order", "large", "heals"), down("United States", "unity", "medium", "heals")] },
  "cal-2020-08-04": { what: "The explosion in Beirut", moves: [down("Lebanon", "order", "large", "heals"), down("Lebanon", "growth", "large", "heals"), down("Lebanon", "trust", "large", "heals")] },
  "cal-2020-11-09": { what: "A vaccine that works", moves: [UK, "United States", "France", "Germany", "Italy", "Spain"].map((country) => up(country, "growth", "small", "heals")) },
  "cal-2020-12-08": { what: "The first vaccinations", moves: [up(UK, "services", "small")] },
  "cal-2021-05-07": { what: "The pipeline the hackers stopped", moves: [down("United States", "prices", "small")] },
  "cal-2022-09-08": { what: "The mourning for the Queen", moves: [up(UK, "unity", "medium")] },
  "cal-2023-02-06": { what: "The earthquakes", moves: ["Turkey", "Syria"].flatMap((country) => [down(country, "services", "large", "heals"), down(country, "growth", "small", "heals"), down(country, "trust", "medium", "heals")]) },
  "cal-2023-03-10": { what: "The bank that failed", moves: [down("United States", "growth", "small")] },
  "cal-2024-07-26": { what: "The Paris Olympics", moves: [up("France", "unity", "small"), up("France", "name", "small")] },
  "cal-2024-10-29": { what: "The floods in Valencia", moves: [down("Spain", "trust", "medium", "heals")] },
  "cal-2025-04-28": { what: "The day the power went", moves: [down("Spain", "trust", "small"), down("Portugal", "trust", "small")] },
});

const list = (value) => (Array.isArray(value) ? value : []);
// What the calendar does to countries on `date`, as pushes (countrySums.js). `beats`: the scenario's scripted events; `fired`: the
// game's record of them, where it is known yet: one that did not happen here moves nothing. `leads`: who leads a country that day.
export const calendarNewsOn = (world, date, { beats = [], fired = null, leads = (country) => leaderOf(world, country).name } = {}) => list(beats).flatMap((beat) => {
  const news = Object.hasOwn(CALENDAR_NEWS, beat?.id ?? "") ? CALENDAR_NEWS[beat.id] : null;
  if (!news || !beat.date || compareGameDates(beat.date, date) > 0) return [];
  const record = fired?.[beat.id];
  if (fired && record?.outcome !== "fired") return [];
  const day = record?.date || beat.date;
  return news.moves.filter((move) => (move.on || day) === date && (!move.leader || samePerson(leads(move.country), move.leader)))
    .map(({ country, stat, way, size, kind }) => ({ country, stat, way, size, kind, what: news.what, date, real: true }));
});
