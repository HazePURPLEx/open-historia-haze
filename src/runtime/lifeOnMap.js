/*! Open Historia — him and his world on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "how can we make the player feel more alive on the map" / "1 AND 3 sound good" (HazePURPLEx, 2026-12-13): in a game
// played as one person, the map shows where he is today, and where his homes, cars, businesses, studies, work and
// people are. Nothing is asked of the player: it is all read from what the game already keeps (his schedule's day,
// runtime/schedule.js dayPlan; his sheet, runtime/character.js; his circle, runtime/circle.js).
//
// A place is found by its name, exactly (case and accents aside), as the map knows it: a city, a structure, a country or
// a region; or, where a name is a list ("Rosehaven garage, London"), by the first of its parts the map knows. A name
// the map cannot find ("the Malibu house") is asked of the Advisor once (unplacedBlock): it pins it to the nearest town
// and to where it is, with a [CHARACTER] place line the sheet keeps (character.places), and it is found from then on.
// No guessing from words: a name is on the map or it is asked about.
//
// Pure, and runs in bare node: the map's places are handed in (placeFinder).
import { normalizeCharacter } from "./character.js";
import { normalizeCircle } from "./circle.js";
import { normalizePlaceText } from "./placeSearch.js";
import { dayPlan, normalizeSchedule } from "./schedule.js";

const oneLine = (value, most = 160) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const finite = (...values) => values.every((value) => typeof value === "number" && Number.isFinite(value));

// What the map shows, each with its own icon (Game/Map/LifeLayers.jsx).
export const LIFE_KINDS = Object.freeze(["home", "vehicle", "business", "study", "job", "circle", "friend", "agent", "people"]);
// A circle card's group, as its icon.
const CIRCLE_KIND = { circle: "circle", friend: "friend", secret: "agent", people: "people" };
// Circle cards not shown: nobody is anywhere once dead, and the retired are out of his story.
const GONE = new Set(["dead", "retired"]);
// The sheet's own category names for homes and cars (character.js DEFAULT_CATEGORIES).
const HOMES = "Properties";
const VEHICLES = "Vehicles";
// How many unplaced names the Advisor is asked about at once.
export const UNPLACED_MOST = 8;

// The parts of a name that is a list: "Rosehaven garage, London" is "Rosehaven garage" and "London".
const partsOf = (said) => {
  const parts = String(said ?? "").split(/[,;]/).map((part) => part.trim()).filter(Boolean);
  return parts.length > 1 ? parts : [];
};

// A finder of places by name: `entries` the map's places as the search bar builds them (runtime/placeSearch.js
// buildLocalPlaceEntries: cities, structures, countries), `regions` the scenario's region catalog ({ name, lng, lat }),
// `remembered` his pinned places (character.places). Returns (name) => { lng, lat, name } or null.
export const placeFinder = ({ entries = [], regions = [], remembered = [] } = {}) => {
  const byName = new Map();
  const keep = (alias, place, weight) => {
    if (!alias || !finite(place.lng, place.lat)) return;
    const had = byName.get(alias);
    if (!had || weight > had.weight) byName.set(alias, { ...place, weight });
  };
  for (const entry of entries ?? []) {
    for (const alias of entry?.aliases ?? []) keep(alias, { lng: entry.lng, lat: entry.lat, name: entry.name }, Number(entry.weight) || 0);
  }
  // A region only where no city, structure or country has its name: a region is a wide place, a city a point.
  for (const region of regions ?? []) keep(normalizePlaceText(region?.name), { lng: region?.lng, lat: region?.lat, name: region?.name }, -1);
  const exact = (said) => {
    const found = byName.get(normalizePlaceText(said));
    return found ? { lng: found.lng, lat: found.lat, name: found.name } : null;
  };
  const exactOrParts = (said) => exact(said) || partsOf(said).map(exact).find(Boolean) || null;
  const pins = new Map();
  for (const place of remembered ?? []) {
    const key = normalizePlaceText(place?.name);
    if (key) pins.set(key, place);
  }
  return (said) => {
    const name = oneLine(said, 160);
    if (!name) return null;
    const pin = pins.get(normalizePlaceText(name));
    if (pin) {
      const near = pin.near ? exactOrParts(pin.near) : null;
      if (near) return { ...near, name: oneLine(pin.name, 120) };
      if (finite(pin.lng, pin.lat)) return { lng: pin.lng, lat: pin.lat, name: oneLine(pin.name, 120) };
    }
    return exactOrParts(name);
  };
};

// Things at the same spot are set round it in a ring on the screen, the middle left for him where he is there too: an
// offset in pixels (at the badge's own size), so they stay apart at every zoom where the map shows them one by one
// (further out they are counted together). A ring widens with how many it holds, so neighbours never overlap.
const BADGE_PIXELS = 22;
const RING_PIXELS = 25;
const keyOf = (lng, lat) => `${lng.toFixed(4)},${lat.toFixed(4)}`;
const ringed = (things, him) => {
  const at = new Map();
  for (const thing of things) at.set(keyOf(thing.lng, thing.lat), [...(at.get(keyOf(thing.lng, thing.lat)) ?? []), thing]);
  const hisSpot = him ? keyOf(him.lng, him.lat) : "";
  return [...at.entries()].flatMap(([key, group]) => {
    if (group.length < 2 && key !== hisSpot) return group.map((thing) => ({ ...thing, offset: [0, 0] }));
    const radius = Math.max(RING_PIXELS, ((BADGE_PIXELS + 4) * group.length) / (2 * Math.PI));
    return group.map((thing, index) => {
      // From the top, round clockwise.
      const turn = -Math.PI / 2 + (2 * Math.PI * index) / group.length;
      return { ...thing, offset: [Math.round(radius * Math.cos(turn) * 10) / 10, Math.round(radius * Math.sin(turn) * 10) / 10] };
    });
  });
};

// Him and his world on `date`: { him, things, unplaced }.
//   him       { lng, lat, where, away } where he is that day (his schedule's day), or null where it is not known
//   things    [{ kind, name, detail, where, lng, lat, secret, offset }] his homes, cars, businesses, studies, work and
//             people; `offset` where to draw it from its spot, in pixels (ringed)
//   unplaced  [{ kind, name, place }] what could not be found: `place` the name not found ("" where none is given)
export const lifeOnMap = (world, date, find) => {
  const locate = typeof find === "function" ? find : () => null;
  const unplaced = [];
  const ask = (kind, name, place) => unplaced.push({ kind, name: oneLine(name, 120), place: oneLine(place, 120) });

  // Where he is: the day's place, else what the day says it is near, else his home.
  let him = null;
  const schedule = normalizeSchedule(world?.schedule);
  const day = date ? dayPlan(world, date) : null;
  const where = oneLine(day?.away ? day.away.where : day?.where, 120);
  // (Never shown at home while the day says he is somewhere the map cannot find yet: that would be a lie.)
  const named = Boolean(where && where !== "away");
  if (named) {
    const found = locate(where) || (day?.near ? locate(day.near) : null);
    if (found) him = { lng: found.lng, lat: found.lat, where, away: Boolean(day?.away) };
    else ask("whereabouts", "where he is", where);
  } else if (!schedule.settings.home) {
    ask("home", "his home", "");
  }
  if (!him && !named && schedule.settings.home) {
    const home = locate(schedule.settings.home);
    if (home) him = { lng: home.lng, lat: home.lat, where: schedule.settings.home, away: false };
  }

  const things = [];
  const place = (kind, name, said, detail = "", { secret = false, askIfNone = false } = {}) => {
    const at = said ? locate(said) : null;
    if (at) things.push({ kind, name: oneLine(name, 120), detail: oneLine(detail, 160), where: oneLine(said, 120), lng: at.lng, lat: at.lat, secret: Boolean(secret) });
    else if (said || askIfNone) ask(kind, name, said);
  };

  const c = normalizeCharacter(world?.character);
  for (const item of c.possessions) {
    if (item.category === HOMES) place("home", item.name, item.location || item.name, item.location && item.location !== item.name ? item.location : "", { secret: item.secret });
    else if (item.category === VEHICLES && item.location) place("vehicle", item.name, item.location, item.location, { secret: item.secret });
  }
  for (const business of c.businesses) {
    if (business.status === "closed" || business.status === "sold") continue;
    place("business", business.name, business.location, business.kind, { secret: business.secret, askIfNone: true });
  }
  for (const study of c.studies) if (study.status === "attending") place("study", study.name, study.name, study.subject);
  for (const job of c.jobs) if (job.status === "working") place("job", job.name, job.name, job.role);

  for (const person of normalizeCircle(world?.circle).people) {
    if (GONE.has(person.status) || !person.where) continue;
    place(CIRCLE_KIND[person.group] || "people", person.name, person.where, person.title || person.role, { secret: person.group === "secret" });
  }

  // Each name asked about once, however many things wait on it.
  const seen = new Set();
  const once = unplaced.filter((entry) => {
    const key = entry.place ? `place:${normalizePlaceText(entry.place)}` : `${entry.kind}:${normalizePlaceText(entry.name)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return { him, things: ringed(things, him), unplaced: once };
};

// The size of a thing's name on the map (Game/Map/LifeLayers.jsx), in pixels.
export const LIFE_NAME_PIXELS = 11;
// The map's data: his marker and his things as GeoJSON points.
export const lifeFeatures = ({ him, things } = {}, { label = "" } = {}) => ({
  him: {
    type: "FeatureCollection",
    features: him ? [{ type: "Feature", geometry: { type: "Point", coordinates: [him.lng, him.lat] }, properties: { label: oneLine(label, 40) || "You", initial: (oneLine(label, 40).match(/\p{L}|\p{N}/u)?.[0] || "•").toUpperCase(), where: him.where, away: him.away ? 1 : 0 } }] : [],
  },
  things: {
    type: "FeatureCollection",
    features: (things ?? []).map((thing, index) => ({
      type: "Feature",
      id: index + 1,
      geometry: { type: "Point", coordinates: [thing.lng, thing.lat] },
      // The name under its badge, moved with it: in the name's own size (an em of LIFE_NAME_PIXELS).
      properties: { kind: thing.kind, name: thing.name, detail: thing.detail, where: thing.where, secret: thing.secret ? 1 : 0, offset: thing.offset ?? [0, 0],
        nameOffset: [(thing.offset?.[0] ?? 0) / LIFE_NAME_PIXELS, (thing.offset?.[1] ?? 0) / LIFE_NAME_PIXELS + 1.4] },
    })),
  },
});

// What a thing waiting on a place is, as the Advisor is told.
const WHAT = { home: "his home", vehicle: "where it is kept", business: "his business", study: "where he studies", job: "where he works", circle: "of his inner circle", friend: "his friend", agent: "his secret agent", people: "someone in his life", whereabouts: "where he is" };

// The Advisor's block: the names the map could not find, and the lines that place them. "" when every one was found.
export const unplacedBlock = (unplaced) => {
  const asks = (unplaced ?? []).slice(0, UNPLACED_MOST);
  if (!asks.length) return "";
  const rows = asks.map((entry) => {
    if (entry.kind === "home") return "- His home: none on his schedule yet. Write [SCHEDULE] home set | where: <the town or city he lives in>.";
    if (entry.kind === "business" && !entry.place) return `- ${entry.name} (his business): no place given. Write [CHARACTER] business update | name: ${entry.name} | location: <the town or city it is based in>.`;
    return `- "${entry.place}" (${entry.kind === "whereabouts" ? WHAT.whereabouts : `${entry.name}: ${WHAT[entry.kind] || "his"}`})`;
  });
  const named = asks.some((entry) => entry.place);
  return [
    "[His Places the Map Cannot Find Yet]",
    "The map shows where he is and where his homes, cars, businesses, studies, work and people are, by the names of places it knows. It cannot find these:",
    ...rows,
    ...(named ? ["For each quoted name, write one line, once: [CHARACTER] place add | name: <the name exactly as quoted> | near: <the nearest real town or city, in English> | at: <latitude>, <longitude>. The game remembers it. Do not mention these lines in the reply."] : []),
  ].join("\n");
};
