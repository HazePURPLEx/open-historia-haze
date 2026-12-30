/*! Open Historia — what is counted of a province © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "create a way for us to add more option in future to add more stats to regions that can be updated/tracked" (HazePURPLEx, 2026-12-23).
// So nothing in the map, its cards, the days of a skip, the save or the AI's text names a stat: they read this one list. A new stat is
// one row here, and regions.test.js goes over the list.
//
//   key, name    what it is, and what its row and its button are called
//   of(p)        its value in what figures.js says of a province (null: not known), and all(c) in what it says of a country
//   say(v)       the value as he reads it; short(v) on the map, where there is less room
//   part         which of the country's fifteen numbers a line about this province alone would name (countryParts.js), and how much of
//                it each of the four sizes is; `up` says which way is more of it
//   step, big    the least of it worth showing, and how much is a lot (none: 3 in a hundred of what it was)
//   notice       what he notices when it moves: a stat with none does not belong here
//   card         where it stands on the card, or 0 for not on it; colour: whether the map can be coloured by it
//   tell(v)      in a few words, for the AI, or none
import { list } from "./words.js";

const whole = (value) => Math.round(value).toLocaleString("en-GB");
export const millions = (value) => (value >= 1e9 ? `${(value / 1e9).toFixed(2)} billion` : value >= 1e6 ? `${(value / 1e6).toFixed(2)} million` : value >= 1e4 ? `${Math.round(value / 1000)},000` : whole(Math.round(value / 100) * 100));
export const damageWord = (value) => (value < 0.5 ? "" : value < 25 ? "Hit" : value < 60 ? "Badly damaged" : "In ruins");

export const REGION_STATS = Object.freeze([
  {
    key: "people", name: "People", of: (p) => p.people, all: (c) => c.people, say: millions, short: millions, step: 1e4, kind: "ramp",
    notice: "Who there is to work for him, buy from him, follow him and vote.", card: 1, colour: true, tell: (v) => `${millions(v)} people`,
  },
  {
    key: "out", name: "Out of work", of: (p) => p.out, all: (c) => c.out, say: (v) => `${v.toFixed(1)}%`, short: (v) => `${v.toFixed(1)}%`, step: 0.1, big: 1, kind: "ramp", worse: true,
    parts: ["jobs"], sizes: { small: 0.4, medium: 1, large: 2.5, huge: 6 }, least: 0.3, most: 90,
    notice: "Staff are quick to find where many are out of work, and whoever brings jobs there is thanked for it.", card: 2, colour: true, tell: (v) => `${v.toFixed(1)}% out of work`,
  },
  {
    key: "made", name: "Made per person each year", button: "Economy", of: (p) => p.made, all: (c) => c.made, say: (v) => `£${whole(v)}`, short: (v) => (v < 1000 ? `£${whole(v)}` : `£${Math.round(v / 1000)}k`), step: 1, kind: "ramp",
    parts: ["growth", "pay", "trade"], sizes: { small: 1.5, medium: 4, large: 10, huge: 25 }, share: true,
    notice: "How much people there have to spend with him.", card: 3, colour: true, tell: (v) => `£${whole(v)} made a head`,
  },
  {
    key: "happy", name: "Happy with the government", button: "Mood", of: (p) => p.happy, all: (c) => c.happy, say: (v) => `${Math.round(v)}%`, short: (v) => `${Math.round(v)}%`, step: 1, big: 5, kind: "ramp",
    parts: ["leader", "trust", "services", "safety", "order", "unity"], sizes: { small: 2, medium: 5, large: 12, huge: 25 }, least: 0, most: 100,
    notice: "Where a push against those in power, or for them, lands hardest.", card: 4, colour: true, tell: (v) => `${Math.round(v)}% happy with the government`,
  },
  {
    key: "damage", name: "Damage", of: (p) => (p.damage >= 0.5 ? p.damage : null), all: () => null, say: (v) => `${damageWord(v)}, ${Math.round(v)}%`, short: (v) => `${Math.round(v)}%`, step: 1, big: 5, kind: "ramp", worse: true, bar: true,
    sizes: { small: 5, medium: 15, large: 35, huge: 70 }, least: 0, most: 100,
    notice: "Fewer jobs, less made, and people leaving, until it is rebuilt.", card: 9, colour: false, tell: (v) => damageWord(v).toLowerCase(),
  },
]);
export const statOf = (key) => REGION_STATS.find((stat) => stat.key === key) || null;
export const cardStats = () => list(REGION_STATS).filter((stat) => stat.card).sort((a, b) => a.card - b.card);
