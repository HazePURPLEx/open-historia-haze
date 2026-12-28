/*! Open Historia — what is kept of a pregnancy and a child as they are lived © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The records under runtime/expecting.js, which does the living: apart, so household.js can keep them and be read by it.
// One field, `life`, on a pregnancy, which goes with it to the child it becomes. A record without one is as it always was.
//
//   seed      what everything uncertain about it is worked out from, so nothing is ever rolled when a skip is settled and
//             a long skip and the same days in short ones come to the same
//   told      [{ k, on }]: what has happened, and the day
//   twins     there are two, from the first scan; sexes: ["girl"] once he has been told, never before
//   want      "yes" or "no": whether he wants to know; names: { girl: [], boy: [], any: "", her: true (left to her) }
//   partner   her husband or partner, where she has one; thought: whose everyone takes it to be ("you", "partner",
//             "unsure") since thoughtOn; does: what was done once he knew ("raises", "left", or "parted": she left him) on doesOn
//   stance    what he chose: "there", "quiet" or "letgo"; answer: hers to his offer; tested, claimed: the days; paid
//   and on a child: sex, twin, hour, grams, lives ("you", "her", "them"), knows ("always", or the day the child was told)
//
// Pure: dates and nothing else.
import { addGameDays, addGameMonths, diffGameDays, gameDateDayNumber, isGameDate, normalizeGameDate, parseGameDate } from "./gameDates.js";

// When the game may begin one itself: "never" is how it always was (only where the story says so), and is what a save that
// has never been asked has.
export const BEGINS = Object.freeze(["let", "trying", "never"]);
export const beginsOf = (settings) => (BEGINS.includes(settings?.begins) ? settings.begins : "never");
export const STANCES = Object.freeze(["there", "quiet", "letgo"]);
export const THOUGHTS = Object.freeze(["you", "partner", "unsure"]);
export const DOES = Object.freeze(["raises", "left", "parted"]);
export const LIVES = Object.freeze(["you", "her", "them"]);
export const SEXES = Object.freeze(["girl", "boy"]);
// What a night came to: "safe" (protection), "no" (nothing a child could come of), "open".
export const NIGHT_CAME = Object.freeze(["safe", "no", "open"]);
// How much a chronicle line of the game's own matters, for which ones the page after a skip shows.
export const OWN_LINES = Object.freeze(["birth", "news", "day"]);

const list = (value) => (Array.isArray(value) ? value : []);
const line = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const dateOf = (value) => (isGameDate(line(value, 20)) ? normalizeGameDate(line(value, 20)) : "");
const one = (value, choices) => (choices.includes(value) ? value : "");
const given = (fields) => Object.fromEntries(Object.entries(fields).filter(([, value]) => (Array.isArray(value) ? value.length : value)));

const TOLD_MOST = 40;
const namesOf = (raw) => {
  const kept = (value) => list(value).map((name) => line(name, 60)).slice(0, 2);
  const names = { ...given({ girl: kept(raw?.girl).some(Boolean) ? kept(raw.girl) : [], boy: kept(raw?.boy).some(Boolean) ? kept(raw.boy) : [], any: line(raw?.any, 60) }), ...(raw?.her === true ? { her: true } : {}) };
  return Object.keys(names).length ? names : null;
};
export const normalizeLife = (raw) => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const hour = /^([01]\d|2[0-3]):[0-5]\d$/.test(line(raw.hour, 5)) ? line(raw.hour, 5) : "";
  const grams = Math.round(Number(raw.grams));
  const paid = Math.round((Number(raw.paid) || 0) * 100) / 100;
  const life = given({
    seed: line(raw.seed, 160),
    told: list(raw.told).map((row) => ({ k: line(row?.k, 20), on: dateOf(row?.on) })).filter((row) => row.k && row.on).slice(-TOLD_MOST),
    twins: raw.twins === true,
    sexes: list(raw.sexes).filter((sex) => SEXES.includes(sex)).slice(0, 2),
    want: one(raw.want, ["yes", "no"]),
    names: namesOf(raw.names),
    partner: line(raw.partner, 120), thought: one(raw.thought, THOUGHTS), thoughtOn: dateOf(raw.thoughtOn), does: one(raw.does, DOES), doesOn: dateOf(raw.doesOn),
    stance: one(raw.stance, STANCES), answer: one(raw.answer, ["yes", "wait"]),
    tested: dateOf(raw.tested), claimed: dateOf(raw.claimed), paid: paid > 0 ? Math.min(1e12, paid) : 0,
    sex: one(raw.sex, SEXES), twin: raw.twin === true, hour, grams: grams >= 500 && grams <= 7000 ? grams : 0,
    lives: one(raw.lives, LIVES), knows: raw.knows === "always" ? "always" : dateOf(raw.knows),
  });
  return Object.keys(life).length ? life : null;
};
export const lifeFields = (raw) => { const life = normalizeLife(raw?.life); return life ? { life } : {}; };

// --- Never by chance ------------------------------------------------------------------------------
// A number from 0 up to 1 out of a record's own seed and what is asked of it: the same every time.
export const rollOf = (seed, what) => {
  let hash = 2166136261;
  for (const letter of `${seed}|${what}`) hash = Math.imul(hash ^ letter.codePointAt(0), 16777619);
  hash = Math.imul(hash ^ (hash >>> 16), 2246822507);
  hash = Math.imul(hash ^ (hash >>> 13), 3266489909);
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
};
export const pickOf = (seed, what, choices) => choices[Math.floor(rollOf(seed, what) * choices.length)];
// (Its id alone would be her last one's too: a second pregnancy of hers is given the same.)
export const seedOf = (record) => record?.life?.seed || `${record?.id || record?.mother || record?.name || ""}|${record?.conceived || record?.born || record?.due || ""}`;

// --- Its days -------------------------------------------------------------------------------------
// The weeks are counted from the day it began to the day it is due, forty of them, however long the scenario has one last.
export const TERM = 280;
export const termOf = (pregnancy) => {
  const due = dateOf(pregnancy?.due);
  if (!due) return null;
  const began = dateOf(pregnancy.conceived);
  const from = began && diffGameDays(began, due) > 0 ? began : addGameDays(due, -TERM);
  return { from, due, days: diffGameDays(from, due) };
};
export const weekOf = (pregnancy, date) => {
  const term = termOf(pregnancy);
  if (!term || !isGameDate(date)) return null;
  return Math.max(0, Math.min(42, Math.floor((diffGameDays(term.from, date) * 40) / term.days)));
};
// What happens in one, each thirty-one days after the last, so no month of the calendar has two before the last one.
export const STEPS = Object.freeze(["late", "test", "scan", "shows", "kick", "second", "name", "ready"]);
const LAST = Object.freeze({ last: 259, bag: 271 });
// (`from` and `days` from termOf; the day number of each step.)
export const stepDays = (pregnancy) => {
  const term = termOf(pregnancy);
  if (!term) return null;
  const start = gameDateDayNumber(term.from);
  const early = Math.floor(rollOf(seedOf(pregnancy), "days") * 5);
  const at = (day) => start + Math.round((day * term.days) / TERM);
  return { ...Object.fromEntries(STEPS.map((step, index) => [step, at(18 + 31 * index + early)])), last: at(LAST.last), bag: at(LAST.bag), due: start + term.days };
};
export const stepDate = (pregnancy, step) => {
  const term = termOf(pregnancy);
  return term ? addGameDays(term.from, stepDays(pregnancy)[step] - gameDateDayNumber(term.from)) : "";
};

// What there is to know of it from the start, told to nobody before its day.
const TWINS = 1 / 30;
export const babiesOf = (pregnancy) => {
  const seed = seedOf(pregnancy);
  const life = pregnancy?.life;
  const count = life?.twins ? 2 : 1;
  if (list(life?.sexes).length === count) return life.sexes;
  return Array.from({ length: count }, (_, index) => (rollOf(seed, `child ${index}`) < 0.5 ? "girl" : "boy"));
};
export const areTwins = (pregnancy) => rollOf(seedOf(pregnancy), "twins") < TWINS;

// --- Her month ------------------------------------------------------------------------------------
// Where she is in it, by her name, the same in every game: its length, and the day it began on.
const FERTILE = [0.08, 0.12, 0.15, 0.22, 0.28, 0.2];
export const monthDay = (name, date) => {
  const day = gameDateDayNumber(date);
  if (day === null) return null;
  const who = line(name, 80).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const length = 26 + Math.floor(rollOf(who, "month") * 6);
  return { day: (((day + Math.floor(rollOf(who, "began") * length)) % length) + length) % length, length };
};
export const chanceOn = (name, date) => {
  const month = monthDay(name, date);
  return month ? FERTILE[month.day - (month.length - 14) + FERTILE.length - 1] || 0 : 0;
};

// --- The birth ------------------------------------------------------------------------------------
export const GIRLS = Object.freeze("Ada Alice Amelia Anna Beatrice Bella Charlotte Clara Daisy Eleanor Eliza Elsie Emily Esme Eva Evie Florence Freya Grace Hannah Hazel Imogen Iris Isla Ivy Jessica Lily Lola Lottie Maisie Margot Matilda Nancy Nora Olive Phoebe Poppy Rosa Rose Ruby Sadie Sophia Thea Violet Willow".split(" "));
export const BOYS = Object.freeze("Albert Alfie Archie Arthur Benjamin Caleb Charlie Daniel Edward Elliot Ethan Felix Finn Freddie George Harry Henry Hugo Isaac Jack Jacob James Jasper Joseph Joshua Jude Leo Louis Luca Max Noah Oliver Oscar Ralph Reuben Rory Samuel Sebastian Stanley Theo Thomas Toby Wilfred William".split(" "));
const fold = (value) => line(value, 120).toLowerCase();
const first = (name) => line(name, 80).split(" ")[0];
// A name she gives: the first of the list, from a place of its own, that nobody in `taken` has.
export const herName = (seed, sex, taken = []) => {
  const names = sex === "boy" ? BOYS : GIRLS;
  const had = new Set(list(taken).map((name) => fold(first(name))));
  const from = Math.floor(rollOf(seed, `name ${sex}`) * names.length);
  return Array.from(names, (_, index) => names[(from + index) % names.length]).find((name) => !had.has(fold(name))) || names[from];
};
export const surnameOf = (partner) => { const words = line(partner, 120).replace(/\s*\(.*\)\s*$/, "").split(" "); return words.length > 1 && /^\p{Lu}/u.test(words[0]) ? words.at(-1) : ""; };

// A pregnancy's children on the day they are born, as the household's records keep a child: one of a pregnancy that was never
// lived (from before this, or one the story ended first) is as it always was. `names`: everybody's already, for hers.
export const childrenOf = (pregnancy, { names = [] } = {}) => {
  const life = normalizeLife(pregnancy?.life);
  const kept = { mother: pregnancy.mother, born: dateOf(pregnancy.due), secret: pregnancy.kind === "secret", raisedBy: pregnancy.raisedBy, ...(pregnancy.affair ? { affair: pregnancy.affair } : {}) };
  if (!life) return [{ ...kept, name: "" }];
  const seed = seedOf(pregnancy);
  const them = kept.secret || life.does === "raises";
  const lives = them ? "them" : pregnancy.kind === "Bride" || life.lives === "you" ? "you" : "her";
  const { told: _told, twins: _twins, sexes: _sexes, want: _want, names: chosen, ...on } = life;
  const minutes = Math.floor(rollOf(seed, "hour") * 1440);
  const taken = [...names];
  const count = {};
  return babiesOf(pregnancy).map((sex, index, all) => {
    const twin = all.length > 1;
    const at = (minutes + index * (9 + Math.floor(rollOf(seed, "between") * 25))) % 1440;
    // (Between 6 lb and 9 lb or so; twins smaller.)
    const grams = Math.round((twin ? 2300 : 2850) + rollOf(seed, `grams ${index}`) * (twin ? 700 : 1300));
    count[sex] = (count[sex] || 0) + 1;
    const his = line(chosen?.[sex]?.[count[sex] - 1] || (index === 0 ? chosen?.any : ""), 60);
    // Where somebody else brings the child up, his name for it is one she may or may not take.
    const takes = !them || !his || rollOf(seed, "his name") < 0.6;
    const hers = them || chosen?.her === true || life.stance === "letgo";
    const name = his && takes ? his : hers ? herName(`${seed}|${index}`, sex, taken) : "";
    if (name) taken.push(name);
    const family = them ? surnameOf(kept.raisedBy) : "";
    return { ...kept, name: name && family && !name.includes(" ") ? `${name} ${family}` : name,
      life: { ...on, seed: `${seed}|${index}`, sex, ...(twin ? { twin: true } : {}), hour: `${String(Math.floor(at / 60)).padStart(2, "0")}:${String(at % 60).padStart(2, "0")}`, grams, lives, ...(them ? {} : { knows: "always" }) } };
  });
};
// The same for one the story had born itself, in its own words: only what he knew already, and nothing that could be
// other than it said.
export const lifeToChild = (pregnancy, index = 0) => {
  const life = normalizeLife(pregnancy?.life);
  const child = life && childrenOf(pregnancy)[index];
  if (!child) return {};
  const { hour: _hour, grams: _grams, sex, ...rest } = child.life;
  return { life: { ...rest, ...(list(life.sexes).length ? { sex } : {}) } };
};

// --- A child's days ---------------------------------------------------------------------------------
export const birthdayOf = (born, years) => addGameMonths(born, years * 12);
// The September after a birthday: a child goes to school in it.
export const septemberAfter = (born, years) => {
  const parts = parseGameDate(birthdayOf(born, years));
  if (!parts) return "";
  const same = `${parts.year < 0 ? "-" : ""}${String(Math.abs(parts.year)).padStart(4, "0")}-09-04`;
  return parts.month < 9 ? same : addGameMonths(same, 12);
};

// --- As the AI is told -----------------------------------------------------------------------------
// In no more words than before (docs/integration/expecting/README.md has the sizes).
export const saidSex = (sex, girl, boy, other) => (sex === "girl" ? girl : sex === "boy" ? boy : other);
// What he has been told he is having, in brackets: "(girl)", "(twins)", or "".
export const expectedText = (pregnancy) => (pregnancy?.life?.twins ? "(twins)" : list(pregnancy?.life?.sexes).length ? `(${pregnancy.life.sexes[0]})` : "");
// `make(more)`: a line, or several, with what is new or without it: with it only where that is no longer than without and `room`.
export const inRoom = (make, room) => {
  const size = (said) => (Array.isArray(said) ? said.join("") : said).length;
  const plain = make(false), more = make(true);
  return size(more) <= size(plain) + room ? more : plain;
};
