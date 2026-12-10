/*! Open Historia — what of the player's records a scenario passes to a new game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A scenario may ship the player's records filled in: its laws, household,
// Character sheet and tech tree (TEMPLATE_WORLD_OVERRIDE_KEYS, libraryStore.js
// and src/runtime/web/models.js). A new game takes how they are SET UP, never
// how a played game left them: "fix 5 now that sounds quite serious"
// (HazePURPLEx, 2026-12-07), after a review found that a scenario made from a
// game in progress would start every new game with that game's research under
// way, its rivals' breakthroughs, the tech shield's held scores and shared
// technologies, the bedroom log's tallies and the household's chronicle, the
// character's Fortune ledger, and its laws' amendments and repeals, each with
// the rounds of a game that is not this one.
//
//   science    the tree, the labs, the scientists, the settings, and what is
//              discovered at the start (as of round 0, so none is announced as
//              a fresh breakthrough); not research under way, rivals, what was
//              shared, what the shield held, nor what a field's score knew
//              (worked out again in play).
//   household  its people (brides, lovers, children, pregnancies) and its
//              settings, and the log's columns; not the log's tallies, its
//              nights, nor the chronicle.
//   character  the body, powers, health, businesses, possessions and settings;
//              not the Fortune ledger.
//   laws       the laws in force, as enacted at the start (round 0); not the
//              repealed, nor when one was amended.
//   circle     the inner circle and friends, each card as set up; not the
//              deeds another game gave them, nor its time skips' "no word".
//   government his state's institutions as set up; not another game's deeds or
//              silences.
//   schedule   his home, places, appearances, work and days away; not the
//              diary another game's time skips kept, nor their clashes.
//
// Plain JSON in, plain JSON out, nothing else read: the server and the web
// build use it alike. Anything that is not an object (or for laws, a list) is
// passed as it is, for the game's own normalizers to read.

const record = (value) => (value && typeof value === "object" && !Array.isArray(value) ? value : null);
const list = (value) => (Array.isArray(value) ? value : []);
const without = (value, keys) => Object.fromEntries(Object.entries(record(value) ?? {}).filter(([key]) => !keys.includes(key)));

export const SCENARIO_RECORD_KEYS = Object.freeze(["laws", "household", "character", "science", "circle", "schedule", "government"]);

const seeds = {
  science: (science) => {
    const s = record(science);
    if (!s) return science;
    return {
      tree: list(s.tree),
      labs: list(s.labs),
      scientists: list(s.scientists),
      discoveries: list(s.discoveries)
        .filter((entry) => record(entry) && entry.known !== true)
        .map((entry) => ({ ...without(entry, ["round", "known", "boost"]), round: 0 })),
      ...(record(s.settings) ? { settings: s.settings } : {}),
    };
  },
  household: (household) => {
    const h = record(household);
    if (!h) return household;
    const log = record(h.log);
    return {
      ...without(h, ["chronicle", "log"]),
      ...(log ? { log: { columns: list(log.columns), rows: [], nights: [] } } : {}),
      // The people he talks to as set up, without when another game last had him write to them.
      ...(Array.isArray(h.contacts) ? { contacts: h.contacts.map((contact) => (record(contact) ? without(contact, ["lastSpoke"]) : contact)) } : {}),
    };
  },
  character: (character) => {
    const c = record(character);
    return c ? without(c, ["ledger"]) : character;
  },
  circle: (circle) => {
    const c = record(circle);
    return c ? { ...c, people: list(c.people).map((person) => (record(person) ? { ...without(person, ["deeds", "quiet"]), deeds: [] } : person)) } : circle;
  },
  government: (government) => {
    const g = record(government);
    return g ? { ...g, institutions: list(g.institutions).map((entry) => (record(entry) ? { ...without(entry, ["deeds", "quiet"]), deeds: [] } : entry)) } : government;
  },
  schedule: (schedule) => {
    const s = record(schedule);
    return s ? { ...without(s, ["diary", "clashes"]), diary: [], clashes: [] } : schedule;
  },
  laws: (laws) => (Array.isArray(laws)
    ? laws
      .filter((law) => record(law) && law.status !== "repealed")
      .map((law) => ({ ...without(law, ["amended", "amendedRound", "repealed", "repealedRound"]), enactedRound: 0 }))
    : laws),
};

// The record a new game takes from its scenario's world under `key`: the setup alone for the player's records above,
// any other key as it is.
export const scenarioRecordSeed = (key, value) => (Object.hasOwn(seeds, key) ? seeds[key](value) : value);
