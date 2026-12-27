/*! Open Historia — what people want © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everyone who matters in his life is after one thing of their own (HazePURPLEx said yes to THE-PLAN.md, 2026-12-22). The
// story was told that people chase their own ambitions, and nothing kept what those were: each skip made up a reason, and
// the next never heard of it.
//
// Kept on a person's card (circle.js), and the same on a politician's record: one reader and one writer for both.
//   wants     the one thing they are after, in their own terms ("to be picked as a candidate for Parliament")
//   soFar     how it stands
//   told      they have said so to him; until then he has only worked it out, and they don't know that he knows
//   owes      a favour they owe him, in words; gone once he calls it in. Secrets and fear are not favours
//   asked     the day they last came to him for help with it, counted with everything else that waits for his answer
//   noWants   they are after nothing of their own (his Advisor's intelligence, or anyone he says so of)
// Each is on the record only while it says something, so a save without them reads and writes as it did.
//
// A skip gives a want only to one who has none, and never writes over one. One that is over ("ended") goes into what they
// have done, once, with its day. The AI writes the named fields and the game reads those alone, never the story's words.
//
// Pure.
import { usualOf } from "./rules/numbers.js";
import { diffGameDays, isGameDate, normalizeGameDate } from "./gameDates.js";

export const WANT_MOST = Object.freeze({ wants: 160, soFar: 200, owes: 160 });
// How many people's wants the AI is told of at once, how many without one it is asked to give one, and how many people move in a
// month. (How many may wait for his answer is counted for the whole game: waiting.js.)
export const WANTS_TOLD = 5;
export const WANTS_ASKED = 2;
// How many characters of them a skip and the Advisor are told at most, so that long ones never pass what he agreed to: with
// the lines about them, 1,640 a skip and 1,010 to the Advisor. A skip is asked to give new ones only while there is this much left.
export const WANTS_ROOM = Object.freeze({ skip: 700, advisor: 530, toAsk: 260 });
export const WANTS_MOVE_A_MONTH = usualOf("n-steps");
const DEED_MOST = 300;

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase().replace(/[.\s]+$/, "");
const dateOf = (value) => (isGameDate(String(value ?? "").trim()) ? normalizeGameDate(String(value).trim()) : "");
// Cut to fit at a word, never inside one.
const fit = (value, most) => {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  if (text.length <= most) return text;
  const at = text.slice(0, most + 1).lastIndexOf(" ");
  return text.slice(0, at > 0 ? at : most).replace(/[\s,;:–—-]+$/, "");
};
// What each field may say for "nothing", "yes" and how it ended: the whole of the field's own value, as the AI is told to write it.
const NOTHING = /^(none|nothing|no|-|—)$/i;
const SETTLED = /^(settled|paid|none|nothing|no|-|—)$/i;
const YES = /^(yes|true)\b/i;
const GOT = /^got\b/i;
const GAVE_UP = /^gave\b/i;

// A record's want as it is kept: only what says something.
export const wantOf = (raw) => {
  const wants = fit(raw?.wants, WANT_MOST.wants);
  const soFar = wants ? fit(raw?.soFar, WANT_MOST.soFar) : "";
  const owes = fit(raw?.owes, WANT_MOST.owes);
  const asked = dateOf(raw?.asked);
  return {
    ...(wants ? { wants } : {}), ...(soFar ? { soFar } : {}), ...(wants && raw?.told === true ? { told: true } : {}),
    ...(owes ? { owes } : {}), ...(asked ? { asked } : {}), ...(!wants && raw?.noWants === true ? { noWants: true } : {}),
  };
};
export const WANT_KEYS = Object.freeze(["wants", "soFar", "told", "owes", "asked", "noWants"]);
// A record with this want and no other.
export const keepingWant = (record, want) => ({ ...Object.fromEntries(Object.entries(record || {}).filter(([key]) => !WANT_KEYS.includes(key))), ...wantOf(want) });
// The same record with its want as he typed it on their page: a new one starts afresh, and they have not said it yet.
export const withWantTyped = (record, { wants = "", soFar = "", owes = "", noWants = false } = {}, was = record) => {
  const typed = noWants ? "" : wants;
  const same = fold(typed) === fold(was?.wants);
  return keepingWant(record, { wants: typed, soFar: same || soFar !== was?.soFar ? soFar : "", owes, noWants, told: same && was?.told === true, asked: same ? was?.asked : "" });
};

// A line's fields put on a record. `skip`: from a time skip and not his own word; `may`: whether the skip may give them a
// want or have them owe him (someone he knows); `room`: whether one more thing may wait for his answer. { record, asked }
export const withWantLine = (record, fields, { date = "", skip = false, may = true, room = false } = {}) => {
  const said = (key) => String(fields?.[key] ?? "").replace(/\s+/g, " ").trim();
  const want = wantOf(record);
  let next = { ...want };
  let deeds = list(record?.deeds);
  const day = dateOf(fields?.date) || dateOf(date);
  const how = GOT.test(said("ended")) ? "got it" : GAVE_UP.test(said("ended")) ? "gave up" : "";
  const over = Boolean(how && want.wants);
  if (over) {
    const what = said("soFar");
    deeds = [...deeds, { date: day, text: fit(`Wanted ${want.wants.replace(/[.\s]+$/, "")}, and ${how}.${what ? ` ${what}` : ""}`, DEED_MOST) }];
    next = { ...(want.owes ? { owes: want.owes } : {}) };
  }
  if (said("wants")) {
    const wants = said("wants");
    if (NOTHING.test(wants)) { if (!skip) next = { ...(next.owes ? { owes: next.owes } : {}), noWants: true }; }
    else if (skip) { if (may && !next.wants && !next.noWants && !over) next = { ...next, wants }; }
    else if (fold(wants) !== fold(want.wants)) next = { ...(next.owes ? { owes: next.owes } : {}), wants };
    // (The one just over, written again in the line that ended it, is not a new one.)
  }
  if (next.wants && !over && said("soFar")) next.soFar = said("soFar");
  if (next.wants && said("told")) next.told = YES.test(said("told"));
  if (said("owes") && (!skip || may)) next.owes = SETTLED.test(said("owes")) ? "" : said("owes");
  const asked = Boolean(skip && may && room && next.wants && day && YES.test(said("asks")));
  if (asked) next.asked = day;
  return { record: { ...keepingWant(record, next), ...(deeds.length || record?.deeds ? { deeds } : {}) }, asked };
};

// --- How many come to him ---------------------------------------------------------------------------
// Those who came to him for help in the month to `date`: his people's part of what waits for his answer (waiting.js).
export const askedLately = (records, date) => list(records).filter((record) => {
  const gone = record?.asked && date ? diffGameDays(record.asked, date) : null;
  return gone !== null && gone >= 0 && gone < 30;
});
// About how many of them take a step in that time.
export const stepsIn = (days, people, aMonth = WANTS_MOVE_A_MONTH) => Math.max(1, Math.min(people, Math.round((Number(days) || 30) / 30 * aMonth)));

// --- Whose the AI is told ---------------------------------------------------------------------------
// The day anything last happened between them and him.
const latestOf = (record) => [record?.lastSeen, record?.asked, list(record?.deeds).at(-1)?.date].filter(Boolean).sort().at(-1) || "";
// Those `text` names first (his Actions, or what he just asked), then whoever he saw or dealt with last.
export const byLatest = (records, named = () => false) => list(records).map((record, index) => ({ record, index, first: named(record) ? 1 : 0, last: latestOf(record) }))
  .sort((a, b) => b.first - a.first || (a.last < b.last ? 1 : a.last > b.last ? -1 : a.index - b.index)).map(({ record }) => record);

// i18n-ignore: the model's own lines, never shown.
// A want as a card's line says it ("untold": he hasn't heard it from them), or only what they owe him.
export const wantBits = (record, { debt = false } = {}) => {
  const want = debt ? wantOf({ owes: record?.owes }) : wantOf(record);
  return [
    want.wants ? `wants: ${want.wants}${want.told ? "" : " (untold)"}` : "",
    want.soFar ? `so far: ${want.soFar}` : "",
    want.owes ? `owes him: ${want.owes}` : "",
  ].filter(Boolean);
};
// As many of these as fit in `room` characters; the first want always. { kept, left }
export const fitting = (records, room, options) => {
  let left = room;
  const kept = list(records).filter((record, index) => {
    const size = wantBits(record, options).join("; ").length + 2;
    if ((index || options?.debt) && size > left) return false;
    left -= size;
    return true;
  });
  return { kept, left };
};
// The same to the one whose want it is, as they speak to him.
export const ownWantText = (record) => {
  const want = wantOf(record);
  return [
    want.wants ? `What you are after for yourself: ${want.wants}.${want.soFar ? ` So far: ${want.soFar}.` : ""} ${want.told ? "He knows it from you." : "You have not told him: he only hears it if you choose to say it."}` : "",
    want.owes ? `You owe him: ${want.owes}.` : "",
  ].filter(Boolean).join(" ").replace(/\.\./g, ".");
};
// What a skip is told of them. `told`: how many of those above have a want shown; `empty`: the names of those to be given one.
export const skipWantsText = ({ told = 0, empty = [], who = "the player", days = 30, room = 0, steps = WANTS_MOVE_A_MONTH, powerful = false } = {}) => [
  told ? [
    `WHAT PEOPLE WANT: those above with "wants" are after it for themselves, by the means their own life gives them. About ${stepsIn(days, told, steps)} take${stepsIn(days, told, steps) === 1 ? "s" : ""} a step this period, gaining ground or losing it.`,
    room > 0 ? `At most ${room} may ask ${who} for help with it (asks: yes)${powerful ? "; one of them is somebody powerful, who owns a firm, holds an office, invests or runs a gang" : ""}.` : `None of them asks ${who} for help this period: enough is waiting for him.`,
    "It never waits for him, and leaving it does him no harm. Those who work for him or are close to him bring him anything that touches him first; only someone cold or hostile works against him. His Actions and orders come before it. It gives a reason to events you would write anyway, never more of them.",
    "When an event moves one: circle update | name: <name> | so far: <how that same want stands now>. Over for good: ended: <got it or gave up> | so far: <what changed for them>. He hears it from them: told: yes. They come to owe him: owes: <what>; he calls it in: owes: settled.",
  ].join(" ") : "",
  empty.length ? `NO WANT YET: ${empty.join(", ")}. Give each one: circle update | name: <name> | wants: <one plain thing for their own work, money, family or name, going by their card, that they'd be after if they had never met ${who}, like a shop of her own or his son out of trouble; for someone he hardly knows, something small, done in weeks>.` : "",
].filter(Boolean);
// The card's fields, as the Advisor is told them.
export const ADVISOR_WANTS = "wants (one plain thing for their own work, money, family or name, that they'd be after if they had never met him; for someone he has just met, something small, done in weeks), so far (how that want stands), told (yes once he has heard it from them), ended (got it or gave up; so far then says what changed for them), owes (what they owe him; settled once he calls it in): write these for anyone he has talked to, when this chat shows it or he says it; wants: none, when he says they want nothing";

// --- What changed -----------------------------------------------------------------------------------
// What changed of a person's want, in a line for the history of changes and the page after a skip: the most that matters.
// (One that is over is told by what they have done.)
export const wantNote = (was, now, name = now?.name) => {
  const [before, after] = [wantOf(was), wantOf(now)];
  if (after.owes && after.owes !== before.owes) return `${name} owes you: ${after.owes}`;
  if (after.wants && after.wants !== before.wants) return `${name} wants: ${after.wants}`;
  if (after.soFar && after.soFar !== before.soFar) return `${name}, so far: ${after.soFar}`;
  if (before.owes && !after.owes) return `${name} no longer owes you`;
  if (after.told && !before.told) return `${name} told you what they want`;
  if (after.noWants && !before.noWants) return `${name} wants nothing for themselves`;
  return "";
};
// The people's part of the "what changed" page (whatChanged.js): who waits for his answer first, then what is over, then the rest.
export const peopleChanged = (before, after) => {
  const had = new Map(list(before?.circle?.people).map((record) => [record?.id, record]));
  return list(after?.circle?.people).flatMap((now) => {
    const was = had.get(now?.id) || {};
    const asked = now.asked && now.asked !== was.asked;
    const over = was.wants && was.wants !== now.wants ? list(now.deeds).slice(-3).find((deed) => String(deed?.text).startsWith("Wanted ") && !list(was.deeds).some((old) => old?.text === deed.text)) : null;
    const line = asked ? `${now.name} asks for your help: ${[now.wants, now.soFar].filter(Boolean).join(". ")}` : over ? `${now.name} ${over.text.replace("Wanted", "wanted")}` : wantNote(was, now);
    // (A favour won in the same skip is said with it.)
    const owed = (asked || over) && now.owes && now.owes !== was.owes ? `${/[.!?]$/.test(line) ? "" : "."} They owe you: ${now.owes}` : "";
    return line ? [{ line: `${line}${owed}`, rank: asked ? 0 : over ? 1 : 2 }] : [];
  }).sort((a, b) => a.rank - b.rank).map(({ line }) => line);
};
