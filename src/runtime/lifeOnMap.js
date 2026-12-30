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
// No guessing from words: a name is on the map or it is asked about. A property of his is never asked about: it stands
// where he put it (runtime/placeProperty.js), or under its own name where that is pinned, and nowhere until then.
//
// Pure, and runs in bare node: the map's places are handed in (placeFinder).
import { holderOf, normalizeCharacter } from "./character.js";
import { findPerson, normalizeCircle } from "./circle.js";
import { residentsOf } from "./property.js";
import { normalizePlaceText } from "./placeSearch.js";
import { dayPlan, normalizeSchedule, isUpThere } from "./schedule.js";
import { supplierNamed, SUPPLIERS } from "./turf/supplierList.js";
import { addGameDays, diffGameDays, isGameDate } from "./gameDates.js";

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

// How far a pinned spot may be from the town it names and still be believed, in kilometres.
const PIN_FROM_TOWN_KM = 40;
const kilometres = (a, b) => {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
};

// Where each supplier's town is (runtime/turf/supplierList.js), by its name with its country: not the bigger town of that name elsewhere, and nobody is asked.
const SUPPLIER_TOWNS = new Map(SUPPLIERS.map(({ town, country, lng, lat }) => [normalizePlaceText(`${town}, ${country}`), { lng, lat, name: town, spot: false }]));

// A finder of places by name: `entries` the map's places as the search bar builds them (runtime/placeSearch.js
// buildLocalPlaceEntries: cities, structures, countries), `regions` the scenario's region catalog ({ name, lng, lat }),
// `remembered` his pinned places (character.places). Returns (name) => { lng, lat, name, spot } or null: `spot` true
// where it is the place's own spot (a structure, or where the Advisor pinned it), false where it is only its town's,
// country's or region's middle (and a thing there is set round it, never on its dot and name: ringed).
// `towns` (name) => [[lng, lat], …], the more important first: the towns whose names the map writes
// (Game/PoliticalMap/towns.js), for a town with its country that the map's own list has under another name (Moscow is
// Moskva there, and "Moscow, Russia" was the middle of Siberia) or only in another country ("Cambridge, United States").
// Without it every name is found as before: so it is where the AI is told of his countries and of what has no place yet.
export const placeFinder = ({ entries = [], regions = [], remembered = [], towns = null } = {}) => {
  const byName = new Map();
  const keep = (alias, place, weight) => {
    if (!alias || !finite(place.lng, place.lat)) return;
    const had = byName.get(alias);
    if (!had || weight > had.weight) byName.set(alias, { ...place, weight });
  };
  for (const entry of entries ?? []) {
    for (const alias of entry?.aliases ?? []) keep(alias, { lng: entry.lng, lat: entry.lat, name: entry.name, spot: entry.source === "marker" }, Number(entry.weight) || 0);
  }
  // A region only where no city, structure or country has its name: a region is a wide place, a city a point.
  for (const region of regions ?? []) keep(normalizePlaceText(region?.name), { lng: region?.lng, lat: region?.lat, name: region?.name, spot: false }, -1);
  const exact = (said) => {
    const found = byName.get(normalizePlaceText(said));
    return found ? { lng: found.lng, lat: found.lat, name: found.name, spot: found.spot } : null;
  };
  // Whether a spot is in a country: inside the box of one of its regions (one across the date line has none to speak of).
  const boxes = new Map();
  for (const { country, bounds } of regions ?? []) {
    const key = normalizePlaceText(country);
    if (key && Array.isArray(bounds) && bounds[1][0] - bounds[0][0] < 180) boxes.set(key, [...(boxes.get(key) ?? []), bounds]);
  }
  const within = (list, lng, lat) => list.some(([[west, south], [east, north]]) => lng >= west && lng <= east && lat >= south && lat <= north);
  // The town of an address that ends with its country, in that country; null where the last part is no country of the map.
  const townOf = (parts) => {
    const last = parts.at(-1), country = parts.length > 1 ? boxes.get(normalizePlaceText(last)) ?? boxes.get(normalizePlaceText(exact(last)?.name)) : null;
    if (!country) return null;
    const names = parts.slice(0, -1), own = names.map(exact).find((found) => found && within(country, found.lng, found.lat));
    if (own) return own;
    for (const name of names) {
      const at = towns(name)?.find(([lng, lat]) => within(country, lng, lat));
      if (at) return { lng: at[0], lat: at[1], name, spot: false };
    }
    return null;
  };
  const inParts = (parts) => (towns ? townOf(parts) : null) || parts.map(exact).find(Boolean) || null;
  const exactOrParts = (said) => exact(said) || SUPPLIER_TOWNS.get(normalizePlaceText(said)) || inParts(partsOf(said));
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
      // Where the Advisor said it is, unless that is far from the town it named (a slip of the numbers): then the town.
      // ("Doesnt it look scuffed that they appear directly on the capital?", HazePURPLEx, 2026-12-13: the town came
      // first, and everything pinned sat on its dot.)
      const near = pin.near ? exactOrParts(pin.near) : null;
      const at = finite(pin.lng, pin.lat) ? { lng: pin.lng, lat: pin.lat } : null;
      if (at && (!near || kilometres(at, near) <= PIN_FROM_TOWN_KM)) return { ...at, name: oneLine(pin.name, 120), spot: true };
      if (near) return { ...near, name: oneLine(pin.name, 120), spot: false };
    }
    return exactOrParts(name);
  };
};

// Things at the same spot are set round it in a ring on the screen, the middle left for him where he is there too, and
// for the town's own dot and name where the spot is only a town's (`spot` false): an offset in pixels (at the badge's
// own size), so they stay apart at every zoom where the map shows them one by one (further out they are counted
// together). A ring widens with how many it holds, so neighbours never overlap.
const BADGE_PIXELS = 22;
const RING_PIXELS = 25;
// The ring places, as slots: 0 the spot itself, n * 100 + i the i-th of a ring of n (n up to RING_MOST; a bigger
// group shares the places of a ring of RING_MOST). A thing carries its slot, a whole number, and the map looks its
// place up (LIFE_RING_SLOTS): an offset carried as an array came to the map as text ("icon-offset: Expected value to be
// of type array<number, 2>, but found string", HazePURPLEx's log, 2026-12-13).
export const RING_MOST = 16;
export const ringSlot = (n, i) => (n < 1 ? 0 : Math.min(n, RING_MOST) * 100 + (i % Math.min(n, RING_MOST)));
// A ring round him is wider than his marker and its glow, and leaves the bottom free for where he is written: from
// lower left, over the top, to lower right. Its slots are HIS_RING + n * 100 + i.
export const HIS_RING = 50000;
const HIS_RING_PIXELS = 38;
const HIS_GAP = (3 * Math.PI) / 4;
export const hisRingSlot = (n, i) => (n < 1 ? 0 : HIS_RING + ringSlot(n, i));
const round1 = (value) => Math.round(value * 10) / 10;
export const ringOffsetOf = (slot) => {
  const his = slot >= HIS_RING;
  const plain = his ? slot - HIS_RING : slot;
  const n = Math.floor(plain / 100);
  const i = plain % 100;
  if (!n) return [0, 0];
  if (his) {
    // Screen angles, down being a quarter turn: one alone on top; more spread over all but the gap at the bottom.
    const step = n > 1 ? (2 * Math.PI - HIS_GAP) / (n - 1) : 0;
    const turn = n > 1 ? Math.PI / 2 + HIS_GAP / 2 + i * step : -Math.PI / 2;
    const radius = n > 1 ? Math.max(HIS_RING_PIXELS, (BADGE_PIXELS + 4) / 2 / Math.sin(step / 2)) : HIS_RING_PIXELS;
    return [round1(radius * Math.cos(turn)), round1(radius * Math.sin(turn))];
  }
  const radius = Math.max(RING_PIXELS, ((BADGE_PIXELS + 4) * n) / (2 * Math.PI));
  // From the top, round clockwise.
  const turn = -Math.PI / 2 + (2 * Math.PI * i) / n;
  return [round1(radius * Math.cos(turn)), round1(radius * Math.sin(turn))];
};
const keyOf = (lng, lat) => `${lng.toFixed(4)},${lat.toFixed(4)}`;
const ringed = (things, him) => {
  const at = new Map();
  for (const thing of things) at.set(keyOf(thing.lng, thing.lat), [...(at.get(keyOf(thing.lng, thing.lat)) ?? []), thing]);
  const hisSpot = him ? keyOf(him.lng, him.lat) : "";
  return [...at.entries()].flatMap(([key, group]) => {
    if (group.length < 2 && key !== hisSpot && group[0].spot) return group.map((thing) => ({ ...thing, slot: 0, offset: [0, 0] }));
    return group.map((thing, index) => {
      const slot = key === hisSpot ? hisRingSlot(group.length, index) : ringSlot(group.length, index);
      return { ...thing, slot, offset: ringOffsetOf(slot) };
    });
  });
};

// Near him: what is within this of where he is is counted on his marker further out, where a count of its own would be
// hidden under him.
export const NEAR_HIM_KM = 15;
// At his door: close enough that his marker would cover it until the map is down to its streets. It is set round him;
// anything further stands where it is ("These icons all appear directly on the player atm looks awkward", HazePURPLEx,
// 2026-12-22: everyone within 15 km was in one ring round him, from Putney to Hackney).
export const AT_HIS_DOOR_KM = 1;

// A home of his where he put it, else by its own name where that is pinned ("Rented room in a shared house in
// Hackney"), else by where it says it is ("London", no more than the city's middle: `spot` false).
export const propertyAt = (item, locate) => {
  if (finite(item.lng, item.lat)) return { lng: item.lng, lat: item.lat, name: item.name, spot: true };
  const own = locate(item.name);
  return own?.spot ? own : (item.location ? locate(item.location) : null) || own;
};
// Where a car is kept or a business is: at a property of his, where that is what it says (BUGS.md B-460), else by the map's names. { at, own }:
// `own` that property, which stands where he puts it and is never asked about.
export const keptAt = (possessions, location, locate) => {
  const said = normalizePlaceText(location), own = said ? possessions.find((one) => one.category === HOMES && normalizePlaceText(one.name) === said) || null : null;
  return { own, at: own ? propertyAt(own, locate) : said ? locate(location) : null };
};

// Him and his world on `date`: { him, things, unplaced }.
//   him       { lng, lat, where, away } where he is that day (his schedule's day), or null where it is not known
//   things    [{ kind, name, detail, where, lng, lat, secret, offset }] his homes, cars, businesses, studies, work and
//             people; `offset` where to draw it from its spot, in pixels (ringed); `spot` whether it is the place's own
//             spot or only its town's; `nearHim` within NEAR_HIM_KM of him, `atHim` within AT_HIS_DOOR_KM
//   unplaced  [{ kind, name, place }] what could not be found: `place` the name not found ("" where none is given)
//   towns     [{ name, lng, lat }] property he has not put on the map yet, by the town it is said to be in: not drawn
export const lifeOnMap = (world, date, find) => {
  const locate = (said) => (typeof find === "function" && !isUpThere(world, said) ? find(said) : null);
  const unplaced = [];
  const ask = (kind, name, place) => unplaced.push({ kind, name: oneLine(name, 120), place: oneLine(place, 120) });

  const c = normalizeCharacter(world?.character);
  const homeAt = (item) => propertyAt(item, locate);
  // The one he lives in himself (not one of his identities').
  const lived = c.possessions.find((item) => item.home && item.category === HOMES && !holderOf(c, item)) || null;
  const sameName = (a, b) => Boolean(normalizePlaceText(a)) && normalizePlaceText(a) === normalizePlaceText(b);

  // Where he is: the day's place, else what the day says it is near, else his home.
  let him = null;
  const schedule = normalizeSchedule(world?.schedule);
  const day = date ? dayPlan(world, date) : null;
  const where = oneLine(day?.away ? day.away.where : day?.where, 120);
  // (Never shown at home while the day says he is somewhere the map cannot find yet: that would be a lie.)
  const named = Boolean(where && where !== "away");
  // At home, and his sheet says which home that is.
  const inHome = Boolean(!day?.away && lived && (!where || [lived.name, lived.location].some((said) => sameName(where, said))));
  const atHome = inHome ? homeAt(lived) : null;
  if (named) {
    const found = locate(where) || (day?.near ? locate(day.near) : null);
    if (found) him = { lng: found.lng, lat: found.lat, where, away: Boolean(day?.away) };
    else if (!inHome && !day?.there) ask("whereabouts", "where he is", where);
  } else if (!schedule.settings.home) {
    ask("home", "his home", "");
  }
  if (!him && !named && schedule.settings.home) {
    const home = locate(schedule.settings.home);
    if (home) him = { lng: home.lng, lat: home.lat, where: schedule.settings.home, away: false };
  }
  // At home: at its own spot, where the diary knows only its town or nothing. One he has not put on the map yet: where he
  // lived before it (`stay`), unless it is in another town.
  const stay = inHome && !atHome?.spot && lived.stay && (!atHome || kilometres(lived.stay, atHome) <= PIN_FROM_TOWN_KM) ? lived.stay : null;
  const homeSpot = stay || (atHome?.spot || (atHome && !him && !where) ? atHome : null);
  if (homeSpot) him = { lng: homeSpot.lng, lat: homeSpot.lat, where: where || lived.location || lived.name, away: false };

  const things = [];
  const place = (kind, name, said, detail = "", { secret = false, askIfNone = false, found = null } = {}) => {
    const at = found || (said ? locate(said) : null);
    if (at) things.push({ kind, name: oneLine(name, 120), detail: oneLine(detail, 160), where: oneLine(said, 120), lng: at.lng, lat: at.lat, spot: at.spot !== false, secret: Boolean(secret) });
    else if (said || askIfNone) ask(kind, name, said);
  };

  // Property he has not put on the map yet is not drawn: only the town it is said to be in is known (`towns`, for the
  // countries his life touches).
  const towns = [];
  for (const item of c.possessions) {
    if (item.category === HOMES) {
      const at = homeAt(item);
      if (at?.spot) place("home", item.name, item.location || item.name, item.location && item.location !== item.name ? item.location : "", { secret: item.secret, found: at });
      else if (at) towns.push({ name: item.name, lng: at.lng, lat: at.lat });
    } else if (item.category === VEHICLES && item.location) {
      const { own, at } = keptAt(c.possessions, item.location, locate);
      if (at || !own) place("vehicle", item.name, item.location, item.location, { secret: item.secret, found: at });
    }
  }
  for (const business of c.businesses) {
    if (business.status === "closed" || business.status === "sold") continue;
    const { own, at } = keptAt(c.possessions, business.location, locate), put = finite(business.lng, business.lat) ? { lng: business.lng, lat: business.lat } : at;
    if (own && !put) continue;
    // (Where he put it himself, if he has: placeProperty.js.)
    place("business", business.name, business.location, business.kind, { secret: business.secret, askIfNone: true, found: put });
  }
  // Where he studies: the school, college or university, not each course in it (a course is no place: HazePURPLEx's
  // screenshot, 2026-12-13, had a badge for Ethics, Theory of Politics and Macroeconomics round Oxford).
  for (const study of c.studies) if (study.status === "attending" && study.kind !== "course") place("study", study.name, study.name, study.subject);
  for (const job of c.jobs) if (job.status === "working") place("job", job.name, job.name, job.role);

  // Who lives at a property of his is there, his own home first; taken off it, they are back where their card says.
  const circle = normalizeCircle(world?.circle);
  const livesAt = new Map();
  for (const item of [...c.possessions].sort((a, b) => (b.home ? 1 : 0) - (a.home ? 1 : 0))) {
    const at = item.category === HOMES && item.residents ? homeAt(item) : null;
    if (at?.spot) for (const name of residentsOf(item)) { const id = findPerson(circle, name)?.id; if (id && !livesAt.has(id)) livesAt.set(id, { at, name: item.name }); }
  }
  for (const person of circle.people) {
    const lives = livesAt.get(person.id);
    if (GONE.has(person.status) || (!person.where && !lives)) continue;
    place(CIRCLE_KIND[person.group] || "people", person.name, lives ? lives.name : person.where, person.title || person.role, { secret: person.group === "secret", found: lives?.at || null });
  }

  // Each name asked about once, however many things wait on it.
  const seen = new Set();
  const once = unplaced.filter((entry) => {
    const key = entry.place ? `place:${normalizePlaceText(entry.place)}` : `${entry.kind}:${normalizePlaceText(entry.name)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const within = (thing, km) => Boolean(him) && kilometres(thing, him) <= km;
  return { him, things: ringed(things, him).map((thing) => ({ ...thing, nearHim: within(thing, NEAR_HIM_KM), atHim: within(thing, AT_HIS_DOOR_KM) })), unplaced: once, towns };
};

// The size of a thing's name on the map (Game/Map/LifeLayers.jsx), in pixels.
export const LIFE_NAME_PIXELS = 11;
// A name is set outside its badge, away from the middle of its ring: { nameOffset (ems), nameAnchor }.
const NAME_GAP_PIXELS = 15;
const nameOf = (offset = [0, 0]) => {
  const [dx, dy] = offset;
  const length = Math.hypot(dx, dy);
  if (!length) return { nameOffset: [0, NAME_GAP_PIXELS / LIFE_NAME_PIXELS], nameAnchor: "top" };
  const [ux, uy] = [dx / length, dy / length];
  const em = (value) => Math.round((value / LIFE_NAME_PIXELS) * 100) / 100;
  return {
    nameOffset: [em(dx + ux * NAME_GAP_PIXELS), em(dy + uy * NAME_GAP_PIXELS)],
    nameAnchor: Math.abs(ux) > 0.5 ? (ux > 0 ? "left" : "right") : (uy < 0 ? "bottom" : "top"),
  };
};
// Every ring place with where its badge and its name go, for the map to look a thing's slot up in.
export const LIFE_RING_SLOTS = Object.freeze([0, ...[ringSlot, hisRingSlot].flatMap((slotOf) => Array.from({ length: RING_MOST }, (_, n) => Array.from({ length: n + 1 }, (__, i) => slotOf(n + 1, i))).flat())]
  .filter((slot, index, all) => all.indexOf(slot) === index)
  .map((slot) => Object.freeze({ slot, offset: ringOffsetOf(slot), ...nameOf(ringOffsetOf(slot)) })));
// Only flat values on a feature (numbers and text): the map passes nothing else through intact.
const thingFeatures = (things, first = 1) => ({
  type: "FeatureCollection",
  features: things.map((thing, index) => ({
    type: "Feature",
    id: first + index,
    geometry: { type: "Point", coordinates: [thing.lng, thing.lat] },
    properties: { kind: thing.kind, name: thing.name, detail: thing.detail, where: thing.where, secret: thing.secret ? 1 : 0, slot: thing.slot ?? 0, nameAnchor: nameOf(thing.offset).nameAnchor },
  })),
});
// The map's data: his marker (with how many of his things are near him); those at his door, round him in a ring
// (nearRing: until the map is close enough to tell a street apart) and each at its own spot (nearHim: once it is);
// those further off but near him, each where it is (around); and the rest (counted together further out).
export const lifeFeatures = ({ him, things } = {}, { label = "" } = {}) => {
  const all = things ?? [];
  const near = all.filter((thing) => thing.nearHim);
  const door = near.filter((thing) => thing.atHim);
  const around = near.filter((thing) => !thing.atHim);
  const far = all.filter((thing) => !thing.nearHim);
  return {
    him: {
      type: "FeatureCollection",
      features: him ? [{ type: "Feature", geometry: { type: "Point", coordinates: [him.lng, him.lat] }, properties: { label: oneLine(label, 40) || "You", initial: (oneLine(label, 40).match(/\p{L}|\p{N}/u)?.[0] || "•").toUpperCase(), where: him.where, away: him.away ? 1 : 0, near: near.length } }] : [],
    },
    nearHim: thingFeatures(door, 1),
    nearRing: thingFeatures(him ? door.map((thing, index) => {
      const slot = hisRingSlot(door.length, index);
      return { ...thing, lng: him.lng, lat: him.lat, slot, offset: ringOffsetOf(slot) };
    }) : [], door.length + 1),
    around: thingFeatures(around, 2 * door.length + 1),
    things: thingFeatures(far, 2 * door.length + around.length + 1),
  };
};

// What a thing waiting on a place is, as the Advisor is told.
const WHAT = { home: "his home", vehicle: "where it is kept", business: "his business", study: "where he studies", job: "where he works", circle: "of his inner circle", friend: "his friend", agent: "his secret agent", people: "someone in his life", whereabouts: "where he is" };

// The Advisor's block: the names the map could not find, and the lines that place them. "" when every one was found.
export const unplacedBlock = (unplaced) => {
  const asks = (unplaced ?? []).slice(0, UNPLACED_MOST);
  if (!asks.length) return "";
  const rows = asks.map((entry) => {
    if (entry.kind === "home") return "- His home: none on his schedule yet. Write [SCHEDULE] home set | where: <the town or city he lives in>.";
    if (entry.kind === "business" && !entry.place) return `- ${entry.name} (his business): no place given. Write [CHARACTER] business update | name: ${entry.name} | location: <the town or city it is based in>.`;
    return `- ${entry.place}  (${entry.kind === "whereabouts" ? WHAT.whereabouts : `${entry.name}: ${WHAT[entry.kind] || "his"}`})`;
  });
  const named = asks.some((entry) => entry.place);
  return [
    "[His Places the Map Cannot Find Yet]",
    "The map shows where he is and where his homes, cars, businesses, studies, work and people are, by the names of places it knows. It cannot find these:",
    ...rows,
    ...(named ? ["For each name listed, write one line, once: [CHARACTER] place add | name: <the name exactly as listed, without quote marks or the part in brackets> | near: <the nearest real town or city, in English> | at: <latitude>, <longitude> of where it really is (the college, the street, the house), not the town's middle. The game remembers it. Do not mention these lines in the reply."] : []),
  ].join("\n");
};

// The places his life touches from `from` to `to`, as points for the countries a time skip simulates in full
// ("How about we only sim the nation we live in", HazePURPLEx, 2026-12-15; Game/AI/lifeFocus.js): where he is on each
// day of the period (a trip or an away plan abroad counts for its days), his home, and where his homes, businesses,
// studies, work and people are (lifeOnMap's things). Each { lng, lat, why }. Days past LIFE_DAYS_MOST are read every
// few days, as a trip lasts days. `find` as lifeOnMap's.
export const LIFE_DAYS_MOST = 120;
export const lifePlacesOf = (world, from, to, find) => {
  const locate = (said) => (typeof find === "function" && !isUpThere(world, said) ? find(said) : null);
  const points = [];
  const add = (at, why) => { if (at && finite(at.lng, at.lat)) points.push({ lng: at.lng, lat: at.lat, why }); };
  const days = isGameDate(from) && isGameDate(to) ? Math.max(0, diffGameDays(from, to)) : 0;
  const step = days > LIFE_DAYS_MOST ? Math.ceil(days / LIFE_DAYS_MOST) : 1;
  const schedule = normalizeSchedule(world?.schedule);
  if (schedule.settings.home) add(locate(schedule.settings.home), "home");
  for (let day = 0; isGameDate(from) && day <= days; day += step) {
    const plan = dayPlan(world, addGameDays(from, day));
    const where = oneLine(plan?.away ? plan.away.where : plan?.where, 120);
    if (where && where !== "away") add(locate(where) || (plan?.near ? locate(plan.near) : null), `where he is on ${addGameDays(from, day)}`);
  }
  const { things, towns } = lifeOnMap(world, isGameDate(from) ? from : "", locate);
  // (Not a supplier's: he buys from somebody in Colombia, and Colombia is no more a part of his life for the AI than it was.)
  for (const thing of things) if (thing.kind !== "people" || !supplierNamed(thing.name)) add(thing, `${thing.kind}: ${thing.name}`);
  for (const town of towns) add(town, `home: ${town.name}`);
  return points;
};
// The countries holding those places, each once, in the order first met: `ownerAt(lng, lat)` the holder of the region
// a point lies in (Game/AI/promptContext.js cityPlacer), { owner } or null.
export const lifeCountriesOf = (points, ownerAt) => {
  const found = [];
  const seen = new Set();
  for (const point of points ?? []) {
    let owner = "";
    try { owner = oneLine(ownerAt?.(point.lng, point.lat)?.owner, 120); } catch { owner = ""; }
    const key = owner.toLowerCase();
    if (owner && !seen.has(key)) { seen.add(key); found.push(owner); }
  }
  return found;
};

// Whether none of `life`'s countries is at war: no active war (world.wars) and no battlefield (`fielded`, the powers
// on the battlefields) has one of them on a side. `named(name)` another name a side may go by (its full country
// name for a code). False for no countries: every country is then simulated in full.
export const lifeAtPeace = (world, life, { fielded = [], named = (name) => name } = {}) => {
  const countries = (life ?? []).map((name) => oneLine(name, 120).toLowerCase()).filter(Boolean);
  if (!countries.length) return false;
  const sides = new Set();
  const note = (name) => {
    for (const said of [oneLine(name, 120), oneLine(named(oneLine(name, 120)), 120)]) if (said) sides.add(said.toLowerCase());
  };
  for (const war of Array.isArray(world?.wars) ? world.wars : []) {
    if (oneLine(war?.status, 40).toLowerCase() !== "active") continue;
    for (const side of [...(Array.isArray(war.sideA) ? war.sideA : []), ...(Array.isArray(war.sideB) ? war.sideB : [])]) note(side);
  }
  for (const power of fielded ?? []) note(power);
  return !countries.some((name) => sides.has(name));
};
