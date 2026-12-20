/*! Open Historia — a record of what already happened keeps its own words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The player's records of what already happened ("It happened" in the Actions panel, or an Advisor's [EVENT SUMMARY]
// pasted there) were written again by the time skip at full length, each one an event of its own: his own scene, told
// twice, crowding out what he did not see (8 of 21 events in the owner's Fate game, 2026-12-20). Now the skip gives
// each its date, places and the changes it makes, with a one-line description, and its own words are put in as the
// event's text here, after the skip: what he wrote is what the record says, and the skip's writing goes to what
// followed. By the record's id in the event's impacts.actionIds, never by its words.
//
// Pure: no IO.

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").trim();

// The events with each happened record's own words and title put in; { events, kept: [record ids] }.
export const withHappenedWords = (events, actions) => {
  const records = new Map(list(actions)
    .filter((action) => action?.happened === true && clean(action?.text))
    .map((action) => [clean(action.id), action]));
  if (!records.size) return { events: list(events), kept: [] };
  const kept = [];
  const next = list(events).map((event) => {
    const ids = list(event?.impacts?.actionIds).map(clean);
    const record = ids.length === 1 ? records.get(ids[0]) : null;
    if (!record || kept.includes(clean(record.id))) return event;
    kept.push(clean(record.id));
    const title = clean(record.title) && clean(record.title) !== clean(record.text) ? clean(record.title) : clean(event.title);
    const body = clean(record.title) && clean(record.text).startsWith(clean(record.title)) ? clean(record.text).slice(clean(record.title).length).trim() : clean(record.text);
    return { ...event, title: title || event.title, description: body || event.description };
  });
  return { events: next, kept };
};
