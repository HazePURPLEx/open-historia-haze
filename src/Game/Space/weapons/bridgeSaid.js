/*! Open Historia — what a superweapon he steers can do from where it points, in words, and the order for it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For fly/FleetFlight.jsx. The same as the cards of the map say and do (Weapons.jsx, AtWork.jsx), at the same price and with the same limits: runtime/space/age/weapons.js decides. Nothing of it is only here. Pure.
// `it`: what its bow points to, from fly/scene.js `targeted`: { place, on, lng, lat, name: of the moon he is at, where the place is a giant } or { star: true, on }; `lands`: the countries at war on the Earth and where they lie, [{ country, told, lng, lat }].
import { devModeOn } from "../../../runtime/devMode.js";
import { polityDisplayName } from "../../../runtime/polityNames.js";
import { ruleNumber } from "../../../runtime/rules/numbers.js";
import { coloniesOf } from "../../../runtime/space/age/colony.js";
import { landAt, landSaid, landWhere, standsAt } from "../../../runtime/space/age/lands.js";
import { othersOn } from "../../../runtime/space/age/settled.js";
import { allGetOut, endsOn, outSaid, spared, starSaid, unfolded, unshaded, untouched, weaponNamed, weaponsIn, withAim, withDrop, withFlare, withFold, withVeil, withWork } from "../../../runtime/space/age/weapons.js";
import { placeSaid } from "../../../runtime/space/places.js";
import { peopleSaid } from "../colonySaid.js";
import { creditSaid, daySaid } from "../spaceView.js";
import { fireSaid } from "./fireSaid.js";
import { raidsSaid } from "./raidsSaid.js";

const named = (world, id) => weaponsIn(world).find((one) => one.id === id), RAD = Math.PI / 180, home = (place) => place === "earth" || place === "orbit";
const apart = (a, b) => Math.acos(Math.max(-1, Math.min(1, Math.sin(a.lat * RAD) * Math.sin(b.lat * RAD) + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.cos((a.lng - b.lng) * RAD))));
// How far from where its bow points a country may lie for it to come down there, in radians: about as far as he sees of the Earth from up there.
const NEAR = 0.5;
/** Which of the countries at war lies nearest to where its bow points on the Earth. */
export const nearestLand = (lands, it) => (Number.isFinite(it?.lng) ? [...lands].sort((a, b) => apart(a, it) - apart(b, it))[0] : null) || null;
/** The way from the middle of a world to a place on it, as fly/scene.js has it. */
const wayTo = ({ lng, lat }) => [Math.sin(lng * RAD) * Math.cos(lat * RAD), Math.sin(lat * RAD), Math.cos(lng * RAD) * Math.cos(lat * RAD)];
/** Where on the world it comes down, for the picture: for a Falling Legion the country, else where the bow points. */
export const landsAt = (world, id, it, lands) => { const to = named(world, id)?.kind === "legion" ? nearestLand(lands, it) : null; return to ? wayTo(to) : it.way; };
const regionAt = (it) => (Number.isFinite(it?.lng) ? landWhere(it.place, it.lng, it.lat) : null);
/** Whether what it was told to do is done and seen the same day. */
export const doneToday = (world, kind) => ["winter", "legion", "flare", "seed"].includes(kind) || devModeOn(world);
/** Whether it is at work for months on the world before it. */
export const worksAt = (world, id, place) => Boolean(place) && named(world, id)?.work?.place === place;

const does = {
  sunderer: (world, player, one, it, date) => {
    const place = it?.place || one.aim?.place; if (!place) return null; const no = spared(world, place, date), { says, price, poor, holds } = fireSaid(world, player, place, date);
    if (one.aim?.place === place) return { place, may: false, says: [`It destroys ${placeSaid(place)} on ${daySaid(one.aim.fires)}. Take it to another world, and it leaves ${placeSaid(place)} alone.`] };
    if (no) return it.on ? { place, may: false, says: [no] } : null;
    return it.on ? { place, may: !poor, says: [`Hold the left button to ${price > 0 ? `aim it at ${placeSaid(place)}, ${creditSaid(price)}` : `destroy ${placeSaid(place)}`}`, ...says, ...(poor ? [`You have ${creditSaid(holds)}.`] : [])] } : { place, may: false, says: [`Point its bow at ${it.name || placeSaid(place)} to fire.`] };
  },
  winter: (world, player, one, it, date) => over(it, unshaded(world, it?.place, date), () => [`Hold the left button to freeze ${placeSaid(it.place)}`, "It opens its sails between that world and its star, today, and stays there until you take it away on its card."]),
  comets: (world, player, one, it, date) => over(it, busy(one, it) || untouched(world, "comets", it?.place, date), () => [`Hold the left button to bring comets down on ${placeSaid(it.place)}`, `${ends(world, "comets", date, "Comets fall at once. Then it is full", (day) => `Comets fall until ${day}. By then it is full`)} of water, with air and warmth enough for rain.`, people(world, it.place, date, (said) => `The ${said} here stay, and nothing happens to them.`)]),
  thief: (world, player, one, it, date) => over(it, busy(one, it) || untouched(world, "thief", it?.place, date), () => [`Hold the left button to take the heart out of ${placeSaid(it.place)}`, `${ends(world, "thief", date, "At once it has", (day) => `On ${day} it has`)} as much metal as all your colonies use in ${ruleNumber(world, "n-thief-years").toLocaleString("en-GB")} years. Air, water, warmth and life are gone from here then, and nothing will ever grow.`, people(world, it.place, date, (said) => `The ${said} here stay, under their domes.`)]),
  stone: (world, player, one, it, date) => over(it, busy(one, it) || untouched(world, "stone", it?.place, date), () => {
    const land = regionAt(it); if (!land) return null; const homes = coloniesOf(world, date).filter((each) => each.place === it.place && standsAt(each).land?.id === land.id), lost = homes.reduce((sum, each) => sum + each.people, 0), others = othersOn(world, it.place, date).filter((each) => each.land === land.id);
    return [`Hold the left button to throw it at ${landSaid(land)}`, `${ends(world, "stone", date, "At once it strikes", (day) => `On ${day} it strikes`)} there. ${outSaid(world, "stone")} Nothing is left standing, and you can settle there again. It is used up.`, homes.length > 0 && `You lose ${homes.map(({ name }) => name).join(", ")}. The ${peopleSaid(lost)} there ${allGetOut(world, "stone") ? "move to your nearest world" : "die"}.`, others.length > 0 && `${others.map(({ name }) => name).join(", ")} is gone then.`];
  }),
  legion: (world, player, one, it, date, lands) => {
    if (!it?.place) return null; if (!home(it.place)) return { place: it.place, may: false, says: ["It goes into a war on the Earth. Fly it there."] }; if (!it.on) return { place: it.place, may: false, says: ["Point its bow at the Earth."] };
    const to = nearestLand(lands, it); if (!to) return { place: it.place, may: false, says: ["There is no war on the Earth now that it can fight in."] }; const name = polityDisplayName(to.country) || to.country; if (apart(to, it) > NEAR) return { place: it.place, may: false, says: [`The nearest country at war is ${name}. Fly round the Earth until it is before you.`] };
    return { place: it.place, may: true, says: [`Hold the left button to drop it on ${name}${to.his ? ", at war with you" : ""}`, to.told ? "They fight a movement there, with no country and no army of its own. It ends that war for them the day it lands, and is up again." : `It fights for them there, and counts for ${ruleNumber(world, "n-legion-soldiers").toLocaleString("en-GB")} soldiers, until you call it back up on its card.`, lands.length > 1 && "Point its bow at another country at war to choose that one."].filter(Boolean) };
  },
  flare: (world, player, one, it, date) => atStar(one, it, one.flared === date ? "It has pulled a flare out of this star today." : "", (star) => [`Hold the left button to pull a flare out of ${star}`, weaponNamed("flare").brings]),
  seed: (world, player, one, it) => atStar(one, it, unfolded(world, one.at), (star) => [`Hold the left button to make ${star} a black hole`, `It becomes one today, for good. Its worlds stay, everybody on them lives on, and none of yours there is ever short of power again. ${one.name} is used up.`]),
  dark: (world, player, one, it, date) => ({ place: "", may: false, says: raidsSaid(world, date) }),
};
const over = (it, no, says) => { if (!it?.place) return null; if (no) return it.on ? { place: it.place, may: false, says: [no] } : null; const all = it.on ? says() : null; return all ? { place: it.place, may: true, says: all.filter(Boolean) } : { place: it.place, may: false, says: [`Point its bow at ${it.name || placeSaid(it.place)}.`] }; };
const busy = (one, it) => (!one.work ? "" : one.work.place !== it?.place ? "It is at work on another world." : one.kind === "comets" ? `Comets come down here until ${daySaid(one.work.ends)}.` : one.kind === "thief" ? `It has the heart of ${placeSaid(one.work.place)} on ${daySaid(one.work.ends)}.` : `It strikes ${landSaid(landAt(one.work.place, one.work.land))} on ${daySaid(one.work.ends)}.`);
const ends = (world, kind, date, now, later) => (devModeOn(world) ? now : later(daySaid(endsOn(world, kind, date))));
const people = (world, place, date, says) => { const all = coloniesOf(world, date).filter((one) => one.place === place).reduce((sum, one) => sum + one.people, 0); return all > 0 && says(peopleSaid(all)); };
const atStar = (one, it, no, says) => { if (!it?.star || one.leg) return null; const star = starSaid(one.at); return !it.on ? { place: "", may: false, says: [no || `Point its bow at ${star}.`], ...(no ? {} : { star }) } : { place: "", may: !no, says: no ? [no] : says(star) }; };

/** { place, may: whether holding the button does it, says: line by line }, or null where there is nothing to say. */
export const bridgeSaid = (world, player, id, it, { date }, lands = []) => { const one = named(world, id); return one ? does[one.kind]?.(world, player, one, it, date, lands) || null : null; };
/** The order itself: { world } or { world, problem }, as weapons.js has it. */
export const bridgeOrder = (world, player, id, it, when, lands = []) => {
  const kind = named(world, id)?.kind;
  if (kind === "sunderer") return withAim(world, player, id, it.place, when); if (kind === "winter") return withVeil(world, id, it.place, when); if (kind === "comets" || kind === "thief") return withWork(world, id, it.place, when); if (kind === "stone") return withWork(world, id, it.place, when, regionAt(it)?.id);
  if (kind === "legion") return withDrop(world, id, nearestLand(lands, it)?.country, when); if (kind === "flare") return withFlare(world, player, id, when); if (kind === "seed") return withFold(world, id, when); return { world, problem: "It has nothing to do there." };
};
