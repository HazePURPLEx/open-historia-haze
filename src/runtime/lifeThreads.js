/*! Open Historia — the storylines of one person's life © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Ok do your best to create a system and we can review it" (HazePURPLEx, 2026-12-22), of: the world's storylines are
// tracked, his own life has none, so what one skip starts the next may never hear of again. In a one-person game an event
// of his life may carry a thread: its name, whether it is new, moved or ended, and how it stands now. The next skip and
// his Advisor are told the open ones.
//
// The accepted event log owns them, as it does lasting public changes (worldChanges.js): they are worked out from the
// events each time and never kept twice, so an event undone or deleted takes its step of the thread with it. All that is
// saved beside them is the names he let go of (world.lifeThreads.dropped).
//
// Nothing here asks for a thread to move, and one he leaves alone goes quiet without a word: no drawback for him. By the
// record's own fields, never by an event's words. Pure.
import { addGameDays, compareGameDates, isGameDate } from "./gameDates.js";

export const THREAD_MOST = Object.freeze({
  name: 80, now: 220, who: 4,
  // Told in full, and by name alone. Everything else is still on his Storylines page.
  live: 6, quiet: 6, quietNow: 90,
  // Days without a step until one is quiet, and until one that never got past its first step is told no more.
  quietAfter: 120, fadedAfter: 365,
  dropped: 200,
});
const list = (value) => (Array.isArray(value) ? value : []);
const line = (value, most) => {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  if (text.length <= most) return text;
  const cut = text.slice(0, most - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > most * 0.6 ? cut.slice(0, space) : cut).trimEnd()}…`;
};
// One name however it is written: another apostrophe or quotation mark, a full stop, brackets or stars round it.
const key = (value) => line(value, 200).normalize("NFKC").toLowerCase().replace(/[‘’ʼ′`´]/g, "'").replace(/[“”„«»]/g, "\"").replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
// And as it is shown: without what a model puts round a name.
const plain = (value, most) => {
  const bare = line(value, 400).replace(/^[\s"“”„«»<*_`•–—-]+|[\s"“”„«»>*_`.,;:]+$/gu, "");
  return line(bare.replace(/^['‘](.*)['’]$/u, "$1"), most);
};

const STEPS = Object.freeze({ new: "new", moved: "moved", move: "moved", ended: "ended", end: "ended" });
const NUMBER = /^\d{1,2}$/;
// An event's thread, as a skip writes it ("<name> | <new, moved or ended> | <how it stands now>") or as it was saved.
// null where it names none. A middle field that is no step belongs to how it stands; without one it is a step on.
export const normalizeThread = (value) => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const name = plain(value.name, THREAD_MOST.name);
    return key(name) ? { name, step: STEPS[key(value.step)] || "moved", now: line(value.now, THREAD_MOST.now) } : null;
  }
  if (typeof value !== "string") return null;
  let [first, ...rest] = value.split("|").map((part) => part.trim());
  // Its number and its name both: "1 | The investor at the door | moved | …".
  if (NUMBER.test(key(first)) && !STEPS[key(rest[0])] && STEPS[key(rest[1])]) [first, rest] = [`${key(first)}. ${rest[0]}`, rest.slice(1)];
  const name = plain(first, THREAD_MOST.name);
  if (!key(name)) return null;
  const step = STEPS[key(rest[0])];
  return { name, step: step || "moved", now: line((step ? rest.slice(1) : rest).filter(Boolean).join(", "), THREAD_MOST.now) };
};

export const droppedThreads = (record) => list(record?.dropped).map((entry) => line(entry, THREAD_MOST.name)).filter(Boolean).slice(-THREAD_MOST.dropped);
const droppedNames = (record) => new Set(list(record?.dropped).map((name) => key(name)).filter(Boolean));
export const withThreadDropped = (record, name) => {
  const said = plain(name, THREAD_MOST.name);
  const kept = droppedThreads(record).filter((entry) => key(entry) !== key(said));
  return { ...(record && typeof record === "object" ? record : {}), dropped: (said ? [...kept, said] : kept).slice(-THREAD_MOST.dropped) };
};
export const withThreadKept = (record, name) => ({
  ...(record && typeof record === "object" ? record : {}),
  dropped: droppedThreads(record).filter((entry) => key(entry) !== key(name)),
});

// Every thread of his life up to `date`, the last moved first: { name, opened, last, now, steps, who, state }. `state`
// is live, quiet, faded, ended or dropped. Only a step that says new starts one: a model that fills the field with
// something on an event that moves none starts nothing. An ended one that moves again is open again, with its past. Of
// one day's steps the start comes first and the end last, however the log has them.
const ORDER = Object.freeze({ new: 0, moved: 1, ended: 2 });
export const lifeThreads = (events, { date = "", dropped = null } = {}) => {
  const gone = droppedNames(dropped);
  const threads = new Map();
  const told = list(events)
    .map((event, index) => ({ event, index, thread: event?.thread && isGameDate(event?.date) ? normalizeThread(event.thread) : null }))
    .filter(({ event, thread }) => event?.life === "life" || thread?.step !== "new")
    .filter(({ event, thread }) => thread && !(isGameDate(date) && compareGameDates(event.date, date) > 0))
    .sort((a, b) => compareGameDates(a.event.date, b.event.date) || ORDER[a.thread.step] - ORDER[b.thread.step] || a.index - b.index);
  for (const { event, thread } of told) {
    const id = key(thread.name);
    const known = threads.get(id);
    if (!known && (thread.step !== "new" || !/\p{L}/u.test(thread.name))) continue;
    const who = [...new Set([...(known?.who || []), ...list(event.knownBy).map((name) => line(name, 80)).filter(Boolean)])];
    threads.set(id, {
      name: known?.name || thread.name,
      opened: known?.opened || event.date,
      last: event.date,
      now: thread.now || line(event.title, THREAD_MOST.now),
      steps: (known?.steps || 0) + 1,
      who,
      ended: thread.step === "ended",
    });
  }
  const at = isGameDate(date) ? date : [...threads.values()].reduce((latest, one) => (latest && compareGameDates(latest, one.last) >= 0 ? latest : one.last), "");
  const before = (days, day) => compareGameDates(addGameDays(day, days), at) < 0;
  const rows = [...threads.entries()].map(([id, one]) => ({ id, ...one })).sort((a, b) => compareGameDates(b.last, a.last) || b.steps - a.steps);
  let live = 0;
  return rows.map(({ id, ended, ...one }) => {
    const state = gone.has(id) ? "dropped"
      : ended ? "ended"
        : one.steps < 2 && before(THREAD_MOST.fadedAfter, one.last) ? "faded"
          : before(THREAD_MOST.quietAfter, one.last) || live >= THREAD_MOST.live ? "quiet" : "live";
    if (state === "live") live += 1;
    return { ...one, state };
  });
};
export const liveThreadCount = (events, options) => lifeThreads(events, options).filter((one) => one.state === "live").length;

const threadLine = (one) => `${one.name} | since ${one.opened}${one.last === one.opened ? "" : `, last ${one.last}`}${one.who.length ? ` | with ${one.who.slice(0, THREAD_MOST.who).join(", ")}` : ""} | ${one.now}`;
// The ones that are told, in the order they are told: the live ones, then of the quiet ones those with the most behind
// them (what went on for a year is worth more than last month's).
const toldOf = (rows) => ({
  live: rows.filter((one) => one.state === "live"),
  quiet: rows.filter((one) => one.state === "quiet").sort((a, b) => b.steps - a.steps || compareGameDates(b.last, a.last)).slice(0, THREAD_MOST.quiet),
});
const openLines = (rows, { numbered = false } = {}) => {
  const { live, quiet } = toldOf(rows);
  const mark = (index) => (numbered ? `${index + 1}. ` : "- ");
  return [
    ...live.map((one, index) => `${mark(index)}${threadLine(one)}`),
    quiet.length ? "Quiet for now, but not over:" : "",
    ...quiet.map((one, index) => `${mark(live.length + index)}${one.name} | last ${one.last} | ${line(one.now, THREAD_MOST.quietNow)}`),
  ].filter(Boolean);
};
// The names the skip was told, by their numbers.
export const numberedThreads = (events, options) => { const { live, quiet } = toldOf(lifeThreads(events, options)); return [...live, ...quiet].map((one) => one.name); };
// What an event of that skip's answer names, by the name the thread has: its number as it was told (`numbered`), its
// name, or both. The number stands only for the list that skip was sent, so this is done as its answer is taken in.
export const withThreadNamed = (value, numbered) => {
  const thread = normalizeThread(value);
  if (!thread) return null;
  const known = (name) => list(numbered).find((one) => key(one) === key(name));
  const own = known(thread.name);
  if (own) return { ...thread, name: own };
  const [, number, rest = ""] = key(thread.name).match(/^(\d{1,2})(?:[.):]\s*(.+))?$/u) || [];
  if (!number) return thread;
  const name = known(rest);
  if (name) return { ...thread, name };
  // A new one a model numbered as the next of the list.
  if (rest && thread.step === "new") return { ...thread, name: plain(thread.name.replace(/^\D{0,3}\d{1,2}[.):]\s*/u, ""), THREAD_MOST.name) };
  const told = list(numbered)[Number(number) - 1];
  return told ? { ...thread, name: told, step: thread.step === "new" ? "moved" : thread.step } : thread;
};
// A time skip's: what is open, and how an event carries one.
// i18n-ignore: the model's instructions, never shown.
export const skipThreadsBlock = (events, { player = "the player", date = "", dropped = null } = {}) => {
  const open = openLines(lifeThreads(events, { date, dropped }), { numbered: true });
  return [
    `[Storylines of ${player}'s Life]`,
    ...(open.length ? open : ["None open yet."]),
    "The people in these act in the period as they would from what stands above and the events since: that comes before anything newly made up. One moves only where something in the period moves it; leave the others out. Never drag one out, never end one just to tidy up, and never write what he decides in it.",
    "The event of his life that moves one says so in thread: its number above, with moved and how it stands now in one sentence (1 | moved | …), or with ended once it is settled for good (1 | ended | …). An event may start one, by a short plain name (the name | new | how it stands), never a second one for something above, and only where something he did or that really happened to him leaves something open that will matter again: a promise, an offer, a grudge, a secret, talk about something he made. One or two new ones a month are plenty; most events carry none.",
  ].join("\n");
};

// His Advisor's: what is open, and how he lets one go. "" where there is none, so nothing more is sent.
// i18n-ignore: the model's instructions, never shown.
export const advisorThreadsBlock = (events, { player = "the player", date = "", dropped = null } = {}) => {
  const open = openLines(lifeThreads(events, { date, dropped }));
  return open.length ? [
    `[Storylines of ${player}'s Life]`,
    ...open,
    "What is still open in his life, from what happened. He wants no more of one: [STORYLINE] drop | name: <its name, exactly as above>. Only when he says so.",
  ].join("\n") : "";
};

const ANY = /^[\s>*_`•-]*(?:\d{1,2}[.)]\s*)?[*_`]*\[STORYLINES?\][*_`]*([^\n]*)\n?/gim;
// One line's name: "drop | name: The lease in Bow | why: …", or "drop | The lease in Bow". null where it is no drop.
const nameToDrop = (said) => {
  const [head = "", ...fields] = said.split("|").map((part) => part.trim());
  if (!["drop", "remove"].includes(key(head))) return null;
  const labelled = fields.map((field) => field.match(/^name\s*:\s*(.*)$/i)).find(Boolean);
  return plain(labelled ? labelled[1] : fields.find((field) => !/^[a-z ]{1,20}:/i.test(field)), THREAD_MOST.name);
};
// The Advisor's reply: its [STORYLINE] lines filed and taken out. One that lets nothing go says so in the reply, as the
// Advisor has just told him it is done.
export const fileThreadReply = (world, reply, { events = null } = {}) => {
  const text = String(reply ?? "");
  const lines = [...text.matchAll(ANY)].map((match) => match[1]);
  if (!lines.length) return { world, changed: false, notes: [], reply: text };
  let record = world?.lifeThreads;
  const notes = [], missed = [];
  const his = new Map(lifeThreads(events, { dropped: record }).map((one) => [key(one.name), one]));
  for (const said of lines) {
    const name = nameToDrop(said);
    if (!name) { missed.push("Your Advisor's line about a storyline couldn't be read, so nothing changed."); continue; }
    const one = his.get(key(name));
    if (one && ["live", "quiet", "faded"].includes(one.state)) {
      if (droppedNames(record).has(key(one.name))) continue;
      record = withThreadDropped(record, one.name);
      notes.push(`Storyline let go: ${one.name}`);
    } else if (one) missed.push(`"${one.name}" ${one.state === "ended" ? "is already over" : "was already let go"}, so nothing changed.`);
    else missed.push(`No open storyline is called "${name}", so nothing changed. The open ones are on your Storylines page.`);
  }
  const shown = text.replace(ANY, "");
  return {
    world: notes.length ? { ...world, lifeThreads: record } : world, changed: notes.length > 0, notes,
    reply: missed.length ? [shown.trimEnd(), ...new Set(missed)].filter(Boolean).join("\n\n") : shown,
  };
};
