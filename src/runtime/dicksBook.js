/*! Open Historia — Dick's little black book: filing it, how he is doing, telling the AI © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The records are dicksBookRecords.js. Pure.
import { diffGameDays, isGameDate } from "./gameDates.js";
import { normalizeHousehold, togetherWith } from "./household.js";
import { pactStatusOf } from "./dicksBookRecords.js";
import { lineBody, taggedLine } from "./recordLine.js";
import { sceneGate } from "./sceneGate.js";

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 240) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 120).toLowerCase();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
// The voice whose book it is: the Bedroom's one that speaks in every reply. "" where there is none, and then no book.
export const bookOwner = (world) => list(world?.household?.bedroom?.voices).find((voice) => voice?.when === "always")?.name || "";

const TAGGED = taggedLine("LEDGER");
export const fileBookReply = (world, reply, { date = "" } = {}) => {
  if (!bookOwner(world)) return { world, changed: false, notes: [], reply: String(reply ?? "") };
  const original = normalizeHousehold(world.household);
  let household = original;
  const notes = [];
  const kept = [];
  for (const line of String(reply ?? "").split("\n")) {
    const match = line.match(TAGGED);
    const [head = "", ...parts] = match ? lineBody(match[1]).split("|") : [];
    const kind = oneLine(head, 40).toLowerCase().replace(/[*_`]/g, "").match(/\b(pact|nickname)s?\b/)?.[1];
    if (!kind) { kept.push(line); continue; }
    const f = Object.fromEntries(parts.map((part) => { const at = part.indexOf(":"); return at < 0 ? ["", ""] : [oneLine(part.slice(0, at), 30).toLowerCase(), oneLine(part.slice(at + 1)).replace(/^["“”*_]+|["“”*_]+$/g, "")]; }));
    if (!f.name) { kept.push(line); continue; }
    if (kind === "nickname") {
      if (household.dick.names.some((entry) => same(entry.name, f.name))) continue;
      household = { ...household, dick: { ...household.dick, names: [...household.dick.names, { name: f.name, why: f.why || f.for || "", date }] } };
      notes.push(`${bookOwner(world)} now calls himself ${f.name}`);
      continue;
    }
    if (!sceneGate(world, [f.name], { date }).ok) { notes.push(`${f.name}: no pact (her age is not known to be 18 or over)`); continue; }
    const was = household.dick.pacts.find((entry) => same(entry.name, f.name));
    const next = { ...(was || { name: f.name }), nick: f.nick || f.nickname || was?.nick, gives: f.gives || was?.gives, gets: f.gets || was?.gets, said: f.said || was?.said, status: pactStatusOf(f.status) || was?.status || "talking", date: date || was?.date };
    if (was && Object.keys(next).every((key) => next[key] === was[key])) continue;
    household = { ...household, dick: { ...household.dick, pacts: [...household.dick.pacts.filter((entry) => entry !== was), next] } };
    notes.push(`Pact with ${f.name}'s: ${next.status}`);
  }
  return notes.length || kept.length !== String(reply ?? "").split("\n").length
    ? { world: household !== original ? { ...world, household: normalizeHousehold(household) } : world, changed: household !== original, notes, reply: kept.join("\n").replace(/\n{3,}/g, "\n\n").trim() }
    : { world, changed: false, notes: [], reply: String(reply ?? "") };
};

// --- How he is doing --------------------------------------------------------------------------------
const MOODS = [
  [0, "Smug", ["HE IS RISEN. And now he is resting.", "Don't talk to me. I'm basking.", "Frame the sheets."]],
  [2, "Ready", ["I've had my nap. WHO'S NEXT?", "Two days is a long time in my line of work."]],
  [5, "Whining", ["Five days. I COUNTED. On my one eye.", "Remember women? I remember women."]],
  [10, "Unbearable", ["I stood up in that meeting and you TUCKED me away. Judas.", "I'm this close to proposing to the hoover."]],
  [21, "In mourning", ["Bury me with full honours. And a brass band.", "Tell them I was magnificent. Tell them I was HUNGRY."]],
];
const UNOPENED = ["Factory sealed. Never opened. A TRAGEDY.", "All this, and nobody has SEEN it. There should be a plaque."];
const seedOf = (text) => [...String(text ?? "")].reduce((sum, letter) => (Math.imul(sum, 31) + letter.codePointAt(0)) >>> 0, 7);
// { word, says, days }: from the last night he had.
export const moodOf = (household, date) => {
  const last = normalizeHousehold(household).log.rows.map((row) => row.lastNight).filter(isGameDate).sort().at(-1) || "";
  if (!last || !isGameDate(date)) return { word: "Unopened", says: UNOPENED[seedOf(date) % UNOPENED.length], days: null };
  const days = Math.max(0, diffGameDays(last, date));
  const [, word, lines] = MOODS.filter(([from]) => days >= from).at(-1);
  return { word, says: lines[seedOf(date) % lines.length], days };
};
// The titles he has earned, from the log alone: [{ title, why, got }], the next one last and not got.
const TITLES = [[1, "Open for Business", "his first woman"], [3, "Hat-Trick Hero", "three women"], [5, "High Five", "five women"], [10, "Double Figures", "ten women"], [20, "The People's Champion", "twenty women"], [35, "Father of the Nation", "thirty-five women"], [50, "His Majesty", "fifty women"], [100, "The Second Coming", "a hundred women"]];
export const titlesOf = (household) => {
  const women = normalizeHousehold(household).log.rows.filter((row) => row.times > 0).length;
  const got = TITLES.filter(([from]) => women >= from).map(([, title, why]) => ({ title, why, got: true }));
  const next = TITLES.find(([from]) => women < from);
  return next ? [...got, { title: next[1], why: next[2], got: false }] : got;
};
// What he has to boast of: { women, nights, most: {name, count}, regular: {name, nights}, loves: how many love his size }.
export const boastsOf = (household) => {
  const h = normalizeHousehold(household);
  const rows = h.log.rows.filter((row) => row.times > 0);
  const regular = rows.map((row) => ({ name: row.name, nights: togetherWith(h, row.name)?.nights || 0 })).sort((a, b) => b.nights - a.nights)[0] || null;
  const acts = h.log.columns.filter((column) => column !== "orgasm").map((column) => ({ name: column, count: rows.reduce((sum, row) => sum + (row.counts[column] || 0), 0) })).sort((a, b) => b.count - a.count);
  return { women: rows.length, times: rows.reduce((sum, row) => sum + row.times, 0), orgasms: rows.reduce((sum, row) => sum + (row.counts.orgasm || 0), 0), most: acts[0]?.count ? acts[0] : null, regular, loves: h.profiles.filter((profile) => profile.size === "loves").length };
};

// --- What the AI is told ----------------------------------------------------------------------------
const pactSaid = (pact) => `${pact.name}${pact.nick ? `, whose he calls "${pact.nick}"` : ""}: ${pact.status === "deal" ? "a deal" : pact.status}${pact.gives ? `; she gives ${pact.gives}` : ""}${pact.gets ? `; she gets ${pact.gets}` : ""}`;
// i18n-ignore: the model's instructions, never shown.
export const bookBlock = (world) => {
  const him = bookOwner(world);
  if (!him) return "";
  const { pacts, names } = normalizeHousehold(world.household).dick;
  return [
    `[${him}'s Little Black Book]`,
    `When ${him} talks to a woman's pussy from afar, the two of them may strike a secret bargain: absurd, crude and funny, never money or harm (three encores for a warm-up with his tongue; first refusal on Sundays). File it: [LEDGER] pact | name: <her full name> | nick: <what ${him} calls it> | gives: <what it promises him> | gets: <what it wants back> | status: talking, deal, paid or hung up | said: <its best line>. She knows nothing of it and it decides nothing for her: it is a running joke between ${him}, it and him. A new name ${him} gives himself: [LEDGER] nickname | name: <it> | why: <for what>.`,
    pacts.length ? `Pacts so far: ${pacts.slice(-12).map(pactSaid).join(". ")}.` : "",
    names.length ? `He has called himself: ${names.slice(-6).map((entry) => entry.name).join(", ")}.` : "",
  ].filter(Boolean).join("\n");
};
// For a scene with any of them. i18n-ignore: the model's instructions, never shown.
export const pactsTonight = (world, names) => {
  const him = bookOwner(world);
  if (!him) return "";
  const open = normalizeHousehold(world?.household).dick.pacts.filter((pact) => pact.status === "deal" && list(names).some((name) => same(name, pact.name)));
  return open.length ? `${him} and it have a secret bargain, which they bring up between themselves when the moment comes, and gloat or haggle over; she knows nothing of it and still decides everything: ${open.map(pactSaid).join(". ")}. When it has been honoured, kept has the line: pact | name: <her> | status: paid.` : "";
};
