/*! Open Historia — what he has in space, as the Space screen shows it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Read off his records (runtime/space/) on the game's day: what the view of the planets draws, and the words for dates, days and money. Pure.
import { coined, credited } from "../../runtime/space/coins.js";
import { diffGameDays } from "../../runtime/gameDates.js";
import { baseOn, clean, normalizeSpace, storySpace } from "../../runtime/space/atWork.js";
import { PLACES } from "../../runtime/space/places.js";
import { craftOn, supplyOf } from "../../runtime/space/program.js";
import { standsAt } from "../../runtime/space/age/lands.js";
import { warshipsAt } from "../../runtime/space/age/raids.js";
import { himOn } from "../../runtime/space/age/him.js";
import { flownShip } from "../../runtime/space/age/pilot.js";
import { ageOf } from "../../runtime/space/age/record.js";
import { isAtWar } from "../../runtime/space/age/aloft.js";
import { hisAt } from "../../runtime/space/age/battles.js";
import { shipStays, shipWithHim } from "../../runtime/space/age/shipStays.js";
import { fleetAt, fleetsOf, orderSaid } from "../../runtime/space/age/fleets.js";
import { withThe } from "../../runtime/withThe.js";
import { whereSaid } from "../../runtime/space/age/roads.js";
import { starNamed } from "../../runtime/space/age/stars.js";
import { vaultOf } from "../../runtime/space/age/vault.js";
import { isYou } from "../../runtime/space/age/parties.js";
import { stationsOn } from "../../runtime/space/age/stations.js";

const DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const daySaid = (date) => (date ? DAY.format(new Date(`${date}T00:00:00Z`)) : "");
export const spanSaid = (days) => { const n = Math.max(0, Math.round(days)), some = (value, one) => `${value} ${one}${value === 1 ? "" : "s"}`; return n < 21 ? some(n, "day") : n < 75 ? some(Math.round(n / 7), "week") : n < 700 ? some(Math.round(n / 30.4), "month") : n < 3650 ? some(Math.round(n / 36.525) / 10, "year") : some(Math.round(n / 365.25), "year"); };
const shortly = (value) => { const n = Math.abs(value), short = (size, word) => { const at = n / size; return `${at >= 100 ? Math.round(at).toLocaleString("en-GB") : at >= 10 ? Math.round(at * 10) / 10 : Math.round(at * 100) / 100}${word}`; }; return `${n >= 1e12 ? short(1e12, "tn") : n >= 1e9 ? short(1e9, "bn") : n >= 1e6 ? short(1e6, "m") : Math.round(n).toLocaleString("en-GB")}`; };
export const moneySaid = coined(shortly);
/** The same for what is paid and earned in space, which is reckoned in thousandths of a credit (coins.js). */
export const creditSaid = credited(shortly);
export const kmSaid = (km) => (km >= 1e9 ? `${Math.round(km / 1e8) / 10} billion km` : km >= 1e6 ? `${Math.round(km / 1e6)} million km` : `${Math.round(km).toLocaleString("en-GB")} km`);
// How far a star is.
export const farSaid = (key) => { const { ly } = starNamed(key); return `${ly < 100 ? ly.toFixed(1) : (Math.round(ly / 10) * 10).toLocaleString("en-GB")} light years`; };

const DOTS = 48;
// The two stations that aren't his, from the day people first lived there (docs/integration/space-age/programmes-checked.md).
const OTHERS = [{ name: "International Space Station", from: "2000-11-02" }, { name: "China's station", from: "2021-06-17" }];
// { craft: [{ id, name, trip | null, trips: all of its trips, at, state }], supplies, bases, satellites, stations, others, fleets, wheels: the stations of age/stations.js } for zoom/shipsOn.js.
// (The Vault, for him alone.)
const vaultSeen = (world) => { const vault = vaultOf(world); return vault ? { place: vault.place, lng: vault.lng, lat: vault.lat } : null; };
export const skyOf = (world, player, date) => {
  const space = normalizeSpace(world?.hisSpace), story = storySpace(world, player);
  const craft = space.craft.filter((one) => one.kind !== "satellites").map((one) => { const now = craftOn(one, date); return { id: one.id, name: one.name, state: now.state, at: now.state === "there" ? (one.to === "orbit" ? "earth" : one.to) : "", trip: ["going", "coming"].includes(now.state) ? { from: now.from, to: now.to, engine: now.engine, leaves: now.leaves, arrives: now.arrives } : null, trips: [{ from: "earth", to: one.to, engine: one.engine, leaves: one.left, arrives: one.due }, ...(one.back ? [{ from: one.to, to: "earth", engine: one.back.engine, leaves: one.back.left, arrives: one.back.due }] : [])] }; });
  const going = space.bases.filter((base) => !base.closed && !base.marker && base.left <= date && base.since > date).map((base) => ({ id: base.id, name: base.name, state: "going", at: "", trip: { from: "earth", to: base.place, engine: base.engine, leaves: base.left, arrives: base.since } })).map((one) => ({ ...one, trips: [one.trip] }));
  const living = space.bases.filter((base) => baseOn(base, date));
  const supplies = living.filter((base) => base.place !== "orbit").flatMap((base) => { const ship = supplyOf(world, base, date); return ship && ship.leaves < date && ship.arrives > date ? [{ id: `${base.id}:supply`, trip: { from: "earth", to: base.place, engine: ship.engine, leaves: ship.leaves, arrives: ship.arrives } }].map((one) => ({ ...one, trips: [one.trip], quiet: true })) : []; });
  const spot = (base, marker) => marker?.surface || standsAt(base);
  const run = new Set(space.bases.map((one) => one.marker).filter(Boolean)), idOf = (marker) => clean(marker.id) || clean(marker.name);
  const bases = [...living.filter((base) => base.place !== "orbit").map((base) => { const at = spot(base, story.find((one) => idOf(one.marker) === base.marker)?.marker); return { id: base.id, name: base.name, place: base.place, lng: at.lng, lat: at.lat }; }), ...story.filter((one) => one.place !== "orbit" && !run.has(idOf(one.marker))).map(({ marker, place }) => ({ id: idOf(marker), name: marker.name, place, lng: marker.surface?.lng, lat: marker.surface?.lat }))];
  const sats = [...space.craft.filter((one) => one.kind === "satellites" && one.due <= date), ...story.filter((one) => one.place === "orbit" && !one.station).map(({ marker }) => ({ id: idOf(marker), count: 1 }))], all = sats.reduce((sum, one) => sum + one.count, 0), share = Math.min(1, DOTS / Math.max(1, all));
  const aboard = flownShip(world) && shipWithHim(world, date) ? himOn(world, date)?.at : "";
  return { craft: [...craft, ...going], supplies, bases, satellites: sats.flatMap((one) => Array.from({ length: Math.max(1, Math.round(one.count * share)) }, (_, n) => ({ id: `${one.id}:${n}` }))).slice(0, DOTS), vault: vaultSeen(world), others: OTHERS.filter(({ from }) => from <= date), stations: [...living.filter((base) => base.place === "orbit"), ...story.filter((one) => one.station && !run.has(idOf(one.marker))).map(({ marker }) => ({ id: idOf(marker), name: marker.name }))].map(({ id, name }) => ({ id, name })), fleets: fleetsIn(world, date), wheels: stationsOn(world, date).filter((one) => !one.base).map(({ id, name, size, place, owner }) => ({ id, name, size, place, his: isYou(owner), docked: id === aboard })), date };
};
// (A warship at the star the pirates live at has it the day after: pirates.js, farPirates.js. Said once their star is known.)
const atPirates = (world, fleet, date) => { const { pirates, farPirates } = ageOf(world); return [pirates, farPirates].some((one) => one?.found && one.base && warshipsAt(world, one.base, date).some(({ id }) => id === fleet.id)); };
// Told to fight a country, and the war there has ended since: it said "Fighting Cuba" when Cuba was his.
const warOver = (world, { order }) => order?.do === "fight" && !isAtWar(world, order.to, { fought: true }) && (world?.wars || []).some(({ status, sideA, sideB, endedDate }) => status === "ended" && (endedDate || "") >= (order.on || "") && [...(sideA || []), ...(sideB || [])].includes(order.to));
// What a fleet is told to do, in words. One that has got where it was sent, or is home, waits for him.
export const doingSaid = (world, fleet, date) => (warOver(world, fleet) ? `Over ${withThe(fleet.order.to)}, where the war has ended` : atPirates(world, fleet, date) ? ([ageOf(world).pirates, ageOf(world).farPirates].some((one) => one?.base && hisAt(world, one.base, date) && warshipsAt(world, one.base, date).some(({ id }) => id === fleet.id)) ? "Waiting to fight beside you" : "Taking the pirates' base") : ["go", "home"].includes(fleet.order?.do) && fleetAt(world, fleet.id, date).state === "port" ? "Waiting for you" : orderSaid(world, fleet.order));
// His fleets, for the same view: [{ id, name, colour, ships, leg, at, flying, says }]. `says`: the line under its name.
export const fleetLine = (world, fleet, date) => {
  const now = fleetAt(world, fleet.id, date), days = now.due ? Math.max(0, diffGameDays(date, now.due)) : 0;
  if (now.state === "flying") return `To ${whereSaid(world, now.to)}, there in ${spanSaid(days)}`;
  if (now.state === "loading") return `Leaves for ${whereSaid(world, now.next)} ${diffGameDays(date, now.left) === 1 ? "tomorrow" : `in ${spanSaid(diffGameDays(date, now.left))}`}`;
  return now.over ? `Over ${withThe(now.over)}` : doingSaid(world, fleet, date);
};
export const fleetsIn = (world, date) => fleetsOf(world).map((one) => { const now = fleetAt(world, one.id, date); return { id: one.id, name: one.name, colour: one.colour, ships: one.ships, leg: one.leg, at: now.state === "flying" ? "" : now.from, flying: now.state === "flying", over: now.over, says: fleetLine(world, one, date) }; });
// Everything of his on its way or waiting to go, the soonest first: [{ id, name, place, state, said, share, date }].
export const onTheWay = (world, date) => {
  const space = normalizeSpace(world?.hisSpace), row = (one, now, to) => ({ id: one.id, name: one.name, place: to, state: now.state, share: now.state === "waiting" ? 0 : now.share, date: now.state === "waiting" ? now.leaves : now.arrives, days: now.days, people: one.people || 0 });
  return [...space.craft.filter((one) => one.kind !== "satellites").map((one) => row(one, craftOn(one, date), one.to)).filter((one) => ["waiting", "going", "coming"].includes(one.state)), ...space.bases.filter((base) => !base.closed && !base.marker && base.since > date).map((base) => row(base, craftOn({ ...base, due: base.since, to: base.place }, date), base.place))].sort((a, b) => (a.date < b.date ? -1 : 1));
};
export const waySaid = (one) => { const place = PLACES[one.place].name.replace(/^The /, "the "); return one.state === "waiting" ? `Leaves for ${place} in ${spanSaid(one.days)}` : one.state === "coming" ? `On its way home, ${spanSaid(one.days)} to go` : `On its way to ${place}, ${spanSaid(one.days)} to go`; };
export const daysSince = (from, to) => (from && to ? Math.max(0, diffGameDays(from, to) || 0) : 0);

/** Where his own ship is, while it isn't where he is (runtime/space/age/shipStays.js), in a sentence; "" while it is. */
export const shipSaid = (world, date) => { const stays = shipStays(world); if (!stays) return ""; return stays.due > date ? `Your ship is on its way to ${whereSaid(world, stays.place)}, there on ${daySaid(stays.due)}.` : `Your ship is at ${whereSaid(world, stays.place)}.`; };
