/*! Open Historia — what happens near him and his, for the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// An event stands on the map where its own record says it is (runtime/eventPlaces.js: a town, a building, a region), and only where it touches him: near him, somebody of his or something of his. A real event of the scenario's calendar is there wherever in the world it happens (calendar.js). A war stands where it is fought,
// where one of those is in a country that fights it. Nothing is looked for in an event's words. Pure.
import { diffGameDays, isGameDate } from "../../../runtime/gameDates.js";
import { EARTH_KM, placeOf } from "../geometry.js";
import { nearTo } from "../round.js";

// How long an event stays on the map, in days; for how long its title is written out; how near it has to be, in kilometres; and how many at once.
export const STAYS = 30, NEW_DAYS = 7, NEAR = 60, MOST = 6;
const POINTS = new Set(["city", "structure", "unit", "sea"]);
// Whether the map has that very town, so that he can be sent there by its name: "Valencia" is more than one.
const isTown = (place, at, find) => { if (place.kind !== "city") return false; if (typeof find !== "function") return true; const there = find(place.name); return Boolean(there) && Number.isFinite(there.lng) && farFrom(at, (([x, y]) => ({ x, y }))(placeOf(there.lng, there.lat))) <= NEAR; };
// (A kilometre of the map is longer than a real one away from the Equator.)
const farFrom = (a, b) => Math.hypot(nearTo(a.x, b.x) - b.x, a.y - b.y) / Math.cosh(b.y / EARTH_KM);
// Whose matter it is, the nearest of those closest to him: himself, then his people, then his things.
const closest = (spot, groups) => { for (const rows of groups) { const near = rows.map((one) => [spot.region && one.region?.id === spot.region ? 0 : farFrom(one, spot), one]).filter(([far]) => far <= NEAR).sort((a, b) => a[0] - b[0])[0]; if (near) return near[1]; } return null; };

// `faces` (people.js) and `things` (lifeMarks.js lifeOn), both with { x, y, region: { id, holder } }; `spotOfRegion(id)`: { x, y, region } or null; `unseen`, `gone`: ids not to show, those he hasn't read yet and those he has left; `wars`: those going on
// (timeline.js warsStanding), and `spotOfWar(war)`: where one is fought; `calendar`: the calendar's events by id, and where each happens (calendar.js); `find(name)`: where the map has a town of that name. Gives [{ id, event | war, mark, title, text, place, x, y, days, about: whose matter it is, or null }].
export const tagsOf = ({ events = [], wars = [], date = "", faces = [], things = [], unseen = new Set(), gone = new Set(), spotOfRegion = () => null, spotOfWar = () => null, calendar = new Map(), find = null }) => {
  if (!isGameDate(date)) return [];
  const you = faces.filter((one) => one.kind === "you"), people = faces.filter((one) => one.kind !== "you"), groups = [you, people, things], out = [];
  for (const event of events) {
    const real = calendar.get(event?.id), places = real || event?.places;
    if (!event?.id || gone.has(event.id) || unseen.has(event.id) || !isGameDate(event.date) || !Array.isArray(places)) continue;
    const days = diffGameDays(event.date, date);
    if (days < 0 || days > STAYS) continue;
    for (const place of places) {
      const at = POINTS.has(place?.kind) && Number.isFinite(place.lng) && Number.isFinite(place.lat) ? (([x, y]) => ({ x, y, region: "" }))(placeOf(place.lng, place.lat)) : place?.kind === "region" ? spotOfRegion(place.regionId) : null, about = at && closest(at, groups);
      if (!at || !(about || real)) continue;
      out.push({ id: event.id, event, mark: about?.kind === "enemy" ? "enemy" : "news", title: event.title || "", text: event.description || "", place: place.name, town: isTown(place, at, find), x: at.x, y: at.y, days, about });
      break;
    }
  }
  const news = out.sort((a, b) => a.days - b.days).slice(0, MOST);
  const fought = wars.flatMap((war) => {
    const id = `war:${war.id}`, at = !war.over && !gone.has(id) && spotOfWar(war), sides = new Set((war.ours || []).flatMap((names) => [...names]));
    const about = at && groups.map((rows) => rows.find((one) => sides.has(one.region?.holder))).find(Boolean);
    return about ? [{ id, war, mark: "war", title: war.title, text: "", place: "", town: false, x: at.x, y: at.y, days: war.day ?? STAYS, about, in: about.region.holder }] : [];
  });
  return [...fought, ...news];
};
