/*! Open Historia — his private past: a short paragraph a year, kept apart from the world's history © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The history everyone reads never has his private life in it (runtime/lifeEvents.js), so its older events were in no summary at all: they stayed in the
// save, but a time skip is shown the newest sixty or so, and after about ten months the story no longer knew of them. "Do you think you can split the fixes
// with B" (HazePURPLEx, 2026-12-24), of the skips' report. When the history is folded, the same request is given the private events that are about to go
// out of view and writes them into a paragraph for each year. It is told to time skips alone: never to the world, a post or anybody he talks to. No event
// is ever removed. world.privatePast = { years: [{ year, text }], throughEventId, throughDate }. Pure.
import { isPrivateLifeEvent } from "./lifeEvents.js";

export const PRIVATE_PAST = Object.freeze({
  // (Sized to what the skips' report cut from his AI that day, about 1,300 characters a skip, and no more: his rule.)
  // The newest of them, which a skip still sees one by one; the most one fold takes; and the room their list has.
  retain: 12, most: 50, listChars: 1800,
  // A year's paragraph as kept, and what a skip is told of them all, the newest years first.
  yearChars: 350, toldChars: 750,
});
export const PRIVATE_PAST_FIELD = "privateYears";

const text = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const yearOf = (date) => { const found = /^(-?\d{1,5})-/.exec(String(date ?? "")); return found ? Number(found[1]) : NaN; };
// Whole sentences where there is one to end on, else whole words.
const within = (value, most) => {
  const said = text(value);
  if (said.length <= most) return said;
  const cut = said.slice(0, most - 1), end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return end > most * 0.5 ? cut.slice(0, end + 1) : `${cut.replace(/\s+\S*$/, "")}…`;
};

export const normalizePrivatePast = (value) => {
  const byYear = new Map();
  for (const row of Array.isArray(value?.years) ? value.years : []) {
    const year = Number(row?.year), said = within(row?.text, PRIVATE_PAST.yearChars);
    if (Number.isInteger(year) && said) byYear.set(year, { year, text: said });
  }
  if (!byYear.size) return null;
  return { years: [...byYear.values()].sort((a, b) => a.year - b.year), throughEventId: text(value.throughEventId), throughDate: text(value.throughDate) };
};

// The private events the next fold writes in, oldest first: those since the last one, without the newest.
export const privateEventsDue = (events, past = null) => {
  const his = (Array.isArray(events) ? events : []).filter((event) => isPrivateLifeEvent(event) && Number.isFinite(yearOf(event.date)));
  const at = past?.throughEventId ? his.findIndex((event) => event.id === past.throughEventId) : -1;
  // (That event deleted since: from its date on.)
  const since = at >= 0 ? his.slice(at + 1) : past?.throughDate ? his.filter((event) => text(event.date) > past.throughDate) : his;
  return since.slice(0, Math.max(0, since.length - PRIVATE_PAST.retain)).slice(0, PRIVATE_PAST.most);
};
// What is remembered of a fold until its answer comes: which years it was to write, and how far it goes.
export const privatePastResume = (due) => (due.length
  ? { years: [...new Set(due.map((event) => yearOf(event.date)))], throughEventId: text(due.at(-1).id), throughDate: text(due.at(-1).date) } : null);

// i18n-ignore: the model's instructions, never shown.
export const privatePastJob = (due, past = null, { player = "the player" } = {}) => {
  if (!due.length) return "";
  const years = privatePastResume(due).years, room = Math.max(50, Math.floor(PRIVATE_PAST.listChars / due.length) - 14);
  const before = (past?.years ?? []).filter((row) => years.includes(row.year));
  return [
    `[${player}'s Private Past]`,
    `Apart from that history, and in none of it: also return "${PRIVATE_PAST_FIELD}": [{"year": ${years[0]}, "text": "..."}], a paragraph of at most 50 words for ${years.join(", ")}, the whole of it as it should read from now on. What should still be remembered years later of these private events: who, what was promised, begun, lost or made. Plain facts, nothing explicit, nothing added.`,
    ...before.map((row) => `As it stands, ${row.year}: ${row.text}`),
    ...due.map((event) => `- ${text(event.date)}: ${within([text(event.title).replace(/[.!?]$/, ""), text(event.digest || event.description)].filter(Boolean).join(". "), room)}`),
  ].join("\n");
};

// An answer's years written in: only those asked for. Where one is missing, the same events are asked of again at the next fold.
export const withPrivateYears = (past, answer, resume) => {
  const asked = new Set(resume?.years ?? []);
  const came = (Array.isArray(answer) ? answer : []).filter((row) => asked.has(Number(row?.year)) && text(row?.text));
  if (!came.length) return past ?? null;
  const all = [...asked].every((year) => came.some((row) => Number(row.year) === year));
  return normalizePrivatePast({
    years: [...(past?.years ?? []), ...came],
    throughEventId: all ? resume.throughEventId : past?.throughEventId, throughDate: all ? resume.throughDate : past?.throughDate,
  });
};

// As a time skip is told it: the newest years that fit, in order.
// i18n-ignore: the model's instructions, never shown.
export const privatePastText = (past) => {
  const told = [];
  let room = PRIVATE_PAST.toldChars;
  for (const row of [...(past?.years ?? [])].reverse()) {
    const line = `${row.year}: ${row.text}`;
    if (line.length > room) break;
    room -= line.length;
    told.unshift(line);
  }
  return told.length ? ["HIS PRIVATE PAST (known only to him and whoever was there; never news):", ...told].join("\n") : "";
};
