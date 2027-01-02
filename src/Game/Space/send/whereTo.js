/*! Open Historia — his ships, and every place one of them can be sent to, as lists © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For the Ships button beside Actions (ShipsPanel.jsx). Where a ship can go, when it is there and why it can't are the map's own answers to a press on the same place
// (ownShip.js, fleet.js): nothing here is a rule of its own, and nothing is told to the AI. Pure.
import { normalizeSpace } from "../../../runtime/space/atWork.js";
import { PLACE_KEYS, placeName } from "../../../runtime/space/places.js";
import { fleetAt, fleetsOf, shipsSaid } from "../../../runtime/space/age/fleets.js";
import { farStar, starsIn } from "../../../runtime/space/age/farStars.js";
import { REGION_COUNT } from "../../../runtime/space/age/galaxyShape.js";
import { isGone } from "../../../runtime/space/age/gone.js";
import { himOn, spotsOn } from "../../../runtime/space/age/him.js";
import { knowsNova } from "../../../runtime/space/age/nova.js";
import { NOVA_STAR } from "../../../runtime/space/age/novaWorld.js";
import { isYou } from "../../../runtime/space/age/parties.js";
import { ownAsFleet, OWN_SHIP } from "../../../runtime/space/age/ownWay.js";
import { fliesRound, flownShip, ownShips, shipAt, shipNamed } from "../../../runtime/space/age/pilot.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { shipWithHim } from "../../../runtime/space/age/shipStays.js";
import { seenOn } from "../../../runtime/space/age/starMap.js";
import { coloniesOf } from "../../../runtime/space/age/standing.js";
import { stationBy } from "../../../runtime/space/age/stations.js";
import { lightYears, STARS, starNamed, starOf, worldsRound } from "../../../runtime/space/age/stars.js";
import { sightOf } from "../../../runtime/space/map/sight.js";
import { sentBy } from "./fleet.js";
import { ownSent } from "./ownShip.js";

/** His ships: those he flies himself first, the one he flies now at the front, then his fleets. `at`: the world it is at, "" on its way `to` another, there on `due`; `dock`: the station it is in, by name. */
const lists = new WeakMap();
export const shipsHad = (world, date) => { const had = lists.get(world); if (had?.date === date) return had.list; const list = listed(world, date); lists.set(world, { date, list }); return list; };
const listed = (world, date) => {
  const flown = flownShip(world), its = flown && ownAsFleet(world, date), here = flown && shipWithHim(world, date), stands = here && its?.at ? Boolean(shipAt(world, date)?.landed) : false, now = here && fliesRound(world, date) ? himOn(world, date) : null, dock = now?.state === "there" ? stationBy(world, now.at, date)?.name || "" : "";
  const own = ownShips(world).map((one) => ({ key: one.id, own: true, kind: one.kind, name: shipNamed(world, one.kind).name, flown: one.id === flown.id, here, at: its?.at || "", to: its?.leg?.to || "", due: its?.leg?.due || "", landed: stands, dock }));
  const fleets = fleetsOf(world).map((one) => { const now = fleetAt(world, one.id, date), flies = now.state === "flying"; return { key: one.id, own: false, name: one.name, colour: one.colour, ships: shipsSaid(one.ships), at: flies ? "" : now.from, to: flies ? now.to : "", due: flies ? now.due : "", part: now.part }; });
  return [...own.filter((one) => one.flown), ...own.filter((one) => !one.flown), ...fleets];
};
/** What has a ship of the list picked on the map of space (SpaceMap.jsx, `at.pick`). */
export const pickOf = (ship) => (ship.own ? OWN_SHIP : ship.key);
/** What a press there would do for it, as movers.js `sees` has it. */
export const sentTo = (world, player, ship, on, when) => (ship.own ? ownSent(world, { ...on, ship: ship.key }, when, player) : sentBy(world, player, ship.key, on, when));
/** The same, each place worked out once. */
export const asker = (world, player, ship, when) => { const had = new Map(); return (on) => { const key = JSON.stringify(on); if (!had.has(key)) had.set(key, sentTo(world, player, ship, on, when)); return had.get(key); }; };

const planet = (key) => ({ key, name: placeName(key), on: { place: key } });
const worldsOf = (world, star) => worldsRound(star).filter(({ key }) => !isGone(world, key)).map(({ key }) => planet(key));
const starRow = (world, { key, name }) => ({ key, name, star: key, on: { star: key }, get worlds() { return worldsOf(world, key); } });
const starsFor = (world, date) => [...STARS, ...(knowsNova(world, date) ? [NOVA_STAR] : []), ...[...new Set([...Object.keys(ageOf(world).stars), ...coloniesOf(world, date).map((one) => starOf(one.place))])].map((key) => farStar(key)).filter(Boolean)];
// Where he has something, and the stations that let him in: by a key that him.js goes by, so that he comes to that very place and not only to its world.
const placesHad = (world, date) => {
  const { colonies, stations } = ageOf(world), at = [...new Set([...colonies, ...stations, ...normalizeSpace(world?.hisSpace).bases].map((one) => (one.place === "orbit" ? "earth" : one.place)).filter((place) => place && !isGone(world, place)))], wheels = new Set(stations.map(({ id }) => id));
  const all = at.flatMap((place) => spotsOn(world, place, date).filter(({ key }) => key !== place).map(({ key, name }) => ({ key, name, given: true, of: place, on: { place: place === "earth" ? "orbit" : place, to: key } })));
  // (A station round a star none of his has been to is nothing he has heard of.)
  const knows = ({ of }) => !starOf(of) || Boolean(seenOn(world, starOf(of), date));
  return [all.filter(({ key }) => !wheels.has(key)), all.filter((one) => wheels.has(one.key) && (knows(one) || isYou(stations.find(({ id }) => id === one.key)?.owner)))];
};
/** Everywhere it can be told to go, a group at a time: [{ key, star, rows: [{ key, name, on, of, star, worlds }] }]. The stars nearest to it come first. (`given`: a name somebody gave it.) */
export const placesFor = (world, ship, date) => {
  const [his, wheels] = placesHad(world, date), here = starOf(ship.at || ship.to) || "", far = (one) => lightYears(here, one.key) ?? Infinity, stars = starsFor(world, date).filter(({ key }) => key !== here).sort((a, b) => far(a) - far(b));
  return [
    ...(here ? [{ key: "here", star: starNamed(here)?.name || "", rows: worldsOf(world, here) }] : []),
    { key: "sun", rows: PLACE_KEYS.filter((key) => key === "orbit" || !isGone(world, key)).map((key) => (key === "orbit" ? { key: "earth", name: "The Earth", on: { place: "orbit" } } : planet(key))) },
    { key: "his", rows: his },
    { key: "stations", rows: wheels },
    { key: "stars", rows: stars.map((one) => starRow(world, one)) },
  ].filter(({ rows }) => rows.length);
};

/** Out between two stars it can turn for home at most: then { why, rows } has the reason that all the others share, and the few that are left. null while it can choose. */
export const boundOn = (groups, seen) => {
  const no = ({ on }) => seen(on)?.state === "no", sun = groups.find(({ key }) => key === "sun")?.rows ?? [], shut = sun.filter(no);
  // (By the planets of the Sun, which are open to it from everywhere else: the stars alone may be shut for want of an engine.)
  return shut.length * 2 > sun.length ? { why: seen(shut[0].on).problem, rows: groups.flatMap(({ rows }) => rows).filter((one) => !no(one)) } : null;
};

const plain = (text) => String(text ?? "").normalize("NFD").replace(/[̀-ͯ'’]/g, "").toLowerCase().trim();
const MOST = 30, FROM = 3;
/** Those of all the places whose name has the words in it, the ones that begin with them first: his own, the worlds of every star on the list, and every star in the galaxy he knows of. */
export const placesNamed = (world, groups, words) => {
  const said = plain(words).replace(/^the /, ""); if (!said) return [];
  const near = groups.flatMap(({ rows }) => rows), all = new Map(), add = (one) => {
    const name = plain(one.name).replace(/^the /, ""), at = name.indexOf(said), key = `${one.star ? "" : one.of || one.key} ${name}`;
    // (A colony that goes by the name of its world is that world, once.)
    if (at >= 0 && !all.has(key)) all.set(key, { one, at: name === said ? 0 : at ? 2 : 1 });
  };
  for (const one of near) { add(one); if (one.star) one.worlds.forEach(add); }
  if (said.length >= FROM) for (let n = 1; n <= REGION_COUNT && all.size < MOST * 2; n += 1) for (const one of starsIn(n)) if (plain(one.name).includes(said) && sightOf(world, one.key) !== "dark") add(starRow(world, one));
  return [...all.values()].sort((a, b) => a.at - b.at).slice(0, MOST).map(({ one }) => one);
};
