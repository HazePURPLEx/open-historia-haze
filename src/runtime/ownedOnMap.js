/*! Open Historia — everything he owns, for the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "icons for things you bought / own" (HazePURPLEx, 2026-12-25; docs/integration/one-map/plan.md, "His mark on the map"). lifeOnMap.js's list, and with it
// what that leaves out: structures of his, his robots, his companies abroad, a business he runs from home. ONLY THE MAP READS THIS: lifeOnMap also
// decides which countries his AI is told of in full and what the Advisor is asked about, and nothing here may add to either.
//
//   things   [{ kind, look, id, name, detail, where, lng, lat, spot, secret, count, venture }]
//              kind     lifeOnMap's nine, and "robot", "structure", "launch" and "port"        look   its own icon (mapLook.js), or "": its kind's
//              id       the record's own, "" where it has none               spot   false where only its town or its region is known
//              count    how many, for robots                                 venture  true: a company that is only among his ventures
//   waiting  [{ kind, look, id, name }]: his, and the map has no place for it yet
//
// Pure, and runs in bare node. The map hands in `find` (placeFinder), `provinceAt(lng, lat)` a region's id, `centreOf(id)` { lng, lat } the middle of one,
// `cities` its towns, `player` his name.
import { normalizeCharacter } from "./character.js";
import { findPerson, normalizeCircle } from "./circle.js";
import { keptAt, lifeOnMap, propertyAt } from "./lifeOnMap.js";
import { mapLook } from "./mapLook.js";
import { markerFamilyOf, spaceBodyOf } from "./markerFamily.js";
import { getWorldPlaceIndex, normalizePlaceText } from "./placeSearch.js";
import { portOf } from "./space/age/port.js";
import { siteOf } from "./space/program.js";
import { isProperty } from "./property.js";
import { robotsWhere } from "./regions/his/robots.js";
import { placeAbroad, placeWithin } from "./regions/provinces.js";
import { countryNamed } from "./regions/whereSaid.js";
import { provinceOfBranch } from "./ventureAbroad.js";
import { VENTURE_KINDS, isPlace, normalizeVentures, ownerOf, venturesOwners } from "./ventures.js";
import { hisArmies } from "./wars.js";
import { suppliersOf } from "./turf/suppliers.js";
import { workersOf } from "./workers.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 160) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = normalizePlaceText;
const finite = (at) => Boolean(at) && Number.isFinite(at.lng) && Number.isFinite(at.lat);
const landOf = (id) => String(id || "").split("|")[0];

// --- A town by its name, in his own country first (BUGS.md B-461) ---------------------------------------------------------------------
// "Birmingham" is "Birmingham UK" on the map, and its only plain "Newcastle" is the one in County Down. Where his country has a place of that name, it is
// the town of that name in that place's region. A far bigger one abroad is meant all the same: Boston to somebody in Britain.
const HUGE = 1500000, FAR_BIGGER = 20;
export const townFinder = ({ find = null, home = "", provinceAt = () => "", centreOf = () => null, cities = [] } = {}) => (said) => {
  // (No map to ask yet: nowhere.)
  if (typeof find !== "function") return null;
  const name = clean(said), at = find(name), parts = name.split(",").map((part) => clean(part)).filter(Boolean), last = parts.length > 1 ? countryNamed(parts.at(-1)) : "", land = last || countryNamed(home);
  if (!name || at?.spot || !land || countryNamed(name)) return at;
  // The map's town of that name in a region: its biggest, however the map tells it from another ("Birmingham UK").
  const townIn = (part, id) => { const key = fold(part); return cities.filter((city) => (fold(city.name) === key || fold(city.name).startsWith(`${key} `)) && provinceAt(city.lng, city.lat) === id).sort((a, b) => (b.population || 0) - (a.population || 0))[0] || null; };
  const there = (part, spot) => (finite(spot) ? { lng: spot.lng, lat: spot.lat, name: part, spot: false } : at);
  for (const part of last ? parts.slice(0, -1) : parts) {
    const own = placeWithin(part, land);
    if (!own) { if (find(part)) return at; continue; }
    if (at && provinceAt(at.lng, at.lat) === own.id) return at;
    const town = townIn(part, own.id), far = town || last ? null : placeAbroad(part, HUGE);
    if (far && landOf(far.id) !== land && far.people > FAR_BIGGER * own.people) return at || there(part, townIn(part, far.id) || centreOf(far.id));
    return there(part, town || centreOf(own.id));
  }
  // A big city the map's list doesn't have, or has in its own language: Rome is "Roma" there.
  for (const part of at || last ? [] : parts) { const far = placeAbroad(part); if (far) return there(part, townIn(part, far.id) || centreOf(far.id)); }
  return at;
};

// --- Its own icon ----------------------------------------------------------------------------------------------------------------------
const OF_USE = Object.freeze({ "Head office": "office", Office: "office", Café: "cafe", Restaurant: "cafe", Bar: "cafe", Shop: "shop", Warehouse: "warehouse" }); // (character.js PROPERTY_USES)
const OF_TRADE = Object.freeze({ cafe: "cafe", restaurant: "cafe", bar: "cafe", shop: "shop", store: "shop", salon: "shop", consultancy: "office", agency: "office", studio: "office", practice: "office", security: "office" }); // (ventures.js VENTURE_KINDS)
const OF_FAMILY = Object.freeze({ military: "base", "industry-science": "lab" }); // (markerFamily.js)
const lookOfProperty = (item) => mapLook(item.icon) || (item.homeKind !== "room" && mapLook(item.homeKind)) || OF_USE[item.use] || "home";

// (Forty things of his are in a dozen places: each is looked up once.)
const once = (ask, key) => { const had = new Map(); return (...said) => { const id = key(...said); if (!had.has(id)) had.set(id, ask(...said)); return had.get(id); }; };
const STANDS = new Set(["active", "damaged", "inactive", "under_construction"]);
const HIS = new Set(["home", "vehicle", "business"]);

export const ownedOnMap = (world, { date = "", find = null, provinceAt: regionAt = () => "", centreOf = () => null, cities = getWorldPlaceIndex().cities || [], player = "" } = {}) => {
  const provinceAt = once(regionAt, (lng, lat) => `${lng},${lat}`), locate = once(townFinder({ find, home: world?.person?.home, provinceAt, centreOf, cities }), clean), life = lifeOnMap(world, date, locate), { him } = life;
  const c = normalizeCharacter(world?.character), circle = normalizeCircle(world?.circle), ventures = normalizeVentures(world?.ventures).ventures, things = [], waiting = [];
  const wait = (kind, look, id, name) => waiting.push({ kind, look, id: id || "", name: clean(name, 120) });
  // `at` where it is, or null: then it waits.
  const put = (at, { kind, look = "", id = "", name, detail = "", where = "", secret = false, count = 1, ...more }) => {
    if (!finite(at)) return wait(kind, look, id, name);
    things.push({ kind, look, id: id || "", name: clean(name, 120), detail: clean(detail), where: clean(where, 120), lng: at.lng, lat: at.lat, spot: at.spot !== false, secret: Boolean(secret), count, ...more });
  };
  // Who and where, as they were: the people in his life, where he studies and works.
  const idOf = { study: (name) => c.studies.find((one) => one.name === name)?.id, job: (name) => c.jobs.find((one) => one.name === name)?.id };
  // (A supplier he has met has an icon of their own.)
  const sellers = new Set(suppliersOf(world).filter((one) => one.met).map((one) => fold(one.name)));
  for (const one of life.things) if (!HIS.has(one.kind)) put(one, { ...one, look: sellers.has(fold(one.name)) ? "supplier" : one.look, id: (idOf[one.kind] ? idOf[one.kind](one.name) : findPerson(circle, one.name)?.id) || "" });

  // Where he lives, on the map: its own spot, else its town. What he runs from home is there.
  const lived = c.possessions.find((item) => item.home && isProperty(item) && !item.heldBy), home = (lived && propertyAt(lived, locate)) || locate(world?.schedule?.settings?.home) || null;
  for (const item of c.possessions) {
    if (isProperty(item)) { const at = propertyAt(item, locate); put(at?.spot ? at : null, { kind: "home", look: lookOfProperty(item), id: item.id, name: item.name, detail: item.location === item.name ? "" : item.location, where: item.location || item.name, secret: item.secret }); }
    // (A car stands where lifeOnMap has it, at a property of his where that is what it says.)
    else if (item.category === "Vehicles") { const { at } = keptAt(c.possessions, item.location, locate); put(at, { kind: "vehicle", look: mapLook(item.icon), id: item.id, name: item.name, detail: item.location, where: item.location, secret: item.secret, count: item.quantity }); }
  }
  // A business: where he put it, the property it is based in, where it says it is, else at home.
  const basedIn = (name) => { const item = c.possessions.find((one) => isProperty(one) && one.usedBy && fold(one.usedBy) === fold(name)), at = item && propertyAt(item, locate); return at?.spot ? at : null; };
  const running = c.businesses.filter((one) => !["closed", "sold"].includes(one.status)), placeOfFirm = (one) => (finite(one) ? one : basedIn(one.name) || (one.location ? keptAt(c.possessions, one.location, locate).at : home));
  const trade = (name) => ventures.find((one) => fold(one.name) === fold(name));
  for (const one of running) put(placeOfFirm(one), { kind: "business", look: mapLook(one.icon) || OF_TRADE[trade(one.name)?.kind] || "", id: one.id, name: one.name, detail: one.kind, where: one.location, secret: one.secret });
  // And those that are only among his ventures. What a company of his makes (an app, a channel) is that company's, and not a place of its own.
  const owners = venturesOwners(world, player);
  for (const one of ventures) {
    if (["closed", "idea"].includes(one.stage) || one.soldTo || running.some((firm) => fold(firm.name) === fold(one.name)) || ownerOf(one, owners) === "other") continue;
    const row = { kind: "business", look: OF_TRADE[one.kind] || "", id: one.id, name: one.name, detail: VENTURE_KINDS[one.kind]?.label || "", where: [one.place, one.country].filter(Boolean).join(", "), venture: true };
    if (finite(one)) put(one, row);
    else if (one.country) { const id = provinceOfBranch(one), town = one.place && find ? find(one.place) : null, at = town && provinceAt(town.lng, town.lat) === id ? town : id && centreOf(id); put(at ? { ...at, spot: false } : null, row); }
    else { const firm = running.find((each) => fold(each.name) === fold(one.owner)); if (!firm || isPlace(one)) put(basedIn(one.name) || (firm ? placeOfFirm(firm) : home), row); }
  }
  // What stands on the map in his name, a company's of his or an army's of his own. (What is in space is on the Space screen.)
  const names = new Set([player, ...running.map((one) => one.name), ...hisArmies(world)].map(fold).filter(Boolean));
  for (const one of list(world?.markers)) if (names.has(fold(one?.ownerCode)) && STANDS.has(clean(one.status) || "active") && !spaceBodyOf(one)) put(one, { kind: "structure", look: OF_FAMILY[markerFamilyOf(one)] || "", id: clean(one.id), name: one.name, detail: one.kind });
  // Where his own rockets leave from, unless that is something of his that is there already, and his port for goods from space.
  const site = siteOf(world), port = portOf(world), near = (at) => things.some((one) => Math.hypot(one.lng - at.lng, one.lat - at.lat) < 0.01);
  if (site?.own && !near(site)) put(site, { kind: "launch", look: "launch", name: site.name, detail: "Your rockets leave from here" });
  if (port) put(port, { kind: "port", look: "port", name: port.name, detail: "Goods from space land here" });
  // His robots, each squad at its job, else with whoever it is with, else with him (robots.js).
  const bots = robotsWhere(world, { find: locate, provinceAt, life }), named = (said) => (said ? [...things, ...life.things].find((one) => fold(one.name) === fold(said)) : null);
  for (const bot of bots) {
    const robot = workersOf(c).find((one) => one.name === bot.name), said = robot?.job?.place, near = [named(said), said && locate(said), !said && named(robot?.job?.with), !said && him].find((at) => finite(at) && provinceAt(at.lng, at.lat) === bot.id), middle = bot.id && !near ? centreOf(bot.id) : null;
    put(bot.id ? near || (finite(middle) ? { ...middle, spot: false } : null) : null, { kind: "robot", look: "robots", id: robot?.id, name: bot.name, detail: bot.say, where: said || "", count: bot.count });
  }
  return { him, things, waiting };
};
