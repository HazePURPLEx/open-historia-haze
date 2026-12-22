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
const key = (value) => line(value, 200).normalize("NFC").toLowerCase();

const STEPS = Object.freeze({ new: "new", moved: "moved", ended: "ended" });
// An event's thread, as a skip writes it ("<name> | <new, moved or ended> | <how it stands now>") or as it was saved.
// null where it names none. A middle field that is no step belongs to how it stands; without one it is a step on.
export const normalizeThread = (value) => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const name = line(value.name, THREAD_MOST.name);
    return name ? { name, step: STEPS[key(value.step)] || "moved", now: line(value.now, THREAD_MOST.now) } : null;
  }
  if (typeof value !== "string") return null;
  const [first, ...rest] = value.split("|").map((part) => part.trim());
  const name = line(first, THREAD_MOST.name);
  if (!name || !/[\p{L}\p{N}]/u.test(name)) return null;
  const step = STEPS[key(rest[0])];
  return { name, step: step || "moved", now: line((step ? rest.slice(1) : rest).filter(Boolean).join(", "), THREAD_MOST.now) };
};

export const droppedThreads = (record) => list(record?.dropped).map((entry) => line(entry, THREAD_MOST.name)).filter(Boolean).slice(-THREAD_MOST.dropped);
const droppedNames = (record) => new Set(list(record?.dropped).map((name) => key(name)).filter(Boolean));
export const withThreadDropped = (record, name) => {
  const said = line(name, THREAD_MOST.name);
  const kept = droppedThreads(record).filter((entry) => key(entry) !== key(said));
  return { ...(record && typeof record === "object" ? record : {}), dropped: (said ? [...kept, said] : kept).slice(-THREAD_MOST.dropped) };
};
export const withThreadKept = (record, name) => ({
  ...(record && typeof record === "object" ? record : {}),
  dropped: droppedThreads(record).filter((entry) => key(entry) !== key(name)),
});

// Every thread of his life up to `date`, the last moved first: { name, opened, last, now, steps, who, state }. `state`
// is live, quiet, faded, ended or dropped. A name that is new starts one, whatever its step says, but for an ending of
// something nobody heard of; an ended one that moves again is open again, with its past.
export const lifeThreads = (events, { date = "", dropped = null } = {}) => {
  const gone = droppedNames(dropped);
  const threads = new Map();
  const told = list(events)
    .map((event, index) => ({ event, index, thread: event?.life === "life" && isGameDate(event?.date) ? normalizeThread(event.thread) : null }))
    .filter(({ event, thread }) => thread && !(isGameDate(date) && compareGameDates(event.date, date) > 0))
    .sort((a, b) => compareGameDates(a.event.date, b.event.date) || a.index - b.index);
  for (const { event, thread } of told) {
    const id = key(thread.name);
    const known = threads.get(id);
    if (!known && thread.step === "ended") continue;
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

const threadLine = (one) => `- ${one.name} | since ${one.opened}${one.last === one.opened ? "" : `, last ${one.last}`}${one.who.length ? ` | with ${one.who.slice(0, THREAD_MOST.who).join(", ")}` : ""} | ${one.now}`;
// Of the quiet ones, those with the most behind them first: what went on for a year is worth more than last month's.
const openLines = (rows) => {
  const quiet = rows.filter((one) => one.state === "quiet").sort((a, b) => b.steps - a.steps || compareGameDates(b.last, a.last)).slice(0, THREAD_MOST.quiet);
  return [
    ...rows.filter((one) => one.state === "live").map(threadLine),
    quiet.length ? "Quiet for now, but not over:" : "",
    ...quiet.map((one) => `- ${one.name} | last ${one.last} | ${line(one.now, THREAD_MOST.quietNow)}`),
  ].filter(Boolean);
};
// A time skip's: what is open, and how an event carries one.
// i18n-ignore: the model's instructions, never shown.
export const skipThreadsBlock = (events, { player = "the player", date = "", dropped = null } = {}) => {
  const open = openLines(lifeThreads(events, { date, dropped }));
  return [
    `[Storylines of ${player}'s Life]`,
    ...(open.length ? open : ["None open yet."]),
    "The people in these act in the period as they would from what stands above: that comes before anything newly made up. One moves only where something in the period moves it; leave the others out. Never drag one out, never end one just to tidy up, and never write what he decides in it.",
    `The event of his life that moves one says so in thread: <its name, exactly as above> | moved | <how it stands now, one sentence>, or | ended | where it is settled for good. An event may start one, <a short plain name> | new | <how it stands>, only where something he did or that really happened to him leaves something open that will matter again: a promise, an offer, a grudge, a secret, talk about something he made. One or two new ones a month are plenty; most events carry none.`,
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

const DROP = /^[\s>*_`•-]*\[STORYLINES?\]\s*drop\s*\|\s*name:\s*([^|\n]+?)[\s*_`]*$/gim;
const ANY = /^[\s>*_`•-]*\[STORYLINES?\][^\n]*\n?/gim;
// The Advisor's reply: its [STORYLINE] lines filed and taken out. A name that is no open one of his changes nothing.
export const fileThreadReply = (world, reply, { events = null } = {}) => {
  const text = String(reply ?? "");
  const names = [...text.matchAll(DROP)].map((match) => line(match[1], THREAD_MOST.name));
  const shown = text.replace(ANY, "");
  let record = world?.lifeThreads;
  const notes = [];
  const open = events ? new Map(lifeThreads(events, { dropped: record }).filter((one) => ["live", "quiet"].includes(one.state)).map((one) => [key(one.name), one.name])) : null;
  for (const said of names) {
    const name = open ? open.get(key(said)) : said;
    if (!name || droppedNames(record).has(key(name))) continue;
    record = withThreadDropped(record, name);
    notes.push(`Storyline let go: ${name}`);
  }
  return { world: notes.length ? { ...world, lifeThreads: record } : world, changed: notes.length > 0, notes, reply: shown };
};
