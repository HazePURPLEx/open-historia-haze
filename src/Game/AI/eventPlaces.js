/*! Open Historia — the places an event names, found on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What an event's `places` says, read and found (runtime/eventPlaces.js keeps
// the result). Each entry is one place, written with its kind:
//
//   "city: Kharkiv, country: Ukraine"     "region: Crimea"
//   "country: Poland"                     "building: Camp Humphreys"
//   "sea: Black Sea"                      "unit: 3rd Infantry Division"
//
// The kind is the whole point. A name with none is not looked up at all: "the
// salmon run" is a thing an event may be about, and the map has a region
// called Salmon. And a name is looked up as the kind it was given and as
// nothing else, by the same rules that place a unit: a city is a city the map
// marks or writes (its own list has Moscow only as Moskva; the names a player
// reads on it are another: PoliticalMap/towns.js), in the country it was said
// to be in or nowhere; a building is a
// structure standing on the map, or one this event builds.
//
// A place that is not found is left out, and nobody is told: this is what a
// card links to, and no part of what happened.
//
// Its one import, nameRefs.js, has none of its own, so this runs under bare node.

import { kindOfName, stripKindTags } from "./nameRefs.js";

const asText = (value) => String(value ?? "").trim();
const asArray = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => asText(value).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ");

const PLACE_KINDS = new Set(["country", "region", "city", "structure", "unit", "sea"]);

// One written entry: { kind, name, country }, or null for one with no kind (or
// a kind that is no place). `country` is what a city or a region was said to
// be in: the part tagged as a country, else the last part after a comma. Each
// name is kept as it was written, an article and all: "the" is no more taken
// off an English name than "la" off a French one (nameRefs.js).
export const readEventPlace = (written) => {
    const { text, kinds } = stripKindTags(written);
    const parts = text.split(",").map((part) => asText(part)).filter(Boolean);
    if (!parts.length) return null;
    const name = parts[0];
    const kind = kindOfName(kinds, name);
    if (!PLACE_KINDS.has(kind)) return null;
    const rest = parts.slice(1);
    const country = kind === "city" || kind === "region"
        ? rest.find((part) => kindOfName(kinds, part) === "country") ?? rest.at(-1) ?? ""
        : "";
    return { kind, name, country };
};

const finite = (lng, lat) => lng != null && lat != null && Number.isFinite(Number(lng)) && Number.isFinite(Number(lat))
    && !(Number(lng) === 0 && Number(lat) === 0);
// Where a country is, for an event's point: the middle of its main body of land. Its regions are grouped into
// landmasses (each region within 900 km of another of the group), the largest by area is taken, and its middle is
// weighted by area, across the date line where the land is on both sides. The middle of one box around all its land
// put the United States off Morocco, a box from Guam to the Virgin Islands across Alaska (the owner's Fate log,
// 2026-12-20); the middle of its regions, counted alike, put it in Puerto Rico's.
const LANDMASS_KM = 900;
const ringsOf = (geometry) => (geometry?.type === "Polygon" ? [geometry.coordinates] : geometry?.type === "MultiPolygon" ? geometry.coordinates : []);
const pointsOf = (coordinates, out = []) => {
    if (!Array.isArray(coordinates)) return out;
    if (typeof coordinates[0] === "number") {
        if (Number.isFinite(coordinates[0]) && Number.isFinite(coordinates[1])) out.push(coordinates);
        return out;
    }
    for (const inner of coordinates) pointsOf(inner, out);
    return out;
};
const boxOf = (points) => points.reduce((box, [lng, lat]) => ({ west: Math.min(box.west, lng), east: Math.max(box.east, lng), south: Math.min(box.south, lat), north: Math.max(box.north, lat) }),
    { west: Infinity, east: -Infinity, south: Infinity, north: -Infinity });
const wrap = (lng) => ((((lng + 180) % 360) + 360) % 360) - 180;
// One region's middle, and its area (square degrees, narrowed by latitude: a weight, not a measure).
const regionMiddle = (region) => {
    const points = pointsOf(region?.geometry?.coordinates);
    if (!points.length) return null;
    let box = boxOf(points);
    let lng = (box.west + box.east) / 2;
    if (box.east - box.west > 180) {
        box = boxOf(points.map(([x, y]) => [x < 0 ? x + 360 : x, y]));
        lng = wrap((box.west + box.east) / 2);
    }
    let area = 0;
    for (const polygon of ringsOf(region.geometry)) {
        const ring = Array.isArray(polygon?.[0]) ? polygon[0] : [];
        let twice = 0;
        let lat = 0;
        for (let i = 0; i < ring.length; i++) {
            const [x1, y1] = ring[i];
            const [x2, y2] = ring[(i + 1) % ring.length];
            twice += wrap(x2 - x1) * (y1 + y2) / 2;
            lat += y1;
        }
        area += Math.abs(twice) * Math.cos(((lat / Math.max(1, ring.length)) * Math.PI) / 180);
    }
    return { lng, lat: (box.south + box.north) / 2, area };
};
const kmBetween = (a, b) => {
    const rad = Math.PI / 180;
    const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(Math.min(1, h)));
};
const centres = new WeakMap();
const centreOf = (regions) => {
    const list = asArray(regions);
    if (centres.has(list)) return centres.get(list);
    const items = list.map(regionMiddle).filter(Boolean);
    let centre = null;
    if (items.length) {
        const group = items.map((_, i) => i);
        const root = (i) => (group[i] === i ? i : (group[i] = root(group[i])));
        for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) if (kmBetween(items[i], items[j]) < LANDMASS_KM) group[root(i)] = root(j);
        const areas = new Map();
        items.forEach((item, i) => areas.set(root(i), (areas.get(root(i)) || 0) + item.area));
        const largest = [...areas].sort((a, b) => b[1] - a[1])[0][0];
        const members = items.filter((_, i) => root(i) === largest);
        const reference = members.reduce((big, item) => (item.area > big.area ? item : big)).lng;
        let lngSum = 0; let latSum = 0; let weights = 0;
        for (const item of members) {
            const weight = item.area || 1e-9;
            lngSum += (reference + wrap(item.lng - reference)) * weight;
            latSum += item.lat * weight;
            weights += weight;
        }
        centre = { lng: Number(wrap(lngSum / weights).toFixed(5)), lat: Number((latSum / weights).toFixed(5)) };
    }
    if (Array.isArray(regions)) centres.set(list, centre);
    return centre;
};

// The place a read entry is, on this map: what runtime/eventPlaces.js keeps,
// or null.
//   gazetteer   the map's names (gameplay.js buildPlacementGazetteer): `find`
//               with a kind, and `seaPoint(name)` for a sea the map knows
//   impacts     the event's own operations: a structure it builds and a
//               formation it raises or moves are where the event puts them
//   units       the world's units, for the name of one an operation moves
//   towns       the towns whose names the map writes (PoliticalMap/towns.js),
//               for a city its own list does not have
export const findEventPlace = (ref, gazetteer, { impacts = null, units = [], towns = null } = {}) => {
    if (!ref || !PLACE_KINDS.has(ref.kind) || !asText(ref.name)) return null;
    const { kind, name, country } = ref;
    const key = fold(name);
    const asCountry = (found) => {
        // Where the land is, for a map on which a territory's outline cannot
        // be had by its name (Greenland, held by Denmark).
        const centre = centreOf(found.regions);
        return { kind: "country", name: asText(found.name) || name, ...(centre ?? {}) };
    };
    if (kind === "country") {
        const found = gazetteer?.find?.(name, { kind: "country" });
        return found?.kind === "polity" ? asCountry(found) : null;
    }
    if (kind === "region") {
        const found = gazetteer?.find?.(name, { kind: "region", country });
        if (found?.kind === "region" && asText(found.region?.id)) return { kind: "region", name: asText(found.name) || name, regionId: asText(found.region.id) };
        // A territory said as a region: the regions that belong to it.
        return found?.kind === "polity" ? asCountry(found) : null;
    }
    if (kind === "city") {
        const found = gazetteer?.find?.(name, { kind: "city", country });
        if (found?.kind === "city" && Array.isArray(found.point) && finite(found.point[0], found.point[1])) return { kind: "city", name: asText(found.name) || name, lng: found.point[0], lat: found.point[1] };
        const point = towns ? gazetteer?.townIn?.(towns, name, country) : null;
        return point ? { kind: "city", name, lng: Number(point[0].toFixed(5)), lat: Number(point[1].toFixed(5)) } : null;
    }
    if (kind === "structure") {
        for (const op of asArray(impacts?.markerOps)) {
            const marker = op?.marker && typeof op.marker === "object" ? op.marker : op;
            if (fold(marker?.name) === key && finite(marker?.lng, marker?.lat)) return { kind, name: asText(marker.name), lng: Number(marker.lng), lat: Number(marker.lat) };
        }
        const found = gazetteer?.find?.(name, { kind: "structure" });
        return found?.kind === "marker" && Array.isArray(found.point) && finite(found.point[0], found.point[1])
            ? { kind, name: asText(found.name) || name, lng: found.point[0], lat: found.point[1] }
            : null;
    }
    if (kind === "unit") {
        // Where this event puts it, before where it stands now.
        for (const op of asArray(impacts?.unitOps)) {
            const type = asText(op?.op).toLowerCase();
            if (type === "spawn") {
                const unit = op?.unit && typeof op.unit === "object" ? op.unit : op;
                if (fold(unit?.name) === key && finite(unit?.lng, unit?.lat)) return { kind, name: asText(unit.name), lng: Number(unit.lng), lat: Number(unit.lat) };
            } else if (type === "move" && finite(op?.toLng, op?.toLat)) {
                const moved = asArray(units).find((unit) => asText(unit?.id) && asText(unit.id) === asText(op?.unitId));
                if (moved && fold(moved.name) === key) return { kind, name: asText(moved.name), lng: Number(op.toLng), lat: Number(op.toLat) };
            }
        }
        const found = gazetteer?.find?.(name, { kind: "unit" });
        return found?.kind === "unit" && Array.isArray(found.point) && finite(found.point[0], found.point[1])
            ? { kind, name: asText(found.name) || name, lng: found.point[0], lat: found.point[1] }
            : null;
    }
    // A sea, on a map that knows it.
    const sea = gazetteer?.seaPoint?.(name);
    return sea && Array.isArray(sea.point) && finite(sea.point[0], sea.point[1])
        ? { kind: "sea", name: asText(sea.name) || name, lng: sea.point[0], lat: sea.point[1] }
        : null;
};

// An entry a model wrote as the parts of one, { kind, name, country }, in the words it stands for:
// "city: Istanbul, country: Ottoman Empire". Anything else as it was.
const placeAsWritten = (entry) => {
    // A found place carries where it is (a point, or a region's id).
    if (!entry || typeof entry !== "object" || Array.isArray(entry) || finite(entry.lng, entry.lat) || asText(entry.regionId)) return entry;
    const kind = asText(entry.kind || entry.type).toLowerCase();
    const name = asText(entry.name);
    if (!kind || !name) return entry;
    const country = asText(entry.country);
    return `${kind}: ${name}${country && country !== name ? `, country: ${country}` : ""}`;
};

// A skip's answer with every event's places in the form the contract asks for. Gemini writes them as objects of
// their parts in a whole answer at a time, and one such entry failed the answer, its retry and the skip (a
// player's year-long skips, 2026-11-03). { payload, rewritten }: the same payload where nothing was rewritten.
// A place in a skip's answer, which takes words alone: an entry of parts in its words, and one written as the game
// keeps a found place (its kind, name and point, copied from the timeline it was shown) by its kind and name too, to
// be found again on this map like any other. Gemma wrote the game's own places so, and each was cut out of the
// answer, the event left with no place (HazePURPLEx's log, 2026-12-07).
const answerPlace = (entry) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return entry;
    const kind = asText(entry.kind || entry.type).toLowerCase();
    const name = asText(entry.name);
    if (!kind || !name) return placeAsWritten(entry);
    return placeAsWritten({ kind, name, ...(asText(entry.country) ? { country: entry.country } : {}) });
};

export const placesAsWritten = (payload) => {
    if (!payload || typeof payload !== "object" || !Array.isArray(payload.events)) return { payload, rewritten: 0 };
    let rewritten = 0;
    const events = payload.events.map((event) => {
        if (!event || typeof event !== "object" || !Array.isArray(event.places)) return event;
        const places = event.places.map(answerPlace);
        const changed = places.filter((place, index) => place !== event.places[index]).length;
        if (!changed) return event;
        rewritten += changed;
        return { ...event, places };
    });
    return rewritten ? { payload: { ...payload, events }, rewritten } : { payload, rewritten };
};

// Every entry of an event's `places`, found. An entry that is already a found
// place (a turn validated twice) is kept as it is; one that only names its parts
// is looked up like the words it stands for.
export const findEventPlaces = (places, gazetteer, options = {}) => asArray(places)
    .slice(0, 12)
    .map(placeAsWritten)
    .map((entry) => (entry && typeof entry === "object" ? entry : findEventPlace(readEventPlace(entry), gazetteer, options)))
    .filter(Boolean);

// What the model is told, in the rules of a skip that finishes its own events.
export const EVENT_PLACES_RULE = "• Places. `places` lists the places the event happens at, up to four, each with its kind and, for a city or a region, its country: \"city: Kharkiv, country: Ukraine\", \"region: Crimea, country: Ukraine\", \"country: Poland\", \"building: Camp Humphreys\", \"sea: Black Sea\", \"unit: 3rd Infantry Division\". The player's map goes to them and the event's card links to them, so list only places on the map, by the names the map uses; a thing that is not a place on the map (a person, a ministry, a treaty, a commodity) is never listed, and an event that happens nowhere in particular lists none. An event that carries out one of the player's orders, or tells what he did, always happened somewhere: list it, the city at least. A region is one [Game Map Description] lists by name, copied exactly; in a power listed without its regions, name one of its cities from [City Coordinates], or the country. The country after a city or a region is the power that holds it now, as the map says.";
