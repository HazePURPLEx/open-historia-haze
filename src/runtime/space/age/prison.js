/*! Open Historia — prison: what puts him there, his things in their store, and the way out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Whoever is caught in a city of another people after killing somebody goes to a prison of theirs, for years (crimes.js withCrime, "city-sentence"). The years go by as the calendar does and never by themselves: he waits for as
// long as he chooses to. Or he gets out. Then the days he hadn't served stay in the record, and a price stands on his head that never runs out and that nobody takes money for (wanted.js `stays`).
// Caught again, for whatever it is, he goes on with what he had left, and what he did meanwhile comes on top. The way he got out by has more guards for a while.
// The place itself: Game/Space/made/prison. Every number is on the Rules & AI page (rules/numbers.js CITY_LAW, "city-…"). Nothing is told to the AI. Pure.
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { PER_CREDIT } from "../coins.js";
import { fledFrom, heldOn } from "./held.js";
import { himOn, withHisStay } from "./him.js";
import { withOther } from "./others.js";
import { partyRef } from "./parties.js";
import { told, withAge } from "./record.js";
import { withoutPrice, withPriceSet } from "./wanted.js";

const YEAR = 365.25, LAST = 3650000, n = (world, id) => ruleNumber(world, `city-${id}`), many = (count, one, more) => `${count.toLocaleString("en")} ${count === 1 ? one : more}`;
/** How long that is, in words: years, or months and days where it is less. */
export const longSaid = (days) => (days >= 700 ? many(Math.round(days / YEAR), "year", "years") : days >= 60 ? many(Math.round(days / 30.44), "month", "months") : many(Math.max(1, Math.round(days)), "day", "days"));
/** He goes in, or back in: `years` for what he did now, `arms`: what they took from him (belongings). { world, days: how many he has before him, more: how many of them were left from before }. */
export const withPrison = (world, people, { years = 0, killed = 0, arms = [] }, { date }) => {
  const fled = fledFrom(world, people), more = fled?.left || 0, days = Math.min(LAST, Math.round(years * YEAR) + more); if (!days) return { world, days: 0, more: 0 };
  const stays = himOn(world, date)?.back && himOn(world, date).state !== "coming" ? withHisStay(world, { stay: "open" }, { date }).world : world; /* (He won't be home on the day he had meant to be.) */
  const next = withOther(stays, people, () => ({ prison: { on: date, till: addGameDays(date, days), killed: killed + (fled?.killed || 0), ...(arms.length ? { arms } : {}), ...(fled ? { ways: fled.ways } : {}) } }));
  return { world: withoutPrice(next, partyRef("other", people)), days, more };
};
/** What they took from him, out of their store and back in his hands. */
export const withArmsBack = (world, date) => {
  const held = heldOn(world, date); if (!held?.arms.length) return { world, got: [] };
  const back = withOther(world, held.people, ({ prison }) => { const { arms: _arms, ...rest } = prison; return { prison: rest }; }), has = Array.isArray(back?.character?.possessions) ? back.character.possessions : [];
  return { world: { ...back, character: { ...back.character, possessions: [...has, ...held.arms] } }, got: held.arms.map(({ name }) => name) };
};
/** He is out, without leave. `way`: how. What lies in their store stays there. { world, says }. */
export const withEscape = (world, { way = "quiet" } = {}, { date }) => {
  const held = heldOn(world, date); if (!held) return { world, says: [] };
  let next = withOther(world, held.people, () => ({ prison: { out: date, left: held.days, killed: held.killed, ways: { ...held.ways, [way]: date } } })); const sum = Math.round(n(world, "escaped") * PER_CREDIT), says = ["You are out of prison, and they know it"];
  if (sum > 0) { const set = withPriceSet(next, partyRef("other", held.people), "escaped", date, { sum, wide: true, stays: true }); next = set.world; if (set.row) says.push(set.row.says); }
  return { world: withAge(next, (age) => told(age, { on: date, what: "crime", id: held.people, says: `You escaped from prison, with ${longSaid(held.days)} still to serve` })), says };
};
/** He was caught on his way out: that way is watched for a while. */
export const withTried = (world, way, { date }) => { const held = heldOn(world, date); return held ? withOther(world, held.people, ({ prison }) => ({ prison: { ...prison, ways: { ...held.ways, [way]: date } } })) : world; };
/** How many times as many guards stand on a way as usual. */
export const guardsOn = (world, way, date) => { const last = heldOn(world, date)?.ways[way], days = n(world, "watched-days"); return last && ruleHolds(world, "city-watched-days") && diffGameDays(last, date) < days ? Math.max(1, n(world, "watched")) : 1; };
/** His years are over on that day or before: they give him back what they took and open the door. Nobody looks for him. { world, free: whether it was so }. */
export const withYearsServed = (world, people, { date }) => {
  const row = world?.hisSpace?.age?.others?.[people]?.prison; if (!row || row.out || row.till > date) return { world, free: false };
  const has = Array.isArray(world?.character?.possessions) ? world.character.possessions : [], next = withOther(world, people, () => ({ prison: null }));
  return { world: withAge(row.arms?.length ? { ...next, character: { ...next.character, possessions: [...has, ...row.arms] } } : next, (age) => told(age, { on: date, what: "crime", id: people, says: "Your years in prison are over" })), free: true };
};
/** The numbers the prison itself goes by (Game/Space/made/prison), as they are in this game. */
export const prisonRules = (world) => Object.freeze({ sees: n(world, "cell-sees"), hears: n(world, "cell-hears"), every: Math.max(20, n(world, "change-every")), away: Math.max(0, n(world, "change-away")), guards: Math.round(n(world, "cell-guards")) });
