/*! Open Historia — what each map of the Earth does for space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The three maps of the Earth each have one use in space ("Space design", The Earth): Political gives him backers, the Atlas ground for his port, the Net
// what other countries know. Here is the one next thing to do on each for it, or what he has of it: a line over that map from the first day
// (Game/PoliticalMap/ForSpace.jsx), and the same words among what he needs next in space (nextUp.js), so that the two never differ.
//
//   { done, words, go }     go    { map, country }, { map, port: true }, { map, at: { lng, lat } } or { place }: Game/Space/earthMaps.js takes him there
//
// `near()`: backersAmong, worked out once by whoever asks. Read off the sums that make it so; nothing is kept, and nothing is told to the AI. Pure.
import { withThe } from "../../withThe.js";
import { armyOf } from "../../warForces.js";
import { fromDesigns } from "../../net/military.js";
import { GUARDED } from "../../net/numbers.js";
import { seesFromAbove } from "../../net/program.js";
import { putTo } from "../../net/running.js";
import { countriesFromSpace, freightersLanding, fromSpaceSaid } from "./aloft.js";
import { BACKS_AT } from "./backers.js";
import { portOf } from "./port.js";
import { portSaid, priceOfPort } from "./portBuilt.js";
import { holdsOf, price } from "./priced.js";
import { theCountry } from "./programmes.js";

const percent = (times) => Math.round((times - 1) * 100), many = (count, one) => `${count.toLocaleString("en-GB")} ${one}${count === 1 ? "" : "s"}`;
const POLITICAL = ({ world, date, near, home }) => {
  const all = near(), asks = all.find((one) => one.may && !one.back), back = all.filter((one) => one.back && !one.back.off), next = all.find((one) => !one.back);
  if (asks) return { done: false, words: `${theCountry(asks.country)} would back you if you ask: its people settle your colonies, or its factories make what you build cheaper.`, go: { map: "political", country: asks.country } };
  // (And what he gives back: whom his power, metal and medicine reach.)
  const lifted = back.length ? countriesFromSpace(world, date).filter((one) => fromSpaceSaid(world, one, date)).length : 0, given = lifted ? ` What you send down from space helps ${lifted === 1 ? "one country" : `${lifted} countries`}.` : "";
  if (back.length) return { done: true, words: `${back.length === 1 ? `${theCountry(back[0].country)} backs you.` : `${back.length} countries back you.`}${given}`, go: { map: "political", country: back[0].country } };
  return { done: false, words: `Countries send you people or factories once you are an Insider there, with a grip of ${BACKS_AT}: firms of yours, your own people in its government and what it needs of you all count.${next ? ` You are nearest to it in ${withThe(next.country)}, with ${next.say}.` : ""}`, go: { map: "political", country: next?.country || home } };
};
const ATLAS = ({ world, player }) => {
  const port = portOf(world), lands = port ? freightersLanding(world) : 0;
  if (!port) return { done: false, words: `Choose where your Freighters will land goods from space: the country your port is in comes to need you. ${price(holdsOf(world, player), priceOfPort())}`, go: { map: "atlas", port: true } };
  return { done: true, words: `${lands ? `${many(lands, "Freighter")} land${lands === 1 ? "s" : ""}` : "Freighters that trade with the Earth will land"} at your port, ${portSaid(world)}.`, go: { map: "atlas", at: { lng: port.lng, lat: port.lat } } };
};
// (Whose designs do most for him: the best army's, of those that are guarded for what they know.)
const NET = ({ world }) => {
  const has = putTo(world, "military", "siphon");
  if (has.length) return { done: true, words: `Stolen designs make your research ${percent(fromDesigns(world))}% faster.`, go: { map: "net", country: has[0] } };
  const best = Object.keys(GUARDED).map((country) => ({ country, quality: armyOf(world, country).quality })).sort((a, b) => b.quality - a.quality)[0]?.country;
  if (!seesFromAbove(world)) return { done: false, words: "Put a satellite up, and every break-in here takes half the days.", go: { place: "orbit" } };
  return { done: false, words: `Break into the military of ${withThe(best)} and set it to siphon: its designs make your research ${percent(fromDesigns(world, [best]))}% faster.`, go: { map: "net", country: best } };
};
export const FOR_EARTH = Object.freeze({ political: POLITICAL, atlas: ATLAS, net: NET });
