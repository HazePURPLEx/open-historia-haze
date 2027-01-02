/*! Open Historia — the posts in space, who holds each, and what they may do © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every world his people live on has a post, every star and every sector (a region of the galaxy) one over those. Whoever holds the nearest post to a place
// governs it, and does there what its switch says: MODES. A switch, a goal or a limit that is set nowhere on a world is the star's, and then the sector's.
//
// `age.posts`: { <a world's key, "s:<star>" or "r<region>">: { run, since, who, loyal, mode, goal, spend, spent, more, may, green } }
//   run     an id in his circle, "robots" (an AI), "local:…" (one of those who live there) or nothing   who   a local: { name, good, keen, born }
//   seen, gift   whoever governs a sector: the day he last did something for them, and of his last present
//   loyal   0 to 100, for a person              mode, goal   MODES, GOALS            spend   thousandths of a credit a month, at the most    spent   of it, this month
//   guard   the fleet that is theirs, against pirates (governors.js)
//   more    how many new colonies they may still start    may   the dearest thing he has said yes to    green   he has said they may make it green
//   works   on a star or a sector: they begin great works by themselves (works.js)
//
// Only the record and what is read off it. Who may hold one and what they do is governors.js. Every size is dials.js GOVERNOR_DIALS. Nothing is told to the AI. Pure.
import { isGameDate } from "../../gameDates.js";
import { governs, wantsToRise } from "../../nature/asked.js";
import { GOVERNOR_DIALS as DIALS } from "./dials.js";
import { LINES } from "./lines.js";
import { nameBy, tidyName, namesIn } from "./named.js";
import { personOf } from "./people.js";
import { ageOf, withAgeOn } from "./record.js";
import { regionOfStar, starOf } from "./stars.js";
import { pickOf } from "./waits.js";

export const MODES = Object.freeze([
  { key: "hand", name: "By hand", says: "Nothing is done unless you do it." },
  { key: "help", name: "Help me", says: "They do the small things, and ask you before anything big." },
  { key: "auto", name: "Automatic", says: "They do it all, within the limits you set." },
].map(Object.freeze));
// `finds`: which of two finds they have dug first (choices.js).
// `likes`: the districts they build more of. `calling`: what they say a town is for.
export const GOALS = Object.freeze([
  { key: "", name: "What it needs most", likes: [], calling: "" },
  { key: "people", name: "More people", finds: "room", likes: ["homes", "farm", "park"], calling: "farm" },
  { key: "building", name: "More metal", finds: "money", likes: ["mine"], calling: "factory" },
  { key: "ships", name: "More fuel", finds: "money", likes: ["water"], calling: "trade" },
  { key: "money", name: "More money", finds: "money", likes: ["works", "port"], calling: "factory" },
  { key: "research", name: "Quicker research", finds: "mind", likes: ["lab"], calling: "science" },
  { key: "guard", name: "Safer worlds", finds: "room", likes: ["garrison", "shipyard"], calling: "fortress" },
].map(Object.freeze));
export const goalOf = (key) => GOALS.find((one) => one.key === key) || GOALS[0];
// What a person can be good at: any of the lines, or money.
export const skillsOf = () => [...LINES.map(({ key, name }) => ({ key, name })), { key: "money", name: "Money" }];

// --- Which post -------------------------------------------------------------------------------------------------------------------------------------------
export const starPost = (star) => `s:${star || "sun"}`, sectorPost = (n) => `r${n}`;
export const rankOf = (key) => (/^r\d+$/.test(key) ? "sector" : key.startsWith("s:") ? "star" : "world");
export const chainOf = (place) => { const star = starOf(place) || "sun"; return [place, starPost(star), sectorPost(regionOfStar(star))]; };
// The posts right over one: a world's star, a star's sector.
export const overIt = (key) => (rankOf(key) === "world" ? chainOf(key)[1] : rankOf(key) === "star" ? sectorPost(regionOfStar(key.slice(2))) : "");

// --- As it is kept ------------------------------------------------------------------------------------------------------------------------------------------
const whole = (value, most = Infinity) => { const n = Math.floor(Number(value)); return Number.isFinite(n) ? Math.max(0, Math.min(most, n)) : null; };
const read = new WeakMap(), NONE = Object.freeze({});
const rowOf = (raw) => {
  if (!raw || typeof raw !== "object") return NONE;
  if (read.has(raw)) return read.get(raw);
  const run = String(raw.run ?? "").trim(), local = run.startsWith("local:"), who = local && raw.who?.name ? raw.who : null, kept = {}, held = run && (!local || who);
  if (held) { kept.run = run; kept.since = isGameDate(raw.since) ? raw.since : "2016-01-01"; if (who) kept.who = who; if (run !== "robots") kept.loyal = Math.max(0, Math.min(100, Number(raw.loyal ?? 50) || 0)); }
  if (MODES.some(({ key }) => key === raw.mode)) kept.mode = raw.mode; if (raw.goal !== undefined && GOALS.some(({ key }) => key === raw.goal)) kept.goal = raw.goal;
  for (const key of ["spend", "spent", "more", "may"]) { const n = raw[key] === undefined || raw[key] === null ? null : whole(raw[key]); if (n !== null) kept[key] = n; }
  if (typeof raw.guard === "string" && raw.guard) kept.guard = raw.guard;
  for (const key of ["seen", "gift"]) if (held && run !== "robots" && isGameDate(raw[key])) kept[key] = raw[key];
  if (raw.green) kept.green = 1; if (raw.works) kept.works = 1;
  read.set(raw, kept); return kept;
};
export const postOf = (world, key) => rowOf(ageOf(world).posts[key]);
export const postsOf = (world) => Object.entries(ageOf(world).posts).map(([key, raw]) => ({ key, ...rowOf(raw) }));
// `change(row)` gives the parts that are different; one that is null is taken away.
// (`changes`: the same for several, a post → its parts.)
export const withPosts = (world, changes, date = "") => withAgeOn(world, date, ({ posts }) => {
  const next = { ...posts };
  for (const [key, change] of Object.entries(changes)) { const row = Object.fromEntries(Object.entries({ ...rowOf(posts[key]), ...change }).filter(([, value]) => value !== null && value !== undefined)); if (Object.keys(row).length) next[key] = row; else delete next[key]; }
  return { posts: next };
});
/** Since when somebody has had nothing of him in a post: no visit, present or yes, and no new post. */
export const quietSince = ({ since = "", seen = "" }) => (seen > since ? seen : since);
export const withPost = (world, key, change, date) => withPosts(world, { [key]: change(postOf(world, key)) }, date);

/** Somebody of named.js without a post or a fleet of theirs any more: what a post had of their loyalty goes with them. (`not`: what they are being given.) */
const EMPTY_SEAT = Object.freeze({ run: null, since: null, who: null, loyal: null, seen: null, gift: null });
export const withFreed = (world, id, date, not = "") => {
  if (!nameBy(world, id)) return world;
  const { posts, fleets } = ageOf(world), key = Object.keys(posts).find((one) => posts[one]?.run === id && one !== not), leads = fleets.some((one) => one.lead === id && one.id !== not); let next = world;
  if (key) { const { loyal } = postOf(world, key); next = withPosts(next, { [key]: EMPTY_SEAT }, date); if (loyal !== undefined) next = withAgeOn(next, date, (age) => ({ names: namesIn(age).map((one) => tidyName(one.id === id ? { ...one, loyal } : one)) })); }
  return leads ? withAgeOn(next, date, (age) => ({ fleets: age.fleets.map((one) => { if (one.lead !== id || one.id === not) return one; const { lead: _lead, ...rest } = one; return rest; }) })) : next;
};

// --- Who holds one -------------------------------------------------------------------------------------------------------------------------------------------
// What somebody he knows is like up there: worked out from who they are, so the same each time, and kept nowhere.
// (Somebody he has marked as wanting nothing for themselves, as his own Advisor's intelligence is, never wants to rise and is wholly his.)
export const wantsNothing = (world, id) => Boolean(personOf(world, id)?.noWants);
export const giftsOfPerson = (world, id) => { const skills = skillsOf(), named = nameBy(world, id); const rises = (was) => !wantsNothing(world, id) && wantsToRise(world, { id: named?.circle || id, name: named?.name || personOf(world, id)?.name }, was); if (named?.governs) return { good: named.governs, keen: rises(named.keen) }; return { good: skills[pickOf(`good ${id}`, skills.length)].key, keen: rises(pickOf(`keen ${id}`, 3) === 0) }; };
const holding = (world, key, row) => (row.run === "robots" ? { key, run: row.run, ai: true, name: "", good: "", keen: false, loyal: 100, since: row.since } : row.run ? { key, run: row.run, ai: false, name: row.who?.name || personOf(world, row.run)?.name || "", ...(row.who ? { good: row.who.good, keen: wantsToRise(world, { name: row.who.name }, row.who.keen) } : giftsOfPerson(world, row.run)), loyal: !row.who && wantsNothing(world, row.run) ? 100 : row.loyal, since: row.since } : null);
export const holderOfPost = (world, key) => holding(world, key, postOf(world, key));
// (Asked for every colony of every month: kept for as long as no post changes.)
const kept = new WeakMap(), bookOf = (world) => { const { posts } = ageOf(world); if (!kept.has(posts)) kept.set(posts, new Map()); return kept.get(posts); };
// Whoever governs a place: { key, run, ai, name, good, keen, loyal, since }, or null where every post over it is empty.
export const governorAt = (world, place) => {
  const { posts } = ageOf(world), book = bookOf(world); if (book.has(place)) { const at = book.get(place); return at ? holderOfPost(world, at) : null; }
  const at = chainOf(place).find((key) => rowOf(posts[key]).run) || ""; book.set(place, at); return at ? holderOfPost(world, at) : null;
};
// How a place is run: { mode, goal, spend, more, may, at: { mode, goal, spend, more } }, `at` being the post each is set on. By hand where nobody governs it.
const rules = new WeakMap();
export const ruleAt = (world, place) => {
  const { posts } = ageOf(world); if (!rules.has(posts)) rules.set(posts, new Map()); const book = rules.get(posts); if (book.has(place)) return book.get(place);
  const chain = chainOf(place), of = (part) => chain.find((key) => rowOf(posts[key])[part] !== undefined) || "", at = { mode: of("mode"), goal: of("goal"), spend: of("spend"), more: of("more") }, told = (part, none) => (at[part] ? rowOf(posts[at[part]])[part] : none);
  const run = chain.some((key) => rowOf(posts[key]).run), made = { run, mode: run ? told("mode", "help") : "hand", goal: told("goal", ""), spend: told("spend", null), more: told("more", null), may: rowOf(posts[place]).may || 0, green: Boolean(rowOf(posts[place]).green), at };
  book.set(place, made); return made;
};
/** The same as a name to be read: "Mia Reed", "your robots", or "" where nobody does. */
export const governorSaid = (world, place) => saidOf(governorAt(world, place));
export const postSaid = (world, key) => saidOf(holderOfPost(world, key));
const saidOf = (one) => (one?.ai ? "your robots" : one?.name || "");
// (By the record alone, for the count of what waits: waits.js.)
export const governedIn = (age, place) => chainOf(place).some((key) => rowOf(age.posts?.[key]).run);
// What whoever governs a place makes of it: how much more of a line, or of money; how much more power, and how many fewer children, with an AI.
// (Those two go by the posts alone, so they are read once for as long as no post changes.)
const leads = new WeakMap();
// (And by what whoever governs it is like, which can be set by hand: what of the records that is read from.)
const likes = new WeakMap();
/** What the sums of what a governor makes of a place go by, besides the posts: the same object for as long as nobody is another. */
export const likeSaid = (world) => { const { nature } = world || {}; if (!nature) return null; const by = [world.circle, world.household, world.character, world.builtInRules], had = likes.get(nature); if (had && by.every((one, at) => one === had[at])) return had; likes.set(nature, by); return by; };
const leadAt = (world, place) => { const { posts } = ageOf(world); if (!leads.has(posts)) leads.set(posts, new Map()); const book = leads.get(posts); if (!book.has(place)) { const one = governorAt(world, place); book.set(place, { ai: Boolean(one?.ai), good: one && !one.ai ? one.good : "" }); } return book.get(place); };
export const ledBy = (world, place, what) => (what && leadAt(world, place).good === what ? 1 + DIALS.good / 100 : 1) * (world?.nature && (what === "money" || what === "mind") ? byNature(world, place, what) : 1);
const made = new WeakMap();
const byNature = (world, place, what) => {
  const by = likeSaid(world), { posts } = ageOf(world); let book = made.get(by); if (!book || book.posts !== posts) made.set(by, book = { posts, of: new Map() });
  const key = `${what} ${place}`; if (!book.of.has(key)) { const one = governorAt(world, place); book.of.set(key, one && !one.ai ? governs(world, { id: one.run, name: one.name }, what) : 1); } return book.of.get(key);
};
export const aiAt = (world, place) => leadAt(world, place).ai;
