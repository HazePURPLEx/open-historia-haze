/*! Open Historia — the household's records © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A player's private records, kept by the game rather than by a chat: who is in the household (the roster), the
// pregnancies and children (the bloodline), a dated chronicle of the private life, and the lovers with a log of nights
// (a player, 2026-12-07: "create me systems that can handle the whole Scarlet/Velvet roles"). Two characters of the
// scenario, reached through their diplomacy channels, keep them: the records' keeper (Velvet by default) the roster,
// bloodline and chronicle, the log's keeper (Scarlet) the lovers and the log. Before this they kept them in their own
// replies, reprinting the whole record every time, and a long thread compacted into a summary lost names and counts.
//
// Now the records live in the world (world.household). The keepers are shown them with every message and write a
// change as a [HOUSEHOLD] line (householdLines below), which the game files and takes out of the reply; the Advisor
// does the same, and its night and household reports ([FOR SCARLET], [NIGHT REPORT], [FOR VELVET]) are filed as they
// are written (fileReports). A pregnancy whose due date a time skip passes is born (birthsDue), and what is due soon
// is told (dueSoon). The chats with the private channels are kept out of every other reading, the time skip's
// included (isPrivateChannelChat), and the scenario's Brides and Children stats follow the records (statCounts).
//
// What a night counts is the scenario's own: the log's columns are whatever the reports count, added as they first
// appear. Pure, and runs in bare node.

import { keptOf, mostOf, noneTooMany } from "./rules/numbers.js";
import { parseAmount, scoreSaid, sumEvery, sumPer } from "./amounts.js";
import { keepLive } from "./keepLive.js";
import { ageNumber, ageOn, statedAges } from "./ages.js";
import { personalRecords, appearanceRecords, careFields, routineProgress } from "./personalRecords.js";
import { normalizeBets } from "./sizeBets.js";
import { devotionOf, devotionWord } from "./devotion.js";
import { normalizeDick } from "./dicksBookRecords.js";
import { normalizeBests } from "./sexRecords.js";
import { MIRROR_FORMS, normalizeMirrors } from "./mirrorsRecords.js";
import { normalizeFollowers, withStart } from "./regions/his/faith.js";
import { normalizeForms } from "./threeFormsRecords.js";
import { lineBody, taggedLine } from "./recordLine.js";
import { addGameDays, addGameMonths, diffGameDays, isGameDate, normalizeGameDate, parseGameDate, shiftGameYear } from "./gameDates.js";
import { THROAT, bandsOf, bedroomBlock, countsByLabel, keepsBedroom, normalizeBedroom } from "./bedroom.js";
import { EXPERIENCE, SIZE_TASTE } from "./sceneEase.js";
import { BEGINS, NIGHT_CAME, OWN_LINES, childrenOf, expectedText, inRoom, lifeFields, lifeToChild, normalizeLife, saidSex } from "./expectingRecords.js";
import { childsOwn, partnerNow, relativesOf } from "./family/records.js";
import { scheduleOf as everySaid } from "./paySchedule.js";
import { saidWhen } from "./saidDay.js";
import { personStatRow, personStatValue, withPersonStat } from "./person.js";

// The mark on a night a time skip's story logged (skipNights.js), kept where a standing arrangement's id is.
export const FROM_SKIP = "skip";
export const HOUSEHOLD_MOST = Object.freeze({ get brides() { return keptOf("m-wives"); }, get girlfriends() { return keptOf("m-girlfriends"); }, pregnancies: 100, get children() { return keptOf("m-children"); }, get family() { return keptOf("m-family"); }, chronicle: 600, get lovers() { return keptOf("m-lovers"); }, nights: 2000, columns: 16, order: 400, contacts: 600, arrangements: 60, profiles: 600, get cults() { return keptOf("m-groups"); } });
const COUNTED = Object.freeze({ brides: "m-wives", girlfriends: "m-girlfriends", lovers: "m-lovers", children: "m-children", family: "m-family", cults: "m-groups" });
export const PREGNANCY_KINDS = Object.freeze(["Bride", "lover", "secret"]);
export const DEFAULT_HOUSEHOLD_SETTINGS = Object.freeze({
  recordsKeeper: "Velvet",
  logKeeper: "Scarlet",
  privateChannels: Object.freeze(["Velvet", "Scarlet", "The Order of the Rose"]),
  bridesStat: "brides",
  childrenStat: "children",
  // How many different women he has slept with, where the scenario keeps a stat of it ("Partners", Fate): every woman
  // of his log and his lovers, counted by the game from the night reports, so the Advisor never writes the number.
  partnersStat: "",
  pregnancyDays: 280,
  reminderDays: 7,
  // "on": after a time skip the records' keeper writes to him of births, what is coming up and who has gone quiet;
  // "off": no letters ("this keeper thing is wack", HazePURPLEx, 2026-12-12: Fate's JAX as a tool, not a secretary).
  keeperLetters: "on",
  // "Eager 0, Confident 11, Skilled 41": the log's tiers by times, as the scenario names them.
  tiers: "",
  // What the tiers count: "times" (every time in every night, as a night's report counts them), "nights" (each
  // night once, a group night once: Fate's stamina stages go by encounters, "Virgin Phase 1-3, Awakening 4-10"), or
  // "scenes" (the nights played as a scene, never a standing arrangement's: "count only played scenes", HazePURPLEx,
  // 2026-12-11, as arranged nights at every time skip raced him through the stages).
  tiersBy: "times",
  // What a played scene with a woman he has had one with before counts towards the stages (1: as much as a new one).
  // "Should go up slower with same partner and with unique partners faster" (HazePURPLEx, 2026-12-15): Fate's is ½.
  samePartner: 1,
  // The order the household keeps its own list of (the scenario's Order of the Rose): its channel, who leads it, and
  // its ranks from the lowest.
  orderName: "The Order of the Rose",
  orderHead: "Velvet",
  orderRanks: "Bud, Bloom, Rose",
});

const text = (value, most = 300) => String(value ?? "").replace(/\r/g, "").replace(/[ \t]{2,}|\t/g, " ").trim().slice(0, most).trim();
const oneLine = (value, most = 300) => text(value, most).replace(/\s*\n\s*/g, " ");
// Cut at a clause or a word, never mid-word (a contact's status "…Tuesdays at he", the Oxford game, 2026-12-14).
const fitOneLine = (value, most) => {
  const whole = text(value, 4000).replace(/\s*\n\s*/g, " ");
  if (whole.length <= most) return whole;
  const cut = whole.slice(0, most + 1);
  const clause = Math.max(cut.lastIndexOf("; "), cut.lastIndexOf(", "), cut.lastIndexOf(". "));
  const at = clause >= most / 3 ? clause : cut.lastIndexOf(" ");
  return (at > 0 ? cut.slice(0, at) : whole.slice(0, most)).replace(/[\s,;:–—-]+$/, "");
};
// Accents are dropped too: "Zoë Laurent" is "Zoe Laurent" (review, 2026-12-10). Short names are remembered once folded,
// as every person is folded many times over in one reading of the records.
const FOLDED = new Map();
export const foldName = (value) => {
  const raw = String(value ?? "");
  const known = raw.length <= 200 ? FOLDED.get(raw) : undefined;
  if (known !== undefined) return known;
  const folded = oneLine(raw, 120).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  if (raw.length <= 200) {
    if (FOLDED.size > 20000) FOLDED.clear();
    FOLDED.set(raw, folded);
  }
  return folded;
};
const count = (value) => (Number.isFinite(Number(value)) && Number(value) > 0 ? Math.min(1e6, Math.trunc(Number(value))) : 0);
const yes = (value) => /^(y|yes|true|1|secret)$/i.test(oneLine(value, 10));
const dateOf = (value) => { const said = oneLine(value, 20); return isGameDate(said) ? normalizeGameDate(said) : ""; };
const list = (value) => (Array.isArray(value) ? value : []);
const idOf = (prefix, taken, seed) => {
  let index = 1;
  const base = `${prefix}-${String(seed).replace(/[^a-z0-9-]+/gi, "").slice(0, 24) || "x"}`;
  let id = base;
  while (taken.has(id)) id = `${base}-${(index += 1)}`;
  taken.add(id);
  return id;
};

// --- Dates as the reports write them ----------------------------------------------------
//
// "2016-03-03", "3 March 2016", "Friday 1 January 2016", "March 3, 2016", "3 Mar" (the year from `ref`, the next
// such day on or after it). "" when it is none of those.
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
export const monthOf = (word) => {
  const w = String(word || "").toLowerCase().replace(/\./g, "");
  if (w.length < 3) return 0;
  const index = MONTHS.findIndex((month) => month.startsWith(w));
  return index + 1;
};
const iso = (year, month, day) => `${year < 0 ? "-" : ""}${String(Math.abs(year)).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
// `direction`: where a date without its year falls from `ref`: "future" (the next such day on or after it: a due date)
// or "past" (the latest on or before it: the day of a report, a night or a chronicle line; "Thursday 31 December"
// filed on 2 January 2016 is 2015-12-31, review, 2026-12-10). A date after "due" is the one meant ("conceived 4 Jan,
// due 1 Oct").
export const parseLooseDate = (value, ref = "", { direction = "future" } = {}) => {
  const raw = oneLine(value, 80);
  if (!raw) return "";
  const dueAt = raw.search(/\bdue\b/i);
  if (dueAt > 0) {
    const due = parseLooseDate(raw.slice(dueAt), ref, { direction: "future" });
    if (due) return due;
  }
  const exact = raw.match(/-?\d{4}-\d{2}-\d{2}/);
  if (exact && isGameDate(exact[0])) return normalizeGameDate(exact[0]);
  const refParts = parseGameDate(ref);
  const tryMake = (year, month, day) => {
    const made = iso(year, month, day);
    return isGameDate(made) ? normalizeGameDate(made) : "";
  };
  // The first "3 March" or "March 3" whose word is a month ("21:00, 3 times, 5 Jan" is 5 January).
  let day; let month; let year;
  for (const found of raw.matchAll(/(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?([A-Za-z]{3,9})\.?,?\s*(\d{4})?/g)) {
    if (monthOf(found[2])) { [day, month, year] = [Number(found[1]), monthOf(found[2]), found[3] ? Number(found[3]) : null]; break; }
  }
  if (!month) {
    for (const found of raw.matchAll(/([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b,?\s*(\d{4})?/g)) {
      if (monthOf(found[1])) { [day, month, year] = [Number(found[2]), monthOf(found[1]), found[3] ? Number(found[3]) : null]; break; }
    }
  }
  if (!month) return "";
  if (year) return tryMake(year, month, day);
  if (!refParts) return "";
  const same = tryMake(refParts.year, month, day);
  if (direction === "past") return same && diffGameDays(same, ref) >= 0 ? same : tryMake(shiftGameYear(refParts.year, -1), month, day);
  return same && diffGameDays(ref, same) >= 0 ? same : tryMake(shiftGameYear(refParts.year, 1), month, day);
};
const pastDate = (value, ref) => parseLooseDate(value, ref, { direction: "past" });

// --- The records ------------------------------------------------------------------------

// One of his records whose card says she has died (withPartings below): marked on the record itself, as nothing here sees the cards.
const diedOn = (raw) => (raw?.died === true ? { died: true } : {});
const living = (record) => !record.died;
const normalizeBride = (raw) => {
  const name = oneLine(raw?.name, 80);
  if (!name) return null;
  return { id: oneLine(raw.id, 60), name, age: oneLine(raw.age, 10), job: oneLine(raw.job, 120), looks: oneLine(raw.looks, 200), since: dateOf(raw.since), rank: oneLine(raw.rank, 30), notes: oneLine(raw.notes, 300), ...diedOn(raw) };
};
// A girlfriend: a woman he is with, not (yet) wed ("in the other tab with brides can you also add girlfriends",
// HazePURPLEx, 2026-12-10). On the Roster beside the Brides; she leaves it the day she becomes his Bride.
// A secret one ("is there a system atm to be in a relationship without it being public", HazePURPLEx, 2026-12-16): who
// it is kept from (`deceiving`: everyone, or names), how it is kept quiet (`cover`), how near it is to coming out
// (`suspicion`, 0 to 100), and the day it came out and to whom (`foundOut`, `foundBy`). Never public until it does.
const normalizeGirlfriend = (raw) => {
  const name = oneLine(raw?.name, 80);
  if (!name) return null;
  const secret = raw.secret === true || (typeof raw.secret === "string" && yes(raw.secret));
  const suspicion = Math.round(Number(raw.suspicion));
  return {
    id: oneLine(raw.id, 60), name, age: oneLine(raw.age, 10), job: oneLine(raw.job, 120), looks: oneLine(raw.looks, 200), since: dateOf(raw.since), notes: oneLine(raw.notes, 300),
    ...(secret ? {
      secret: true,
      ...(oneLine(raw.deceiving, 200) ? { deceiving: oneLine(raw.deceiving, 200) } : {}),
      ...(oneLine(raw.cover, 200) ? { cover: oneLine(raw.cover, 200) } : {}),
      ...(Number.isFinite(suspicion) && suspicion > 0 ? { suspicion: Math.min(100, suspicion) } : {}),
    } : {}),
    ...(dateOf(raw.foundOut) ? { foundOut: dateOf(raw.foundOut), ...(oneLine(raw.foundBy, 200) ? { foundBy: oneLine(raw.foundBy, 200) } : {}) } : {}),
    ...diedOn(raw),
  };
};
// An affair, kept on her lover record ("an in-depth system instead of just cheated", HazePURPLEx, 2026-12-12): how it
// stands (`status`, with every change dated in `stages`), which of his voices it answers to (the Warlord's appetite,
// the Architect's leverage, the Paragon's heart), her partner (`cheatingOn`, his name; `partnerRole`, who he is;
// `tie`, what she and he are to each other; `partnerKnows`), which of his own women he keeps it from (`deceiving`), where they meet and how they keep it quiet,
// what she gives him (`allowance` every `allowanceEvery`, into his Fortune or `allowanceTo` one of his identities),
// and, for the Architect's Shadow Ledger, what her family reaches (`reach`) and where it stands (`standing`).
export const AFFAIR_STATUSES = Object.freeze(["ongoing", "paused", "ended", "found out"]);
export const AFFAIR_VOICES = Object.freeze(["warlord", "architect", "paragon"]);
export const PARTNER_KNOWS = Object.freeze(["nothing", "suspects", "knows"]);
// What she and her partner are: who he is (`partnerRole`) is free text, so what a night goes by (sceneNight.js) has a field of its own, his to change on
// her page. Not said is dating; one with no partner has none.
export const PARTNER_TIES = Object.freeze(["dating", "engaged", "married"]);
export const partnerTieOf = (lover) => (lover?.cheatingOn ? (PARTNER_TIES.includes(lover.tie) ? lover.tie : "dating") : "");
export const REACHES = Object.freeze(["money", "politics", "police", "media", "business", "crime"]);
export const ALLOWANCE_EVERY = Object.freeze(["week", "month", "year"]);
export const affairStatusOf = (value) => {
  const said = oneLine(value, 30).toLowerCase();
  if (!said) return "";
  if (AFFAIR_STATUSES.includes(said)) return said;
  if (/^(found|caught|discovered|exposed|busted|outed)/.test(said)) return "found out";
  if (/^(ended|over|finished|done|broken off|broke off|stopped|cut off)/.test(said)) return "ended";
  if (/^(paused|on hold|on a break|break|cooling|quiet)/.test(said)) return "paused";
  if (/^(ongoing|on|active|going|continuing|resumed|back on|seeing)/.test(said)) return "ongoing";
  return "";
};
const choiceOf = (value, choices) => {
  const said = oneLine(value, 30).toLowerCase();
  return choices.find((choice) => choice === said) || choices.find((choice) => said && said.startsWith(choice)) || "";
};
const partnerKnowsOf = (value) => {
  const said = oneLine(value, 30).toLowerCase();
  if (/^(know|knows|aware|found out|yes)/.test(said)) return "knows";
  if (/^(suspect|wonder|doubt|uneasy|maybe)/.test(said)) return "suspects";
  return said ? "nothing" : "";
};
const reachOf = (value) => [...new Set((Array.isArray(value) ? value : String(value ?? "").split(/[,;/&+]|\band\b/i))
  .map((part) => oneLine(part, 30).toLowerCase())
  .map((part) => REACHES.find((reach) => part.startsWith(reach)) || (/^(finance|bank|wealth|cash)/.test(part) ? "money" : /^(govern|state|council|parliament|minist)/.test(part) ? "politics" : /^(press|news|tv|journal)/.test(part) ? "media" : /^(underworld|gang|mob)/.test(part) ? "crime" : /^(corporat|industry|firm|company)/.test(part) ? "business" : ""))
  .filter(Boolean))];
const normalizeStage = (raw) => {
  const status = affairStatusOf(raw?.status);
  return status ? { date: dateOf(raw.date), status, why: oneLine(raw.why, 200) } : null;
};
const normalizeLover = (raw) => {
  const name = oneLine(raw?.name, 80);
  if (!name) return null;
  // (Said with its time, "£2,000 a month", or "£24,000 a year" a month: amounts.js.)
  const timed = sumEvery(raw.allowance), allowanceEvery = choiceOf(raw.allowanceEvery, ALLOWANCE_EVERY) || (timed?.count === 1 && choiceOf(timed.every, ALLOWANCE_EVERY)) || "month";
  const allowed = timed ? sumPer(raw.allowance, { every: allowanceEvery }) : parseAmount(raw.allowance);
  const allowance = Math.max(0, Math.round((Number.isFinite(allowed) ? allowed : Number(String(raw.allowance ?? "").replace(/[^\d.]/g, "")) || 0) * 100) / 100);
  const reach = reachOf(raw.reach);
  return {
    id: oneLine(raw.id, 60), name, met: oneLine(raw.met, 120), firstNight: dateOf(raw.firstNight), cheatingOn: oneLine(raw.cheatingOn, 120), bride: raw.bride === true, rank: oneLine(raw.rank, 30), notes: oneLine(raw.notes, 300),
    ...diedOn(raw),
    status: affairStatusOf(raw.status) || "ongoing",
    stages: list(raw.stages).map(normalizeStage).filter(Boolean).slice(-40),
    voice: choiceOf(raw.voice, AFFAIR_VOICES),
    partnerRole: oneLine(raw.partnerRole, 160),
    ...(oneLine(raw.cheatingOn, 120) && choiceOf(raw.tie, PARTNER_TIES) ? { tie: choiceOf(raw.tie, PARTNER_TIES) } : {}),
    partnerKnows: partnerKnowsOf(raw.partnerKnows) || "nothing",
    deceiving: oneLine(raw.deceiving, 160),
    meets: oneLine(raw.meets, 160),
    cover: oneLine(raw.cover, 200),
    ...(allowance ? { allowance, allowanceEvery, allowanceTo: oneLine(raw.allowanceTo, 100) } : {}),
    ...(reach.length ? { reach } : {}),
    standing: oneLine(raw.standing, 200),
  };
};
const normalizePregnancy = (raw) => {
  const mother = oneLine(raw?.mother, 80);
  if (!mother) return null;
  const kind = PREGNANCY_KINDS.find((entry) => entry.toLowerCase() === oneLine(raw.kind, 20).toLowerCase()) || "lover";
  return { ...careFields(raw), ...lifeFields(raw), id: oneLine(raw.id, 60), mother, kind, conceived: dateOf(raw.conceived), due: dateOf(raw.due), raisedBy: oneLine(raw.raisedBy, 120), notes: oneLine(raw.notes, 300),
    // The affair it came of (her lover record's id), carried to the child at birth.
    ...(oneLine(raw.affair, 60) ? { affair: oneLine(raw.affair, 60) } : {}) };
};
const normalizeChild = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const name = oneLine(raw.name, 80);
  const mother = oneLine(raw.mother, 80);
  if (!name && !mother) return null;
  const suspicion = Math.max(0, Math.min(100, Math.trunc(Number(raw.suspicion) || 0)));
  return { ...careFields(raw), ...lifeFields(raw), id: oneLine(raw.id, 60), name, born: dateOf(raw.born), ...(dateOf(raw.stopped) ? { stopped: dateOf(raw.stopped) } : {}), mother, secret: raw.secret === true, raisedBy: oneLine(raw.raisedBy, 120), suspicion, notes: oneLine(raw.notes, 300),
    // The affair the child came of, and (the Shadow Ledger) what the child is heading for in the family raising it.
    ...(oneLine(raw.affair, 60) ? { affair: oneLine(raw.affair, 60) } : {}),
    ...(oneLine(raw.path, 200) ? { path: oneLine(raw.path, 200) } : {}),
    // Who the father is where it isn't him, whether they are adopted, and their own life once they are grown (family/records.js).
    ...childsOwn(raw) };
};
// One that nobody has been told of yet (expecting.js): who, and the night it came of. On no list, screen or prompt until
// she tells him, when it becomes a pregnancy like any other.
const normalizeExpecting = (raw) => {
  const mother = oneLine(raw?.mother, 80);
  const conceived = dateOf(raw?.conceived);
  return mother && conceived ? { mother, conceived, ...(raw.late === true ? { late: true } : {}) } : null;
};
// His cults ("an ability to add multiple cults with their own rules you can set up … free to change and the option for
// it to be hidden, and sex duties cult rules which can be edited", HazePURPLEx, 2026-12-10). The one order the records
// kept until then (the scenario's Order of the Rose: settings.orderName, orderHead, orderRanks and the `order` list)
// is the first cult of a household that had one. Each:
//   { id, name, head, ranks ("Bud, Bloom, Rose", lowest first; none: no ranks), rules (its beliefs, rites, how one
//     joins), duties (what its members must do, by rank, in bed or not: "it shouldn't just be a sex cult"), secret (never in an event, the press or a time skip), members:
//     [{ id, name, rank, joined, notes }] }
//   followers: { began, starts: [{ place, date }], by: { "<province id>": number } }, only where he has set it spreading
// Anyone may belong, to more than one. Its channel (a chat of its name) is shown its members, its rules and duties.
const CULT_TEXT_MOST = 8000;
const textBlock = (value, most) => String(value ?? "").replace(/\r/g, "").replace(/[ \t]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, most).trim();
const normalizeMember = (raw) => {
  const name = oneLine(raw?.name, 80);
  if (!name) return null;
  return { id: oneLine(raw.id, 60), name, rank: oneLine(raw.rank, 30), joined: dateOf(raw.joined ?? raw.bloomed), notes: oneLine(raw.notes, 300),
    // How devoted she is (devotion.js), and whether she has turned on it.
    devotion: devotionOf(raw.devotion), ...(raw.betrayed === true || yes(raw.betrayed) ? { betrayed: true } : {}), ...diedOn(raw) };
};
const withFollowers = (raw) => { const followers = normalizeFollowers(raw?.followers); return followers ? { followers } : {}; };
const normalizeCult = (raw) => {
  const name = oneLine(raw?.name, 80);
  if (!name) return null;
  return {
    id: oneLine(raw.id, 60),
    name,
    head: oneLine(raw.head, 80),
    ranks: oneLine(raw.ranks, 200),
    rules: textBlock(raw.rules, CULT_TEXT_MOST),
    duties: textBlock(raw.duties, CULT_TEXT_MOST),
    secret: raw.secret === true || (typeof raw.secret === "string" && yes(raw.secret)),
    // Which of his forms it is kept by, and so which ledger shows it: the Architect's where nobody has said.
    voice: ["warlord", "architect", "paragon"].find((voice) => voice === oneLine(raw.voice, 20).toLowerCase()) || "architect",
    members: withIds(uniqueBy(list(raw.members).map(normalizeMember).filter(Boolean), (r) => r.name).slice(0, HOUSEHOLD_MOST.order), "member", (r) => r.name),
    // Those who follow it who are nobody in the story by name, by province of the map (regions/his/faith.js).
    ...withFollowers(raw),
  };
};
// A cult's ranks from the lowest: ["Bud", "Bloom", "Rose"]; none for a cult without ranks.
export const cultRanks = (cult) => [...new Set(oneLine(cult?.ranks, 200).split(/[,;\n]/).map((rank) => rank.trim()).filter(Boolean))].slice(0, 8);
export const cultNamed = (household, name) => (name ? (household?.cults || []).find((cult) => sameCult(cult.name, name)) || null : null);
// Every cult someone belongs to: [{ cult, member }].
export const cultsOf = (household, name) => (household?.cults || []).flatMap((cult) => cult.members.filter((member) => same(member.name, name)).map((member) => ({ cult, member })));

// Someone he is talking to who is not (yet) a Bride or lover: "people i haven't slept with, maybe people who i have
// given my card to". Added when he messages a person (householdFiling.js noteContact), or by hand.
const normalizeContact = (raw) => {
  const name = oneLine(raw?.name, 80);
  if (!name) return null;
  // (Where they met, how things stand and the notes are the same as on their People card: runtime/people.js.)
  return { id: oneLine(raw.id, 60), name, met: oneLine(raw.met, 240), since: dateOf(raw.since), lastSpoke: dateOf(raw.lastSpoke), number: raw.number === true || yes(raw.number), card: raw.card === true || yes(raw.card), status: fitOneLine(raw.status, 60), notes: oneLine(raw.notes, 800) };
};
// A standing arrangement: who (names, or an order rank: "the Buds"), how often ("daily", "every 3 days", "Tuesday",
// "Mon, Thu", "weekends"), what a night counts ("oral 1, anal 1"), from and until when. Each time skip logs the
// nights it covers (settleArrangements): "A way to arrange regular sex without manually submitting it".
const normalizeArrangement = (raw) => {
  const who = oneLine(raw?.with ?? raw?.who ?? raw?.name, 200);
  if (!who) return null;
  return {
    id: oneLine(raw.id, 60), with: who, what: oneLine(raw.what, 80), every: oneLine(raw.every, 60) || "weekly", acts: oneLine(raw.acts, 200),
    from: dateOf(raw.from), until: dateOf(raw.until), active: raw.active === undefined ? true : raw.active === true || yes(raw.active),
    notes: oneLine(raw.notes, 300),
  };
};
// Who a woman is, beyond the records of what happened: her personality, her life, what she likes, and notes. Shown on
// her profile (the panel) and to her own chat (herRecordBlock), so she is played the same way every time.
// Her profile also keeps what he gave her (withGifts): the latest PROFILE_GIFTS_MOST, each with the day.
const PROFILE_GIFTS_MOST = 60;
const normalizeGift = (raw) => {
  const item = oneLine(raw?.item, 120);
  if (!item) return null;
  return { item, quantity: Math.max(1, Math.min(1e6, Math.trunc(Number(raw.quantity)) || 1)), date: isGameDate(raw.date) ? normalizeGameDate(raw.date) : "" };
};
// What a PROFILE card says of someone (readProfileCards): what he knows of them at a glance, kept so the same details
// are used every time they appear. Each only where given.
const PROFILE_CARD = Object.freeze({ aka: 120, age: 60, looks: 900, status: 200, job: 200 });
const cardOf = (raw) => Object.fromEntries(Object.entries(PROFILE_CARD).map(([key, most]) => [key, oneLine(raw?.[key], most)]).filter(([, value]) => value));
const normalizeProfile = (raw) => {
  const name = oneLine(raw?.name, 80);
  if (!name) return null;
  const gifts = (Array.isArray(raw.gifts) ? raw.gifts : []).map(normalizeGift).filter(Boolean).slice(-PROFILE_GIFTS_MOST);
  // Her band (the Bedroom's bands, bedroom.js bandsOf) and how attractive he finds her (1 to 10), for the scene screen:
  // set by the Advisor, or by him on her card (`bandBy`, `attractionBy`: "you"), which the Advisor never changes
  // (HazePURPLEx, 2026-12-15).
  const attraction = Math.trunc(Number(raw.attraction));
  return {
    id: oneLine(raw.id, 60), name, ...cardOf(raw), personality: oneLine(raw.personality, 400), life: oneLine(raw.life, 400), likes: oneLine(raw.likes, 300), limits: oneLine(raw.limits, 300), notes: oneLine(raw.notes, 800), ...(gifts.length ? { gifts } : {}),
    ...(oneLine(raw.band, 40) ? { band: oneLine(raw.band, 40) } : {}),
    ...(attraction >= 1 && attraction <= 10 ? { attraction } : {}),
    // Her experience, what she makes of his size, and how used to him she is (sceneEase.js).
    ...(Object.hasOwn(EXPERIENCE, raw.experience ?? "") ? { experience: raw.experience } : {}),
    ...(Object.hasOwn(SIZE_TASTE, raw.size ?? "") ? { size: raw.size } : {}),
    ...(raw.ease !== null && raw.ease !== "" && Number.isFinite(Number(raw.ease ?? NaN)) ? { ease: Math.max(0, Math.min(100, Math.round(Number(raw.ease)))) } : {}),
    // The night she first took all of him (sizeImpact.js).
    // The positions they have tried, and the one that is hers once it is found (herSpot.js).
    ...(list(raw.tried).length ? { tried: [...new Set(list(raw.tried).map((entry) => oneLine(entry, 60)).filter(Boolean))].slice(0, 80) } : {}),
    ...(oneLine(raw.spot, 60) ? { spot: oneLine(raw.spot, 60) } : {}),
    ...(raw.allOf ? { allOf: dateOf(raw.allOf) || "yes" } : {}),
    // Whether she is on birth control, where it has been said (expecting.js).
    ...(oneLine(raw.control, 10) ? { control: yes(raw.control) || /^on$/i.test(oneLine(raw.control, 10)) ? "yes" : "no" } : {}),
    ...(raw.bandBy === "you" ? { bandBy: "you" } : {}),
    ...(raw.attractionBy === "you" ? { attractionBy: "you" } : {}),
    ...(raw.looksBy === "you" && oneLine(raw.looks, 900) ? { looksBy: "you" } : {}),
  };
};
// How attractive he finds someone, set by him on their card in the Inner Circle ("add the number as a option we can put
// so we can keep track", HazePURPLEx, 2026-12-16): kept on their profile, one made where they have none, as his own
// (attractionBy), so the Advisor never changes it. 0 takes it off and leaves it to the Advisor again. Only for one whose
// `age` is known and 18 or over, and never one of his children: anyone else is left as they were.
export const canRateLooks = (household, name, age) => Number.isFinite(age) && age >= 18
  && !["children", "family"].some((list) => (Array.isArray(household?.[list]) ? household[list] : []).some((child) => child?.name && same(child.name, name)))
  // (Nor one whom any other record of his says is under 18, whatever her card says: as a scene asks, sceneGate.js.)
  && !["brides", "girlfriends", "profiles", "lovers", "contacts"].some((list) => (Array.isArray(household?.[list]) ? household[list] : []).some((record) => record?.name && same(record.name, name) && ageNumber(record.age) !== null && ageNumber(record.age) < 18))
  && adultByRecords(household, name);
export const withAttraction = (household, name, value, age) => {
  if (!canRateLooks(household, name, age)) return household;
  const h = normalizeHousehold(household);
  const rating = Math.trunc(Number(value));
  const { attraction: _was, attractionBy: _by, ...rest } = h.profiles.find((profile) => same(profile.name, name)) || { name };
  const next = rating >= 1 && rating <= 10 ? { ...rest, attraction: rating, attractionBy: "you" } : rest;
  const kept = h.profiles.some((profile) => same(profile.name, name));
  return normalizeHousehold({ ...h, profiles: kept ? h.profiles.map((profile) => (same(profile.name, name) ? next : profile)) : [...h.profiles, next] });
};
// Her band (bedroom.js bandsOf), picked by him in the Bedroom ("a option in sex area where i can enter each persons
// band", HazePURPLEx, 2026-12-16): his, so the Advisor never changes it (bandBy). "" leaves it to the Advisor again.
// Who it may be set for is the Bedroom's to ask (sceneGate.js: the age check).
export const withSceneTrait = (household, name, trait) => {
  const h = normalizeHousehold(household);
  const own = h.profiles.find((profile) => same(profile.name, name));
  return withRecord(h, "profiles", { ...(own || { name }), ...trait });
};
export const withBand = (household, name, band) => {
  const h = normalizeHousehold(household);
  const said = bandOn(h, band);
  const { band: _was, bandBy: _by, ...rest } = h.profiles.find((profile) => same(profile.name, name)) || { name };
  const next = said ? { ...rest, band: said, bandBy: "you" } : rest;
  const kept = h.profiles.some((profile) => same(profile.name, name));
  return normalizeHousehold({ ...h, profiles: kept ? h.profiles.map((profile) => (same(profile.name, name) ? next : profile)) : [...h.profiles, next] });
};
// What someone looks like, written by him on their Inner Circle card (HazePURPLEx, 2026-12-16): the looks on their
// profile, one made where they have none, and his own (looksBy): the Advisor never writes over it. Empty takes it off
// and leaves it to the Advisor again. A card for one under 18 keeps no looks, as readProfileCards.
export const withLooks = (household, name, looks, age = NaN) => {
  const said = oneLine(looks, PROFILE_CARD.looks);
  if (Number.isFinite(age) && age < 18) return household;
  const h = normalizeHousehold(household);
  const kept = h.profiles.find((profile) => same(profile.name, name));
  if (!kept && !said) return household;
  const { looks: _was, looksBy: _by, ...rest } = kept || { name };
  const next = said ? { ...rest, looks: said, looksBy: "you" } : rest;
  return normalizeHousehold({ ...h, profiles: kept ? h.profiles.map((profile) => (profile === kept ? next : profile)) : [...h.profiles, next] });
};
// Fork: a chronicle entry holds a whole meeting (how they met, what was said, the night or why there was none), up to
// CHRONICLE_CHARS; at 400 the night itself was cut away (2026-12-09).
// A group night's one entry tells every woman's part of it (readReports), so it may run longer.
export const CHRONICLE_CHARS = 2400;
// The group nights in the log, newest first: one a night, whoever shared it ("something to [the] lovers tab to see he
// had group sex scene with the following", HazePURPLEx, 2026-12-10). Each woman's own night stays in the log.
export const groupNights = (household, most = 30) => {
  const seen = new Map();
  for (const night of normalizeHousehold(household).log.nights) {
    if (!night.with?.length) continue;
    const names = [night.name, ...night.with];
    const key = night.sceneId ? `scene:${night.sceneId}` : `${night.date}|${names.map((name) => foldName(name)).sort().join(",")}`;
    if (!seen.has(key)) seen.set(key, { date: night.date, names, where: String(night.report || "").split(" | ")[0].trim() });
  }
  return [...seen.values()].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, most);
};
// The names a night was shared with: a list, or "Mia, Ava and Sofia".
export const nightWith = (value) => [...new Set((Array.isArray(value) ? value : String(value ?? "").split(/\s*(?:,|;|&|\band\b)\s*/i))
  .map((name) => oneLine(name, 80)).filter(Boolean))].slice(0, 11);
const normalizeChronicle = (raw) => {
  const line = oneLine(raw?.text, CHRONICLE_CHARS);
  if (!line) return null;
  // One the game wrote of his family (expecting.js, `own`) is his to read: the AI is told `told` of it, or nothing.
  return { id: oneLine(raw.id, 60), date: dateOf(raw.date), text: line, ...(OWN_LINES.includes(raw.own) ? { own: raw.own, ...(oneLine(raw.told, 300) ? { told: oneLine(raw.told, 300) } : {}) } : {}) };
};
// The chronicle as the AI, and her own chat, are told it.
const asTold = (h) => (h.chronicle.some((entry) => entry.own) ? { ...h, chronicle: h.chronicle.flatMap((entry) => (!entry.own ? [entry] : entry.told ? [{ id: entry.id, date: entry.date, text: entry.told }] : [])) } : h);
// What a night brought to her row where nothing else on it says so, for taking it back out: how many times it was, over one, and its counts;
// and `shared`: hers by another woman's line of the same night, which her own line takes the place of. `hand`: one he logged himself, which no scene or
// report takes the place of.
const nightExtras = (night) => {
  const counts = Object.fromEntries(Object.entries(night?.counts || {}).map(([column, value]) => [oneLine(column, 30).toLowerCase(), count(value)]).filter(([column, value]) => COLUMN_RE.test(column) && value).slice(0, HOUSEHOLD_MOST.columns));
  return { ...(count(night?.times) > 1 ? { times: count(night.times) } : {}), ...(Object.keys(counts).length ? { counts } : {}), ...(night?.shared === true ? { shared: true } : {}),
    // How full of him a played night left her (sceneNight.js), which the chance of a child goes by, and one with an older woman, which counts as two
    // towards his next stage.
    ...(night?.fill !== null && night?.fill !== "" && Number.isFinite(Number(night?.fill ?? NaN)) ? { fill: Math.max(0, Math.min(100, Math.round(Number(night.fill)))) } : {}), ...(night?.older === true ? { older: true } : {}), ...(night?.hand === true ? { hand: true } : {}),
    // Which of his lives he was, on a night he played himself: his bonus for the week after goes by it (lust.js).
    ...(MIRROR_FORMS.includes(night?.form) ? { form: night.form } : {}) };
};
const COLUMN_RE = /^[\p{L}][\p{L}\p{N} '()-]{0,30}$/u; // brackets for a night label's column ("Cum inside (anal)")
// (The two each of them has of her own always have room, however many he has made.)
const normalizeColumns = (value) => { const all = [...new Set(list(value).map((column) => oneLine(column, 30).toLowerCase()).filter((column) => COLUMN_RE.test(column)))]; return all.filter((column, at) => at < HOUSEHOLD_MOST.columns || column === THROAT || column === "orgasm"); };
// What nights no longer listed had come to (withNightsPutAway): `earlier` how many, `earlierGroups` how many with more than one, `earlierStage` how many
// more his stage had counted, and `twice` what was done on them that is in more than one woman's line.
const putAwayOf = (log, columns) => {
  const twice = Object.fromEntries(columns.map((column) => [column, count(log?.twice?.[column])]).filter(([, value]) => value)), stage = Math.trunc(Number(log?.earlierStage)) || 0;
  return { ...(count(log?.earlier) ? { earlier: count(log.earlier) } : {}), ...(count(log?.earlierGroups) ? { earlierGroups: count(log.earlierGroups) } : {}), ...(stage ? { earlierStage: stage } : {}), ...(Object.keys(twice).length ? { twice } : {}) };
};
const normalizeLogRow = (raw, columns) => {
  const name = oneLine(raw?.name, 80);
  if (!name) return null;
  const counts = {};
  for (const column of columns) if (count(raw?.counts?.[column])) counts[column] = count(raw.counts[column]);
  // (`earlier`: her arranged nights of months ago, counted and no longer listed: tidyLife.js.)
  return { name, times: count(raw.times), counts, lastNight: dateOf(raw.lastNight), ...(count(raw.earlier) ? { earlier: count(raw.earlier) } : {}) };
};
const normalizeSettings = (raw = {}) => ({
  recordsKeeper: oneLine(raw.recordsKeeper, 80) || DEFAULT_HOUSEHOLD_SETTINGS.recordsKeeper,
  logKeeper: oneLine(raw.logKeeper, 80) || DEFAULT_HOUSEHOLD_SETTINGS.logKeeper,
  privateChannels: Array.isArray(raw.privateChannels) ? [...new Set(raw.privateChannels.map((name) => oneLine(name, 80)).filter(Boolean))].slice(0, 12) : [...DEFAULT_HOUSEHOLD_SETTINGS.privateChannels],
  bridesStat: raw.bridesStat === undefined ? DEFAULT_HOUSEHOLD_SETTINGS.bridesStat : oneLine(raw.bridesStat, 60),
  childrenStat: raw.childrenStat === undefined ? DEFAULT_HOUSEHOLD_SETTINGS.childrenStat : oneLine(raw.childrenStat, 60),
  partnersStat: raw.partnersStat === undefined ? DEFAULT_HOUSEHOLD_SETTINGS.partnersStat : oneLine(raw.partnersStat, 60),
  pregnancyDays: Math.max(1, Math.min(400, Math.trunc(Number(raw.pregnancyDays)) || DEFAULT_HOUSEHOLD_SETTINGS.pregnancyDays)),
  reminderDays: Math.max(1, Math.min(60, Math.trunc(Number(raw.reminderDays)) || DEFAULT_HOUSEHOLD_SETTINGS.reminderDays)),
  keeperLetters: /^(off|no|false|0)$/i.test(oneLine(raw.keeperLetters, 10)) || raw.keeperLetters === false ? "off" : "on",
  // When the game may begin a pregnancy itself (expecting.js): kept once he has chosen, and never by itself until then.
  ...(BEGINS.includes(raw.begins) ? { begins: raw.begins } : {}),
  tiers: oneLine(raw.tiers, 300),
  tiersBy: /^nights?$/i.test(oneLine(raw.tiersBy, 10)) ? "nights" : /^(scenes?|played( scenes?)?)$/i.test(oneLine(raw.tiersBy, 20)) ? "scenes" : "times",
  samePartner: Number.isFinite(Number(raw.samePartner)) && String(raw.samePartner ?? "").trim() !== "" ? Math.max(0, Math.min(1, Number(raw.samePartner))) : DEFAULT_HOUSEHOLD_SETTINGS.samePartner,
  orderName: raw.orderName === undefined ? DEFAULT_HOUSEHOLD_SETTINGS.orderName : oneLine(raw.orderName, 80),
  orderHead: raw.orderHead === undefined ? DEFAULT_HOUSEHOLD_SETTINGS.orderHead : oneLine(raw.orderHead, 80),
  orderRanks: oneLine(raw.orderRanks, 200) || DEFAULT_HOUSEHOLD_SETTINGS.orderRanks,
});
// Every rank of every cult, as a night report may name one.
export const allRanks = (household) => [...new Set((household?.cults || []).flatMap(cultRanks))];
// The legacy order's ranks from the lowest: ["Bud", "Bloom", "Rose"] (a household from before the cults).
export const ranksOf = (settings) => [...new Set(oneLine(settings?.orderRanks ?? DEFAULT_HOUSEHOLD_SETTINGS.orderRanks, 200).split(/[,;\n]/).map((rank) => rank.trim()).filter(Boolean))].slice(0, 8);

const withIds = (records, prefix, seedOf) => {
  const taken = new Set();
  return records.map((record) => {
    if (record.id && !taken.has(record.id)) {
      taken.add(record.id);
      return record;
    }
    return { ...record, id: idOf(prefix, taken, seedOf(record)) };
  });
};

const uniqueBy = (records, key) => {
  const seen = new Set();
  return records.filter((record) => { const k = foldName(key(record)); if (!k || seen.has(k)) return false; seen.add(k); return true; });
};

export const emptyHousehold = () => normalizeHousehold({});

// One already in shape is known again (`inShape`), so that what only reads it needn't shape it once more for every woman there is.
const shaped = new WeakSet();
export const normalizeHousehold = (raw) => { const h = shapeHousehold(raw); shaped.add(h); return h; };
export const inShape = (household) => (household && typeof household === "object" && shaped.has(household) ? household : normalizeHousehold(household));
const shapeHousehold = (raw) => {
  const source = raw && typeof raw === "object" ? raw : {};
  const columns = normalizeColumns(source.log?.columns);
  const rows = [];
  const seen = new Set();
  for (const row of list(source.log?.rows)) {
    const kept = normalizeLogRow(row, columns);
    if (!kept || seen.has(foldName(kept.name))) continue;
    seen.add(foldName(kept.name));
    rows.push(kept);
  }
  const settings = normalizeSettings(source.settings);
  // An order list never written yet starts from the ranks the Brides and lovers carry (the records before the order
  // had a list of its own).
  const ranks = ranksOf(settings).map((rank) => rank.toLowerCase());
  const orderSource = Array.isArray(source.order)
    ? source.order
    : [...list(source.brides), ...list(source.lovers)].filter((entry) => ranks.includes(oneLine(entry?.rank, 30).toLowerCase())).map((entry) => ({ name: entry.name, rank: oneLine(entry.rank, 30) }));
  // His cults; a household from before them has its one order as the first (see normalizeCult).
  // (Only one with members, or named other than the default: every household was saved with the default name.)
  const legacyOrder = !Array.isArray(source.cults) && (orderSource.length > 0 || (settings.orderName && settings.orderName !== DEFAULT_HOUSEHOLD_SETTINGS.orderName));
  const cultSource = Array.isArray(source.cults)
    ? source.cults
    : legacyOrder ? [{ name: settings.orderName || "The Order", head: settings.orderHead, ranks: settings.orderRanks, secret: true, members: orderSource }] : [];
  const cults = withIds(uniqueBy(cultSource.map(normalizeCult).filter(Boolean), (r) => r.name).slice(0, HOUSEHOLD_MOST.cults), "cult", (r) => r.name);
  const nights = list(source.log?.nights)
    .map((night) => {
      // A group night: the others with him that night (readReports), each her own night in the log as before.
      const others = nightWith(night?.with).filter((other) => !same(other, night?.name));
      return { name: oneLine(night?.name, 80), date: dateOf(night?.date), ...(night?.sceneId ? { sceneId: oneLine(night.sceneId, 60) } : {}), ...(night?.report ? { report: oneLine(night.report, 300) } : {}), ...(night?.arrangement ? { arrangement: oneLine(night.arrangement, 60) } : {}), ...(NIGHT_CAME.includes(night?.came) ? { came: night.came } : {}), ...(others.length ? { with: others } : {}), ...nightExtras(night) };
    })
    .filter((night) => night.name)
    .slice(-HOUSEHOLD_MOST.nights);
  const expecting = uniqueBy(list(source.expecting).map(normalizeExpecting).filter(Boolean), (r) => r.mother).slice(0, HOUSEHOLD_MOST.pregnancies);
  const lovers = withIds(uniqueBy(list(source.lovers).map(normalizeLover).filter(Boolean), (r) => r.name).slice(0, HOUSEHOLD_MOST.lovers), "lover", (r) => r.name);
  const brideNames = list(source.brides).map((bride) => bride?.name);
  // A pregnancy or a child of a woman whose affair the records keep is filed under that affair: stamped once, so it
  // stays under it when the affair ends or she is renamed (records from before the stamp are matched by her name).
  const family = withIds(relativesOf(source.family).slice(0, HOUSEHOLD_MOST.family), "kin", (r) => r.name || r.parents[0]);
  const affairOf = (mother) => lovers.find((lover) => same(lover.name, mother) && !lover.bride && !brideNames.some((bride) => same(bride, mother)))?.id || "";
  const stamped = (record) => (record.affair || !affairOf(record.mother) ? record : { ...record, affair: affairOf(record.mother) });
  return {
    // One record a name (review, 2026-12-10: a Bride, a lover or a pregnancy could be there twice).
    brides: withIds(uniqueBy(list(source.brides).map(normalizeBride).filter(Boolean), (r) => r.name).slice(0, HOUSEHOLD_MOST.brides), "bride", (r) => r.name),
    girlfriends: withIds(uniqueBy(list(source.girlfriends).map(normalizeGirlfriend).filter(Boolean), (r) => r.name).filter((r) => !list(source.brides).some((bride) => same(bride?.name, r.name))).slice(0, HOUSEHOLD_MOST.girlfriends), "girlfriend", (r) => r.name),
    pregnancies: withIds(uniqueBy(list(source.pregnancies).map(normalizePregnancy).filter(Boolean), (r) => r.mother).slice(0, HOUSEHOLD_MOST.pregnancies), "preg", (r) => r.mother).map(stamped),
    children: withIds(list(source.children).map(normalizeChild).filter(Boolean).slice(0, HOUSEHOLD_MOST.children), "child", (r) => r.name || r.mother).map(stamped),
    // Those who come after his children (family/records.js): never among his own.
    ...(family.length ? { family } : {}),
    ...(expecting.length ? { expecting } : {}),
    chronicle: withIds(list(source.chronicle).map(normalizeChronicle).filter(Boolean).slice(-HOUSEHOLD_MOST.chronicle), "chron", (r) => r.date || "x"),
    lovers,
    log: { columns, rows, nights, ...putAwayOf(source.log, columns) },
    cults,
    // What his three forms keep of his women (threeFormsRecords.js).
    forms: normalizeForms(source.forms),
    // The women from his past lives, where the scenario has them (mirrorsRecords.js).
    mirrors: normalizeMirrors(source.mirrors),
    ...(Array.isArray(source.routines) ? { routines: routineProgress(source.routines) } : {}),
    ...(Array.isArray(source.appearance) ? { appearance: appearanceRecords(source.appearance) } : {}),
    ...(Array.isArray(source.personal) ? { personal: personalRecords(source.personal) } : {}),
    // The book his own talking voice keeps (dicksBookRecords.js).
    dick: normalizeDick(source.dick),
    // His personal bests and the places (sexRecords.js).
    bests: normalizeBests(source.bests),
    // His bets with them about his size (sizeBets.js).
    ...(normalizeBets(source.bets).length ? { bets: normalizeBets(source.bets) } : {}),
    // Everyone in a cult, once each with their first cult's rank: what reads the records by person alone (who someone
    // is, what rank). Read only: the cults are what is kept and written.
    order: uniqueBy(cults.flatMap((cult) => cult.members.map((member) => ({ id: member.id, name: member.name, rank: member.rank, bloomed: member.joined, notes: member.notes, cult: cult.name }))), (r) => r.name),
    contacts: withIds(uniqueBy(list(source.contacts).map(normalizeContact).filter(Boolean), (r) => r.name).slice(0, HOUSEHOLD_MOST.contacts), "contact", (r) => r.name),
    arrangements: withIds(keepLive(list(source.arrangements).map(normalizeArrangement).filter(Boolean), HOUSEHOLD_MOST.arrangements, (one) => (one.active ? 0 : 1)).slice(0, HOUSEHOLD_MOST.arrangements), "arr", (r) => r.with),
    profiles: withIds(uniqueBy(list(source.profiles).map(normalizeProfile).filter(Boolean), (r) => r.name).slice(0, HOUSEHOLD_MOST.profiles), "profile", (r) => r.name),
    // The player's own rules for sex (runtime/bedroom.js, the Bedroom tab).
    bedroom: normalizeBedroom(source.bedroom),
    settings,
  };
};

const same = (a, b) => Boolean(foldName(a)) && foldName(a) === foldName(b);

// --- Who a written name is -------------------------------------------------------------------
//
// Every name the records know a person by (a household already read): the Brides, girlfriends, cult members, lovers,
// contacts, profiles, mothers and the log's rows.
const peopleIn = (h) => {
  const names = [...h.brides.map((r) => r.name), ...h.girlfriends.map((r) => r.name), ...h.cults.flatMap((cult) => cult.members.map((r) => r.name)), ...h.lovers.map((r) => r.name), ...h.contacts.map((r) => r.name), ...h.profiles.map((r) => r.name), ...h.pregnancies.map((r) => r.mother), ...h.children.map((r) => r.mother), ...h.log.rows.map((r) => r.name)];
  return [...new Map(names.filter(Boolean).map((name) => [foldName(name), name])).values()];
};
// The one person of `names` a written name means: her whole name (accents aside), or a first name or surname alone
// that only one of them has ("Mia" for Mia Torres, "Ms Davis" for Sarah Davis). Else the name as written: a report's
// "Mia:" had made a second Mia beside Bride Mia Torres, with a log row of her own (review, 2026-12-10).
const nameIn = (names, written) => {
  const said = oneLine(written, 80);
  const words = foldName(said).split(" ").filter(Boolean);
  if (!words.length) return said;
  const exact = names.find((name) => foldName(name) === words.join(" "));
  if (exact) return exact;
  while (words.length > 1 && TITLES.has(words[0])) words.shift();
  const bare = names.find((name) => foldName(name) === words.join(" "));
  if (bare) return bare;
  if (words.length !== 1 || words[0].length < 2) return said;
  const close = names.filter((name) => { const parts = foldName(name).split(" "); return parts.length > 1 && (parts[0] === words[0] || parts.at(-1) === words[0]); });
  return close.length === 1 ? close[0] : said;
};
// The fields of an op with its person's name read as the one the records know her by.
const PERSON_FIELDS = { bride: ["name"], girlfriend: ["name"], lover: ["name"], contact: ["name"], profile: ["name"], sister: ["name"], member: ["name"], spoke: ["name"], night: ["name"], pregnancy: ["mother", "name"], child: ["mother"], suspicion: ["mother"] };
const resolvedFields = (h, kind, fields) => {
  const keys = PERSON_FIELDS[kind];
  if (!keys || !fields) return fields;
  const names = peopleIn(h);
  const next = { ...fields };
  for (const key of keys) if (typeof next[key] === "string" && next[key].trim()) next[key] = nameIn(names, next[key]);
  if (kind === "night" && next.with) next.with = nightWith(next.with).map((other) => nameIn(names, other));
  return next;
};
// A person renamed (a Bride's, girlfriend's, lover's or contact's newName) is renamed on every record of hers, so her
// lover record and her line of the log follow her (review, 2026-12-10). Where a list has the new name
// already, the two are one: its own record of it, with what only the other said.
// (Her line of the log joins the one that has the new name already: her nights are all under it.)
const rowsMoved = (rows, from, name) => {
  const mine = rows.find((row) => same(row.name, from)), there = rows.find((row) => same(row.name, name));
  if (!mine || !there) return rows.map((row) => (row === mine ? { ...row, name } : row));
  const counts = { ...there.counts };
  for (const [column, value] of Object.entries(mine.counts)) counts[column] = (counts[column] || 0) + value;
  const earlier = (there.earlier || 0) + (mine.earlier || 0);
  return rows.filter((row) => row !== mine).map((row) => (row === there ? { ...row, times: row.times + mine.times, counts, lastNight: [row.lastNight, mine.lastNight].sort().at(-1), ...(earlier ? { earlier } : {}) } : row));
};
const filled = (kept, other) => Object.fromEntries([...Object.entries(other), ...Object.entries(kept).filter(([key, value]) => (value !== "" && value !== null && value !== undefined && value !== false && !(Array.isArray(value) && !value.length)) || !(key in other))]);
// A child's father and partners, and the parents of those who come after, under somebody's new name.
const kinRenamed = (records, from, name) => {
  const moved = (value) => (same(value, from) ? name : value);
  return records.map((row) => (![row.father, ...(row.parents || []), ...(row.together || []).map((one) => one.name)].some((value) => same(value, from)) ? row
    : { ...row, ...(row.father ? { father: moved(row.father) } : {}), ...(row.parents ? { parents: row.parents.map(moved) } : {}), ...(row.together ? { together: row.together.map((one) => ({ ...one, name: moved(one.name) })) } : {}) }));
};
const kinFollow = (h, from, to) => (from && to && !same(from, to) ? { ...h, children: kinRenamed(h.children, from, to), ...(h.family ? { family: kinRenamed(h.family, from, to) } : {}) } : h);
const renamedEverywhere = (h, from, to) => {
  const name = oneLine(to, 80);
  if (!name || !from || same(from, name)) return h;
  const move = (records, key = "name", unique = true) => {
    const there = unique && records.find((r) => same(r[key], name)), mine = there && records.find((r) => same(r[key], from));
    if (!there) return records.map((r) => (same(r[key], from) ? { ...r, [key]: name } : r));
    if (!mine) return records;
    const first = [there.firstNight, mine.firstNight].filter(Boolean).sort()[0];
    return records.filter((r) => r !== mine).map((r) => (r === there ? { ...filled(there, mine), ...(first ? { firstNight: first } : {}) } : r));
  };
  // (A scene that had her under both names is one night of hers, and what it filed twice is taken off.)
  const twice = h.log.nights.filter((night) => night.sceneId && same(night.name, from) && h.log.nights.some((other) => other.sceneId === night.sceneId && same(other.name, name)));
  h = twice.length ? { ...h, log: { ...h.log, nights: h.log.nights.filter((night) => !twice.includes(night)), rows: twice.reduce((rows, night) => rowsLess(rows, night, actsOfNight(h, night)), h.log.rows) } } : h;
  const alone = (others, who) => [...new Map(others.map((other) => (same(other, from) ? name : other)).filter((other) => !same(other, who)).map((other) => [foldName(other), other])).values()];
  const family = records => records.map(row => row.care ? {...row,care:{...row.care,informed:move(row.care.informed)}} : row);
  return {
    ...h,
    brides: move(h.brides), girlfriends: move(h.girlfriends), lovers: move(h.lovers), contacts: move(h.contacts), profiles: move(h.profiles),
    pregnancies: family(move(h.pregnancies, "mother")), children: kinRenamed(family(move(h.children, "mother", false)), from, name), ...(h.family ? { family: kinRenamed(h.family, from, name) } : {}),
    ...(h.expecting ? { expecting: move(h.expecting, "mother") } : {}),
    cults: h.cults.map((cult) => ({ ...cult, members: move(cult.members) })),
    forms: move(h.forms, "name", false),
    mirrors: move(h.mirrors),
    ...(h.personal ? { personal: move(h.personal) } : {}),
    ...(h.bets ? { bets: move(h.bets, "name", false) } : {}),
    dick: { ...h.dick, pacts: move(h.dick.pacts), reviews: move(h.dick.reviews) },
    log: {
      ...h.log,
      rows: rowsMoved(h.log.rows, from, name),
      nights: h.log.nights.map((night) => {
        const who = same(night.name, from) ? name : night.name, { with: others, ...rest } = night, left = others?.length ? alone(others, who) : [];
        return { ...rest, name: who, ...(left.length ? { with: left } : {}) };
      }),
    },
  };
};
// A cult or a rank as written: its case, a leading "The" and a plural "s" aside ("cult: Order of the Rose" is The
// Order of the Rose, "Blooms" is Bloom; review, 2026-12-10).
const cultKey = (value) => foldName(value).replace(/^the /, "").split(" ").map((word) => (word.length > 3 && !word.endsWith("ss") ? word.replace(/s$/, "") : word)).join(" ");
const sameCult = (a, b) => Boolean(cultKey(a)) && cultKey(a) === cultKey(b);
export const totalTimes = (household) => household.log.rows.reduce((sum, row) => sum + row.times, 0);

// The scenario's tiers ("Eager 0, Confident 11, Skilled 41"), and the one a total reaches. Each may say how many times
// he can finish in a night at it ("Virgin Phase 0 x3, Awakening 5 x4, Apex 60": `most`, null for no limit), which the
// scene screen keeps to (runtime/scene.js).
export const tiersOf = (settings) => oneLine(settings?.tiers, 300).split(/[,;\n]/)
  .map((part) => part.trim().match(/^(.*?)[\s:=]+(\d+)\s*\+?(?:\s*[x×]\s*(\d+))?$/i))
  .filter(Boolean)
  .map((match) => ({ name: match[1].trim(), from: Number(match[2]), most: match[3] ? Math.max(1, Number(match[3])) : null }))
  .filter((tier) => tier.name)
  .sort((a, b) => a.from - b.from);
export const tierAt = (settings, times) => tiersOf(settings).filter((tier) => times >= tier.from).at(-1)?.name || "";
// --- What the log adds up to -------------------------------------------------------------------------
//
// Every page that says how many goes by these (his book, the log, her page, the ledgers, the Bedroom), so that they all say the same.
//
// Whoever a night's `with` names is one of his women where the records have her as that, or know her and nothing in them says she isn't grown. (It is
// written by the AI: "her sister", or nobody at all, is a word there and not a woman.)
const grownIn = (h, name) => {
  const hers = (rows) => rows.find((row) => same(row.name, name)) || null;
  return adultOnRecord(h, { name, bride: hers(h.brides), girlfriend: hers(h.girlfriends), lover: hers(h.lovers), contact: hers(h.contacts), profile: hers(h.profiles), cults: cultsOf(h, name) });
};
const womanIn = (h) => {
  const his = new Set([...h.log.rows, ...h.lovers].map((row) => foldName(row.name))), known = new Set(peopleIn(h).map(foldName)), kept = new Map();
  return (name) => {
    const key = foldName(name);
    if (!kept.has(key)) kept.set(key, his.has(key) || (known.has(key) && grownIn(h, name)));
    return kept.get(key);
  };
};
// The nights he has had, each once, in the order they were filed: [{ date, names, rows: [her night in the log], sceneId }]. A night with several
// is one: a scene by its id, a standing arrangement's by the arrangement and its day. Any other is one with whatever else of that day names the same
// night: her line names one of them, or theirs names her, where neither says another place, and nobody has two lines in it. One who has a line of her
// own that day is counted by it, and by another's word of her only where she has none (a log from before her line was filed too).
const nightsKept = new WeakMap();
export const nightsOf = (household) => nightsIn(inShape(household));
const nightsIn = (h) => {
  if (nightsKept.has(h)) return nightsKept.get(h);
  const all = [], byKey = new Map(), byDay = new Map(), own = new Set(), told = [], place = (row) => foldName(String(row.report || "").split(" | ")[0]);
  const begin = (row, at) => { const night = { date: row.date, names: [], rows: [row], at, ...(row.sceneId ? { sceneId: row.sceneId } : {}) }; all.push(night); return night; };
  h.log.nights.forEach((row, at) => {
    own.add(`${row.date}|${foldName(row.name)}`);
    const key = row.sceneId ? `scene|${row.sceneId}` : row.arrangement && row.arrangement !== FROM_SKIP && !row.report ? `standing|${row.arrangement}|${row.date}` : "";
    if (!key) told.push([row, at]);
    else if (byKey.has(key)) byKey.get(key).rows.push(row);
    else byKey.set(key, begin(row, at));
  });
  // (Those that name another first: a line that names nobody finds the night it is of among them.)
  for (const [row, at] of [...told.filter(([row]) => row.with?.length), ...told.filter(([row]) => !row.with?.length)]) {
    const day = byDay.get(row.date) || [], where = place(row), named = (night) => Boolean(row.with?.some((other) => night.rows.some((one) => same(one.name, other)))), names = (night) => night.rows.some((one) => one.with?.some((other) => same(other, row.name)));
    const free = day.filter((night) => !night.rows.some((one) => same(one.name, row.name) || (where && place(one) && place(one) !== where)));
    const its = free.find((night) => named(night) && names(night)) || free.find(named) || (row.with?.length ? null : free.find(names));
    if (its) { its.rows.push(row); its.at = Math.min(its.at, at); } else byDay.set(row.date, [...day, begin(row, at)]);
  }
  const woman = womanIn(h);
  for (const night of all) {
    const names = new Map(night.rows.map((row) => [foldName(row.name), row.name]));
    for (const other of night.rows.flatMap((row) => row.with || [])) if (!names.has(foldName(other)) && !own.has(`${night.date}|${foldName(other)}`) && woman(other)) names.set(foldName(other), other);
    night.names = [...names.values()];
  }
  const nights = all.sort((a, b) => a.at - b.at).map(({ at: _at, ...night }) => night);
  nightsKept.set(h, nights);
  return nights;
};
// How many they are, and how many with more than one, with those counted and no longer listed. (A row's `times` is another sum: a night can be more
// than one, and he can type it.)
export const nightsCount = (household) => { const h = inShape(household); return nightsIn(h).length + (h.log.earlier || 0); };
export const groupsCount = (household) => { const h = inShape(household); return nightsIn(h).filter((night) => night.names.length > 1).length + (h.log.earlierGroups || 0); };
// How many she has had with him: the one number her page, his book and the AI are told (the AI had been told how many TIMES, which is another sum:
// fix/night-counts, 2026-12-24). `mine`: her nights of nightsOf; where none are listed (a log from before they were, or a number he typed), as many
// as the log says.
const nightsHers = (row, mine) => mine + (row?.earlier || 0) || row?.times || (row ? 1 : 0);
// Every woman he has had, by name: with a night on his log, a first night on her record, or carrying or raising a child of his. (One on his list of
// lovers with none of these isn't yet.)
export const womenHad = (household) => {
  const h = inShape(household);
  const names = [...h.log.rows.filter((row) => row.times || row.earlier).map((row) => row.name), ...nightsIn(h).flatMap((night) => night.names), ...h.lovers.filter((lover) => lover.firstNight).map((lover) => lover.name),
    ...[...new Set([...h.pregnancies, ...h.children].map((one) => one.mother).filter(Boolean))].filter((name) => grownIn(h, name))];
  return [...new Map(names.filter(Boolean).map((name) => [foldName(name), name])).values()];
};
// What a night counted for her: by its report, the arrangement it was of, or as it was filed.
const actsOfNight = (h, night) => {
  const said = night.report ? night.report.slice(night.report.lastIndexOf("|") + 1) : night.arrangement ? h.arrangements.find((entry) => entry.id === night.arrangement)?.acts || "" : "";
  const read = actsFrom(said);
  return said ? Object.fromEntries(Object.entries(read.__labels).map(([key, label]) => [label.toLowerCase().replace(/^count /, ""), Number(read[key]) || 0])) : night.counts || {};
};
export const actsOfNightIn = actsOfNight;
// Her line of the log without one of her nights, and what it had brought: gone with her last one.
const rowsLess = (rows, night, brought) => rows.flatMap((row) => {
  if (!same(row.name, night.name)) return [row];
  const times = Math.max(0, row.times - (night.times || 1)), counts = Object.fromEntries(Object.entries(row.counts).map(([column, value]) => [column, Math.max(0, value - (brought[column] || 0))]).filter(([, value]) => value));
  return times || row.earlier ? [{ ...row, times, counts }] : [];
});
// { column: how many } over them all. What was done on a night with several is in each of their rows whole (scene.js sceneNightReport files the
// night's acts with every woman there), and is counted here once; her own peaks are hers alone.
export const HER_OWN = "orgasm";
// What is each of theirs alone, whoever else was there: her peaks, and him down her throat (scene.js sceneNightReport).
const HERS_ALONE = new Set([HER_OWN, THROAT]);
const twiceIn = (h) => {
  const shared = nightsIn(h).filter(({ rows, sceneId }) => rows.length > 1 && (sceneId || (rows[0].report && rows.every((night) => night.report === rows[0].report)))), twice = {};
  if (!shared.length) return twice;
  // (He can type a line of the log lower than her nights come to: what is no longer on it is on it no second time either.)
  const together = new Set(shared.flatMap(({ rows }) => rows)), left = new Map(h.log.rows.map((row) => [foldName(row.name), { ...row.counts }]));
  for (const night of h.log.nights) if (!together.has(night)) {
    const hers = left.get(foldName(night.name));
    if (hers) for (const [column, value] of Object.entries(actsOfNight(h, night))) hers[column] = Math.max(0, (hers[column] || 0) - value);
  }
  for (const { rows } of shared) {
    const acts = rows.map((night) => {
      const hers = left.get(foldName(night.name)) || {};
      return Object.fromEntries(Object.entries(actsOfNight(h, night)).map(([column, value]) => { const kept = Math.min(value, hers[column] || 0); hers[column] = (hers[column] || 0) - kept; return [column, kept]; }));
    });
    for (const column of new Set(acts.flatMap(Object.keys))) {
      const counts = acts.map((one) => one[column] || 0), over = counts.reduce((sum, value) => sum + value, 0) - Math.max(...counts);
      if (!HERS_ALONE.has(column) && over) twice[column] = (twice[column] || 0) + over;
    }
  }
  return twice;
};
export const actTotals = (household) => {
  const h = inShape(household), totals = {}, twice = twiceIn(h);
  for (const row of h.log.rows) for (const [column, value] of Object.entries(row.counts)) totals[column] = (totals[column] || 0) + value;
  for (const column of Object.keys(totals)) totals[column] = Math.max(0, totals[column] - (twice[column] || 0) - (h.log.twice?.[column] || 0));
  return totals;
};
// The log without some of its nights, and every sum of it as it was: how many there were, how many with more than one, how many of each woman's, what was
// done on them that stands in two lines, and what his stage goes by. For the arranged ones of months ago (tidyLife.js) and the oldest past what is kept.
export const withNightsPutAway = (household, away) => {
  const h = inShape(household), gone = new Set(h.log.nights.filter(away));
  if (!gone.size) return h;
  const next = { ...h, log: { ...h.log, nights: h.log.nights.filter((night) => !gone.has(night)) } }, was = nightsIn(h), now = nightsIn(next);
  const hers = (nights) => { const by = new Map(); for (const night of nights) for (const name of night.names) by.set(foldName(name), (by.get(foldName(name)) || 0) + 1); return by; }, before = hers(was), after = hers(now);
  const nights = was.length - now.length, stage = stageSum(h.log.nights) - stageSum(next.log.nights) - nights, twice = twiceIn(h), left = twiceIn(next), groups = (all) => all.filter((night) => night.names.length > 1).length;
  return normalizeHousehold({ ...next, log: { ...next.log, earlier: (h.log.earlier || 0) + nights, earlierGroups: (h.log.earlierGroups || 0) + groups(was) - groups(now), earlierStage: (h.log.earlierStage || 0) + stage,
    twice: Object.fromEntries([...new Set([...Object.keys(twice), ...Object.keys(h.log.twice || {})])].map((column) => [column, (h.log.twice?.[column] || 0) + (twice[column] || 0) - (left[column] || 0)])),
    rows: h.log.rows.map((row) => { const key = foldName(row.name), more = (before.get(key) || 0) - (after.get(key) || 0); return more > 0 ? { ...row, earlier: (row.earlier || 0) + more } : row; }) } });
};
// What his stage goes by where it goes by nights or scenes, as it has always been counted, so that no stage he has reached is taken back.
const stageKey = (night) => (night.sceneId ? `scene:${night.sceneId}` : `${night.date}|${night.report || night.arrangement || ""}|${[night.name, ...(night.with || [])].map(foldName).sort().join("+")}`);
// (One with an older woman is two: nightExtras `older`.)
const stageSum = (nights) => new Set(nights.map(stageKey)).size + new Set(nights.filter((night) => night.older).map(stageKey)).size;
const stageNights = (household, { scenes = false } = {}) => {
  // Played scenes only: never a night a standing arrangement logged.
  return stageSum(scenes ? household.log.nights.filter((night) => !night.arrangement) : household.log.nights) + (scenes ? 0 : (household.log.earlier || 0) + (household.log.earlierStage || 0));
};
// Played scenes by partner: each woman of a night counts 1 the first time and `samePartner` (½ in Fate) every time
// after, so new partners raise his stage faster than the same one again. In the order they were played; a night is
// counted once however many of its women's rows the log keeps.
const scenesByPartner = (h) => {
  const seen = new Set();
  const had = new Set();
  const older = new Set(h.log.nights.filter((night) => night.older && night.sceneId).map((night) => `${night.sceneId}|${foldName(night.name)}`));
  let count = 0;
  const nights = h.log.nights.filter((night) => !night.arrangement)
    .map((night, at) => ({ night, at })).sort((a, b) => String(a.night.date).localeCompare(String(b.night.date)) || a.at - b.at);
  for (const { night } of nights) {
    const women = [night.name, ...(night.with || [])].map(foldName).filter(Boolean);
    const key = night.sceneId ? `scene:${night.sceneId}` : `${night.date}|${night.report || ""}|${[...women].sort().join("+")}`;
    if (seen.has(key)) continue;
    seen.add(key);
    for (const woman of women) {
      count += (had.has(woman) ? h.settings.samePartner : 1) * (older.has(`${night.sceneId}|${woman}`) ? 2 : 1);
      had.add(woman);
    }
  }
  return Math.round(count * 100) / 100;
};
// What the tiers go by, and where he stands on them ("Fix the code … stamina stage tracked by the game", HazePURPLEx,
// 2026-12-11): { by: "times" | "nights" | "scenes", count, tier, next: { name, from } | null, tiers }. The stage he is in is the
// last whose `from` the count has reached; the next one starts when the count passes its `from`.
export const stageOf = (household) => stageIn(normalizeHousehold(household));
// The same, for records already in shape (a night logged in applyOps, the Advisor's block): read every night, so
// shaping the whole household again for each would be wasted.
const stageIn = (h) => {
  const by = h.settings.tiersBy;
  // Played scenes by partner when the same one counts less (samePartner below 1): otherwise each night once, as before.
  const count = by === "nights" ? stageNights(h) : by === "scenes" ? (h.settings.samePartner < 1 ? scenesByPartner(h) : stageNights(h, { scenes: true })) : totalTimes(h) + new Set(h.log.nights.filter((night) => night.older).map(stageKey)).size;
  const tiers = tiersOf(h.settings);
  const at = tiers.filter((tier) => count >= tier.from).at(-1) || null;
  return { by, count, tier: tierAt(h.settings, count), most: at?.most ?? null, next: tiers.find((tier) => tier.from > count) || null, tiers };
};
// As the AI and the panel say it: "Nights: 14 (Mastery; Apex after night 25)", "Times: 30 (Skilled)".
export const stageText = (household) => stageTextIn(normalizeHousehold(household));
const stageTextIn = (h) => {
  const s = stageIn(h);
  const unit = { nights: "night", scenes: "played scene", times: "time" }[s.by];
  const next = s.next ? `${s.next.name} after ${unit} ${s.next.from}` : "";
  // Before the first stage ("Eager 3, …" and only 1 so far), what comes first; in one, it and what comes next.
  return `${{ nights: "Nights", scenes: "Played scenes", times: "Times" }[s.by]}: ${s.count}${s.tier ? ` (${s.tier}${next ? `; ${next}` : ""})` : next ? ` (no stage yet; ${next})` : ""}`;
};
// A log column as the Bedroom's practices name it ("edge of the bed" is "Edge of the Bed"), or as counted.
const actLabel = (h, column) => h.bedroom.practices.find((practice) => foldName(practice.counts || practice.name) === foldName(column))?.name || column;
// The Bedroom tab's summary: nights, different partners, the stage, and what is done most (the log's column with the
// highest total), with its total. Counts only: the game's own records, nothing the AI writes.
export const bedroomSummary = (household) => {
  const h = inShape(household);
  const top = Object.entries(actTotals(h)).filter(([column, total]) => column !== HER_OWN && total > 0).sort((a, b) => b[1] - a[1])[0] || null;
  return { nights: nightsCount(h), times: totalTimes(h), partners: statCounts(h).partners, stage: stageIn(h), mostOften: top ? { name: actLabel(h, top[0]), count: top[1] } : null };
};

// Her time with him, for her card ("Her intimate record on her card", HazePURPLEx, 2026-12-11), all from the log:
// { nights, first, last, regular, acts: [{ name, count }] (most first), recent: [{ date, with }] (newest first, 5) }.
// Null where the log has nothing of her.
export const togetherWith = (household, name) => {
  const h = inShape(household);
  const is = (other) => same(other, name);
  const nights = nightsIn(h).filter((night) => night.names.some(is));
  const row = h.log.rows.find((entry) => is(entry.name)) || null;
  if (!nights.length && !row?.times && !row?.earlier) return null;
  const dates = nights.map((night) => night.date).filter(Boolean).sort();
  const lover = h.lovers.find((entry) => is(entry.name));
  const regular = h.arrangements.find((entry) => entry.active !== false && arrangementPeople(h, entry).some(is));
  return {
    nights: nightsHers(row, nights.length),
    first: lover?.firstNight || dates[0] || "",
    last: row?.lastNight || dates.at(-1) || "",
    regular: regular ? regular.every : "",
    acts: Object.entries(row?.counts || {}).filter(([, count]) => count > 0).sort((a, b) => b[1] - a[1]).map(([act, count]) => ({ name: actLabel(h, act), count })),
    recent: [...nights].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 5).map((night) => ({ date: night.date, with: night.rows.find((one) => is(one.name))?.with || night.names.filter((other) => !is(other)) })),
  };
};

// --- Changes ----------------------------------------------------------------------------
//
// Every change is a record-level operation, { kind, op, fields }, whether a keeper wrote it as a [HOUSEHOLD] line or
// it was read off a report. applyOps applies them in order and says what changed in plain words.

const KEY_ALIASES = {
  // What she won't do, on her profile ("What she won't do", 2026-12-11).
  wont: "limits", wontdo: "limits", willnotdo: "limits", refuses: "limits", hardlimits: "limits", boundaries: "limits", nogos: "limits",
  firstnight: "firstNight", first: "firstNight", cheatingon: "cheatingOn", cheating: "cheatingOn", partner: "cheatingOn",
  lastspoke: "lastSpoke", blackcard: "card", hasnumber: "number", who: "with", women: "with", schedule: "every", how: "every", bloomedon: "bloomed", blooming: "bloomed",
  raisedby: "raisedBy", newname: "newName", rename: "newName", level: "level", child: "child",
  // As the AI words them too (review, 2026-12-10).
  duedate: "due", dueon: "due", expected: "due", expecteddue: "due", wheretheymet: "met", howtheymet: "met", metat: "met", metwhere: "met", wheremet: "met",
  conceivedon: "conceived", dateconceived: "conceived", bornon: "born", birthdate: "born", dateofbirth: "born", joinedon: "joined", joindate: "joined",
  lastspokeon: "lastSpoke", lastcontact: "lastSpoke", lasttalked: "lastSpoke", togethersince: "since", bridesince: "since", firstnighton: "firstNight",
  dateoffirstnight: "firstNight", firstnightdate: "firstNight", fullname: "name", childname: "name", childsname: "name", mothername: "mother", mothersname: "mother",
  frequency: "every", howoften: "every", occupation: "job", profession: "job", work: "job", appearance: "looks", look: "looks", suspicionlevel: "level",
  note: "notes", renameto: "newName", phone: "number", phonenumber: "number", hascard: "card", hasblackcard: "card", cheatingwith: "cheatingOn",
  // An affair's (normalizeLover).
  partnerrole: "partnerRole", partnerjob: "partnerRole", husbandjob: "partnerRole", whoheis: "partnerRole", herpartnerrole: "partnerRole", partneris: "partnerRole",
  theyare: "tie", partnertie: "tie",
  partnerknows: "partnerKnows", doesheknow: "partnerKnows", husbandknows: "partnerKnows", hisknowledge: "partnerKnows", partnersuspects: "partnerKnows",
  deceives: "deceiving", hedeceives: "deceiving", keepingitfrom: "deceiving", hidingitfrom: "deceiving", hiddenfrom: "deceiving", keptfrom: "deceiving", secretfrom: "deceiving",
  // A secret girlfriend's coming out (normalizeGirlfriend).
  foundout: "foundOut", foundouton: "foundOut", discovered: "foundOut", discoveredon: "foundOut", cameout: "foundOut", foundby: "foundBy", whofound: "foundBy", discoveredby: "foundBy", foundoutby: "foundBy",
  wheretheymeet: "meets", meetat: "meets", meetsat: "meets", meetingplace: "meets", theymeet: "meets",
  quiet: "cover", keptquiet: "cover", howkeptquiet: "cover", secrecy: "cover", howtheyhideit: "cover",
  gives: "allowance", provides: "allowance", sheprovides: "allowance", shepays: "allowance", pays: "allowance",
  per: "allowanceEvery", allowanceevery: "allowanceEvery", allowanceper: "allowanceEvery", into: "allowanceTo", paidinto: "allowanceTo", allowanceto: "allowanceTo",
  reaches: "reach", network: "reach", influence: "reach", familystanding: "standing", position: "standing",
  birthcontrol: "control", onbirthcontrol: "control", contraception: "control",
  drive: "voice", drivenby: "voice", whichvoice: "voice", reason: "why", because: "why",
};
const keyOf = (raw) => {
  const flat = String(raw || "").toLowerCase().replace(/[^a-z]/g, "");
  return KEY_ALIASES[flat] || flat;
};
// Out of 100, as the record itself is told ("suspicion 40/100"): "55/100" and "55%" were read as none at all. undefined for no number.
const suspicionSaid = (fields) => scoreSaid(fields.level ?? fields.suspicion, 100) ?? undefined;
const RECORD_KINDS = new Set(["bride", "girlfriend", "lover", "pregnancy", "child", "chronicle", "night", "suspicion", "sister", "member", "cult", "contact", "arrangement", "profile", "spoke"]);

const upsert = (records, match, make, update) => {
  const index = records.findIndex(match);
  if (index < 0) return [...records, make()];
  return records.map((record, at) => (at === index ? update(record) : record));
};
const pick = (fields, keys) => Object.fromEntries(keys.filter((key) => fields[key] !== undefined && fields[key] !== "").map((key) => [key, fields[key]]));

// Whoever of his children, or of those after them, a parent's name means on `date` ({ row }), or null: never a woman of his by the same name, nor one
// who was still a child that day, whose name is then somebody else's.
const ofHisFamily = (h, written, date) => {
  if (!written) return null;
  if ([...h.brides, ...h.girlfriends, ...h.lovers].some((row) => same(row.name, written)) || h.pregnancies.some((row) => same(row.mother, written))) return null;
  const rows = [...h.children, ...(h.family || [])].filter((row) => row.name && (!row.born || !date || (ageOn(row.born, date) ?? 0) >= 18)), name = nameIn(rows.map((row) => row.name), written), row = rows.find((one) => same(one.name, name));
  return row ? { row } : null;
};
// Whether a mother's name is, word for word, that of one of them who is still a child on `date`: nothing is filed of her, neither his nor hers.
const isSmall = (h, written, date) => Boolean(written) && ![...h.brides, ...h.girlfriends, ...h.lovers].some((row) => same(row.name, written)) && [...h.children, ...(h.family || [])].some((row) => same(row.name, written) && row.born && (ageOn(row.born, date) ?? 18) < 18);
const smallNote = (name) => `${name} is a child in your family, so nothing was filed: a woman of the same name needs her full name`;
const withFamilyRow = (h, row, change) => ({ ...h, children: h.children.map((one) => (one === row ? normalizeChild({ ...one, ...change }) : one)), ...(h.family ? { family: relativesOf(h.family.map((one) => (one === row ? { ...one, ...change } : one))) } : {}) });
// A child line about somebody who comes after his children, by the records and never by a word: one whose mother or father is a child of his, or of
// theirs, or who is kept there already. Null where it is about a child of his own.
// The day a child was born where its line gives no whole date: its age ("age: 6", "born: 6 years ago", "3 months old") or its year or month
// ("2013", "June 2013", the last of its days, so never older than it was said to be). "" for none. (It was born that very day: a boy of six
// taken in was a newborn.)
const bornLoosely = (fields, date) => {
  const born = oneLine(fields.born, 60), told = oneLine(fields.age, 40) || (/\b(?:ago|old)\b/i.test(born) ? born : "");
  if (!isGameDate(date)) return "";
  if (told) {
    const many = Number(told.match(/\d+/)?.[0] ?? { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 }[told.toLowerCase().match(/[a-z]+/)?.[0]] ?? NaN);
    if (!(many >= 0 && many <= 130)) return "";
    if (/\b(?:day|week)s?\b/i.test(told)) return addGameDays(date, -many * (/week/i.test(told) ? 7 : 1)) || "";
    return addGameMonths(date, -many * (/\bmonths?\b/i.test(told) ? 1 : 12)) || "";
  }
  const year = born.match(/\b\d{4}\b/)?.[0];
  if (!year) return "";
  const month = monthOf(born.match(/[a-z]{3,9}/i)?.[0]), next = month ? addGameMonths(iso(Number(year), month, 1), 1) : iso(Number(year) + 1, 1, 1), last = next && addGameDays(next, -1);
  return !last ? "" : diffGameDays(last, date) >= 0 ? last : diffGameDays(iso(Number(year), month || 1, 1), date) >= 0 ? date : "";
};
const laterChild = (h, { name, mother, fields, op, date, born, loosely = "" }) => {
  const father = oneLine(fields.father, 80), parent = ofHisFamily(h, mother, date) || ofHisFamily(h, father, date), rows = h.family || [];
  const mine = (row) => !parent || row.parents.some((one) => same(one, parent.row.name));
  const at = rows.findIndex((row) => (name ? same(row.name, name) : !row.name) && mine(row)), unnamed = name && parent ? rows.findIndex((row) => !row.name && mine(row)) : -1;
  if (!parent && (at < 0 || !name || h.children.some((child) => same(child.name, name)))) return null;
  const found = at >= 0 ? at : unnamed, said = name || `${parent.row.name}'s child`;
  if (op === "remove") return found >= 0 ? { household: { ...h, family: rows.filter((_, index) => index !== found) }, notes: [`${said} off the family tree`] } : { household: h, notes: [] };
  const other = parent && oneLine([mother, father].find((one) => one && !same(ofHisFamily(h, one, date)?.row.name, parent.row.name)) || "", 80) || (parent && !(found >= 0) ? partnerNow(parent.row)?.name || "" : "");
  const given = { ...pick({ ...fields, born: born || (rows[found]?.born ? "" : loosely) }, ["name", "born", "notes"]), ...(fields.newName ? { name: fields.newName } : {}), ...(fields.adopted !== undefined ? { adopted: yes(fields.adopted) } : {}), ...(parent ? { parents: [parent.row.name, other || (found >= 0 ? rows[found].parents[1] : "")] } : {}) };
  if (found >= 0) return { household: kinFollow({ ...h, family: relativesOf(rows.map((row, index) => (index === found ? { ...row, ...given } : row))) }, rows[found].name, given.name), notes: [`${said} updated`] };
  const next = parent.row.due ? withFamilyRow(h, parent.row, { due: "" }) : h;
  return { household: { ...next, family: withIds(relativesOf([...rows, { born: date, ...given }]), "kin", (row) => row.name || row.parents[0]) }, notes: [`${name || "a child"} born to ${parent.row.name}${other ? ` and ${other}` : ""}`] };
};

// A `soft` op (read off a report) fills what a record lacks and never overwrites what it has.
// Its person is the one the records know (resolvedFields) unless the op says it was `resolved` already.
const applyOne = (household, { kind, op, fields: written, soft = false, resolved = false }, { date = "", cult: inCult = "" } = {}) => {
  const h = household;
  const notes = [];
  const fields = resolved ? written : resolvedFields(h, kind, written);
  // A day that has been (a night, a chronicle line, since, born) is the latest such day; one ahead (due, from, until)
  // the next (review, 2026-12-10).
  const when = (value) => pastDate(value, date) || "";
  // ("from: next Sunday" began at once: saidDay.js reads the day's name.)
  const ahead = (value) => saidWhen(value, date) || "";
  if (kind === "bride") {
    const name = oneLine(fields.name, 80);
    if (!name) return { household: h, notes };
    const match = (bride) => same(bride.name, name);
    if (op === "remove") {
      if (!h.brides.some(match)) return { household: h, notes };
      return { household: { ...h, brides: h.brides.filter((bride) => !match(bride)), lovers: h.lovers.map((lover) => (same(lover.name, name) ? { ...lover, bride: false } : lover)) }, notes: [`${name} left the roster`] };
    }
    const given = pick({ ...fields, since: fields.since ? when(fields.since) : undefined }, ["age", "job", "looks", "since", "rank", "notes"]);
    const existed = h.brides.some(match);
    const brides = upsert(h.brides, match, () => normalizeBride({ name, since: date, ...given }), (bride) => normalizeBride({ ...bride, ...given, ...(fields.newName ? { name: fields.newName } : {}) }));
    // A girlfriend who becomes his Bride leaves the girlfriends.
    const wasGirlfriend = h.girlfriends.some(match);
    const next = { ...h, brides, girlfriends: h.girlfriends.filter((girlfriend) => !match(girlfriend)), lovers: h.lovers.map((lover) => (same(lover.name, name) ? { ...lover, bride: true } : lover)) };
    return { household: existed && fields.newName ? renamedEverywhere(next, name, fields.newName) : next, notes: [existed ? `${name} updated` : wasGirlfriend ? `${name}: girlfriend to Bride` : `${name} joined the roster`] };
  }
  if (kind === "girlfriend") {
    const name = oneLine(fields.name, 80);
    if (!name) return { household: h, notes };
    const match = (girlfriend) => same(girlfriend.name, name);
    if (op === "remove") return h.girlfriends.some(match) ? { household: { ...h, girlfriends: h.girlfriends.filter((girlfriend) => !match(girlfriend)) }, notes: [`${name} is no longer his girlfriend`] } : { household: h, notes };
    // Already his Bride: she is more than that.
    if (h.brides.some((bride) => same(bride.name, name))) return { household: h, notes };
    const given = pick({ ...fields, since: fields.since ? when(fields.since) : undefined, foundOut: fields.foundOut ? when(fields.foundOut) : undefined, suspicion: suspicionSaid(fields) }, ["age", "job", "looks", "since", "notes", "secret", "deceiving", "cover", "suspicion", "foundOut", "foundBy"]);
    const existed = h.girlfriends.some(match);
    const girlfriends = upsert(h.girlfriends, match, () => normalizeGirlfriend({ name, since: date, ...given }), (girlfriend) => normalizeGirlfriend({ ...girlfriend, ...given, ...(fields.newName ? { name: fields.newName } : {}) }));
    const next = { ...h, girlfriends };
    return { household: existed && fields.newName ? renamedEverywhere(next, name, fields.newName) : next, notes: [existed ? `${name} updated` : `${name} is now his girlfriend`] };
  }
  if (kind === "lover") {
    const name = oneLine(fields.name, 80);
    if (!name) return { household: h, notes };
    const match = (lover) => same(lover.name, name);
    if (op === "remove") return h.lovers.some(match) ? { household: { ...h, lovers: h.lovers.filter((lover) => !match(lover)) }, notes: [`${name} off the lovers`] } : { household: h, notes };
    const given = pick({ ...fields, firstNight: fields.firstNight ? when(fields.firstNight) : undefined, bride: fields.bride !== undefined ? yes(fields.bride) : undefined },
      ["met", "firstNight", "cheatingOn", "rank", "notes", "bride", "voice", "partnerRole", "tie", "partnerKnows", "deceiving", "meets", "cover", "allowance", "allowanceEvery", "allowanceTo", "reach", "standing"]);
    // "no", "not cheating", "single", "No (single)": nobody (cheatingFrom).
    if (given.cheatingOn) given.cheatingOn = cheatingFrom(given.cheatingOn);
    // A status the line gives, dated as a stage of the affair, with why where it says (withAffairStatus).
    const status = affairStatusOf(fields.status);
    const existed = h.lovers.some(match);
    const lovers = upsert(h.lovers, match, () => normalizeLover({ name, bride: h.brides.some((bride) => same(bride.name, name)), ...given, status: status || "ongoing", stages: [{ date: given.firstNight || date, status: status || "ongoing", why: oneLine(fields.why, 200) }] }),
      (lover) => normalizeLover(soft ? { ...given, ...Object.fromEntries(Object.entries(lover).filter(([, value]) => value !== "" && value !== false)) } : { ...lover, ...given, ...(fields.newName ? { name: fields.newName } : {}) }));
    let next = { ...h, lovers };
    const notes = [existed ? `${name} updated` : `${name} added to the lovers`];
    if (existed && status && !soft) {
      const moved = withAffairStatusIn(next, h.lovers.find(match).id, status, { date, why: fields.why });
      if (moved !== next) { next = moved; notes.push(`${name}: the affair is ${status}`); }
    }
    return { household: existed && !soft && fields.newName ? renamedEverywhere(next, name, fields.newName) : next, notes };
  }
  if (kind === "pregnancy") {
    const mother = oneLine(fields.mother || fields.name, 80);
    if (!mother) return { household: h, notes };
    // (A daughter's, or a grandchild's: theirs, and no pregnancy of his. Kept on their own record till it is born: family/livingOn.js.)
    const theirs = ofHisFamily(h, mother, date);
    if (theirs) {
      const began = fields.conceived ? when(fields.conceived) : "", due = op === "remove" ? "" : (fields.due && ahead(fields.due)) || theirs.row.due || addGameDays(began || date, h.settings.pregnancyDays) || "";
      return { household: withFamilyRow(h, theirs.row, { due }), notes: [due ? `${theirs.row.name} is expecting, due ${due}` : `${theirs.row.name}'s pregnancy ended`] };
    }
    if (op !== "remove" && isSmall(h, mother, date)) return { household: h, notes, refused: smallNote(mother) };
    const match = (entry) => same(entry.mother, mother);
    if (op === "remove") return h.pregnancies.some(match) ? { household: { ...h, pregnancies: h.pregnancies.filter((entry) => !match(entry)), ...(h.expecting ? { expecting: h.expecting.filter((entry) => !match(entry)) } : {}) }, notes: [`${mother}'s pregnancy ended`] } : { household: h, notes };
    const conceived = fields.conceived ? when(fields.conceived) : "";
    const lover = h.lovers.find((entry) => same(entry.name, mother));
    const kind = oneLine(fields.kind, 20) || (h.brides.some((bride) => same(bride.name, mother)) ? "Bride" : lover?.cheatingOn ? "secret" : "lover");
    const raisedBy = fields.raisedBy || (kind === "secret" ? lover?.cheatingOn?.replace(/\s*\(.*\)\s*$/, "") || "" : "");
    const due = fields.due ? ahead(fields.due) : "";
    const existed = h.pregnancies.some(match);
    const pregnancies = upsert(h.pregnancies, match,
      () => normalizePregnancy({ mother, kind, conceived: conceived || date, due: due || addGameDays(conceived || date, h.settings.pregnancyDays) || "", raisedBy, notes: fields.notes, ...(lover && !lover.bride ? { affair: lover.id } : {}) }),
      (entry) => normalizePregnancy({ ...entry, ...pick({ kind: fields.kind, conceived, due, raisedBy: fields.raisedBy, notes: fields.notes }, ["kind", "conceived", "due", "raisedBy", "notes"]) }));
    // (What nobody had been told of is told: this is it.)
    return { household: { ...h, pregnancies, ...(h.expecting ? { expecting: h.expecting.filter((entry) => !match(entry)) } : {}) }, notes: [existed ? `${mother}'s pregnancy updated` : `${mother} is pregnant`] };
  }
  if (kind === "child") {
    const name = oneLine(fields.name, 80);
    const mother = oneLine(fields.mother, 80);
    if (!name && !mother) return { household: h, notes };
    const born = fields.born ? when(fields.born) : "", loosely = born ? "" : bornLoosely(fields, date);
    const after = laterChild(h, { name, mother, fields, op, date, born, loosely });
    if (after) return after;
    if (op !== "remove" && isSmall(h, mother, date)) return { household: h, notes, refused: smallNote(mother) };
    // A child is found by name, and by its mother too when she is given ("Leo" of Mia is not Ava's Leo: review,
    // 2026-12-10); else an unnamed one of the mother's (naming a newborn), else her only one.
    const at = (() => {
      if (name && mother) {
        const both = h.children.findIndex((child) => same(child.name, name) && (!child.mother || same(child.mother, mother)));
        return both >= 0 ? both : h.children.findIndex((child) => !child.name && same(child.mother, mother));
      }
      if (name) return h.children.findIndex((child) => same(child.name, name));
      const unnamed = h.children.findIndex((child) => !child.name && same(child.mother, mother));
      return unnamed >= 0 ? unnamed : h.children.findIndex((child) => same(child.mother, mother));
    })();
    const label = name || `${mother}'s child`;
    if (op === "remove") return at >= 0 ? { household: { ...h, children: h.children.filter((_, index) => index !== at) }, notes: [`${label} off the ledger`] } : { household: h, notes };
    const given = pick({ ...fields, born: born || (h.children[at]?.born ? "" : loosely) || undefined, secret: fields.secret !== undefined ? yes(fields.secret) : undefined, suspicion: suspicionSaid({ suspicion: fields.suspicion }), adopted: fields.adopted !== undefined ? yes(fields.adopted) : undefined }, ["name", "born", "mother", "father", "adopted", "secret", "raisedBy", "suspicion", "notes", "path"]);
    const existed = at >= 0;
    const pregnancy = mother ? h.pregnancies.find((entry) => same(entry.mother, mother)) : null;
    // An update naming the child of a mother still pregnant, with no born date and no "born": the name is kept on the
    // pregnancy, which goes on (review, 2026-12-10: it had ended her pregnancy with a birth that day).
    const saysBorn = Boolean(fields.born) || Object.entries(fields).some(([key, value]) => !key.startsWith("__") && typeof value === "string" && /\bborn\b/i.test(value));
    if (!existed && pregnancy && op !== "add" && !saysBorn) {
      const chosen = `name chosen: ${name}`;
      if (!name || pregnancy.notes.includes(chosen)) return { household: h, notes };
      return { household: { ...h, pregnancies: h.pregnancies.map((entry) => (entry === pregnancy ? { ...entry, notes: oneLine([entry.notes, chosen].filter(Boolean).join("; "), 300), life: normalizeLife({ ...entry.life, names: { ...entry.life?.names, any: name } }) } : entry)) }, notes: [`${mother}'s baby is to be named ${name}`] };
    }
    const children = existed
      ? h.children.map((child, index) => (index === at ? normalizeChild({ ...child, ...given, ...(fields.newName ? { name: fields.newName } : {}) }) : child))
      : [...h.children, normalizeChild({ ...careFields(pregnancy), ...lifeToChild(pregnancy), born: date, secret: pregnancy?.kind === "secret", raisedBy: pregnancy?.raisedBy, ...(pregnancy?.affair ? { affair: pregnancy.affair } : {}), ...given })];
    // A child added for a mother who was pregnant is that pregnancy born.
    const pregnancies = !existed && pregnancy ? h.pregnancies.filter((entry) => entry !== pregnancy) : h.pregnancies;
    // The other of twins, unnamed until a line names it (the unnamed one of the same mother, above).
    if (!existed && pregnancy?.life?.twins) children.push(normalizeChild({ ...children.at(-1), id: "", name: "", ...lifeToChild(pregnancy, 1) }));
    return { household: kinFollow({ ...h, children, pregnancies }, existed ? h.children[at].name : "", existed ? children[at].name : ""), notes: [existed ? `${label} updated` : `${name || "a child"} born to ${mother || "the household"}`] };
  }
  if (kind === "chronicle") {
    const line = oneLine(fields.text || fields.line || fields.what, CHRONICLE_CHARS);
    if (!line) return { household: h, notes };
    // A date it cannot read ("tonight") is today's (review, 2026-12-10: it was filed undated).
    const at = fields.date ? when(fields.date) || date : date;
    if (op === "remove") return { household: { ...h, chronicle: h.chronicle.filter((entry) => foldName(entry.text) !== foldName(line)) }, notes: ["a chronicle line removed"] };
    if (h.chronicle.some((entry) => entry.date === at && foldName(entry.text) === foldName(line))) return { household: h, notes };
    return { household: { ...h, chronicle: [...h.chronicle, { id: "", date: at, text: line }] }, notes: ["chronicle"] };
  }
  if (kind === "suspicion") {
    const name = oneLine(fields.child || fields.name, 80);
    const mother = oneLine(fields.mother, 80);
    const level = suspicionSaid(fields);
    if (level === undefined) return { household: h, notes };
    // By its name (of that mother, when she is given), or by its mother alone: her unnamed child, else her only one
    // (review, 2026-12-10: an unnamed child could not be reached).
    let at = name ? h.children.findIndex((child) => same(child.name, name) && (!mother || same(child.mother, mother))) : -1;
    if (at < 0 && !name && mother) {
      const hers = h.children.filter((child) => same(child.mother, mother));
      const unnamed = hers.find((child) => !child.name);
      at = unnamed ? h.children.indexOf(unnamed) : hers.length === 1 ? h.children.indexOf(hers[0]) : -1;
    }
    if (at < 0) return { household: h, notes };
    const child = h.children[at];
    return { household: { ...h, children: h.children.map((entry, index) => (index === at ? { ...entry, suspicion: level, notes: fields.note ? oneLine(fields.note, 300) : entry.notes } : entry)) }, notes: [`suspicion of ${child.name || `${child.mother}'s child`}: ${level}`] };
  }
  // A cult of his: founded, changed or ended.
  if (kind === "cult") {
    const name = oneLine(fields.name, 80);
    if (!name) return { household: h, notes };
    const match = (cult) => sameCult(cult.name, name);
    const was = h.cults.find(match);
    if (op === "remove") return was ? { household: { ...h, cults: h.cults.filter((cult) => !match(cult)) }, notes: [`${was.name} disbanded`] } : { household: h, notes };
    if (!was && h.cults.length >= mostOf("m-groups")) return { household: h, notes };
    const given = pick({ head: fields.head, ranks: fields.ranks, rules: fields.rules, duties: fields.duties, secret: fields.secret !== undefined ? yes(fields.secret) : undefined, voice: fields.voice }, ["head", "ranks", "rules", "duties", "secret", "voice"]);
    // "Spread it in Leeds": it takes root there from this day (regions/his/faith.js). Only ever by a line of his.
    const place = oneLine(fields.place, 80);
    if (place && !soft && dateOf(date)) given.followers = withStart(was?.followers, { place, date: dateOf(date) });
    const cults = upsert(h.cults, match, () => normalizeCult({ name, members: [], ...given }), (cult) => normalizeCult({ ...cult, ...given, ...(fields.newName ? { name: fields.newName } : {}) }));
    return { household: { ...h, cults }, notes: [`${name} ${was ? (place ? `takes root in ${place}` : "updated") : "founded"}`] };
  }
  // Someone in one of his cults ("sister", as the one order's lines were written): the cult named, else the channel's
  // own (`inCult`), else the one whose ranks have the rank given, else the only or first one.
  if (kind === "sister" || kind === "member") {
    const name = oneLine(fields.name, 80);
    if (!name || !h.cults.length) return { household: h, notes };
    const said = oneLine(fields.cult || fields.order, 80);
    // A cult named as it is not quite called falls back to the one whose ranks have her rank (review, 2026-12-10).
    const byRank = fields.rank ? h.cults.find((entry) => cultRanks(entry).some((rank) => sameCult(rank, fields.rank))) : null;
    const cult = cultNamed(h, said) || (!said && cultNamed(h, inCult)) || byRank || (!said ? h.cults[0] : null);
    if (!cult) return { household: h, notes: [`${said}: no such cult`] };
    const match = (member) => same(member.name, name);
    if (soft && cult.members.some(match)) return { household: h, notes };
    const withMembers = (members) => ({ ...h, cults: h.cults.map((entry) => (entry === cult ? { ...entry, members } : entry)) });
    if (op === "remove") return cult.members.some(match) ? { household: withMembers(cult.members.filter((member) => !match(member))), notes: [`${name} left ${cult.name}`] } : { household: h, notes };
    const ranks = cultRanks(cult);
    const rank = fields.rank ? ranks.find((entry) => sameCult(entry, fields.rank)) || oneLine(fields.rank, 30) : "";
    const joined = fields.joined || fields.bloomed;
    const given = pick({ rank, joined: joined ? when(joined) : undefined, notes: fields.notes }, ["rank", "joined", "notes"]);
    const was = cult.members.find(match);
    // Her devotion, set or moved ("+5"), and whether she has turned on it.
    const devotion = String(fields.devotion ?? "").match(/[+-]?\s*\d+/)?.[0].replace(/\s+/g, "");
    if (devotion) given.devotion = /^[+-]/.test(devotion) ? devotionOf(was?.devotion) + Math.max(-30, Math.min(30, Number(devotion))) : Number(devotion);
    if (fields.betrayed !== undefined) given.betrayed = yes(fields.betrayed);
    const members = upsert(cult.members, match, () => normalizeMember({ name, rank: ranks[0] || "", joined: date, ...given }), (member) => normalizeMember({ ...member, ...given, ...(fields.newName ? { name: fields.newName } : {}) }));
    const now = members.find(match);
    return { household: withMembers(members), notes: [!was ? `${name} joined ${cult.name}${now?.rank ? ` as ${now.rank}` : ""}` : now?.betrayed && !was.betrayed ? `${name} has turned on ${cult.name}` : was.rank !== now?.rank ? `${name} is now ${now?.rank} of ${cult.name}` : now?.devotion !== was.devotion ? `${name} is ${devotionWord(now.devotion)} to ${cult.name} (${was.devotion} → ${now.devotion})` : `${name} updated`] };
  }
  // A report's woman seen on a day: her contact's last spoke moves to it, never back, and nobody is added by it.
  if (kind === "spoke") {
    const name = oneLine(fields.name, 80);
    const at = fields.date ? when(fields.date) || date : date;
    const found = h.contacts.find((contact) => same(contact.name, name));
    if (!found || !at || (found.lastSpoke && diffGameDays(at, found.lastSpoke) >= 0)) return { household: h, notes };
    return { household: { ...h, contacts: h.contacts.map((contact) => (contact === found ? { ...contact, lastSpoke: at } : contact)) }, notes };
  }
  if (kind === "contact") {
    const name = oneLine(fields.name, 80);
    if (!name) return { household: h, notes };
    const match = (contact) => same(contact.name, name);
    if (op === "remove") return h.contacts.some(match) ? { household: { ...h, contacts: h.contacts.filter((contact) => !match(contact)) }, notes: [`${name} off the contacts`] } : { household: h, notes };
    const flag = (value) => (value === undefined || value === "" ? undefined : yes(value) || /^(given|has|got)/i.test(oneLine(value, 20)));
    const given = pick({ met: fields.met, status: fields.status, notes: fields.notes, since: fields.since ? when(fields.since) : undefined, lastSpoke: fields.lastSpoke ? when(fields.lastSpoke) : undefined, number: flag(fields.number), card: flag(fields.card) }, ["met", "status", "notes", "since", "lastSpoke", "number", "card"]);
    const existed = h.contacts.some(match);
    const contacts = upsert(h.contacts, match, () => normalizeContact({ name, since: date, ...given }), (contact) => normalizeContact({ ...contact, ...given, ...(fields.newName ? { name: fields.newName } : {}) }));
    return { household: existed && fields.newName ? renamedEverywhere({ ...h, contacts }, name, fields.newName) : { ...h, contacts }, notes: [existed ? `${name} updated` : `${name} added to the contacts`] };
  }
  if (kind === "arrangement") {
    const who = oneLine(fields.with || fields.name, 200);
    if (!who) return { household: h, notes };
    const match = (entry) => same(entry.with, who);
    if (op === "remove") return h.arrangements.some(match) ? { household: { ...h, arrangements: h.arrangements.filter((entry) => !match(entry)) }, notes: [`the arrangement with ${who} ended`] } : { household: h, notes };
    const given = pick({ every: fields.every, acts: fields.acts, notes: fields.notes, from: fields.from ? ahead(fields.from) : undefined, until: fields.until ? ahead(fields.until) : undefined, active: fields.active !== undefined ? yes(fields.active) : undefined }, ["every", "acts", "notes", "from", "until", "active"]);
    const existed = h.arrangements.some(match);
    const arrangements = upsert(h.arrangements, match, () => normalizeArrangement({ with: who, from: date, ...given }), (entry) => normalizeArrangement({ ...entry, ...given }));
    return { household: { ...h, arrangements }, notes: [existed ? `the arrangement with ${who} changed` : `arranged: ${who}, ${arrangements.find(match)?.every}`] };
  }
  if (kind === "profile") {
    const name = oneLine(fields.name, 80);
    if (!name) return { household: h, notes };
    const match = (profile) => same(profile.name, name);
    if (op === "remove") return h.profiles.some(match) ? { household: { ...h, profiles: h.profiles.filter((profile) => !match(profile)) }, notes: [`${name}'s profile removed`] } : { household: h, notes };
    const given = pick(fields, ["personality", "life", "likes", "limits", "notes", "band", "attraction", "experience", "size", "control", ...Object.keys(PROFILE_CARD)]);
    // A band or attraction he set on her card stays his.
    const own = h.profiles.find(match);
    if (own?.bandBy === "you") delete given.band;
    if (own?.attractionBy === "you") delete given.attraction;
    if (own?.looksBy === "you") delete given.looks;
    // Her experience and what she makes of his size are said once: his to change after that, in the Bedroom.
    for (const key of ["experience", "size"]) {
      if (own?.[key] || given[key] === undefined) delete given[key];
      else given[key] = oneLine(given[key], 20).toLowerCase();
    }
    if (given.attraction !== undefined) given.attraction = String(given.attraction).match(/\d+/)?.[0] || "";
    if (given.band !== undefined) given.band = bandOn(h, given.band);
    if (!Object.keys(given).length) return { household: h, notes };
    const profiles = upsert(h.profiles, match, () => normalizeProfile({ name, ...given }), (profile) => normalizeProfile({ ...profile, ...given }));
    return { household: { ...h, profiles }, notes: [`${name}'s profile`] };
  }
  if (kind === "night") {
    const name = oneLine(fields.name, 80);
    if (!name) return { household: h, notes };
    // Taken out: hers of the day given, the last filed of them, with the counts it brought. No such night, or no day
    // said: nothing is changed (it was filed as one more, BUGS.md B-25).
    if (op === "remove") {
      const day = fields.date ? when(fields.date) : "";
      const gone = day ? h.log.nights.findLast((night) => night.date === day && same(night.name, name)) : null;
      if (!gone) return { household: h, notes };
      // (One another woman was only on by this line goes with it. The others of a group's night no longer had her in it.)
      const night = nightsIn(h).find((one) => one.rows.includes(gone)), others = (night?.rows || []).filter((one) => one !== gone), along = !gone.shared && others.length && others.every((one) => one.shared) ? others : [];
      const out = [gone, ...along], left = h.log.nights.filter((one) => !out.includes(one)), again = left.some((one) => one.date === day && same(one.name, name));
      const without = (one) => { const { with: said, ...rest } = one, kept = (said || []).filter((other) => !same(other, name)); return { ...rest, ...(kept.length ? { with: kept } : {}) }; };
      const nights = left.map((one) => (one.with?.some((other) => same(other, name)) && (others.includes(one) || (!again && one.date === day)) ? without(one) : one));
      const rows = out.reduce((all, one) => rowsLess(all, one, actsOfNight(h, one)), h.log.rows).map((row) => (out.some((one) => same(one.name, row.name)) ? { ...row, lastNight: nights.filter((one) => same(one.name, row.name)).map((one) => one.date).sort().at(-1) || "" } : row));
      // Her first night was that one: it is the next she had now. One who was on his list of lovers for it alone comes off it with it.
      const lovers = h.lovers.flatMap((lover) => {
        if (lover.firstNight !== day || !out.some((one) => same(one.name, lover.name))) return [lover];
        const next = nights.filter((one) => same(one.name, lover.name)).map((one) => one.date).filter(Boolean).sort()[0] || "";
        return next || rows.some((row) => same(row.name, lover.name)) || lover.bride || lover.cheatingOn || lover.notes ? [{ ...lover, firstNight: next }] : [];
      });
      return { household: { ...h, lovers, log: { ...h.log, nights, rows } }, notes: [`the night of ${day} with ${name} taken out`] };
    }
    const at = fields.date ? when(fields.date) || date : date;
    // A night a time skip logged from its story (skipNights.js), or another woman's line of a night they shared, gives way to the fuller word on
    // it: the Advisor's line, a report of it, or its scene. Told of after, it had counted as a second night. And a line of the Advisor's written before the scene
    // was played, or before it was reported, gives way to that, with all it brought.
    if (fields.__shared && at && h.log.nights.some((night) => night.date === at && same(night.name, name) && (!night.arrangement || night.arrangement === FROM_SKIP))) return { household: h, notes };
    const brief = at && !fields.__byHand && !fields.__shared && fields.__arrangement !== FROM_SKIP ? h.log.nights.find((night) => night.date === at && same(night.name, name)
      && (night.arrangement === FROM_SKIP || night.shared || ((fields.__report || fields.__sceneId) && !night.arrangement && !night.report && !night.sceneId && !night.hand))) : null;
    if (brief) return applyOne({ ...h, log: { ...h.log, nights: h.log.nights.filter((night) => night !== brief), rows: h.log.rows.map((row) => rowsLess([row], brief, actsOfNight(h, brief))[0] || { ...row, times: 0, counts: {} }) } }, { kind, op, fields: written, soft, resolved }, { date, cult: inCult });
    // The same woman's night on the same day is filed once, however many times its report is pasted (the date compared
    // first: a long skip's arrangements file thousands of nights against a log of up to 2,000).
    // Fork: a night from a report is told apart by what the report says (where, and its counts), so a second or third
    // night with her the same day is filed too (a player's third night of one day went uncounted, 2026-12-09), while
    // the same report pasted again still is not. Any other night keeps the one-a-day rule.
    const report = fields.__report ? oneLine(fields.__report, 300) : "";
    // And a night an arrangement logs is its own: it never stops a reported night that day, nor one stops it (a daily
    // arrangement had kept every reported night of hers out of the log, 2026-12-09). Each kind is checked against its
    // own: a report against the same report, an arrangement against itself that day, any other night against others.
    const arrangement = fields.__arrangement ? oneLine(fields.__arrangement, 60) : "";
    const kindOf = (night) => (night.report ? "report" : night.arrangement ? "arrangement" : "other");
    const mine = report ? "report" : arrangement ? "arrangement" : "other";
    // A night logged by hand on the panel is always one more (a second the same day too: review, 2026-12-10). Any other
    // night line (a keeper's, the Advisor's) for a woman whose reported night of that day is filed is that night again.
    const byHand = Boolean(fields.__byHand);
    const sceneId = fields.__sceneId ? oneLine(fields.__sceneId, 60) : "";
    if (sceneId && h.log.nights.some(night => night.sceneId === sceneId && same(night.name, name))) return { household: h, notes };
    if (!sceneId && at && !byHand && h.log.nights.some((night) => night.date === at && same(night.name, name) && (
      (kindOf(night) === mine && (mine === "report" ? night.report === report : mine === "arrangement" ? night.arrangement === arrangement : true))
      || (mine === "other" && kindOf(night) === "report")))) return { household: h, notes };
    // The game plays every night with the Advisor on the scene screen and counts it there: a report of his of that day is that night told again,
    // however it words it or counts it. (Her own chat's report is a night of its own.)
    if (report && !sceneId && !fields.__hers && at && h.log.nights.some((night) => night.sceneId && night.date === at && same(night.name, name))) return { household: h, notes };
    // What is never a count, whatever its value: a column is added only for a number (review, 2026-12-10: "position:
    // missionary" and "mood: glowing" had become columns of the log).
    const reserved = new Set(["name", "date", "where", "times", "first", "firstNight", "cheatingOn", "met", "rank", "notes", "note", "kind", "bride", "acts", "with",
      "age", "place", "location", "venue", "position", "positions", "mood", "status", "time", "duration", "day", "night", "summary", "outcome", "newName"]);
    const others = nightWith(fields.with).filter((other) => !same(other, name));
    // "acts: oral 2, anal 1" counts as the reports' Acts line does.
    const fromActs = fields.acts ? actsFrom(fields.acts) : null;
    const all = Object.entries({ ...fields, ...(fromActs || {}), __labels: { ...(fields.__labels || {}), ...(fromActs?.__labels || {}) } })
      .filter(([key, value]) => !key.startsWith("__") && !reserved.has(key) && /^\s*\d+\s*(?:x|times?)?\s*$/i.test(String(value ?? "")))
      .map(([key, value]) => [oneLine(fields.__labels?.[key] || fromActs?.__labels?.[key] || key, 30).toLowerCase(), count(String(value).match(/\d+/)?.[0])])
      .filter(([column]) => COLUMN_RE.test(column));
    // ("bed 2, times 3" in an arrangement or a report says how many times it was: it had become a column of its own.)
    const counted = all.filter(([column]) => column !== "times"), many = count(fields.times) || all.find(([column]) => column === "times")?.[1] || 1;
    const columns = normalizeColumns([...h.log.columns, ...counted.map(([column]) => column)]);
    const before = h.log.rows.find((row) => same(row.name, name));
    // "times: 2" is how many times that night (an arrangement's nights say it); one when it says nothing.
    // Her last night is the latest she has had, whichever order the nights are filed in.
    const lastNight = before?.lastNight && (!at || diffGameDays(at, before.lastNight) > 0) ? before.lastNight : at;
    const row = { name: before?.name || name, times: (before?.times || 0) + many, counts: { ...(before?.counts || {}) }, lastNight, ...(before?.earlier ? { earlier: before.earlier } : {}) };
    for (const [column, value] of counted) if (columns.includes(column) && value) row.counts[column] = (row.counts[column] || 0) + value;
    const rows = before ? h.log.rows.map((entry) => (entry === before ? row : entry)) : [...h.log.rows, row];
    const lovers = h.lovers.some((lover) => same(lover.name, name))
      // (A night filed late may be from before what was her first.)
      ? h.lovers.map((lover) => (same(lover.name, name) && isGameDate(lover.firstNight) && isGameDate(at) && diffGameDays(at, lover.firstNight) > 0 ? { ...lover, firstNight: at } : lover))
      : [...h.lovers, normalizeLover({ name, firstNight: at, met: oneLine(fields.where || fields.met, 120), cheatingOn: oneLine(fields.cheatingOn, 120), rank: oneLine(fields.rank, 30), bride: h.brides.some((bride) => same(bride.name, name)) })];
    const tierBefore = stageIn(h).tier;
    const next = { ...h, lovers, log: { ...h.log, columns, rows, nights: [...h.log.nights, { name, date: at, ...(sceneId ? { sceneId } : {}), ...(report ? { report } : {}), ...(arrangement ? { arrangement } : {}), ...(others.length ? { with: others } : {}), ...nightExtras({ times: many, counts: mine === "other" ? Object.fromEntries(counted) : {}, shared: Boolean(fields.__shared), hand: byHand }) }] } };
    const tierNow = stageIn(next).tier;
    return { household: next.log.nights.length >= HOUSEHOLD_MOST.nights ? keptNights(next) : next, notes: [`a night with ${name}${others.length ? ` (with ${others.join(", ")})` : ""}`, ...(tierNow && tierNow !== tierBefore ? [`new tier: ${tierNow}`] : [])] };
  }
  return { household: h, notes };
};

// Past the most that are kept, the arranged ones go first and then the oldest, two hundred at a time.
const keptNights = (household) => {
  const h = inShape(household), arranged = h.log.nights.filter((night) => night.arrangement && !night.report), away = new Set((arranged.length >= PUT_AWAY ? arranged : h.log.nights).slice(0, PUT_AWAY));
  return withNightsPutAway(h, (night) => away.has(night));
};
const PUT_AWAY = 200;
// A band as the Bedroom names it ("virgin" is its "Virgin"), or as written where it names none.
const bandOn = (h, band) => bandsOf(h.bedroom).find((known) => foldName(known) === foldName(band)) || oneLine(band, 40);
// The women of a night who were in the first band moved up one, now he has slept with them.
const bandUpAfterNight = (h, names) => {
  const bands = bandsOf(h.bedroom);
  if (bands.length < 2) return h;
  const women = names.map((name) => oneLine(name, 80)).filter(Boolean);
  if (!women.some((name) => h.profiles.some((profile) => same(profile.name, name) && foldName(profile.band) === foldName(bands[0])))) return h;
  return { ...h, profiles: h.profiles.map((profile) => (women.some((name) => same(profile.name, name)) && foldName(profile.band) === foldName(bands[0]) ? { ...profile, band: bands[1] } : profile)) };
};

// The records with `ops` applied: { household, changed (how many ops changed something), notes }.
// `options.robot`: whether a name is a robot's he built and nobody else's (robotPeople.js robotNamed). A record of a person that names
// one is not filed, and a night with others is theirs alone. The name is read first as the records know people, so "Sara" is still Sara
// Lindgren where a robot is called Sara. A child or a cult may have the name.
const OF_A_PERSON = new Set(["bride", "girlfriend", "lover", "contact", "profile", "sister", "member", "spoke", "night", "suspicion", "arrangement", "pregnancy"]);
// (`young`: nor a night, a lover or an arrangement of somebody the world's own records say is under 18, or of his family: notHis.js.)
const NOT_YOUNG = new Set(["night", "lover", "arrangement", "pregnancy"]);
const withoutYoung = (h, op, young) => {
  if (!young || !op || op.op === "remove" || !NOT_YOUNG.has(op.kind) || !op.fields) return op;
  const known = peopleIn(h), one = (name) => Boolean(oneLine(name)) && young(nameIn(known, name)), others = nightWith(op.fields.with), kept = others.filter((name) => !one(name));
  if (one(op.fields.name) || one(op.fields.mother) || (op.kind === "arrangement" && kept.length < others.length)) return null;
  return kept.length === others.length ? op : { ...op, fields: { ...op.fields, with: kept } };
};
// What stands on somebody's records for adults alone: what the scene screen goes by, how attractive he finds them, and his black card. Never kept
// of, asked for or told of anybody under 18. `under`: whether a name is one, by every record there is (sceneGate.js underAges).
const RATED = ["band", "bandBy", "attraction", "attractionBy", "experience", "size"];
const FOR_ADULTS = [...RATED, "ease", "tried", "spot", "allOf", "control", "limits"];
const lacking = (record, keys) => Object.fromEntries(Object.entries(record).filter(([key]) => !keys.includes(key)));
const hasAny = (record, keys) => keys.some((key) => record?.[key]);
// The records without it. The same object where there is none of it.
export const withoutAdultRecords = (household, under) => {
  const rated = list(household?.profiles).some((one) => hasAny(one, RATED) && under(one.name)), carded = list(household?.contacts).some((one) => one?.card && under(one.name));
  return !rated && !carded ? household : { ...household,
    ...(rated ? { profiles: household.profiles.map((one) => (hasAny(one, RATED) && under(one.name) ? lacking(one, RATED) : one)) } : {}),
    ...(carded ? { contacts: household.contacts.map((one) => (one?.card && under(one.name) ? { ...one, card: false } : one)) } : {}) };
};
// The records as the AI is told of them: nor is anybody under 18 told of as his wife, his girlfriend or his lover.
const toldOfAdults = (h, under) => {
  if (!under) return h;
  const kept = (rows) => rows.filter((one) => !under(one.name)), clean = withoutAdultRecords(h, under);
  return { ...clean, brides: kept(h.brides), girlfriends: kept(h.girlfriends), lovers: kept(h.lovers), profiles: clean.profiles.map((one) => (hasAny(one, FOR_ADULTS) && under(one.name) ? lacking(one, FOR_ADULTS) : one)) };
};
// A line of somebody under 18, by the world's records or by the age it gives itself: without all that, or null where nothing is left of it to file.
// (`refused` gets what to say of it.)
const ADULTS_ONLY = new Set(["bride", "girlfriend", "sister"]);
const withoutRatings = (h, op, under, refused) => {
  if (!op?.fields || op.op === "remove" || !(ADULTS_ONLY.has(op.kind) || op.kind === "contact" || op.kind === "profile")) return op;
  const name = nameIn(peopleIn(h), op.fields.name), age = ageNumber(op.fields.age), child = () => Boolean(oneLine(name)) && Boolean(under?.(name));
  if (ADULTS_ONLY.has(op.kind)) {
    if (!child()) return op;
    refused.push(`${name} is under 18`);
    return null;
  }
  const barred = op.kind === "contact" ? ["card"] : [...RATED, "looks", "control", "limits"];
  if (!barred.some((key) => op.fields[key] !== undefined) || !((age !== null && age < 18) || child())) return op;
  if (op.kind === "contact" ? yes(op.fields.card) || /^(given|has|got)/i.test(oneLine(op.fields.card, 20)) : hasAny(op.fields, RATED)) refused.push(`${name} is under 18, so ${op.kind === "contact" ? "they can't have your black card" : "nothing is kept of how attractive they are"}`);
  const fields = lacking(op.fields, barred);
  return op.kind === "profile" && !Object.keys(fields).some((key) => key !== "name" && !key.startsWith("__")) ? null : { ...op, fields };
};
const withoutRobots = (h, op, robot) => {
  if (!robot || !op || op.op === "remove" || !OF_A_PERSON.has(op.kind) || !op.fields) return op;
  const known = peopleIn(h), one = (name) => Boolean(oneLine(name)) && robot(nameIn(known, name)), others = nightWith(op.fields.with), kept = others.filter((name) => !one(name));
  if ([op.fields.name, op.fields.mother].some(one) || (op.kind === "arrangement" && others.some(one))) return null;
  return kept.length === others.length ? op : { ...op, fields: { ...op.fields, with: kept } };
};
// "night | name: Mia | with: Ava": the night is Ava's too, and was on Mia's line alone. Whoever of them the records know, and know to be grown.
// (A report and a scene have a line for each, and an arrangement files each itself.)
const sharedBy = (h, op) => {
  if (op.kind !== "night" || op.op === "remove" || !op.fields?.with || op.fields.__report || op.fields.__sceneId || op.fields.__arrangement) return [];
  const known = peopleIn(h), name = nameIn(known, op.fields.name), others = nightWith(op.fields.with).map((other) => nameIn(known, other));
  return others.filter((other) => !same(other, name) && known.some((one) => same(one, other)) && adultOnRecord(h, personIn(h, other)))
    .map((other) => ({ kind: "night", op: "add", fields: { name: other, date: op.fields.date, where: op.fields.where, with: [name, ...others.filter((one) => !same(one, other))], __shared: true } }));
};
export const applyOps = (household, ops, options = {}) => {
  let h = normalizeHousehold(household);
  let changed = 0;
  const notes = [], refused = [];
  for (const op of list(ops).map((one) => withoutRatings(h, withoutYoung(h, withoutRobots(h, one, options.robot), options.young), options.under, refused)).flatMap((one) => (one ? [one, ...sharedBy(h, one)] : []))) {
    if (!op || !RECORD_KINDS.has(op.kind)) continue;
    const before = JSON.stringify(h);
    const done = applyOne(h, op, options);
    h = done.household;
    if (done.refused) refused.push(done.refused);
    // Her first night with him moves her up from the first band (bedroom.js bandsOf: Virgin to Tight).
    if (op.kind === "night" && op.op !== "remove" && JSON.stringify(h) !== before) h = bandUpAfterNight(h, [op.fields?.name, ...nightWith(op.fields?.with)]);
    if (JSON.stringify(h) !== before) {
      changed += 1;
      notes.push(...done.notes);
    }
  }
  return { household: noneTooMany(COUNTED, normalizeHousehold(household), normalizeHousehold(h)), changed, notes, refused: [...new Set(refused)] };
};

// --- [HOUSEHOLD] lines ------------------------------------------------------------------
//
//   [HOUSEHOLD] bride add | name: Mia Torres | age: 24 | job: surgeon | rank: Bud
//   [HOUSEHOLD] night add | name: Sara | date: 2016-01-09 | <a count>: 2
//   [HOUSEHOLD] child update | mother: Ava | name: Leo
//   [HOUSEHOLD] chronicle add | date: 2016-02-14 | text: Promised Mia dinner in Paris

const LINE_RE = taggedLine("HOUSEHOLD", "gim");
// The words a line may use for its record and its change, as the AI writes them: plurals ("contacts"), other words
// for a change ("end", "delete", "disband": remove), and either order ("add bride"; review, 2026-12-10).
const KIND_WORDS = { roster: "bride", wife: "bride", wives: "bride", brides: "bride", girlfriends: "girlfriend", lovers: "lover", pregnancies: "pregnancy", pregnant: "pregnancy", children: "child", kids: "child", kid: "child", chronicles: "chronicle", nights: "night", suspicions: "suspicion", sisters: "sister", members: "member", cults: "cult", contacts: "contact", arrangements: "arrangement", profiles: "profile" };
const OP_WORDS = {
  add: "add", new: "add", create: "add", log: "add", update: "update", edit: "update", change: "update", modify: "update", set: "set",
  remove: "remove", end: "remove", delete: "remove", drop: "remove", disband: "remove", stop: "remove", cancel: "remove", removed: "remove", ended: "remove",
};
const kindOfWord = (word) => (RECORD_KINDS.has(word) ? word : KIND_WORDS[word] || "");
// A value as written, without the emphasis or quotes around it ("name: **Ana Ruiz**", "text: \"...\"").
const bareValue = (value) => {
  let said = String(value ?? "").replace(/\*\*|__|`/g, "").trim().replace(/^[*_"“”]+|[*_"“”]+$/g, "").trim();
  if (/^['‘’].*['‘’]$/.test(said) && said.length > 1) said = said.slice(1, -1).trim();
  return said;
};
export const readHouseholdLines = (reply) => {
  const ops = [];
  for (const match of String(reply ?? "").matchAll(LINE_RE)) {
    const [head, ...parts] = lineBody(match[1]).split("|");
    let [kindWord = "", opWord = ""] = head.trim().toLowerCase().replace(/[*_`]/g, "").split(/\s+/);
    if (!kindOfWord(kindWord) && OP_WORDS[kindWord] && kindOfWord(opWord)) [kindWord, opWord] = [opWord, kindWord];
    const kind = kindOfWord(kindWord);
    if (!kind) continue;
    const op = OP_WORDS[opWord] || "add";
    const fields = { __labels: {} };
    for (const part of parts) {
      const at = part.indexOf(":");
      if (at < 0) continue;
      const label = bareValue(part.slice(0, at));
      const key = keyOf(label);
      if (!key) continue;
      fields[key] = bareValue(part.slice(at + 1));
      fields.__labels[key] = label;
    }
    // Fork: one line for several women ("contact add | name: Ana Ruiz; Kim Lee | card: yes", "bride add | name: A, B")
    // is a line for each of them, never one record named after them all (a roster of many Brides went wrong so).
    // A night for several ("night add | name: Mia, Ava") is each woman's night, with the others in `with`.
    const names = (PER_WOMAN_KINDS.has(kind) || kind === "night") && typeof fields.name === "string" ? fields.name.split(kind === "night" ? /[;,]|\s+and\s+|\s*&\s*/ : /[;,]/).map((name) => name.trim()).filter(Boolean) : [];
    if (names.length > 1 && kind === "night") for (const name of names) ops.push({ kind, op, fields: { ...fields, name, with: [...names.filter((other) => other !== name), ...nightWith(fields.with)] } });
    else if (names.length > 1) for (const name of names) ops.push({ kind, op, fields: { ...fields, name } });
    else ops.push({ kind, op, fields });
  }
  return ops;
};
const PER_WOMAN_KINDS = new Set(["bride", "girlfriend", "lover", "contact", "sister", "member", "profile"]);
// The Advisor's PROFILE cards ([PROFILE: Full Name], then "- Field: value" lines; "Fate", HazePURPLEx, 2026-12-11:
// "once given, a profile is fixed", but nothing kept it): each a profile op, filed on that person's profile with what
// the card says. The card stays in the reply: it is his to read. A card for one under 18 keeps no looks.
const CARD_HEAD = /^\s*\[PROFILE\s*:\s*([^\]]{2,80})\]\s*$/i;
const CARD_FIELDS = [
  [/^name$/i, "aka"], [/^(age|age and sex|age & sex|sex and age)$/i, "age"], [/^(appearance|looks)$/i, "looks"],
  [/^(relationship|relationship status|status)$/i, "status"], [/^(job|work|occupation)$/i, "job"], [/^band$/i, "band"], [/^(attraction|how attractive)$/i, "attraction"],
  [/^(personality|who (she|he) is)$/i, "personality"], [/^(life|her life|his life)$/i, "life"], [/^likes$/i, "likes"], [/^(limits|won'?t( do)?|wont( do)?|refuses|hard limits|boundaries|does not do|doesn'?t do|no go|no gos)$/i, "limits"], [/^notes?$/i, "notes"],
];
export const readProfileCards = (reply) => {
  const ops = [];
  let card = null;
  const close = () => {
    if (!card) return;
    const fields = { ...card.fields };
    if (fields.aka && same(fields.aka, card.name)) delete fields.aka;
    // "Name: Mia Stone ("Mi")": only what is more than the name.
    if (fields.aka && foldName(fields.aka).startsWith(foldName(card.name))) fields.aka = oneLine(fields.aka.slice(card.name.length).replace(/^[\s,;:(–—-]+|[)\s]+$/g, ""), 120);
    if (!fields.aka) delete fields.aka;
    const age = Number(String(fields.age || "").match(/\d{1,3}/)?.[0]);
    if (Number.isFinite(age) && age > 0 && age < 18) delete fields.looks;
    if (Object.keys(fields).length) ops.push({ kind: "profile", op: "add", fields: { name: card.name, ...fields } });
    card = null;
  };
  for (const raw of String(reply ?? "").split("\n")) {
    const text = raw.replace(/\*\*|__|`/g, "").trim();
    const head = text.match(CARD_HEAD);
    if (head) { close(); card = { name: oneLine(head[1], 80), fields: {} }; continue; }
    if (!card) continue;
    const field = text.match(/^[-•*]?\s*([A-Za-z][A-Za-z &]{1,30}?)\s*:\s*(.+)$/);
    const key = field && CARD_FIELDS.find(([pattern]) => pattern.test(field[1].trim()))?.[1];
    if (key) { card.fields[key] = field[2].trim(); continue; }
    if (!text || ANY_HEAD.test(text)) close();
  }
  close();
  return ops;
};

export const withoutHouseholdLines = (reply) => String(reply ?? "")
  .split("\n").filter((line) => !taggedLine("HOUSEHOLD").test(line)).join("\n")
  .replace(/\n{3,}/g, "\n\n")
  .trim();

// --- Reports ------------------------------------------------------------------------------
//
// The Advisor's blocks after a night: [FOR SCARLET] and [NIGHT REPORT] (a date and place, then for each woman a line
// "Name: Bride or lover, rank | single or cheating on X, her husband | first night", and "Acts: <label> N, ..."
// with "Cheating:", "Pregnant:" and "Chronicle:" lines), and [FOR VELVET] ("date | Name", "Pregnant:", "Chronicle:").

// ([NIGHT LOG] is [FOR SCARLET] by a name that names no keeper, for a scenario that retired her.)
// ([FOR THE RECORDS] is [FOR VELVET] by a name that names no keeper: the records are the game's, 2026-12-10.)
const REPORT_HEAD = /^\s*\[(FOR SCARLET|NIGHT LOG|NIGHT REPORT|FOR VELVET|FOR THE RECORDS)\]\s*(.*)$/i;
// "Acts: ...", or with a dash ("Acts — ...").
const FIELD_LINE = /^\s*(cheating|acts|pregnant|chronicle|night|where|date)\s*(?::|\s[—–]\s)\s*(.*)$/i;
const ANY_HEAD = /^\s*\[[A-Z][A-Z ]+\]/;
const nothing = (value) => /^(no|none|nothing|n\/a|-|—|no change)\.?$/i.test(oneLine(value, 30));
const TIME_ONLY = /^\d{1,2}[:.]\d{2}(\s*[ap]\.?m\.?)?$/i;

// Nobody: "no", "No, she's single", "No (single)", "Not cheating", "No. Single.", "none", "single" (review, 2026-12-10:
// these were filed as the man she cheats on).
const noPartner = (value) => {
  const said = oneLine(value, 160);
  return !said || nothing(said) || /^(no|not|none|nobody|nope|single|n\/a)\b|^[-—]/i.test(said);
};
const cheatingFrom = (value) => {
  let said = oneLine(value, 160).replace(/^cheating\b\s*:?\s*/i, "").replace(/^(?:yes|yeah|yep)\b[\s,:;.-]*/i, "").trim();
  if (noPartner(said)) return "";
  // "on" as a word ("Jason Brown, her husband" is not "Brown").
  const on = said.match(/\bon\s+(.+)$/i);
  if (on) said = on[1].trim();
  // "her husband Jason Brown" is "Jason Brown, her husband".
  const lead = said.match(/^(?:her\s+)?(husband|wife|fianc[eé]e?|boyfriend|girlfriend|partner)\s+(.+)$/i);
  if (lead) said = `${lead[2]}, her ${lead[1]}`;
  const match = said.match(/^(.+?)(?:\s*[,(]\s*(?:her\s+)?(husband|wife|fianc[eé]e?|boyfriend|girlfriend|partner)\)?)?\s*[.;]?$/i);
  const who = (match ? match[1] : said).trim();
  // A pronoun names nobody ("cheating on him").
  if (!who || /^(him|her|them|he|she|they|his|hers|theirs)$/i.test(who)) return "";
  return match?.[2] ? `${who} (${match[2].toLowerCase()})` : who;
};
// What a "Pregnant:" line files: { due } on a yes ("yes", "pregnant", "expecting") or a due date; null for anything
// else, "unknown", "not yet known", "too early to tell", "maybe" and "?" among them (review, 2026-12-10).
const pregnancyIn = (value, ref) => {
  const said = oneLine(value, 160);
  if (!said || nothing(said) || /^(no|not|none|nope|unknown|unsure|unclear|maybe|possibly|perhaps|might|could|tbd|n\/a|too early|\?)/i.test(said)) return null;
  if (/\?|\b(unknown|too early|maybe|unsure|unclear|uncertain|possibly|perhaps|might be|could be|not pregnant|not yet (known|confirmed|sure|certain|clear|told))\b/i.test(said)) return null;
  const due = parseLooseDate(said, ref, { direction: "future" });
  if (!due && !/\b(yes|pregnant|expecting|confirmed|with child)\b/i.test(said)) return null;
  return { due };
};
// Labels in a report that are never a woman ("Time: 21:00", "Mood: glowing" each became one: review, 2026-12-10).
const REPORT_WORDS = new Set(("time mood place location venue setting weather scene notes note summary status position positions duration outcome result tally total totals rank kind age "
  + "him her his hers stage stages choices choice options option next after before then later morning evening afternoon day score count counts highlights aftermath afterglow "
  + "climax orgasms feelings thoughts relationship children kids pregnancy protection contraception condom vibe energy who what why how when menu ps "
  + "monday tuesday wednesday thursday friday saturday sunday tonight today yesterday tomorrow").split(" "));
const looksLikeName = (label) => /^\p{Lu}[\p{L}'’.-]*(?:\s+(?:(?:de|la|le|van|von|der|den|del|da|di|du|bin|al|el)\s+)*\p{Lu}[\p{L}'’.-]*){0,3}$/u.test(label);
const actsFrom = (value) => {
  const fields = { __labels: {} };
  for (const part of String(value || "").split(/[,;]/)) {
    const match = part.trim().match(/^(.+?)\s*[:=]?\s*(\d+)\s*$/);
    if (!match) continue;
    const label = match[1].trim().replace(/[:=]$/, "").trim();
    const key = `count ${label.toLowerCase()}`;
    fields[key] = match[2];
    fields.__labels[key] = label;
  }
  return fields;
};

// `people`: the names the records know (a woman's line for one of them is hers whatever it looks like).
export const readReports = (reply, { date: today = "", ranks = ["Bud", "Bloom", "Rose"], people = [] } = {}) => {
  // Her rank is read from what she is ("Bride, Bloom", "lover, Rose"): the line's first part, never the rest of it,
  // where "cheating on Ben Rose" would have made her a Rose. A plural is the rank too ("Blooms").
  const rankIn = (kindLine) => {
    const what = String(kindLine || "").split("|")[0];
    return ranks.find((rank) => new RegExp(`(^|[^\\p{L}])${rank.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}s?([^\\p{L}]|$)`, "iu").test(what)) || "";
  };
  const known = (label) => people.some((name) => same(name, label)) || nameIn(people, label) !== oneLine(label, 80);
  // A "Label: ..." line is a woman's only when its label is a name (or one the records know), never a report's own
  // word; a line that is neither is passed over.
  const startsWoman = (label) => {
    const key = foldName(label);
    if (!key || /\d/.test(label) || REPORT_WORDS.has(key.split(" ")[0])) return false;
    return known(label) || looksLikeName(oneLine(label, 80));
  };
  // A woman of the night by what her line says she is, for an Acts line said for several.
  const womanLike = (each) => /\b(bride|lover|girlfriend|wife|mistress|single|cheating|first|night|taken)\b/i.test(each.kindLine) || Boolean(rankIn(each.kindLine)) || known(each.name);
  const lines = String(reply ?? "").replace(/\r/g, "").split("\n");
  const ops = [];
  let block = null;
  let woman = null;
  // A group night ("Can you update chronicles to now include group sex scenes … instead of 3 separate?",
  // HazePURPLEx, 2026-12-10): two or more women of one [NIGHT LOG] (or one [FOR VELVET] naming them all) are one
  // night shared. Each still has her own night in the log, now with who else was there, and the chronicle gets ONE
  // entry for it, every woman's part told in it, where it had one entry a woman. Chronicle lines are gathered here and
  // written at the end, where a [FOR VELVET] of one of them that day can join its group's entry.
  const groups = [];
  const told = [];
  const groupOf = (date, names) => {
    let group = groups.find((g) => g.date === date && names.some((name) => g.names.some((other) => same(other, name))));
    if (!group) groups.push(group = { date, where: "", names: [], parts: [], lead: "" });
    for (const name of names) if (!group.names.some((other) => same(other, name))) group.names.push(name);
    return group;
  };
  // Each woman of a block is filed when the block ends, so an Acts line can be every Acts-less woman's before it.
  const begin = (name, kindLine) => {
    woman = { name: oneLine(name, 80), kindLine };
    block.women.push(woman);
    block.waiting.push(woman);
  };
  const finish = () => {
    if (!block) return;
    for (const each of block.women) file(each);
    woman = null;
    const ofNight = block.ops.filter((op) => op.kind === "night").map((op) => op.fields.name);
    if (ofNight.length >= 2) {
      for (const op of block.ops) if (op.kind === "night") op.fields.with = ofNight.filter((name) => !same(name, op.fields.name));
      const group = groupOf(block.date || today, ofNight);
      group.where = group.where || block.where;
    }
    if (block.group?.length >= 2) {
      groupOf(block.date || today, block.group);
      for (const name of block.group) block.ops.push({ kind: "spoke", op: "set", fields: { name, date: block.date || today } });
    }
    if (block.lead) {
      const names = block.group?.length >= 2 ? block.group : ofNight;
      if (names.length >= 2) groupOf(block.date || today, names).lead = block.lead;
    }
    ops.push(...block.ops);
    block = null;
  };
  const file = ({ name, kindLine, acts, cheating, pregnant, chronicle }) => {
    const date = block.date || today;
    const cheatingOn = cheatingFrom(cheating ?? (kindLine.match(/cheating[^|]*/i)?.[0] || ""));
    // Fork: only a woman with her Acts line is a woman of the night. Any other "Name: ..." line left in the block
    // (the scene menu after it, "1. Lefty: ...", "3. Dick: ...", or a voice's line) is not, and filed one made
    // the voices lovers with a night each (a player's Roster, 2026-12-09).
    if (block.kind !== "FOR VELVET" && acts !== undefined) {
      const rank = rankIn(kindLine);
      block.ops.push({ kind: "lover", op: "add", soft: true, fields: { name, firstNight: /first night|first time/i.test(kindLine) && !/\bnot\b[^|,]*first/i.test(kindLine) ? date : undefined, cheatingOn: cheatingOn || undefined, met: block.where || undefined, rank: rank || undefined } });
      // A rank of the order for a woman the order's list does not have yet puts her on it; one it has is its own.
      if (rank) block.ops.push({ kind: "sister", op: "add", soft: true, fields: { name, rank } });
      const counted = actsFrom(acts);
      const said = Object.entries(counted).filter(([key]) => key !== "__labels").map(([key, value]) => `${key} ${value}`).sort().join(", ");
      block.ops.push({ kind: "night", op: "add", fields: { name, date, where: block.where, ...counted, __labels: counted.__labels, __report: `${oneLine(block.where, 120)} | ${said}` } });
    }
    const carrying = pregnant ? pregnancyIn(pregnant, date) : null;
    if (carrying) block.ops.push({ kind: "pregnancy", op: "add", fields: { mother: name, conceived: date, ...(carrying.due ? { due: carrying.due } : {}) } });
    if (chronicle && !nothing(chronicle)) told.push({ date, name, text: chronicle });
    // Seen that day: her last word on the Talking-to list is dated, where she is on it.
    block.ops.push({ kind: "spoke", op: "set", fields: { name, date } });
  };
  // A head's or a date line's parts after the date: the place (a time of day passed over), or a [FOR VELVET]'s names.
  const placeOrNames = (rest) => {
    const kept = rest.map((part) => part.trim()).filter((part) => part && !TIME_ONLY.test(part));
    if (block.kind === "FOR VELVET") velvetFor(kept[0]);
    else if (kept.length) block.where = oneLine(kept[0], 120);
  };
  // A [FOR VELVET] naming several women ("date | Mia, Ava and Sofia") is one for their night together.
  const velvetFor = (said) => {
    const names = nightWith(said);
    if (names.length >= 2) block.group = names;
    else if (said) begin(said, "");
  };
  for (const said of lines) {
    // As the AI set it off: bold or italic labels ("**Acts:** vaginal 2", "**Mia:** Bride"), backticks, a bullet or a
    // list number; read without them, or "**Mia" was filed as a woman's name (review, 2026-12-10).
    const raw = said.replace(/\*\*|__|`/g, "").replace(/^\s*(?:[-*•>]+\s+|\d{1,3}[.)]\s+)/, "").replace(/^\s*_(.+)_\s*$/, "$1");
    const head = raw.match(REPORT_HEAD);
    if (head) {
      finish();
      const [first, ...rest] = head[2].split("|");
      block = { kind: /^FOR THE RECORDS$/i.test(head[1]) ? "FOR VELVET" : head[1].toUpperCase(), date: pastDate(first, today), where: "", ops: [], women: [], waiting: [] };
      placeOrNames(rest);
      continue;
    }
    if (!block) continue;
    if (ANY_HEAD.test(raw) && !REPORT_HEAD.test(raw)) {
      finish();
      continue;
    }
    const line = raw.trim();
    if (!line) continue;
    // A bare "date | place" line under the head ("2016-01-05 | 21:00 | Ritz": a time in it too, review, 2026-12-10).
    if (!woman && line.includes("|")) {
      const [first, ...rest] = line.split("|");
      const date = first.includes(":") ? "" : pastDate(first, today);
      if (date) {
        block.date = date;
        placeOrNames(rest);
        continue;
      }
    }
    const field = line.match(FIELD_LINE);
    if (field) {
      const key = field[1].toLowerCase();
      const value = field[2];
      if (woman && key === "acts") {
        // An Acts line after several women with none of their own is each of theirs ("Mia: Bride", "Ava: lover",
        // "Acts: ...": review, 2026-12-10).
        woman.acts = value;
        for (const each of block.waiting) if (each.acts === undefined && womanLike(each)) each.acts = value;
        block.waiting = [];
      } else if (woman && key === "cheating") woman.cheating = value;
      else if (woman && key === "pregnant") woman.pregnant = value;
      else if (woman && key === "chronicle") woman.chronicle = value;
      // The night's own day and place, said as fields before any woman (review, 2026-12-10: they were passed over).
      else if (!woman && key === "date") {
        const [first, ...rest] = value.split("|");
        const date = pastDate(first, today);
        if (date) block.date = date;
        if (rest.length) placeOrNames(rest);
      } else if (!woman && key === "where" && value.trim()) block.where = oneLine(value, 120);
      // Said once for the night, before any woman's line or in a group's [FOR VELVET]: the night's own account, and
      // each woman's pregnancy by her name ("Pregnant: Mia no; Ava due 2016-03-01").
      else if (!woman && key === "chronicle" && !nothing(value)) block.lead = value;
      else if (!woman && key === "pregnant" && block.group?.length) {
        for (const name of block.group) {
          const hers = value.match(new RegExp(`${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*[:\\-–]?\\s*([^;,]+)`, "i"))?.[1]?.trim();
          const at = block.date || today;
          const carrying = hers ? pregnancyIn(hers, at) : null;
          if (carrying) block.ops.push({ kind: "pregnancy", op: "add", fields: { mother: name, conceived: at, ...(carrying.due ? { due: carrying.due } : {}) } });
        }
      }
      continue;
    }
    // "Mia: lover | single", "Mia — lover": a woman, when the label is one (startsWoman).
    const person = line.match(/^([^:|[\]()]{2,60}?)(?:\s*:|\s+[—–]\s+)\s*(.*)$/);
    if (person && startsWoman(person[1].trim())) begin(person[1], person[2]);
  }
  finish();
  // Two blocks of one reply for the same woman's night ([NIGHT REPORT] and [FOR SCARLET], worded apart) are one night
  // (review, 2026-12-10: it counted two). Her first name alone is her too.
  const sameWoman = (a, b) => same(a, b) || [[a, b], [b, a]].some(([one, other]) => !foldName(one).includes(" ") && foldName(other).split(" ")[0] === foldName(one));
  const nights = [];
  const filed = ops.filter((op) => {
    if (op.kind !== "night") return true;
    if (nights.some((night) => night.fields.date === op.fields.date && sameWoman(night.fields.name, op.fields.name))) return false;
    nights.push(op);
    return true;
  });
  // The chronicle: a woman's line of a group's night joins its entry; any other is hers alone, as before.
  for (const line of told) {
    const group = groups.find((g) => g.date === line.date && g.names.some((name) => same(name, line.name)));
    if (group) group.parts.push(line);
    else filed.push({ kind: "chronicle", op: "add", fields: { date: line.date, text: `${line.name}: ${line.text}` } });
  }
  const listed = (names) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0] || "");
  for (const group of groups) {
    if (!group.lead && !group.parts.length) continue;
    const said = [group.lead, ...group.parts.map((part) => `${part.name}: ${part.text}`)].filter(Boolean).join(" ");
    filed.push({ kind: "chronicle", op: "add", fields: { date: group.date, text: `With ${listed(group.names)}${group.where ? ` at ${group.where}` : ""}: ${said}` } });
  }
  return filed;
};

// --- Every change a reply carries ---------------------------------------------------------

// The records with a reply's [HOUSEHOLD] lines (and, with `reports`, its night and household reports) filed:
// { household, changed, notes, reply (without the lines) }.
export const fileReply = (household, reply, { date = "", reports = false, kinds = null, cult = "", sceneId = "", sceneParticipants = [], hers = false, robot = null, young = null, under = null } = {}) => {
  const h = normalizeHousehold(household);
  // `kinds`: only those records (a cult's channel files its members alone, `cult` its own).
  const ops = [...(reports ? readReports(reply, { date, ranks: allRanks(h), people: peopleIn(h) }) : []), ...(reports ? readProfileCards(reply) : []), ...readHouseholdLines(reply)].filter((op) => !kinds || kinds.includes(op.kind));
  const trustedOps = ops.flatMap(op => {
    const { __sceneId: _untrusted, __hers: _hers, ...fields } = op.fields || {};
    if (op.kind !== "night" || !sceneId) return [{ ...op, fields: hers && op.kind === "night" ? { ...fields, __hers: true } : fields }];
    if (!fields.__report || !sceneParticipants.some(name => same(name, fields.name)) ||
        (fields.date && fields.date !== date)) return [];
    return [{ ...op, fields: { ...fields, __sceneId: sceneId } }];
  });
  // An age under 18 on his records is made 18 or more by his own hand alone, as on a card (B-518, circle.js), and by no line, nor by taking her off and putting
  // her on again, for that is his own hand's too: the check for a scene reads it (sceneGate.js).
  const known = peopleIn(h), kept = [], young18 = (value) => ageNumber(value) !== null && ageNumber(value) < 18;
  const minor = (name) => [h.brides, h.girlfriends, h.profiles].flat().find((record) => same(record.name, nameIn(known, name)) && young18(record.age));
  const told = trustedOps.flatMap((op) => {
    const has = ["bride", "girlfriend", "profile"].includes(op.kind) ? minor(op.fields?.name) : null;
    if (!has) return op;
    if (op.op === "remove") { kept.push(`${has.name}: under 18, so their record is taken off by you, on their page`); return []; }
    if (young18(op.fields.age)) return op;
    // (An age in words that give no number says nothing against it either; and a new record of hers, which takes the place of the other, says it too.)
    if (op.fields.age) kept.push(`${has.name}: how old they are is on their page already, and is changed there`);
    return { ...op, fields: { ...op.fields, age: has.age } };
  });
  const filed = applyOps(h, told, { date, cult, robot, young, under }), done = kept.length ? { ...filed, refused: [...new Set(kept), ...filed.refused], notes: [...filed.notes, ...new Set(kept)] } : filed;
  return { ...done, reply: withoutHouseholdLines(reply) };
};

// --- One woman, from every record ------------------------------------------------------------
//
// "a profile per woman" and "each woman sees her own record in her chat" (HazePURPLEx, 2026-12-08). Everything the
// records hold of one person, gathered: her Bride and lover records, her rank in the order, her contact, her
// profile, her line of the log and her last nights, her pregnancies and children by him, the arrangements she is in,
// and the chronicle lines that name her.

// Every name the records know a person by.
export const householdPeople = (household) => peopleIn(normalizeHousehold(household));
// The name the records know a speaker by: the same name, or else (`loose`, for a person he writes to, never a power:
// "Angela" on the roster is not Angela Merkel's channel) the one record whose name is her first name, or whose first
// name is hers ("Mia Torres" in the chat, "Mia" on the roster), when no other is. "" when none.
export const householdNameFor = (household, speaker, { loose = true } = {}) => nameForIn(normalizeHousehold(household), speaker, { loose });
const nameForIn = (h, speaker, { loose = true } = {}) => {
  const people = peopleIn(h);
  const exact = people.find((name) => same(name, speaker));
  if (exact) return exact;
  if (!loose) return "";
  const first = (name) => foldName(name).split(" ")[0] || "";
  const mine = first(speaker);
  if (!mine) return "";
  const close = people.filter((name) => same(name, mine) || (foldName(speaker) === mine && first(name) === mine));
  return close.length === 1 ? close[0] : "";
};
const mentions = (text, name) => {
  const folded = ` ${foldName(text)} `;
  return Boolean(foldName(name)) && folded.includes(` ${foldName(name)} `);
};
// What reads every person of the records at once (the Advisor's block) reads the long lists once, not once a person
// (review, 2026-12-10: 300 people took seconds): the chronicle folded, each arrangement's people, each night's woman.
const readingOf = (h) => ({
  chronicle: h.chronicle.map((entry) => ` ${foldName(entry.text)} `),
  arranged: h.arrangements.map((arrangement) => arrangementPeopleIn(h, arrangement).map(foldName)),
  nights: h.log.nights.map((night) => foldName(night.name)),
  had: nightsByName(h),
});
// How many of his nights each of them had, worked out once and only when it is asked for.
const nightsByName = (h) => {
  let by = null;
  return (key) => {
    if (!by) { by = new Map(); for (const night of nightsIn(h)) for (const name of night.names) by.set(foldName(name), (by.get(foldName(name)) || 0) + 1); }
    return by.get(key) || 0;
  };
};
// A Bride's or girlfriend's age, job and looks where her profile does not say them: told once, the profile's the one
// kept ("red hair, green eyes" on one and "Petite, red-haired" on the other, HazePURPLEx, 2026-12-16).
const saidOnce = (record, profile) => [!profile?.age && record.age && `age ${record.age}`, !profile?.job && record.job, !profile?.looks && record.looks].filter(Boolean).join(", ");
// Whose the partner bringing it up takes it to be, where the game has moved that on (expecting.js); what was said before if not.
const thoughtSaid = (record, knows, unsure, otherwise) => ({ you: knows, unsure })[record.life?.thought] || otherwise;
const personIn = (h, name, reading = readingOf(h)) => {
  const key = foldName(name);
  const is = (other) => Boolean(key) && foldName(other) === key;
  return {
    name,
    bride: h.brides.find((r) => is(r.name)) || null,
    girlfriend: h.girlfriends.find((r) => is(r.name)) || null,
    sister: h.order.find((r) => is(r.name)) || null,
    cults: cultsOf(h, name),
    lover: h.lovers.find((r) => is(r.name)) || null,
    contact: h.contacts.find((r) => is(r.name)) || null,
    profile: h.profiles.find((r) => is(r.name)) || null,
    log: h.log.rows.find((r) => is(r.name)) || null,
    get had() { return nightsHers(h.log.rows.find((r) => is(r.name)), reading.had(key)); },
    nights: key ? h.log.nights.filter((_, index) => reading.nights[index] === key).slice(-10) : [],
    pregnancies: h.pregnancies.filter((r) => is(r.mother)),
    children: h.children.filter((r) => is(r.mother)),
    arrangements: key ? h.arrangements.filter((_, index) => reading.arranged[index].includes(key)) : [],
    chronicle: key ? h.chronicle.filter((_, index) => reading.chronicle[index].includes(` ${key} `)).slice(-10) : [],
  };
};
export const personOf = (household, name) => personIn(asTold(normalizeHousehold(household)), name);
export const isKnownPerson = (person) => Boolean(person && (person.bride || person.girlfriend || person.sister || person.lover || person.contact || person.profile || person.log || person.pregnancies.length || person.children.length));
// One woman's records as lines of text, as she knows them (herRecordBlock) or as a keeper reads them.
// Her nights under the Bedroom's labels where it names them (bedroom.js countsByLabel), as counted where it names none.
export const personLines = (household, person) => {
  const p = person;
  return [
    p.bride ? `Bride${p.bride.since ? ` since ${p.bride.since}` : ""}${saidOnce(p.bride, p.profile) ? ` (${saidOnce(p.bride, p.profile)})` : ""}.` : "",
    p.girlfriend ? `His ${p.girlfriend.secret ? "secret " : ""}girlfriend${p.girlfriend.since ? ` since ${p.girlfriend.since}` : ""}${saidOnce(p.girlfriend, p.profile) ? ` (${saidOnce(p.girlfriend, p.profile)})` : ""}.${secretGirlfriendText(p.girlfriend) ? ` ${secretGirlfriendText(p.girlfriend)}.` : ""}` : "",
    ...(p.cults || []).map(({ cult, member }) => `${cult.name}${cult.secret ? " (secret)" : ""}: ${member.rank || "a member"}${member.joined ? `, since ${member.joined}` : ""}.`),
    p.lover ? `Lover${p.lover.met ? `, met ${p.lover.met}` : ""}${p.lover.firstNight ? `, first night ${p.lover.firstNight}` : ""}${p.lover.cheatingOn ? `, cheating on ${p.lover.cheatingOn}` : ""}.` : "",
    p.log ? `Nights with him: ${p.had}${Object.keys(p.log.counts).length ? ` (${(countsByLabel(household?.bedroom, p.log.counts) || Object.entries(p.log.counts)).map(([column, value]) => `${column} ${value}`).join(", ")})` : ""}${p.log.lastNight ? `, the last on ${p.log.lastNight}` : ""}.` : "",
    p.arrangements.filter((a) => a.active).length ? `Arranged with him: ${p.arrangements.filter((a) => a.active).map((a) => a.every).join("; ")}.` : "",
    ...p.pregnancies.map((preg) => `${preg.due && expectedText(preg) ? `Due ${preg.due}: his ${preg.life.twins ? "twins" : saidSex(preg.life.sexes[0], "daughter", "son")}` : `Pregnant by him${preg.due ? `, due ${preg.due}` : ""}`}${preg.kind === "secret" ? `; ${preg.raisedBy || "her partner"} ${thoughtSaid(preg, "knows", "isn't sure", "is to believe it his")}` : ""}.`),
    ...p.children.map((child) => `${saidSex(child.life?.sex, "His daughter", "His son", "Child by him")}: ${child.name || "not yet named"}${child.born ? `, born ${child.born}` : ""}${child.secret ? `, secret (raised by ${child.raisedBy || "her partner"}, who ${thoughtSaid(child, "knows", "isn't sure", `believes it his${child.suspicion ? `; suspicion ${child.suspicion}/100` : ""}`)})` : ""}.`),
    p.contact ? [p.contact.met ? `Met ${p.contact.met}` : "", p.contact.since ? `talking since ${p.contact.since}` : "", p.contact.lastSpoke ? `last spoke ${p.contact.lastSpoke}` : "", p.contact.number ? "she has his number" : "", p.contact.card ? "she holds his black card" : "", p.contact.status ? `where things stand: ${p.contact.status}` : ""].filter(Boolean).join("; ").replace(/^./, (c) => c.toUpperCase()) : "",
    p.profile?.aka ? `Also known as: ${p.profile.aka}` : "",
    p.profile?.age ? `Age: ${p.profile.age}` : "",
    p.profile?.looks ? `Looks: ${p.profile.looks}` : "",
    p.profile?.status ? `Relationship: ${p.profile.status}` : "",
    p.profile?.job ? `Job: ${p.profile.job}` : "",
    p.profile?.personality ? `Who she is: ${p.profile.personality}` : "",
    p.profile?.life ? `Her life: ${p.profile.life}` : "",
    p.profile?.likes ? `What she likes: ${p.profile.likes}` : "",
    // Her limits, kept to in every scene with her and in her own chat (HazePURPLEx, 2026-12-11, "What she won't do").
    p.profile?.limits ? `What she won't do: ${p.profile.limits}` : "",
    // (Her profile's notes are her contact's and her People card's, kept once (people.js): said once, below.)
    p.profile?.notes && p.contact?.notes !== p.profile.notes ? `Also: ${p.profile.notes}` : "",
    p.profile?.gifts?.length ? `Gifts from him: ${p.profile.gifts.slice(-8).reverse().map((gift) => `${gift.quantity > 1 ? `${gift.quantity}× ` : ""}${gift.item}${gift.date ? ` (${gift.date})` : ""}`).join(", ")}${p.profile.gifts.length > 8 ? `, and ${p.profile.gifts.length - 8} before` : ""}` : "",
    ...[p.bride?.notes, p.girlfriend?.notes, p.lover?.notes, ...(p.cults || []).map(({ member }) => member.notes), p.contact?.notes].filter(Boolean).map((note) => `Noted: ${note}`),
    p.chronicle.length ? `Between them: ${p.chronicle.map((entry) => `[${entry.date || "undated"}] ${entry.text}`).join(" | ")}` : "",
  ].filter(Boolean);
};
// What a woman's own chat is shown: her own records with him, and nobody else's. "" for anyone the records do not
// know, and for a keeper, a private channel or the order (they have their own).
// Not one of his children, nor one whose record gives an age under 18.
// Any of her records counts: a girlfriend's or a profile's age, and an age stated in her profile, her notes or her contact
// ("16-year-old", "aged 17"), not a Bride's age alone (review, 2026-12-10). An age said of a relative of hers ("her
// 15-year-old son") is not hers.
const adultOnRecord = (h, person) => {
  if ([...h.children, ...(h.family || [])].some((child) => child.name && same(child.name, person.name))) return false;
  for (const record of [person.bride, person.girlfriend, person.profile]) {
    const age = Number.parseInt(String(record?.age ?? ""), 10);
    if (Number.isFinite(age) && age < 18) return false;
  }
  const said = [person.bride?.notes, person.girlfriend?.notes, person.lover?.notes, person.contact?.notes, person.contact?.status, person.contact?.met,
    person.profile?.personality, person.profile?.life, person.profile?.likes, person.profile?.limits, person.profile?.notes, ...(person.cults || []).map(({ member }) => member.notes)].filter(Boolean).join(" \n ");
  if (/\b(minor|under ?age|under 18)\b/i.test(said)) return false;
  return !statedAges(said).some((age) => age < 18);
};
// Whether nothing on his records says someone is under 18, by name (runtime/sceneGate.js): true for someone on none.
export const adultByRecords = (household, name) => { const h = inShape(household); return adultOnRecord(h, personIn(h, name)); };
// Her affair with him in her own words' terms: how it stands and since when, what her partner knows, where they meet,
// how they keep it quiet, and what she gives him. [] where she is his Bride or girlfriend, or no lover of his.
const AFFAIR_NOW = {
  ongoing: "the affair is going on",
  paused: "the affair is paused: they are not seeing each other for now",
  ended: "the affair is over",
  "found out": "the affair has been found out",
};
const herAffairLines = (h, name, him) => {
  const lover = h.lovers.find((entry) => same(entry.name, name) && !entry.bride);
  if (!lover || h.brides.some((bride) => same(bride.name, name)) || h.girlfriends.some((girlfriend) => same(girlfriend.name, name))) return [];
  const last = lover.stages.at(-1);
  return [
    `Now: ${AFFAIR_NOW[lover.status] || lover.status}${last?.date ? ` (since ${last.date}${last.why ? `: ${last.why}` : ""})` : ""}.`,
    lover.cheatingOn ? `Her ${{ engaged: "fiancé", married: "husband" }[partnerTieOf(lover)] || "partner"} ${lover.cheatingOn}${lover.partnerRole ? `, ${lover.partnerRole},` : ""} ${lover.partnerKnows === "knows" ? "knows about it" : lover.partnerKnows === "suspects" ? "suspects something" : "knows nothing"}.` : "",
    lover.meets ? `They meet: ${lover.meets}.` : "",
    lover.cover ? `They keep it quiet by: ${lover.cover}.` : "",
    lover.allowance ? `She gives ${him} ${lover.allowance} a ${lover.allowanceEvery || "month"}${lover.status === "ongoing" ? "" : " (stopped while it is not going on)"}; the game pays it, so it is never handed over in this chat.` : "",
  ].filter(Boolean);
};

export const herRecordBlock = (household, speaker, { date = "", leader = "", loose = false, bedroom: withBedroom = true, wants = "", adult = true } = {}) => {
  const h = toldOfAdults(asTold(normalizeHousehold(household)), adult ? null : (one) => same(one, speaker) || same(one, nameForIn(normalizeHousehold(household), speaker, { loose })));
  if (!speaker || keeperRole(speaker, h) || isPrivateChannel(speaker, h) || cultNamed(h, speaker)) return "";
  const name = nameForIn(h, speaker, { loose });
  const ownRecord = h.personal?.find(r => same(r.name,speaker));
  const memory = ownRecord?.memories.slice(-3).map(m => m.date + " " + m.text).join(" · ");
  const disclosed = [...h.pregnancies,...h.children].flatMap(row => {
    const known = row.care?.informed.find(o => same(o.name,speaker));
    if (!known || (date && isGameDate(date) && diffGameDays(known.date,date) < 0)) return [];
    return [known.date + " · Privately learned the parentage of " + (row.name || row.mother + "’s child") + ". This is confidential."];
  });
  const ownHistory = [memory && "Your own memories only: " + memory,...disclosed.slice(-4)].filter(Boolean).join("\n");
  if (!name) return ownHistory;
  const found = personIn(h, name);
  if (!isKnownPerson(found)) return ownHistory;
  // A chronicle entry that names another woman is hers as much as this one's: left out, so nothing of another woman's
  // record reaches this chat. (By her whole name or her first name, unless that first name is this woman's own.)
  const own = foldName(name).split(" ")[0];
  const others = peopleIn(h).filter((other) => !same(other, name))
    .flatMap((other) => [other, foldName(other).split(" ")[0]])
    .filter((other) => other && foldName(other) !== own && foldName(other).length >= 3);
  const person = { ...found, chronicle: found.chronicle.filter((entry) => !others.some((other) => mentions(entry.text, other))) };
  const him = leader || "him";
  // The Bedroom's rules (runtime/bedroom.js), her side of a scene with him; never for one under 18 by her record, nor
  // one of his children. `adult`: false where her card says so and no record here does (sceneGate.js saidUnderAge).
  const bedroom = withBedroom && adult && adultOnRecord(h, found) ? bedroomBlock(h.bedroom, { for: "her", leader }) : "";
  return [
    `[${name}'s Own Record with ${him}, Kept by the Game]`,
    `What ${name} knows of her own life with ${him}${date ? `, as it stands on ${date}` : ""}: she remembers all of it and it is true. It is hers alone: she knows nothing of any other woman's record from it.`,
    ...(ownHistory ? [ownHistory] : []),
    ...personLines(h, person).map((line) => `- ${line}`),
    // (How much she wants him, lust.js wantsLine.)
    ...(wants ? [`- ${wants}`] : []),
    // Her affair with him, as it stands (runtime/affairs.js): only her side of it, never which of his voices it answers
    // to nor whom he keeps it from (review, 2026-12-12: her chat knew only "Lover, cheating on …").
    ...herAffairLines(h, name, him).map((line) => `- ${line}`),
    // The cults she is in: their rules and their duties, as hers (an adult's only).
    ...person.cults.flatMap(({ cult }) => cultText(cult, { duties: adult && adultOnRecord(h, found) })).map((line) => line),
    ...(bedroom ? ["", bedroom, "", herNightReport(name, him)] : []),
  ].join("\n");
};

// What her own chat writes after a scene with him, so the night reaches his records (fileReply with her reports): a
// night had in her own channel was never logged (2026-12-11). The game takes it out of what he sees.
export const herNightReport = (name, him = "him") => [
  `[Her Night Report]`,
  `If a sex scene between ${name} and ${him} happens in this chat, end the message in which it ends with a night report for his records, exactly in this shape (the game files it and takes it out of what he sees):`,
  "[NIGHT REPORT] <YYYY-MM-DD> | <place>",
  `${name}: <girlfriend, lover or wife> | <single, or cheating on <name>, her husband or partner> | first night (only if it was)`,
  "Acts: <each act as a short label and a number, comma-separated>",
  "Chronicle: <one or two plain sentences of what passed between them>",
  "Never for a scene that did not happen, and never about another woman.",
].join("\n");

// A reply without its night and household report blocks ([NIGHT REPORT], [FOR SCARLET], [FOR VELVET] and the rest):
// each from its head to the first blank line or the next tag. For a woman's own chat, where the report is the game's
// and not her words.
export const withoutReportBlocks = (reply) => {
  const out = [];
  let inside = false;
  for (const line of String(reply ?? "").split("\n")) {
    const bare = line.replace(/\*\*|__|`/g, "").trim();
    if (REPORT_HEAD.test(bare)) { inside = true; continue; }
    if (inside && (!bare || (ANY_HEAD.test(bare) && !REPORT_HEAD.test(bare)))) inside = false;
    if (!inside) out.push(line);
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
};

// The Bedroom's rules for her side of a scene, as herRecordBlock gives them: for a group table, where they are the
// same for every woman and are shown once, not once per woman.
export const herBedroomBlock = (household, speaker, { leader = "", loose = false, adult = true } = {}) => {
  const h = normalizeHousehold(household);
  if (!speaker || keeperRole(speaker, h) || isPrivateChannel(speaker, h) || cultNamed(h, speaker)) return "";
  const name = nameForIn(h, speaker, { loose });
  const found = name ? personIn(h, name) : null;
  return adult && isKnownPerson(found) && adultOnRecord(h, found) ? bedroomBlock(h.bedroom, { for: "her", leader }) : "";
};

// --- The calendar ---------------------------------------------------------------------------

// The pregnancies due on or before `date`, born: { household, births: [{ mother, born, secret }] }. The child is
// unnamed until the household names it.
export const birthsDue = (household, date, { say = null } = {}) => {
  const h = normalizeHousehold(household);
  if (!isGameDate(date)) return { household: h, births: [] };
  const due = h.pregnancies.filter((entry) => entry.due && diffGameDays(entry.due, date) >= 0);
  if (!due.length) return { household: h, births: [] };
  const names = h.children.map((child) => child.name).filter(Boolean);
  const births = due.map((entry) => {
    const children = childrenOf(entry, { names });
    names.push(...children.map((child) => child.name).filter(Boolean));
    return { ...careFields(entry), mother: entry.mother, born: entry.due, secret: entry.kind === "secret", raisedBy: entry.raisedBy, affair: entry.affair || "", children };
  });
  const next = {
    ...h,
    pregnancies: h.pregnancies.filter((entry) => !due.includes(entry)),
    children: [...h.children, ...births.flatMap((birth) => birth.children.map((child) => ({ ...careFields(birth), ...child, id: "", suspicion: 0, notes: "" })))],
    chronicle: [...h.chronicle, ...births.map((birth) => {
      const plain = `Birth: a child to ${birth.mother}${birth.secret ? `, raised by ${birth.raisedBy || "her partner"} (secret)` : ""}; not yet named`;
      if (!birth.children[0].life) return { id: "", date: birth.born, text: plain };
      // Told to him in full by `say` (expecting.js birthSaid); to the AI in no more than it was.
      const named = birth.children.map((child) => child.name).filter(Boolean).join(" and ");
      const known = plain.replace("a child", birth.children.length > 1 ? "twins" : `a ${birth.children[0].life.sex}`).replace("not yet named", named || "not yet named");
      return { id: "", date: birth.born, text: say ? say(birth) : plain, own: "birth", told: known.length <= plain.length ? known : plain };
    })],
  };
  return { household: normalizeHousehold(next), births };
};

// --- Standing arrangements -------------------------------------------------------------------
//
// How often an arrangement comes round, from how it is written: { interval: days } or { weekdays: [0 = Monday …] }.
// "daily", "nightly", "every 3 days", "every 2 weeks", "fortnightly", "weekly", "monthly", "weekends", "weekdays",
// "Tuesday", "Mon, Thu", "every morning", "every other Sunday" ({ weekdays, weeks }), "first Sunday of the month"
// ({ weekdays, nth }), "the 1st of each month" ({ monthDay }), "quarterly"; anything else is weekly.
// Each day by its whole word ("monthly" is not Monday, "wedding" not Wednesday: review, 2026-12-10).
const WEEKDAY_WORDS = ["mon|monday", "tue|tues|tuesday", "wed|weds|wednesday", "thu|thur|thurs|thursday", "fri|friday", "sat|saturday", "sun|sunday"];
const weekdayIn = (word) => WEEKDAY_WORDS.findIndex((words) => new RegExp(`^(?:${words})s?\\.?$`).test(word));
const A_MONDAY = "2001-01-01";
const weekdayOf = (date) => ((diffGameDays(A_MONDAY, date) % 7) + 7) % 7;
// A range ("Mon-Fri", "Monday to Friday", "Fri through Sun"), the weekend, the weekdays, or the days named. null for none.
const weekdaysSaid = (said) => {
  if (/weekends?\b/.test(said)) return [5, 6];
  if (/weekdays?\b/.test(said)) return [0, 1, 2, 3, 4];
  const range = said.match(/\b([a-z]+)\.?\s*(?:-|–|to|through|thru|until|till)\s*([a-z]+)\.?\b/);
  if (range && weekdayIn(range[1]) >= 0 && weekdayIn(range[2]) >= 0) {
    const from = weekdayIn(range[1]);
    const span = (weekdayIn(range[2]) - from + 7) % 7;
    return Array.from({ length: span + 1 }, (_, index) => (from + index) % 7).sort((a, b) => a - b);
  }
  const named = [...new Set(said.split(/[^a-z.]+/).filter(Boolean).map(weekdayIn).filter((index) => index >= 0))].sort((a, b) => a - b);
  return named.length ? named : null;
};
const MANY = { once: 1, one: 1, twice: 2, two: 2, three: 3, few: 3, several: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const EACH_NTH = { other: 2, second: 2, third: 3, fourth: 4 };
const NTH = { first: 1, "1st": 1, second: 2, "2nd": 2, third: 3, "3rd": 3, fourth: 4, "4th": 4, last: -1 };
const spreadOver = (many) => [[0], [0, 3], [0, 2, 4], [0, 1, 3, 5], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4, 5]][Math.max(1, Math.min(7, many)) - 1];
const UNIT_DAYS = { week: 7, month: 30, quarter: 91, term: 122, year: 365 };
export const scheduleOf = (every) => {
  // ("every two weeks" and "every third day" as "every 2 weeks" and "every 3 day": they were once a week.)
  const said = oneLine(every, 60).toLowerCase()
    .replace(/\b(?:a\s+)?couple\s+(?:of\s+)?/g, "2 ")
    .replace(/\bevery\s+(other|second|third|fourth)\b/g, (_, word) => `every ${EACH_NTH[word]}`)
    .replace(/\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(days?|nights?|weeks?|months?)\b(?!\s*(?:a|per|each)\s+(?:week|month|year)\b|\s*weekly\b)/g, (_, word, unit) => `${MANY[word]} ${unit}`);
  // "first Sunday of the month", "last Friday of each month", "on the 1st of the month".
  if (/month/.test(said)) {
    const nth = said.match(/\b(first|1st|second|2nd|third|3rd|fourth|4th|last)\s+([a-z]+)\b/);
    if (nth && weekdayIn(nth[2]) >= 0) return { weekdays: [weekdayIn(nth[2])], nth: NTH[nth[1]] };
    const day = said.match(/\b(\d{1,2})(?:st|nd|rd|th)\b(?!\s*(?:day|night|week|month))/) || (/\bfirst\s+(?:day\s+)?of\b/.test(said) && [0, 1]) || (/\blast\s+day\s+of\b/.test(said) && [0, 31]);
    if (day && Number(day[1]) >= 1 && Number(day[1]) <= 31) return { monthDay: Number(day[1]) };
  }
  if (/\b(daily|nightly|(?:every|each)\s+(?:single\s+)?(day|night|morning|afternoon|evening|lunchtime))\b/.test(said) || /^(day|night|mornings|afternoons|evenings|nights)$/.test(said) || /\b(?:once|twice|times|\d+x)\s+(?:a|per|each)\s+day\b/.test(said)) {
    // "every night except Sunday", "every morning, Monday to Friday".
    const off = weekdaysSaid(said.split(/\b(?:except|excluding|but|apart from|other than)\b/)[1] || "");
    if (off && off.length < 7) return { weekdays: [0, 1, 2, 3, 4, 5, 6].filter((day) => !off.includes(day)) };
    const only = off ? null : weekdaysSaid(said);
    return only && only.length > 1 ? { weekdays: only } : { interval: 1 };
  }
  if (/\bmost\s+(?:days|nights|mornings|evenings)\b/.test(said)) return { weekdays: spreadOver(5) };
  // "twice a week", "3 nights a week", "four times per week", "3 times weekly", "3x a week": that many days, spread over the week.
  const perWeek = said.match(/\b(once|twice|one|two|three|few|several|four|five|six|seven|\d+)\s*(times|nights|days|x)?\s*(?:(?:a|per|each)\s+week\b|weekly\b)/);
  if (perWeek && (perWeek[2] || /^(once|twice)$/.test(perWeek[1]))) {
    const spread = spreadOver(MANY[perWeek[1]] ?? Number(perWeek[1]));
    return spread ? { weekdays: spread } : { interval: 1 };
  }
  // "twice a month", "4 times a year".
  const inAll = said.match(/\b(twice|two|three|four|five|six|\d+)\s*(?:times|x)?\s*(?:a|per|each)\s+(month|year)\b/);
  if (inAll && (inAll[1] === "twice" || /times|x/.test(inAll[0]))) return { interval: Math.max(1, Math.round(UNIT_DAYS[inAll[2]] / (MANY[inAll[1]] ?? (Number(inAll[1]) || 1)))) };
  // "every 3 days", "every 3rd day".
  const days = said.match(/(\d+)(?:st|nd|rd|th)?\s*(day|night|morning|evening)s?\b/);
  if (days) return { interval: Math.max(1, Math.min(365, Number(days[1]))) };
  // "every 2 weeks", "every other Sunday", "fortnightly on Fridays": on the days it names, that many weeks apart.
  const apart = said.match(/(\d+)(?:st|nd|rd|th)?\s*weeks?\b/) || (said.split(/\bevery\b/).length === 2 && said.match(/\bevery\s+(\d+)(?:st|nd|rd|th)?\s+(?:weekend|[a-z]+day)s?\b/)) || (/fortnight/.test(said) && [0, 2]);
  if (apart) {
    const weeks = Math.max(1, Math.min(52, Number(apart[1]))), on = weekdaysSaid(said);
    return on ? { weekdays: on, ...(weeks > 1 ? { weeks } : {}) } : { interval: weeks * 7 };
  }
  // "quarterly", "yearly", "every 6 months".
  const paid = everySaid(said.replace(/\bbi-?annual(?:ly)?\b/, "half-yearly"));
  if (paid && UNIT_DAYS[paid.every] && paid.every !== "week") return { interval: UNIT_DAYS[paid.every] * paid.count };
  if (/month/.test(said)) return { interval: 30 };
  if (/weekends?\b|weekdays?\b/.test(said)) return { weekdays: weekdaysSaid(said) };
  // Weekly before the days' names: "after the wedding, weekly" is once a week.
  if (/\b(weekly|every\s+week|each\s+week|once\s+a\s+week)\b/.test(said)) return { interval: 7 };
  const named = weekdaysSaid(said);
  return named ? { weekdays: named } : { interval: 7 };
};
// The days an arrangement comes round after `from` and up to `to`: within its own from and until, at most 400.
export const occasionsOf = (arrangement, from, to) => {
  if (!isGameDate(from) || !isGameDate(to)) return [];
  const span = diffGameDays(from, to);
  if (!(span > 0)) return [];
  const schedule = scheduleOf(arrangement.every);
  // Counted from its own first day, or from a fixed Monday when it has none: never from the period, or a weekly
  // arrangement would never come round in skips shorter than a week.
  const anchor = arrangement.from && isGameDate(arrangement.from) ? arrangement.from : A_MONDAY;
  const days = [];
  for (let step = 1; step <= span && days.length < 400; step += 1) {
    const day = addGameDays(from, step);
    if (!day) continue;
    if (arrangement.from && diffGameDays(arrangement.from, day) < 0) continue;
    if (arrangement.until && diffGameDays(day, arrangement.until) < 0) continue;
    const gone = diffGameDays(anchor, day), round = (number, by) => ((number % by) + by) % by === 0, ofMonth = Number(day.slice(-2));
    const hits = schedule.monthDay ? ofMonth === schedule.monthDay || (ofMonth < schedule.monthDay && addGameDays(day, 1).endsWith("-01"))
      : !schedule.weekdays ? round(gone, schedule.interval)
        : schedule.weekdays.includes(weekdayOf(day)) && (!schedule.weeks || round(Math.floor(gone / 7), schedule.weeks))
          && (!schedule.nth || (schedule.nth > 0 ? Math.ceil(ofMonth / 7) === schedule.nth : addGameDays(day, 7).slice(0, -3) !== day.slice(0, -3)));
    if (hits) days.push(day);
  }
  return days;
};
// Fork: the arrangement form's pieces (household.jsx ArrangementForm). What a night counts, as numbers by the log's
// columns ("blowjob 1, swallowed 1" -> { blowjob: 1, swallowed: 1 }), and back; and everyone the records know, to
// pick from.
export const arrangementCounts = (acts) => {
  const read = actsFrom(acts);
  return Object.fromEntries(Object.entries(read).filter(([key]) => key !== "__labels").map(([key, value]) => [(read.__labels[key] || key.replace(/^count /, "")).toLowerCase(), count(value)]).filter(([, value]) => value > 0));
};
export const arrangementActs = (counts) => Object.entries(counts || {})
  .map(([label, value]) => [oneLine(label, 30).toLowerCase(), count(value)])
  .filter(([label, value]) => label && value > 0)
  .map(([label, value]) => `${label} ${value}`)
  .join(", ");
export const knownWomen = (household) => {
  const h = normalizeHousehold(household);
  const names = [...h.brides, ...h.girlfriends, ...h.lovers, ...h.order, ...h.contacts, ...h.profiles].map((record) => record.name).filter(Boolean);
  return [...new Map(names.map((name) => [foldName(name), name])).values()].sort((left, right) => left.localeCompare(right));
};

// Who an arrangement is with: its names, and for an order rank ("the Buds", "all Blooms") every sister of it but
// the order's head.
export const arrangementPeople = (household, arrangement) => arrangementPeopleIn(normalizeHousehold(household), arrangement);
// (Each name read as the one the records know: "Mia" is Mia Torres, review 2026-12-10.)
const arrangementPeopleIn = (h, arrangement) => {
  const people = peopleIn(h);
  const names = [];
  for (const part of String(arrangement?.with ?? "").split(/,|&|\band\b|\+/i)) {
    const said = oneLine(part, 80);
    const token = said.replace(/^(all\s+)?(of\s+)?(the\s+)?/i, "").trim();
    if (!token) continue;
    // A rank is meant when it is said as one ("the Buds", "all Roses", "Buds"); a woman named like a rank ("Rose")
    // is herself.
    const asRank = token !== said || !h.order.concat(h.brides, h.girlfriends, h.lovers, h.contacts).some((person) => same(person.name, token));
    const rank = asRank ? allRanks(h).find((entry) => [entry, `${entry}s`, `${entry}es`].some((form) => same(form, token))) : "";
    if (rank) names.push(...h.cults.flatMap((cult) => cult.members.filter((member) => same(member.rank, rank) && !same(member.name, cult.head))).map((member) => member.name));
    else names.push(nameIn(people, token));
  }
  return [...new Map(names.map((name) => [foldName(name), name])).values()];
};
// Whoever of his records has died, by name.
const goneIn = (h) => new Set([...h.brides, ...h.girlfriends, ...h.lovers, ...h.cults.flatMap((cult) => cult.members)].filter((record) => record.died).map((record) => foldName(record.name)));
// What a death or a parting ends, as the cards tell it (people.js settleAges): `parted`: [{ name, died: true }] for the dead and
// [{ name, since }] for whoever is his ex, and the day. The dead are marked on every record they are on, so nobody counts them, spends
// a night with them or speaks of them as there. A standing arrangement with one who has died, or from before she left him, stops; and an
// affair still "ongoing" is over, unless they have spent a night together since. The same object where nothing changed. (In a life
// played to 2020 a girlfriend who left in February came round every Friday till the end, and a lover's nights went on after her death.)
export const withPartings = (household, parted = [], { date = "" } = {}) => {
  const h = normalizeHousehold(household);
  const dead = new Set(list(parted).filter((one) => one.died).map((one) => foldName(one.name)));
  const left = new Map(list(parted).filter((one) => !one.died && isGameDate(one.since)).map((one) => [foldName(one.name), one.since]));
  let changed = false;
  const mark = (records) => records.map((record) => {
    if (dead.has(foldName(record.name)) === (record.died === true)) return record;
    changed = true;
    const { died: _died, ...rest } = record;
    return dead.has(foldName(record.name)) ? { ...rest, died: true } : rest;
  });
  let next = { ...h, brides: mark(h.brides), girlfriends: mark(h.girlfriends), lovers: mark(h.lovers), cults: h.cults.map((cult) => ({ ...cult, members: mark(cult.members) })) };
  if (dead.size || left.size) {
    next.arrangements = h.arrangements.map((arrangement) => {
      if (!arrangement.active) return arrangement;
      const people = arrangementPeopleIn(h, arrangement).map(foldName);
      const over = (key) => dead.has(key) || (left.has(key) && (!arrangement.from || diffGameDays(arrangement.from, left.get(key)) > 0));
      if (!people.length || !people.every(over)) return arrangement;
      changed = true;
      return { ...arrangement, active: false };
    });
    const made = new Set(h.arrangements.map((arrangement) => arrangement.id));
    for (const lover of h.lovers) {
      const key = foldName(lover.name), since = left.get(key);
      if (!["ongoing", "paused"].includes(lover.status) || !(dead.has(key) || since)) continue;
      const again = !dead.has(key) && (h.log.nights.some((night) => same(night.name, lover.name) && !made.has(night.arrangement) && diffGameDays(since, night.date) > 0)
        || lover.stages.some((stage) => stage.date && diffGameDays(since, stage.date) > 0));
      if (again) continue;
      changed = true;
      next = withAffairStatusIn(next, lover.id, "ended", { date: dead.has(key) ? date : since, why: dead.has(key) ? "she died" : "they parted" });
    }
  }
  return changed ? normalizeHousehold(next) : household;
};
// The records after a period from `from` to `to`: each active arrangement's nights logged, one a woman a day (a
// night already logged that day is not logged again). { household, nights: [{ name, date }] }.
// Days in `skip` (a Set of dates: the days the schedule has him away, runtime/schedule.js awayDays) are not logged.
// `apart`: (date, name) => whether they can't be together that day (schedule.js apartOn).
export const settleArrangements = (household, from, to, { skip = null, apart = null } = {}) => {
  let h = normalizeHousehold(household);
  // (Never one of them who has died.)
  const gone = goneIn(h);
  const nights = [];
  for (const arrangement of h.arrangements) {
    if (!arrangement.active) continue;
    const people = arrangementPeopleIn(h, arrangement).filter((name) => !gone.has(foldName(name)));
    if (!people.length) continue;
    const acts = actsFrom(arrangement.acts);
    for (const date of occasionsOf(arrangement, from, to)) {
      if (skip?.has?.(date)) continue;
      for (const name of people) {
        if (apart?.(date, name)) continue;
        if (h.log.nights.some((night) => night.date === date && same(night.name, name) && night.arrangement === arrangement.id)) continue;
        h = applyOne(h, { kind: "night", op: "add", resolved: true, fields: { name, date, where: "", ...acts, __labels: acts.__labels, __arrangement: arrangement.id } }, { date }).household;
        nights.push({ name, date });
      }
    }
  }
  return { household: nights.length ? normalizeHousehold(h) : h, nights };
};

// --- Contacts ------------------------------------------------------------------------------

// The records with `name` noted as someone he has written to on `date` (it gives her his number): added to the
// contacts, or her last word dated. Never a keeper, a private channel or the order.
export const withContactSpoken = (household, name, date = "") => {
  const h = normalizeHousehold(household);
  const who = oneLine(name, 80);
  if (!who || keeperRole(who, h) || isPrivateChannel(who, h) || cultNamed(h, who)) return h;
  const at = h.contacts.findIndex((contact) => same(contact.name, who));
  const day = dateOf(date);
  if (at < 0) return normalizeHousehold({ ...h, contacts: [...h.contacts, { name: who, since: day, lastSpoke: day, number: true }] });
  const contact = h.contacts[at];
  if (contact.number && contact.lastSpoke === day) return h;
  return normalizeHousehold({ ...h, contacts: h.contacts.map((entry, index) => (index === at ? { ...entry, number: true, lastSpoke: day || entry.lastSpoke } : entry)) });
};
// Texts on his phone count as hearing from someone ("nobody has heard from Callum" the week Callum texted him:
// HazePURPLEx's log, 2026-12-12): each contact's last word moves up to their newest text either way. Only contacts the
// records already hold; a text never adds one. `threads`: the phone's [{ author, messages: [{ date }] }].
export const withContactsTexted = (household, threads = []) => {
  const h = normalizeHousehold(household);
  let changed = false;
  const contacts = h.contacts.map((contact) => {
    let last = contact.lastSpoke;
    for (const thread of Array.isArray(threads) ? threads : []) {
      if (!same(thread?.author, contact.name)) continue;
      for (const message of Array.isArray(thread?.messages) ? thread.messages : []) {
        const day = dateOf(message?.date);
        if (day && (!last || diffGameDays(last, day) > 0)) last = day;
      }
    }
    if (last === contact.lastSpoke) return contact;
    changed = true;
    return { ...contact, lastSpoke: last };
  });
  return changed ? normalizeHousehold({ ...h, contacts }) : h;
};

// Whom the Roster shows as "talking to": contacts who are neither Brides nor lovers.
// Fork: a woman holding his black card is on it whoever else she is to him but a Bride ("anyone who gets a card is
// added to the talking to", 2026-12-09).
// `circle`, where given: whoever her card says he is talking to or dating, on his contacts or not, and nobody whose card
// says otherwise (a friend, an ex), but for a woman with his black card.
export const talkingTo = (household, circle = null) => {
  const h = normalizeHousehold(household);
  const cards = Array.isArray(circle?.people) ? circle.people : null;
  if (cards) {
    const now = cards.filter((person) => ["talking", "dating"].includes(person?.stage) && person.status !== "dead");
    const staged = now.map((person) => ({ ...(h.contacts.find((contact) => same(contact.name, person.name)) || { name: person.name }), stage: person.stage }));
    return [...staged, ...h.contacts.filter((contact) => contact.card && !staged.some((entry) => same(entry.name, contact.name)) && !h.brides.some((bride) => same(bride.name, contact.name)))];
  }
  // (A girlfriend with his card too, as the comment above says: review, 2026-12-10.)
  return h.contacts.filter((contact) => !h.brides.some((bride) => same(bride.name, contact.name)) && (contact.card || (!h.girlfriends.some((girlfriend) => same(girlfriend.name, contact.name)) && !h.lovers.some((lover) => same(lover.name, contact.name)))));
};
// Every woman holding his black card, Brides too.
export const blackCardHolders = (household) => normalizeHousehold(household).contacts.filter((contact) => contact.card);
// How many black cards he handed out between two states of the records: women newly holding one, less women whose
// card he took back (runtime/character.js withCardsHandedOut takes them off his sheet).
export const cardsHandedOut = (before, after) => {
  const held = (household) => new Set(blackCardHolders(household).map((contact) => foldName(contact.name)));
  const was = held(before);
  const now = held(after);
  return [...now].filter((name) => !was.has(name)).length - [...was].filter((name) => !now.has(name)).length;
};
// A woman's rank in the order, from its list, else as her own record carries it.
export const orderRankOf = (household, name) => normalizeHousehold(household).order.find((member) => same(member.name, name))?.rank || "";

// A cult's own text: its rules and its duties (`duties`: false leaves them out), under its name (`heading`).
export const cultText = (cult, { duties = true, heading = true } = {}) => [
  heading ? `${cult.name}${cult.secret ? " (SECRET: never in an event, the press, a summary or any outsider's ear)" : ""}${cult.head ? `, led by ${cult.head}` : ""}${cultRanks(cult).length ? `; ranks from the lowest: ${cultRanks(cult).join(", ")}` : ""}.` : "",
  cult.rules ? `Its rules:\n${cult.rules}` : "",
  duties && cult.duties ? `Its duties (any in bed only ever between adults, 18 or over, and every member's own choice and stop word always stand):\n${cult.duties}` : "",
].filter(Boolean);
// What a time skip is told: his public cults, without their duties; a secret one never.
export const skipCultsBlock = (household, { leader = "" } = {}) => {
  const h = normalizeHousehold(household);
  const known = h.cults.filter((cult) => !cult.secret);
  if (!known.length) return "";
  return [`[${leader || "His"} Cults, Known to the World]`, ...known.flatMap((cult) => [...cultText(cult, { duties: false }), `Members (${cult.members.length})${cult.members.length ? `: ${cult.members.slice(0, 40).map((member) => `${member.name}${member.rank ? ` (${member.rank})` : ""}`).join(", ")}` : ""}.`])].join("\n");
};

// A secret girlfriend, as the AI is told her: SECRET, who it is kept from, how, how near it is to coming out, and when
// it came out to whom. "" for one not secret and never found out.
export const secretGirlfriendText = (g) => {
  if (!g?.secret && !g?.foundOut) return "";
  const out = g.foundOut ? `found out${g.foundBy ? ` by ${g.foundBy}` : ""} on ${g.foundOut}` : "";
  if (!g.secret) return out;
  return [`SECRET, kept from ${g.deceiving || "everyone"}`, g.cover ? `kept quiet by ${g.cover}` : "", g.suspicion ? `suspicion ${g.suspicion}/100` : "", out].filter(Boolean).join("; ");
};
export const SECRET_GIRLFRIEND_RULE = "A SECRET girlfriend is never public: no event about the two of them is marked public, and no headline, press story, post or public figure tells of it. Those it is kept from do not know, and nobody outside it learns of it, until the story shows them find out. Close calls (a sighting, a message seen, a friend guessing) raise her suspicion: girlfriend update | name: <her> | suspicion: <0-100>. When someone finds out: girlfriend update | name: <her> | found out: <date> | found by: <who, how>; going public or ending the secret: girlfriend update | name: <her> | secret: no.";

// Those who come after his children, for whoever is told of his children: the nearest to him first, and no more than a few of a long line.
// (Once somebody of his family has gone on for him, heirs/succession.js, brothers, sisters and their children stand among them too: those are told apart.)
const LATER = "His grandchildren and those after them", KIN = "Others of his family", LATER_TOLD = 12;
/** Who of household.family comes after his own children, by whose child each is. */
export const comeAfterHim = (h) => {
  const from = new Set((h.children || []).map((row) => foldName(row.name)).filter(Boolean)), after = new Set(), rows = h.family || [];
  for (let more = true; more;) { more = false; for (const row of rows) if (!after.has(row) && (row.parents || []).some((name) => from.has(foldName(name)))) { after.add(row); if (row.name) from.add(foldName(row.name)); more = true; } }
  return after;
};
const laterLines = (h, kin = false) => { const after = comeAfterHim(h); return (h.family || []).filter((row) => row.name && !row.died && after.has(row) !== kin).map((row) => `${row.name} (${row.adopted ? "adopted by " : ""}${row.parents.join(" and ")}${row.born ? `, born ${row.born}` : ""})`); };
const laterText = (h) => [[LATER, laterLines(h)], [KIN, laterLines(h, true)]].filter(([, rows]) => rows.length).map(([title, rows]) => `${title} (${rows.length}): ${rows.slice(0, LATER_TOLD).join("; ")}${rows.length > LATER_TOLD ? `; and ${rows.length - LATER_TOLD} more` : ""}`);

// What a time skip is told of his household, so the period carries it on and never contradicts it (FIXES.md 6, the
// review of 2026-12-12): who is pregnant and when each is due, the children with any secret's keeper and suspicion,
// the women he is with and the ones he sees on the side (whose partner each deceives), and who has gone quiet. Short,
// at most SKIP_HOUSEHOLD_MOST characters, and nothing of the bedroom: the records' nights and reports never.
export const SKIP_HOUSEHOLD_MOST = 3000;
const SKIP_ROOM = 21, ADVISOR_ROOM = 17;
export const skipHouseholdBlock = (household, { leader = "", date = "" } = {}) => {
  const all = normalizeHousehold(household), h = { ...all, brides: all.brides.filter(living), girlfriends: all.girlfriends.filter(living) };
  const join = (parts) => parts.filter(Boolean).join(", ");
  const short = (text, most = 80) => (text.length > most ? `${text.slice(0, most - 1).trimEnd()}…` : text);
  const lines = [];
  const section = (title, entries, most) => {
    if (!entries.length) return;
    const shown = entries.slice(0, most);
    lines.push(`${title} (${entries.length}): ${shown.join("; ")}${entries.length > shown.length ? `; and ${entries.length - shown.length} more` : ""}.`);
  };
  const carrying = (more) => h.pregnancies.map((p) => join([p.mother, p.kind !== "lover" ? p.kind : "", p.due ? `due ${p.due}${more && expectedText(p) ? ` ${expectedText(p)}` : ""}` : (p.conceived ? `conceived ${p.conceived}` : ""), p.raisedBy ? `to be raised by ${p.raisedBy}${p.kind === "secret" ? `, who ${thoughtSaid(p, "knows", "isn't sure whose it is", "must not know it is his")}` : ""}` : ""]));
  // (The rule below was cut by SKIP_ROOM for what they are having, which is said only where it fits in that.)
  section("Pregnant", inRoom(carrying, SKIP_ROOM), 12);
  section("Children", h.children.map((c) => join([c.name || `${c.mother}'s ${saidSex(c.life?.sex, "daughter, unnamed", "son, unnamed", "child, not yet named")}`, c.born ? `born ${c.born}` : "", c.died ? `died ${c.died}` : "", c.mother && c.name ? `mother ${c.mother}` : "", c.secret ? `SECRET, raised by ${c.raisedBy || "the family"} (${thoughtSaid(c, "who knows", "who isn't sure", `suspicion ${c.suspicion}/100`)})` : ""])), 20);
  section(LATER, laterLines(h), LATER_TOLD);
  section(KIN, laterLines(h, true), LATER_TOLD);
  section("Brides", h.brides.map((b) => join([b.name, b.since ? `since ${b.since}` : "", b.rank, b.job && short(b.job, 40)])), 12);
  section("Girlfriends", h.girlfriends.map((g) => join([g.name, g.since ? `since ${g.since}` : "", g.job && short(g.job, 40), secretGirlfriendText(g)])), 12);
  // His lovers on the side are his affairs, told in full beside this (runtime/affairs.js affairsBlock).
  const quiet = isGameDate(date)
    ? talkingTo(h).filter((c) => { const last = c.lastSpoke || c.since; return isGameDate(last) && diffGameDays(last, date) >= QUIET_DAYS; }).map((c) => `${c.name} (since ${c.lastSpoke || c.since})`)
    : [];
  section("Gone quiet, not heard from in three weeks or more", quiet, 12);
  if (!lines.length) return "";
  const head = `[${leader ? `${leader}'s` : "His"} Household, Kept by the Game]`;
  const rule = "Carry these on: a pregnancy runs to its due date, a secret stays kept unless the period gives a reason, and nobody is forgotten or contradicted.";
  // A secret girlfriend is never public (normalizeGirlfriend): its rule beside the household's, never trimmed away.
  let text = [head, rule, ...(h.girlfriends.some((g) => g.secret) ? [SECRET_GIRLFRIEND_RULE] : []), ...lines].join("\n");
  if (text.length > SKIP_HOUSEHOLD_MOST) text = `${text.slice(0, SKIP_HOUSEHOLD_MOST - 1).trimEnd()}…`;
  return text;
};

// What is due within the reminder window from `date`: births, and chronicle lines dated ahead (a promised date or
// gift), and children still unnamed. [{ date, text }], soonest first.
// The household's news over a period from `from` to `to`, beyond what is due soon (dueSoon), for the keeper's letter
// after a time skip ("give her a new job … she messages you between turns with household news", HazePURPLEx,
// 2026-12-10): someone on the Talking-to list gone quiet for QUIET_DAYS in the period; a Bride's or girlfriend's
// month and years with him reached in it; a secret child's suspicion past half in it (`before`: the records the
// period found). Each said once, as the period crosses it.
export const QUIET_DAYS = 21;
export const householdNews = (before, after, from, to) => {
  const b = normalizeHousehold(before);
  const h = normalizeHousehold(after);
  if (!isGameDate(from) || !isGameDate(to) || diffGameDays(from, to) <= 0) return [];
  const inPeriod = (at) => isGameDate(at) && diffGameDays(from, at) > 0 && diffGameDays(at, to) >= 0;
  const news = [];
  for (const contact of talkingTo(h).filter(living)) {
    const last = contact.lastSpoke || contact.since;
    if (!isGameDate(last)) continue;
    const quietOn = addGameDays(last, QUIET_DAYS);
    if (inPeriod(quietOn)) news.push({ date: quietOn, text: `nobody has heard from ${contact.name} since ${last}` });
  }
  // By the calendar, the day clamped to a shorter month (since the 31st: a month on the 30th or 28th; since 29
  // February: the 28th in a year without one), and BCE years counted as years (review, 2026-12-10).
  const marks = (since) => {
    if (!isGameDate(since)) return [];
    const out = [];
    const oneMonth = addGameMonths(since, 1);
    if (inPeriod(oneMonth)) out.push({ date: oneMonth, what: "a month" });
    for (let years = Math.max(1, Math.floor(diffGameDays(since, from) / 366)); years <= 100000; years += 1) {
      const date = addGameMonths(since, years * 12);
      if (!date || diffGameDays(date, to) < 0) break;
      if (inPeriod(date)) out.push({ date, what: `${years} year${years === 1 ? "" : "s"}` });
    }
    return out;
  };
  for (const bride of h.brides.filter(living)) for (const mark of marks(bride.since)) news.push({ date: mark.date, text: `${mark.what} since ${bride.name} became his Bride` });
  for (const girlfriend of h.girlfriends.filter(living)) for (const mark of marks(girlfriend.since)) news.push({ date: mark.date, text: `${mark.what} with ${girlfriend.name}` });
  for (const child of h.children) {
    if (!child.secret || child.suspicion < 50) continue;
    const was = b.children.find((other) => (child.name && same(other.name, child.name)) || (same(other.mother, child.mother) && other.born === child.born));
    if (!was || was.suspicion < 50) news.push({ date: to, text: `${child.raisedBy || "the family"} is close to guessing about ${child.name || `${child.mother}'s child`} (suspicion ${child.suspicion}/100)` });
  }
  return news.sort((x, y) => diffGameDays(y.date, x.date) || 0);
};
export const dueSoon = (household, date) => {
  const h = normalizeHousehold(household);
  if (!isGameDate(date)) return [];
  const within = (at) => at && diffGameDays(date, at) >= 0 && diffGameDays(date, at) <= h.settings.reminderDays;
  return [
    ...h.pregnancies.filter((entry) => within(entry.due)).map((entry) => ({ date: entry.due, text: `${entry.mother}'s baby is due` })),
    ...h.chronicle.filter((entry) => within(entry.date) && diffGameDays(date, entry.date) > 0).map((entry) => ({ date: entry.date, text: entry.text })),
    ...h.children.filter((child) => !child.name).map((child) => ({ date: child.born, text: `${child.mother}'s child needs a name` })),
  ].sort((a, b) => String(a.date).localeCompare(String(b.date)));
};

// --- The world ------------------------------------------------------------------------------

// A chat with only the private channels on its other side (a keeper, the secret circle): read by nothing but that
// channel itself.
export const isPrivateChannelChat = (chat, household) => {
  const h = normalizeHousehold(household);
  // (A cult's channel is private too.)
  const names = [...h.settings.privateChannels, ...h.cults.map((cult) => cult.name)].map(foldName);
  const sides = list(chat?.countries).map((country) => foldName(typeof country === "string" ? country : country?.name || country?.code));
  return names.length > 0 && sides.length > 0 && sides.every((side) => names.includes(side));
};
export const isPrivateChannel = (name, household) => {
  const h = normalizeHousehold(household);
  return h.settings.privateChannels.map(foldName).includes(foldName(name)) || Boolean(cultNamed(h, name));
};
// "both": one keeper keeps all of it, the scenario's logKeeper set to its recordsKeeper (a scenario that retired its
// log's own keeper: "can you retire scarlet", HazePURPLEx, 2026-12-10).
export const keeperRole = (name, household) => {
  const { settings } = normalizeHousehold(household);
  if (same(name, settings.recordsKeeper) && same(name, settings.logKeeper)) return "both";
  if (same(name, settings.recordsKeeper)) return "records";
  if (same(name, settings.logKeeper)) return "log";
  return "";
};

// The figures the scenario's stats keep: Brides on the roster, and the children the household raises (secret ones
// are never on the stats).
export const statCounts = (household) => {
  const h = normalizeHousehold(household);
  return { brides: h.brides.filter(living).length, children: h.children.filter((child) => !child.secret).length, partners: womenHad(h).length };
};
// The world with the player's stats following the records, where the scenario has those stats.
export const withHouseholdStats = (world, player) => {
  const h = normalizeHousehold(world?.household);
  const counts = statCounts(h);
  // The person the player plays keeps these counts in his own record where it has them (runtime/person.js).
  // Each count where it is kept: one may be his own and the other his polity's.
  let personal = world;
  for (const [key, value] of [[h.settings.bridesStat, counts.brides], [h.settings.childrenStat, counts.children], [h.settings.partnersStat, counts.partners]]) {
    if (key && personStatRow(personal?.person, key) && personStatValue(personal, key) !== value) personal = withPersonStat(personal, key, value).world;
  }
  world = personal;
  const stats = world?.countryStats?.[player];
  if (!stats?.customStats) return world;
  const custom = { ...stats.customStats };
  let moved = false;
  for (const [key, value] of [[h.settings.bridesStat, counts.brides], [h.settings.childrenStat, counts.children], [h.settings.partnersStat, counts.partners]]) {
    if (!key || personStatRow(world?.person, key) || !(key in custom) || custom[key] === value) continue;
    custom[key] = value;
    moved = true;
  }
  return moved ? { ...world, countryStats: { ...world.countryStats, [player]: { ...stats, customStats: custom } } } : world;
};

// --- As the keepers print them ------------------------------------------------------------------

const join = (parts) => parts.filter(Boolean).join(", ");
const PRINTED = Object.freeze({ chronicle: 80, contacts: 60, lovers: 150, profiles: 80 });
// The lovers the Advisor's household line names, those with the latest nights.
export const ADVISOR_LOVERS_MOST = 30;
// The `most` records with the latest dates (undated last), in their own order.
// A profile kept only for whether she is on birth control (expecting.js withBirthControl), which is his and told to nobody.
export const onlyControl = (profile) => Boolean(profile.control) && !Object.entries(profile).some(([key, value]) => !["id", "name", "control"].includes(key) && value);
const latestBy = (records, dateOf, most) => {
  if (records.length <= most) return records;
  const kept = new Set([...records].sort((a, b) => String(dateOf(b) || "").localeCompare(String(dateOf(a) || ""))).slice(0, most));
  return records.filter((record) => kept.has(record));
};
export const recordText = (household, which) => {
  const h = asTold(normalizeHousehold(household));
  const nameOrUnnamed = (child) => child.name || "(unnamed)";
  // A woman's rank is the order's: its own list (a rank left on her Bride or lover record from before is not).
  const rankOf = (name) => h.order.find((member) => same(member.name, name))?.rank || "";
  if (which === "roster") return [`HOUSEHOLD ROSTER`, `Brides (${h.brides.length}): ${h.brides.map((b) => join([b.name, b.age, b.job, b.looks, b.since && `Bride since ${b.since}`, rankOf(b.name, b.rank) && `rank ${rankOf(b.name, b.rank)}`, b.notes])).join(" | ") || "none"}`, `Girlfriends (${h.girlfriends.length}): ${h.girlfriends.map((g) => join([g.name, g.age, g.job, g.looks, g.since && `since ${g.since}`, rankOf(g.name) && `rank ${rankOf(g.name)}`, g.notes])).join(" | ") || "none"}`].join("\n");
  if (which === "order") return h.cults.length ? h.cults.map((cult) => {
    const ranks = cultRanks(cult);
    const line = (member) => join([member.name, member.joined && `since ${member.joined}`, h.brides.some((b) => same(b.name, member.name)) ? "Bride" : "", member.notes]);
    return [
      `${cult.name.toUpperCase()}${cult.secret ? " (SECRET)" : ""}`,
      `${cult.head ? `Head: ${cult.head}. ` : ""}${ranks.length ? `Ranks from the lowest: ${ranks.join(", ")}.` : "No ranks."}`,
      ...(ranks.length
        ? [...[...ranks].reverse().map((rank) => { const in_ = cult.members.filter((member) => same(member.rank, rank)); return `${rank} (${in_.length}): ${in_.map(line).join(" | ") || "none"}`; }),
          ...(() => { const other = cult.members.filter((member) => !ranks.some((rank) => same(rank, member.rank))); return other.length ? [`Unranked: ${other.map((member) => member.name).join(", ")}`] : []; })()]
        : [`Members (${cult.members.length}): ${cult.members.map(line).join(" | ") || "none"}`]),
    ].join("\n");
  }).join("\n\n") : "CULTS\nnone";
  if (which === "contacts") return [`TALKING TO`, `(${talkingTo(h).length}${talkingTo(h).length > PRINTED.contacts ? `, the ${PRINTED.contacts} spoken to last` : ""}): ${latestBy(talkingTo(h), (c) => c.lastSpoke || c.since, PRINTED.contacts).map((c) => join([c.name, c.met && `met ${c.met}`, c.since && `since ${c.since}`, c.lastSpoke && `last spoke ${c.lastSpoke}`, c.number ? "has his number" : "", c.card ? "has his black card" : "", c.status, c.notes])).join(" | ") || "none"}`].join("\n");
  if (which === "profiles") { const told = h.profiles.filter((p) => !onlyControl(p)); return [`WHO THEY ARE${told.length > PRINTED.profiles ? ` (${PRINTED.profiles} of ${told.length})` : ""}`, ...(told.length ? told.slice(0, PRINTED.profiles).map((p) => `${p.name}: ${join([p.personality, p.life && `life: ${p.life}`, p.likes && `likes: ${p.likes}`, p.limits && `won't: ${p.limits}`, p.notes])}`) : ["none"])].join("\n"); }
  if (which === "arrangements") return [`STANDING ARRANGEMENTS (logged by the game as they come round)`, ...(h.arrangements.length ? h.arrangements.map((a) => join([`${a.with}: ${a.every}`, a.acts && `acts ${a.acts}`, a.from && `from ${a.from}`, a.until && `until ${a.until}`, a.active ? "" : "paused", a.notes])) : ["none"])].join("\n");
  if (which === "ledger") return [
    `BLOODLINE LEDGER`,
    `Pregnant (${h.pregnancies.length}): ${h.pregnancies.map((p) => join([p.mother, p.kind, p.conceived && `conceived ${p.conceived}`, p.due && `due ${p.due}`, p.raisedBy && `to be raised by ${p.raisedBy}`])).join(" | ") || "none"}`,
    `Children (${h.children.length}): ${h.children.map((c) => join([nameOrUnnamed(c), c.born && `born ${c.born}`, c.died && `died ${c.died}`, c.mother && `mother ${c.mother}`, c.secret ? `secret (raised by ${c.raisedBy || "her partner"})` : "household", c.secret && c.suspicion ? `suspicion ${c.suspicion}/100` : ""])).join(" | ") || "none"}`,
    ...laterText(h),
  ].join("\n");
  // The long lists are printed to their latest (the game keeps every entry, and the panel shows them all): a keeper's
  // prompt carried the whole chronicle, up to 600 lines, with every message.
  if (which === "chronicle") return [`HOUSEHOLD CHRONICLE${h.chronicle.length > PRINTED.chronicle ? ` (the latest ${PRINTED.chronicle} of ${h.chronicle.length})` : ""}`, ...(h.chronicle.length ? h.chronicle.slice(-PRINTED.chronicle).map((entry) => `[${entry.date || "undated"}] ${entry.text}`) : ["(empty)"])].join("\n");
  if (which === "lovers") return [`LOVERS`, `Lovers (${h.lovers.length}${h.lovers.length > PRINTED.lovers ? `, the ${PRINTED.lovers} with the latest nights` : ""}): ${latestBy(h.lovers, (l) => h.log.rows.find((row) => same(row.name, l.name))?.lastNight || l.firstNight, PRINTED.lovers).map((l) => join([l.name, l.met && `met ${l.met}`, l.firstNight && `first night ${l.firstNight}`, l.cheatingOn ? `cheating on ${l.cheatingOn}` : "single", l.bride ? "Bride" : "", rankOf(l.name, l.rank)])).join(" | ") || "none"}`].join("\n");
  if (which === "log") {
    const total = totalTimes(h);
    const stage = stageIn(h);
    return [
      `BEDROOM LOG`,
      `Him: ${total} times${stage.by !== "times" ? `; ${stageTextIn(h)}` : stage.tier ? ` (${stage.tier})` : ""}`,
      ...(h.log.rows.length > PRINTED.lovers ? [`(the ${PRINTED.lovers} women with the latest nights of ${h.log.rows.length})`] : []),
      ...latestBy(h.log.rows, (row) => row.lastNight, PRINTED.lovers).map((row) => `${row.name}: times ${row.times}${h.log.columns.map((column) => ` | ${column} ${row.counts[column] || 0}`).join("")}${(() => { const lover = h.lovers.find((l) => same(l.name, row.name)); return ` | cheating on: ${lover?.cheatingOn || "no"}`; })()}`),
      ...(() => {
        const shared = groupNights(h, 10);
        return shared.length ? [`Group nights (the latest ${shared.length}): ${shared.map((g) => `${g.date || "undated"} with ${g.names.join(", ")}${g.where ? ` at ${g.where}` : ""}`).join(" | ")}`] : [];
      })(),
    ].join("\n");
  }
  return "";
};

const GRAMMAR = [
  "How you change the records: the game keeps them, not your messages. When something changes, end your reply with one line per change, each on its own line, in exactly this form (the game files them and takes the lines out of what he reads):",
  "[HOUSEHOLD] <record> <add|update|remove> | field: value | field: value",
  "Records and their fields: bride (name, age, job, looks, since, notes); girlfriend (name, age, job, looks, since, notes, and for a secret one secret: yes, kept from: <everyone, or who>, kept quiet: <how>, suspicion: <0-100>, found out: <date>, found by: <who, how>: a woman he is with, not wed); pregnancy (mother, kind: Bride, lover or secret, conceived, due, raised by); child (name, born, mother, father: only where it isn't him, adopted: yes, secret: yes or no, raised by, notes; his children's own children too, by their mother or father; to name a newborn: child update | mother: <her name> | name: <the name>); chronicle add (date, text); lover (name, met, first night, cheating on, notes); night add (name, date, where, times, with: the other women there on a group night, and each thing counted as its own field with a number); suspicion set (child, level 0 to 100, note); sister (name, rank, bloomed, notes: a member of the order, by its own ranks); contact (name, met, last spoke, number: yes, card: yes when he gives her his black card, status: where things stand, notes: someone he is talking to); arrangement (with: her name, several names or an order rank such as the Buds, every: daily, every 3 days, Tuesday, weekends…, acts: what a night counts such as oral 1, from, until, active: no to pause; remove to end it); profile (name, personality, life, likes, won't: what she will not do, notes: who she is, as he comes to know her).",
  "Dates as YYYY-MM-DD. Never write a line for something he did not tell you or that did not happen, and never repeat a change the records already show.",
  "You never reprint a whole record to keep it: it is kept. Print one only when he asks for it (by its name, RECORD, RECALL or TALLY), exactly as it stands below.",
].join("\n");

// What a keeper's channel is told with every message: the records she keeps, as they stand, how to change them and
// what is due. "" for anyone else.
export const keeperBlock = (household, speaker, { date = "" } = {}) => {
  const h = normalizeHousehold(household);
  // A cult's own channel is shown its members, its rules and its duties: its head announces a change of rank, and the
  // channel files it.
  const ownCult = cultNamed(h, speaker);
  if (ownCult) {
    return [
      `[${ownCult.name}: Its Members, Rules and Duties, Kept by the Game]`,
      `As they stand${date ? ` on ${date}` : ""}: use exactly these names and ranks${cultRanks(ownCult).length ? ", and higher ranks speak first" : ""}.${ownCult.secret ? " It is secret: no outsider is ever told of it." : ""}`,
      recordText({ ...h, cults: [ownCult] }, "order"),
      ...cultText(ownCult, { members: false }),
      `When he raises, lowers, admits or releases a member here, ${ownCult.head ? `${ownCult.head}, its head,` : "its head"} announces it and ends the reply with one line for it, which the game files and takes out of what he reads: [HOUSEHOLD] member <add|update|remove> | name: <their name>${cultRanks(ownCult).length ? " | rank: <rank>" : ""}`,
      // The Bedroom's rules and practices (runtime/bedroom.js), which a scenario's cult may live by.
      bedroomBlock(h.bedroom, { for: "keeper" }),
    ].filter(Boolean).join("\n\n");
  }
  const role = keeperRole(speaker, h);
  if (!role) return "";
  const soon = dueSoon(h, date);
  const records = [
    ...(role !== "log" ? ["roster", "order", "contacts", "profiles", "ledger", "chronicle"] : []),
    ...(role !== "records" ? ["lovers", "log", "arrangements"] : []),
  ];
  const keepsRecords = role !== "log";
  const keepsLog = role !== "records";
  return [
    `[Your Records, Kept by the Game]`,
    `These are your records exactly as they stand${date ? ` on ${date}` : ""}. They are the truth: use these names, dates and counts and nothing else.`,
    ...records.map((which) => recordText(h, which)),
    keepsRecords && soon.length ? `Due within ${h.settings.reminderDays} days (mention them in one line when he writes): ${soon.map((item) => `${item.date ? `${item.date}: ` : ""}${item.text}`).join("; ")}` : "",
    keepsRecords ? `Secret children's suspicion is yours to judge: when someone around a secret child starts to suspect, set it with a suspicion line and tell him.` : "",
    // As the game files them (applyOne's night): review, 2026-12-10.
    keepsLog ? `The Advisor's night reports are filed into your log by the game as they are written. A report he pastes to you again (the same woman, day, place and counts) is not added twice, but a report of another night with her that day is. A night line you write for a woman on a day whose reported night is already in the log is not added either, so never write one for a night the log already shows. The standing arrangements are logged by the game at each time skip as they come round: when he arranges one, changes one or ends one, write its arrangement line.` : "",
    // The cults she keeps the lists of: their rules and duties, as she may lead one.
    ...(keepsRecords ? h.cults.flatMap((cult) => cultText(cult)) : []),
    // The Bedroom's rules and practices (runtime/bedroom.js), for the log's keeper to count the nights by.
    bedroomBlock(h.bedroom, { for: "keeper" }),
    keepsRecords ? `The game adds a woman to the contacts when he first writes to her. When he gives one his black card, mark it with a contact line; when he raises or lowers a sister, write her sister line; when he tells you who a woman is (her nature, her life, what she likes), write her profile line. Each woman's own chat is shown her own records, never anyone else's.` : "",
    GRAMMAR,
  ].filter(Boolean).join("\n\n");
};

// What the Advisor is told: one compact line of the household, and the same way to change it.
// The Advisor's view of each woman, one short line each: what she is to him, his nights with her, their children, who
// she is (her profile) and the last thing the chronicle says of her. Its summary line gave names alone, and it had to
// guess "how many nights with Mia?" (HazePURPLEx, 2026-12-09). The ones he sees most come first; at most `most`.
const clipTo = (value, most) => {
  const said = oneLine(value, most + 1);
  return said.length > most ? `${said.slice(0, most - 1).trimEnd()}…` : said;
};
// What he gave the women of his records (runtime/character.js: an "item give | name: Rolex | to: Mia" line, from the
// Advisor or a time skip): on her profile, made for her where she has none, and a chronicle line of the day, so her
// own chat knows what he gave her ("gifts show on her record", HazePURPLEx, 2026-12-09). Someone not on the records
// (a minister, a foreign leader) is left to the character sheet's own note. { household, given, skipped }.
// `people`: those on his Inner Circle cards he is seeing (people.js giftedOnCards): one he is only getting to know is on no
// household record yet, and what he gave her was kept nowhere (a play-through of 2026-12-17).
const onlyFirst = (people, to) => { const some = list(people).filter((person) => foldName(person).split(" ")[0] === foldName(to)); return some.length === 1 ? some[0] : ""; };
// (`under`: nobody under 18 is given his black card by it.)
export const withGifts = (household, gifts, { date = "", people = [], under = null } = {}) => {
  let h = normalizeHousehold(household);
  const given = [];
  const skipped = [];
  for (const gift of Array.isArray(gifts) ? gifts : []) {
    const item = oneLine(gift?.item, 120);
    const to = oneLine(gift?.to, 80);
    if (!item || !to) continue;
    const name = householdNameFor(h, to, { loose: true }) || list(people).find((person) => same(person, to)) || onlyFirst(people, to);
    if (!name) {
      skipped.push(to);
      continue;
    }
    const on = isGameDate(gift.date) ? normalizeGameDate(gift.date) : isGameDate(date) ? normalizeGameDate(date) : "";
    const quantity = Math.max(1, Math.trunc(Number(gift.quantity)) || 1);
    const record = { item, quantity, date: on };
    const match = (profile) => same(profile.name, name);
    const profiles = h.profiles.some(match)
      ? h.profiles.map((profile) => (match(profile) ? normalizeProfile({ ...profile, gifts: [...(profile.gifts || []), record] }) : profile))
      : [...h.profiles, normalizeProfile({ name, gifts: [record] })];
    const chronicle = [...h.chronicle, normalizeChronicle({ date: on, text: `He gave ${name} ${quantity > 1 ? `${quantity}× ` : ""}${item}.` })].filter(Boolean);
    // His black card handed over as an item is the black card the records keep: she holds it now (a contact made for
    // her where she has none), so the Roster, the Black cards list and her own chat know it. The card already came off
    // his sheet with the give line, and the records' card is not taken off it a second time (householdFiling.js reads
    // the change before the gifts).
    // (A black card only: a birthday card is a gift like any other.)
    const isBlackCard = /\bblack\b/i.test(item) && /\bcards?\b/i.test(item) && !under?.(name);
    const contacts = !isBlackCard ? h.contacts
      : h.contacts.some((contact) => same(contact.name, name))
        ? h.contacts.map((contact) => (same(contact.name, name) ? { ...contact, card: true } : contact))
        : [...h.contacts, { name, card: true, since: on }];
    h = normalizeHousehold({ ...h, profiles, chronicle, contacts });
    given.push({ name, item, quantity });
  }
  return { household: h, given, skipped };
};

// Everyone the records know something of, each read once (readingOf).
const knownPeopleIn = (h, reading = readingOf(h)) => peopleIn(h).map((name) => personIn(h, name, reading)).filter(isKnownPerson);
export const advisorPeopleLines = (household, { most = 40 } = {}) => peopleLinesOf(knownPeopleIn(asTold(normalizeHousehold(household))), most);
// `circle`: the cards, for what each one he knows is to him (runtime/circle.js STAGES); without them, a contact is
// someone he is talking to.
const STAGE_SAID = { met: "", known: "someone he knows", talking: "talking to", dating: "dating", ex: "his ex", friend: "a friend", family: "family" };
const peopleLinesOf = (known, most = 40, circle = null) => {
  const stages = new Map((Array.isArray(circle?.people) ? circle.people : []).filter((card) => card?.stage).map((card) => [foldName(card.name), card.stage]));
  const people = [...known];
  const latest = (p) => [p.log?.lastNight, p.contact?.lastSpoke, p.chronicle.at(-1)?.date, p.bride?.since].filter(Boolean).sort().at(-1) || "";
  const weight = (p) => (p.bride ? 0 : p.girlfriend ? 1 : p.lover || p.log ? 2 : 3);
  const sorted = people.sort((a, b) => weight(a) - weight(b) || latest(b).localeCompare(latest(a)) || a.name.localeCompare(b.name));
  return sorted.slice(0, most).map((p) => {
    const what = [
      [p.bride, p.girlfriend, p.lover].some((record) => record?.died) ? "DEAD" : "",
      p.bride ? "Bride" : "",
      p.girlfriend ? "girlfriend" : "",
      ...(p.cults || []).map(({ cult, member }) => `${cult.name}${member.rank ? `: ${member.rank}` : ""}`),
      p.lover && !p.bride && !p.girlfriend ? `lover${p.lover.cheatingOn ? ` (taken: ${p.lover.cheatingOn})` : ""}` : "",
      !p.bride && !p.girlfriend && (stages.has(foldName(p.name)) || (p.contact && !p.lover)) ? STAGE_SAID[stages.get(foldName(p.name))] ?? "talking to" : "",
      p.contact?.card ? "black card" : "",
    ].filter(Boolean).join(", ");
    const nights = p.log?.times ? `${p.had} night${p.had === 1 ? "" : "s"}${p.log.lastNight ? `, last ${p.log.lastNight}` : ""}` : "";
    const kids = p.children.length ? `children: ${p.children.map((child) => `${child.name || "unnamed"}${child.secret ? " (secret)" : ""}`).join(", ")}` : "";
    const carrying = p.pregnancies.length ? `pregnant${p.pregnancies[0].due ? `, due ${p.pregnancies[0].due}` : ""}` : "";
    const arranged = p.arrangements.filter((a) => a.active).map((a) => `arranged ${a.every}`).join(", ");
    const who = p.profile ? clipTo([p.profile.personality, p.profile.life, p.profile.likes && `likes ${p.profile.likes}`, p.profile.limits && `won't ${p.profile.limits}`].filter(Boolean).join("; "), 180) : "";
    const last = p.chronicle.at(-1) ? `last: ${p.chronicle.at(-1).date ? `${p.chronicle.at(-1).date} ` : ""}${clipTo(p.chronicle.at(-1).text, 110)}` : "";
    const gifts = p.profile?.gifts?.length ? `gifts: ${p.profile.gifts.slice(-3).reverse().map((gift) => gift.item).join(", ")}${p.profile.gifts.length > 3 ? ` (+${p.profile.gifts.length - 3})` : ""}` : "";
    return `- ${p.name}: ${[what, nights, carrying, kids, arranged, who, gifts, last].filter(Boolean).join(" | ")}`;
  });
};

// The people `text` names (his message and the Advisor's last reply): by whole name anywhere, or by a first name of
// three letters or more that only one of them has, with its capital. At most `most`, in the order the records list them.
export const peopleNamedIn = (household, text, { most = 4 } = {}) => namedIn(normalizeHousehold(household), text, null, most);
// `known`: the people already read (knownPeopleIn), or null to read them.
// A first name is taken after any title ("Lady Ava Vane" is named by "Ava"), and a surname that only one of them has
// names her too, after a title or with its capital inside a sentence ("Ms Davis": review, 2026-12-10).
const namedIn = (h, text, known = null, most = 4) => {
  const said = String(text ?? "");
  if (!said.trim()) return [];
  const names = (known || knownPeopleIn(h)).map((person) => person.name);
  const wordsOf = (name) => { const words = name.split(/\s+/).filter(Boolean); while (words.length > 1 && TITLES.has(words[0].toLowerCase().replace(/\.$/, ""))) words.shift(); return words; };
  const firsts = new Map();
  const lasts = new Map();
  for (const name of names) {
    const words = wordsOf(name);
    firsts.set(foldName(words[0]), (firsts.get(foldName(words[0])) || 0) + 1);
    if (words.length > 1) lasts.set(foldName(words.at(-1)), (lasts.get(foldName(words.at(-1))) || 0) + 1);
  }
  const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  const has = (value, flags, before = "") => new RegExp(`${before}(?<![\\p{L}\\p{N}])${escape(value)}(?![\\p{L}\\p{N}])`, flags).test(said);
  const titled = `(?<=\\b(?:${[...TITLES].join("|")})\\.?\\s+)`;
  return names.filter((name) => {
    if (has(name, "iu")) return true;
    const words = wordsOf(name);
    const first = words[0];
    // With its capital; or, five letters or more, in any case ("what about sarah?"): a short one ("may", "rose") is
    // an everyday word too.
    if (first !== name && first.length >= 3 && firsts.get(foldName(first)) === 1 && /^\p{Lu}/u.test(first) && (has(first, "u") || (first.length >= 5 && has(first, "iu")))) return true;
    const last = words.length > 1 ? words.at(-1) : "";
    return last.length >= 3 && lasts.get(foldName(last)) === 1 && !firsts.has(foldName(last)) && /^\p{Lu}/u.test(last) && (has(last, "iu", titled) || has(last, "u", "(?<=[\\p{Ll},;]\\s+)"));
  }).slice(0, most);
};
const FULL_RECORD_CHRONICLE = 6;
// The full record of each person named, as her profile shows it: her roster card, contact, profile, notes, nights and
// the latest of the chronicle ("why can't the advisor review details from the roster pages?", HazePURPLEx,
// 2026-12-10: it was told one line a person, her profile cut to 140 characters and her last chronicle line to 110).
const fullRecordsBlock = (h, text, known = null, reading = undefined, wants = null) => {
  const named = namedIn(h, text, known);
  if (!named.length) return [];
  return ["", "Their full records (named in this conversation), as the Household's pages have them:", ...named.flatMap((name) => {
    const person = personIn(h, name, reading);
    const trimmed = { ...person, chronicle: person.chronicle.slice(-FULL_RECORD_CHRONICLE).map((entry) => ({ ...entry, text: clipTo(entry.text, 600) })) };
    return [`${name}:`, ...[...personLines(h, trimmed), wants?.(name)].filter(Boolean).map((line) => `- ${line}`)];
  })];
};

// `scene`: whether a sex scene is under way (runtime/bedroom.js sceneUnderWay), for how much of the Bedroom goes.
// `focus`: what this turn talks of (his message and the Advisor's last reply): whoever it names gets her full record.
// `wants`: name => how much she wants him, for theirs (lust.js wantsLine).
// `under`: whether a name is somebody under 18 (sceneGate.js underAges): nothing of them that is for adults is told or asked for.
export const advisorHouseholdBlock = (household, { date = "", scene = true, focus = "", screen = false, filing = true, circle = null, call = false, wants = null, under = null } = {}) => {
  const h = toldOfAdults(asTold(normalizeHousehold(household)), under);
  const empty = !h.brides.length && !h.girlfriends.length && !h.lovers.length && !h.pregnancies.length && !h.children.length && !h.cults.length && !h.contacts.length && !h.arrangements.length && !h.profiles.length;
  // Everyone read once, for their lines and for whoever this turn names.
  const reading = readingOf(h);
  const persons = knownPeopleIn(h, reading);
  const people = empty ? [] : peopleLinesOf(persons, 40, circle);
  const known = persons.length;
  const line = [
    stageTextIn(h),
    `Brides: ${h.brides.filter(living).map((b) => { const rank = h.order.find((member) => same(member.name, b.name))?.rank; return `${b.name}${rank ? ` (${rank})` : ""}`; }).join(", ") || "none"}`,
    h.girlfriends.some(living) ? `Girlfriends: ${h.girlfriends.filter(living).map((g) => `${g.name}${secretGirlfriendText(g) ? ` (${secretGirlfriendText(g)})` : ""}`).join(", ")}` : "",
    // The lovers he has been with lately, and how many more ("what happens when he has like 200 partners", HazePURPLEx,
    // 2026-12-11: every name in every Advisor message). Partners still counts them all (statCounts).
    (() => {
      const lovers = h.lovers.filter((l) => !l.bride && living(l));
      const last = new Map(h.log.rows.map((row) => [foldName(row.name), row.lastNight]));
      const shown = latestBy(lovers, (l) => last.get(foldName(l.name)) || l.firstNight, ADVISOR_LOVERS_MOST);
      return `Lovers: ${shown.map((l) => `${l.name}${l.cheatingOn ? " (taken)" : ""}`).join(", ") || "none"}${lovers.length > shown.length ? `, and ${lovers.length - shown.length} more before them (on the Lovers & Log tab)` : ""}`;
    })(),
    inRoom((more) => `Pregnant: ${h.pregnancies.map((p) => `${p.mother}${p.due ? `, due ${p.due}` : ""}${more && expectedText(p) ? ` ${expectedText(p)}` : ""}`).join("; ") || "none"}`, filing ? ADVISOR_ROOM : 0),
    `Children: ${h.children.map((c) => `${c.name || saidSex(c.life?.sex, "a girl", "a boy", "unnamed")} (${c.mother}${c.secret ? ", secret" : ""}${c.died ? `, died ${c.died}` : ""})`).join(", ") || "none"}`,
    ...laterText(h),
    ...h.cults.map((cult) => `${cult.name}${cult.secret ? " (secret)" : ""}: ${cultRanks(cult).length ? [...cultRanks(cult)].reverse().map((rank) => { const names = cult.members.filter((member) => same(member.rank, rank)).map((member) => member.name); return names.length ? `${rank}: ${names.join(", ")}` : ""; }).filter(Boolean).join("; ") || "nobody yet" : cult.members.map((member) => member.name).join(", ") || "nobody yet"}`),
    ((talking) => (talking.length ? `Talking to: ${talking.map((c) => `${c.name}${c.stage === "dating" ? " (dating)" : ""}${c.card ? " (black card)" : ""}`).join(", ")}` : ""))(talkingTo(h, circle).filter((c) => !under?.(c.name))),
    h.arrangements.some((a) => a.active) ? `Arranged: ${h.arrangements.filter((a) => a.active).map((a) => `${a.with}, ${a.every}`).join("; ")}` : "",
  ].filter(Boolean).join(" | ");
  return [
    `[The Household, Kept by the Game]`,
    empty ? "Nobody is on the records yet." : line,
    ...(filing ? list(h.routines).map(r => "Personal time kept through " + (r.through || date) + ": " + r.kind + " " + r.kept + ", away " + r.away + ", other plans " + r.occupied) : []),
    ...(filing ? list(h.personal).flatMap(r => r.projects.filter(p => p.form === "paragon").map(p =>
      [r.name,p.title,p.due,p.answer,p.result || "organising",p.sponsored && (p.sponsored + " places already paid for")].filter(Boolean).join(" · "))).slice(-3) : []),
    ...(people.length ? [`Each of them${known > people.length ? ` (the ${people.length} he sees most of ${known})` : ""}:`, ...people] : []),
    ...fullRecordsBlock(h, focus, persons, reading, wants),
    // (`filing`: how to change them, left out of a scene's own beats, which file nothing: AI/gameplay.js sceneVariables.)
    ...(!filing ? [`These are the household's records as they stand${date ? ` on ${date}` : ""}: use exactly these names and these figures.`] : []),
    ...(!filing ? [] : [`These are the household's records as they stand${date ? ` on ${date}` : ""}: use exactly these names and these figures. Your night and household report blocks are filed into the records by the game as you write them. For any other change, add a line:`,
    "[HOUSEHOLD] <record> <add|update|remove> | field: value | field: value",
    ...(h.girlfriends.some((g) => g.secret) ? [SECRET_GIRLFRIEND_RULE] : []),
    // The Talking-to list kept by the Advisor unasked ("Is it possible for advisors to update talking to stats
    // automatically?", HazePURPLEx, 2026-12-10); a report's women have their last spoke dated by the game (spoke).
    "(records: bride, girlfriend (name, age, job, looks, since, notes, and for a secret one secret: yes, kept from: <everyone, or who>, kept quiet: <how>, suspicion: <0-100>, found out: <date>, found by: <who, how>: a woman he is with, not wed; she leaves the girlfriends when she becomes his Bride), pregnancy, child, chronicle, lover, night, suspicion, member (cult, name, rank, devotion: +N or -N: someone in one of his cults), cult (name, head, ranks lowest first, secret: yes or no, voice: warlord, architect or paragon, whichever of him it is, rules, duties: a cult he founds, changes or disbands), contact (name, met, last spoke, status, notes, card: yes for his black card), arrangement (with, every: daily, Tuesday, every 3 days…, acts), profile (name, personality, life, likes, won't: what she will not do, notes: who she is, as he comes to know her); dates as YYYY-MM-DD). When he arranges regular nights with someone, write an arrangement line: the game logs them at each time skip. When he tells you who a woman is, write her profile line. Keep his Talking-to list current yourself, without being asked: whenever he meets, calls, messages, dates or sleeps with someone on it, write her contact update line with last spoke (the day), status (where things stand now, in a few words: first date, slept together, cooling off) and anything new in notes. Whether he is talking to her, dating her or no longer is her stage, on her card. A woman becomes his girlfriend or Bride only when he says so himself."]),
    // His cults' rules and duties (cultText), each.
    ...(h.cults.length ? ["", "His cults (their members are above):", ...h.cults.flatMap((cult) => cultText(cult, { members: false, heading: true }))] : []),
    // The Bedroom's rules, scenes, voices and practices (runtime/bedroom.js), all of them.
    ...(keepsBedroom(h.bedroom) ? ["", bedroomBlock(h.bedroom, { for: "advisor", scene, screen, call })] : []),
    ...(screen ? [] : bandsAndAttractionAsk(h, under)),
  ].join("\n");
};
// The women on his records the Advisor still has to give a band and an attraction (household.js normalizeProfile), and
// how: on the Bedroom's bands, and a fixed scale so a 9 means the same in every game. Only women of whom nothing says
// that they are under 18, their card and its mark included (`under`). [] where the Bedroom names no bands.
const ATTRACTION_SCALE = "1–3 plain, or not his type; 4–6 ordinary-looking, the most common; 7–8 clearly attractive, people notice her; 9 stunning; 10 the most beautiful woman he has met";
const bandsAndAttractionAsk = (h, under = null) => {
  const bands = bandsOf(h.bedroom);
  if (!bands.length) return [];
  const records = [...h.brides, ...h.girlfriends, ...h.lovers, ...h.contacts, ...h.profiles];
  const ageOf = (name) => records.filter((record) => same(record.name, name)).map((record) => Number(String(record.age ?? "").match(/\d{1,3}/)?.[0])).find((age) => Number.isFinite(age) && age > 0);
  const gone = new Set(records.filter((record) => record.died).map((record) => foldName(record.name)));
  const names = [...new Map(records.map((record) => [foldName(record.name), record.name])).values()].filter((name) => name && !gone.has(foldName(name)));
  const missing = names.filter((name) => {
    const age = ageOf(name);
    if (age !== undefined && age < 18) return false;
    const profile = h.profiles.find((entry) => same(entry.name, name));
    return (!profile?.band || !profile?.attraction) && !under?.(name);
  }).slice(0, 12);
  // Who each is, where nobody has written it down: five of the six women of his save were blank pages, so a scene had
  // nobody in particular to write (HazePURPLEx, 2026-12-16: "very samey").
  const blank = names.filter((name) => {
    const age = ageOf(name);
    return age >= 18 && !under?.(name);
  }).map((name) => {
    const profile = h.profiles.find((entry) => same(entry.name, name));
    const gaps = [!profile?.personality && "personality", !profile?.likes && "likes", !profile?.experience && "experience", !profile?.size && "size"].filter(Boolean);
    return gaps.length ? `${name} (${gaps.join(", ")})` : "";
  }).filter(Boolean).slice(0, 12);
  return [
    "",
    `Each woman on his records who is 18 or over keeps a band and an attraction on her profile, for the scene screen: band: one of ${bands.join(", ")}, by her age and history as the Bedroom's rules set the bands; attraction: how attractive he finds her by her looks, 1 to 10 (${ATTRACTION_SCALE}). When a woman first comes into the story, or one in it has neither yet, add them with her profile line: [HOUSEHOLD] profile update | name: <her name> | band: <band> | attraction: <1-10>. Never change a band or attraction already set: the game moves her band itself.`,
    ...(missing.length ? [`Still without them: ${missing.join(", ")}. Give each hers the next time she is in the story.`] : []),
    ...(blank.length ? [`Their profiles also say who each is: personality (one particular person: how she talks, what she finds funny, what she is like once she is comfortable), likes, experience (none, some or plenty, before him) and size (what she makes of a big man: loves, likes, unbothered or lot). Make them plainly unlike each other, true to what their records and the story show. Still blank: ${blank.join("; ")}. Fill what is blank the next time each is in the story, or all at once when he asks, with profile update; never write over what is there.`] : []),
  ];
};

// Her household record brought to what her card says she is to him (runtime/circle.js STAGES; runtime/people.js keeps the
// two the same): a wife is a Bride, a girlfriend a girlfriend, anyone else neither. A girlfriend wed takes what her
// record said of her along.
export const withStageRecord = (household, name, stage, { date = "" } = {}) => {
  const h = normalizeHousehold(household);
  const label = oneLine(name, 80);
  if (!label) return h;
  const run = (from, kind, op, fields = {}) => applyOne(from, { kind, op, fields: { name: label, ...fields }, resolved: true }, { date }).household;
  const bride = h.brides.find((record) => same(record.name, label));
  const girlfriend = h.girlfriends.find((record) => same(record.name, label));
  if (stage === "wife") return bride && !girlfriend ? h : normalizeHousehold(run(h, "bride", "add", bride ? {} : pick(girlfriend || {}, ["age", "job", "looks", "notes"])));
  const apart = bride ? run(h, "bride", "remove") : h;
  if (stage === "girlfriend") return normalizeHousehold(girlfriend ? apart : run(apart, "girlfriend", "add", pick(bride || {}, ["age", "job", "looks", "notes"])));
  return normalizeHousehold(girlfriend ? run(apart, "girlfriend", "remove") : apart);
};
// Everyone's records under a new name, for a card renamed in the Inner Circle; `born`: as the card has it, by which it is a
// child of his and not a namesake.
export const withPersonRenamed = (household, from, to, { born = "" } = {}) => {
  const h = normalizeHousehold(household), name = oneLine(to, 80);
  const year = (date) => String(date).replace(/-\d\d-\d\d$/, "");
  const his = (child) => Boolean(name) && same(child.name, from) && (!born || !child.born || year(born) === year(child.born));
  const next = renamedEverywhere(h, from, to);
  const named = (rows) => (rows?.some(his) ? rows.map((row) => (his(row) ? { ...row, name } : row)) : rows);
  return normalizeHousehold({ ...next, children: named(next.children), ...(next.family ? { family: named(next.family) } : {}) });
};

// --- The panel's own edits -----------------------------------------------------------------

export const HOUSEHOLD_COLLECTIONS = Object.freeze(["brides", "girlfriends", "pregnancies", "children", "chronicle", "lovers", "contacts", "arrangements", "profiles", "family"]);
// The records with one record of a collection added (no id, or one not there) or replaced (its id).
// An affair moved to `status` on `date`: the status set, and the change dated in its stages with why, once (the same
// status again is no stage). By her lover record's id.
const withAffairStatusIn = (h, id, status, { date = "", why = "" } = {}) => {
  const next = affairStatusOf(status);
  const lover = h.lovers.find((entry) => entry.id === id);
  if (!lover || !next || lover.status === next && lover.stages.length) return h;
  const stages = [...lover.stages, { date: dateOf(date), status: next, why: oneLine(why, 200) }].slice(-40);
  return { ...h, lovers: h.lovers.map((entry) => (entry === lover ? { ...entry, status: next, stages } : entry)) };
};
export const withAffairStatus = (household, id, status, options = {}) => normalizeHousehold(withAffairStatusIn(normalizeHousehold(household), id, status, options));

export const withRecord = (household, collection, record) => {
  const h = normalizeHousehold(household);
  if (!HOUSEHOLD_COLLECTIONS.includes(collection) || !record) return h;
  const rows = h[collection] || [], at = record.id ? rows.findIndex((entry) => entry.id === record.id) : -1;
  const next = at < 0 ? [...rows, { ...record, id: record.id || "" }] : rows.map((entry, index) => (index === at ? { ...entry, ...record } : entry));
  // (A pregnancy with the day it began and no due date has one worked out, as the Advisor's has.)
  if (collection === "pregnancies") { const one = next.at(at), began = dateOf(one.conceived); if (began && !dateOf(one.due)) next[at < 0 ? next.length - 1 : at] = { ...one, due: addGameDays(began, h.settings.pregnancyDays) || "" }; }
  // (A line of the game's own he has written over is his, and told like any other.)
  if (at >= 0 && next[at].own && next[at].text !== h.chronicle[at].text) { const { own: _own, told: _told, ...his } = next[at]; next[at] = his; }
  const edited = { ...h, [collection]: next }, kin = at >= 0 && ["children", "family"].includes(collection);
  return noneTooMany(COUNTED, h, normalizeHousehold(kin ? kinFollow(edited, rows[at].name, next[at].name) : edited));
};
// One he wrote down with no dates at all is counted from the day he did: with none it stood still for ever, never told of and never born (B-104).
export const withPregnanciesDated = (household, date) => {
  const h = normalizeHousehold(household), undated = (row) => !row.due && !row.conceived;
  return dateOf(date) && h.pregnancies.some(undated) ? { ...h, pregnancies: h.pregnancies.map((row) => (undated(row) ? { ...row, conceived: date, due: addGameDays(date, h.settings.pregnancyDays) || "" } : row)) } : household;
};
// The panel's own edits of a cult: its settings (its id, else a new one), taken off, and its members.
export const withCult = (household, values) => {
  const h = normalizeHousehold(household);
  const at = values?.id ? h.cults.findIndex((cult) => cult.id === values.id) : -1;
  if (at < 0 && h.cults.length >= mostOf("m-groups")) return h;
  const cults = at < 0 ? [...h.cults, { members: [], ...values, id: "" }] : h.cults.map((cult, index) => (index === at ? { ...cult, ...values, members: cult.members } : cult));
  return normalizeHousehold({ ...h, cults });
};
export const withoutCult = (household, id) => {
  const h = normalizeHousehold(household);
  return normalizeHousehold({ ...h, cults: h.cults.filter((cult) => cult.id !== id) });
};
export const withCultMember = (household, cultId, member) => {
  const h = normalizeHousehold(household);
  return normalizeHousehold({ ...h, cults: h.cults.map((cult) => {
    if (cult.id !== cultId || !member) return cult;
    const at = member.id ? cult.members.findIndex((entry) => entry.id === member.id) : -1;
    return { ...cult, members: at < 0 ? [...cult.members, { ...member, id: "" }] : cult.members.map((entry, index) => (index === at ? { ...entry, ...member } : entry)) };
  }) });
};
export const withoutCultMember = (household, cultId, memberId) => {
  const h = normalizeHousehold(household);
  return normalizeHousehold({ ...h, cults: h.cults.map((cult) => (cult.id === cultId ? { ...cult, members: cult.members.filter((member) => member.id !== memberId) } : cult)) });
};
export const withoutRecord = (household, collection, id) => {
  const h = normalizeHousehold(household);
  if (!HOUSEHOLD_COLLECTIONS.includes(collection)) return h;
  return normalizeHousehold({ ...h, [collection]: (h[collection] || []).filter((entry) => entry.id !== id) });
};
// The log with one woman's line set as typed (times and counts), or taken off (times 0 and no counts). Typed fewer times than she has nights, her
// latest go with it, and all they brought: the nights had stayed, on her page and in his book, with nobody's line to them (B-103, 2026-12-24).
export const withLogRow = (household, { name, times = 0, counts: typed = {} }) => {
  let h = normalizeHousehold(household), counts = typed;
  const label = oneLine(name, 80);
  if (!label) return h;
  const line = () => h.log.rows.find((entry) => same(entry.name, label)), before = line();
  if (before && count(times) < before.times) {
    const dated = () => h.log.nights.filter((night) => same(night.name, label)).sort((a, b) => String(a.date).localeCompare(String(b.date)));
    for (let left = dated(); left.length && left.length + (before.earlier || 0) > count(times); ) {
      h = normalizeHousehold(applyOne(h, { kind: "night", op: "remove", resolved: true, fields: { name: label, date: left.at(-1).date } }, { date: left.at(-1).date }).household);
      const now = dated();
      if (now.length >= left.length) break;
      left = now;
      if (Object.entries(typed).every(([column, value]) => count(value) === (before.counts[column] || 0))) counts = line()?.counts || {};
    }
    if (!count(times)) counts = {};
  }
  const columns = normalizeColumns([...h.log.columns, ...Object.keys(counts)]);
  const was = h.log.rows.find((entry) => same(entry.name, label));
  const row = normalizeLogRow({ name: label, times, counts, lastNight: was?.lastNight, earlier: was?.earlier }, columns);
  const empty = !row.times && !Object.keys(row.counts).length;
  const rows = h.log.rows.some((entry) => same(entry.name, label))
    ? h.log.rows.flatMap((entry) => (same(entry.name, label) ? (empty ? [] : [row]) : [entry]))
    : empty ? h.log.rows : [...h.log.rows, row];
  return normalizeHousehold({ ...h, log: { ...h.log, columns, rows } });
};
export const withLogColumns = (household, columns) => {
  const h = normalizeHousehold(household);
  return normalizeHousehold({ ...h, log: { ...h.log, columns: normalizeColumns(columns) } });
};
export const withHouseholdSettings = (household, settings) => {
  const h = normalizeHousehold(household);
  return normalizeHousehold({ ...h, settings: { ...h.settings, ...settings } });
};

// Whether a game keeps a household: one with records, or whose world has a polity of a keeper's name.
export const keepsHousehold = (world) => {
  const h = normalizeHousehold(world?.household);
  if (h.brides.length || h.girlfriends.length || h.lovers.length || h.children.length || h.pregnancies.length || h.chronicle.length || h.log.rows.length || h.cults.length || h.contacts.length || h.arrangements.length || h.profiles.length || keepsBedroom(h.bedroom)) return true;
  return [h.settings.recordsKeeper, h.settings.logKeeper].some((name) => name && world?.polityOverrides?.[name]);
};

// --- The Advisor's own filing, made easier ---------------------------------------------------------------------
//
// "what else can we do to improve the advisor to do more automation for us that actually works" (HazePURPLEx,
// 2026-12-10): the filing rules sat in the middle of a long prompt and he had to ask five times. Three helps: a
// checklist the Advisor reads last, a button that has one short request find what a reply left unfiled (AI/main.jsx
// proposeRecordsFromMessage), and the names a reply brings in that no record has, offered to add in one click.

// Read last, after everything else the Advisor's prompt says (main.jsx), in a game that keeps any personal record.
export const FILING_CHECKLIST = [
  "[Before You Finish: Your Records]",
  "Before you end this reply, check what it changed and write a record line for each change the records do not already show, at the end of the reply, in the formats above:",
  "- Someone new he met, flirted with, called or messaged: a contact line with met: where and how they met, in a few words (and her profile line for what he learned of her).",
  "- Anyone he met face to face for the first time, whoever they are: met: on their circle line, where and how, and the day. Without it the game takes them for a stranger.",
  "- Someone on the Talking-to list he saw, called, dated or slept with: her contact update (last spoke, status, notes).",
  "- A gift, a purchase, a sale, something used up or lost: its character line.",
  "- Someone joining, leaving or rising in a cult, the circle or his government; a Bride, girlfriend or lover made or lost; a pregnancy or a birth: its line.",
  "- A date, meeting or trip agreed for a day ahead: its schedule line.",
  "- A channel, game, app, podcast, book, shop or other venture he started, changed or closed, or a release he planned: its venture line.",
  "- Anything else he started, bought, founded, joined or took on: every line it needs to work now, its missing figures filled in, not only its name.",
  "A night or meeting report block files itself; anything else not written as a line is not saved. Write nothing for what did not change.",
  "WHAT HE SAYS HE DOES IS DONE: write its lines, whatever he asks, adds or doubts beside it. What he only asks about, wonders or supposes (should I, what if, maybe I will), or somebody else tells him to do, is not done: write nothing for it, or, where he may want it, put its lines last, after a line of its own that says [ONLY ASKED]; they wait for his \"do it\".",
  "And whenever he asks about any woman, child or night, or about his household, answer from the household's records above, never from memory: where they and this chat disagree, the records are right.",
].join("\n");

// The sentence a reply first names someone in, for her card's "where they met" (at most 120 characters).
export const mentionOf = (text, name) => {
  const said = String(text ?? "").replace(/\s+/g, " ");
  const wanted = oneLine(name, 80);
  if (!wanted) return "";
  // Her name as a whole word, and the sentence from its start: the first sentence from the first letter ("adia Reyes"
  // had lost its N), "!" and "?" ending one too (review, 2026-12-10).
  const found = new RegExp(`(?<![\\p{L}\\p{N}])${wanted.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+")}(?![\\p{L}\\p{N}])`, "iu").exec(said);
  if (!found) return "";
  const at = found.index;
  const ends = [...said.slice(0, at).matchAll(/[.!?]\s/g)];
  const start = ends.length ? ends.at(-1).index + 2 : 0;
  const stop = said.slice(at).search(/[.!?](\s|$)/);
  const sentence = said.slice(start, stop < 0 ? undefined : at + stop + 1).replace(/^\W+/, "").trim();
  return sentence.length > 120 ? `${sentence.slice(0, 117).replace(/\s+\S*$/, "")}…` : sentence;
};
// The names a reply brings in that no record has: the women of a sex scene's tally line ("[Mia: 2 | Ava: 1 | Him:
// 3]") and of a "Night with ..." summary, and a full name the reply follows with "she" or "her". Never anyone the
// household knows (by her whole name or her first), nor a name in `known` (his circle, the world's leaders, the
// powers). At most six.
// A capital inside one too ("O'Brien", "McDonald"), and "de la" between (review, 2026-12-10).
const NAME_WORD = "\\p{Lu}(?:[\\p{Ll}'’-]|\\p{Lu}(?=\\p{Ll}))+";
const NAME_GAP = "[ \\t]+(?:(?:de|la|le|del|van|von|der|den|da|di|du|bin|al)[ \\t]+)*";
// A capitalised word that opens a sentence or a title, never a name's first word: "Send Nadia" is Nadia, "Have
// Velvet" is Velvet (HazePURPLEx, 2026-12-10). A title is taken off ("Lady Ava Vane" is Ava Vane); any other such
// word leaves the rest, and the rest is offered only where it is still a whole name.
const NOT_A_NAME = new Set(("send have tell call ask give take let get make bring invite meet kiss text message draft book visit offer show keep find buy "
  + "then when after before while with without and but or so yes no maybe dear hello hi thanks tonight today tomorrow yesterday "
  + "his her their your my our the a an this that these those every each all some any one two three both either "
  + "she he they we you it there here what who where why how which "
  + "is are was were will would should could can may might must shall do does did not also just only even still "
  // (A preposition, "Prime Minister", the days and the months: review, 2026-12-10.)
  + "on in at from to for by of as into onto "
  + "prime monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december").split(" "));
const TITLES = new Set("lady miss mrs ms mr dr doctor sir madam queen king princess prince lord dame duchess countess baroness president minister general captain agent officer judge senator governor chancellor premier ambassador professor detective sister brother mother father aunt uncle cousin".split(" "));
// `knownText`: a long text whose names count as known too (the world's political actors), read for a whole name.
// `self`: the player's own name: neither it nor a word of it alone ("Rowan" of Rowan Marsh) is a new person. It was the
// stock name "Zandar", written in, which caught nobody else's (HazePURPLEx, 2026-12-20).
export const newPeopleIn = (household, text, { known = [], knownText = "", most = 6, self = "" } = {}) => {
  const selfWords = new Set(String(self ?? "").split(/\s+/).map((word) => foldName(word)).filter(Boolean));
  const lowerKnown = String(knownText ?? "").toLowerCase();
  const h = normalizeHousehold(household);
  const said = String(text ?? "");
  if (!said.trim()) return [];
  const people = householdPeople(h);
  const firsts = new Set(people.map((name) => foldName(name.split(/\s+/)[0])));
  const others = list(known).map((name) => foldName(name)).filter(Boolean);
  const othersText = others.join(" | ");
  const found = [];
  const knownWords = new Set(others.filter((other) => !other.includes(" ")));
  const offer = (raw, { whole = false } = {}) => {
    let words = oneLine(raw, 80).replace(/[.,;:!?]+$/, "").split(/\s+/).filter(Boolean);
    while (words.length && (NOT_A_NAME.has(words[0].toLowerCase()) || TITLES.has(words[0].toLowerCase()))) words = words.slice(1);
    // A full name read from the prose must still be one; and no part of it a name already known ("Velvet").
    if (whole && words.length < 2) return;
    if (words.some((word) => knownWords.has(foldName(word)) || people.some((person) => same(person, word)))) return;
    const name = words.join(" ");
    if (!name || !/^\p{Lu}/u.test(name) || /^(him|her|his|she|he|you|me)$/i.test(name) || (!name.includes(" ") && selfWords.has(foldName(name)))) return;
    if (people.some((person) => same(person, name)) || (!name.includes(" ") && firsts.has(foldName(name)))) return;
    if (others.some((other) => other === foldName(name)) || (name.includes(" ") && (othersText.includes(foldName(name)) || lowerKnown.includes(name.toLowerCase())))) return;
    if (!found.some((other) => same(other, name))) found.push(name);
  };
  // A tally line's names.
  for (const match of said.matchAll(/\[([^\]\n]*\bHim:\s*\d+[^\]\n]*)\]/g)) {
    for (const part of match[1].split("|")) {
      const who = part.split(":")[0].trim();
      if (who && !/^(him|her)$/i.test(who)) offer(who);
    }
  }
  // "Night with Mia, Ava and Sofia".
  for (const match of said.matchAll(new RegExp(`Night with ((?:${NAME_WORD}(?:[ \\t]+${NAME_WORD})?)(?:[ \\t]*(?:,|and|&)[ \\t]*${NAME_WORD}(?:[ \\t]+${NAME_WORD})?)*)`, "gu"))) {
    for (const name of nightWith(match[1])) offer(name);
  }
  // A full name the reply goes on to call "she" or "her" within a sentence or two.
  // (Sharing a first name with someone known is no reason to pass her over: Sarah Connor is not Sarah Davis.)
  for (const match of said.matchAll(new RegExp(`(?<![\\p{L}])(${NAME_WORD}(?:${NAME_GAP}${NAME_WORD}){1,2})(?![\\p{L}])`, "gu"))) {
    const after = said.slice(match.index + match[0].length, match.index + match[0].length + 160);
    if (/\b(she|her|hers|herself)\b/i.test(after) && !/^(The|New|North|South|East|West|United|Royal|Celestial|Islamic|Gran|Pan|Indo)\b/.test(match[1])) offer(match[1], { whole: true });
  }
  // A first name alone where the same reply gives her whole name ("Ava" and "Ava Klein") is her.
  return found.filter((name) => name.includes(" ") || !found.some((other) => other !== name && foldName(other).startsWith(`${foldName(name)} `))).slice(0, most);
};
