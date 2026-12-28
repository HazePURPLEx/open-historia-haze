/*! Open Historia — what has to be done out there before a great find can begin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's yes of 28 December 2026: the first years are quick, and after them each great find takes something his people have done among the stars, so
// that reaching one is earned (docs/integration/space-age/next/slower-climb.md). Each says what it takes and how far he is (Game/Space/ResearchPage.jsx),
// and every number is on the Rules & AI page (runtime/rules/numbers.js SPACE_CLIMB): deleted there, it takes nothing. What is found or begun already stays
// so. Nothing of it is told to the AI. Pure.
import { ruleNumber } from "../../rules/numbers.js";
import { barsOf, stageOfWorld } from "./green.js";
import { ageOf } from "./record.js";
import { coloniesOf } from "./standing.js";
import { starOf } from "./stars.js";

const count = (value) => Number(value).toLocaleString("en-GB"), MILLION = 1e6;
/** How many stars but the Sun people of his live round. */
export const starsLived = (world, date) => new Set(coloniesOf(world, date).filter((one) => one.people > 0).map((one) => starOf(one.place)).filter((star) => star && star !== "sun")).size;
const peopled = (world, date) => { const all = new Map(); for (const { place, people } of coloniesOf(world, date)) all.set(place, (all.get(place) || 0) + people); return [...all.values()]; };
const most = (rows) => rows.reduce((best, one) => Math.max(best, one), 0);
const madeGreen = (world, date) => Object.keys(ageOf(world).worlds).filter((place) => ["green", "earth"].includes(stageOfWorld(barsOf(world, place, date)).key)).length;

// Each kind: how far he is, and how it is said.
const stars = (id) => ({ id, has: starsLived, says: (n) => `people at ${count(n)} other star${n === 1 ? "" : "s"}` });
const green = (id) => ({ id, has: madeGreen, says: (n) => `${count(n)} world${n === 1 ? "" : "s"} you have made green` });
const regions = (id) => ({ id, has: (world) => Object.keys(ageOf(world).regions).length, says: (n) => `${count(n)} region${n === 1 ? "" : "s"} of the galaxy` });
const world = (id) => ({ id, times: MILLION, has: (all, date) => Math.floor(most(peopled(all, date))), says: (n) => `a world with ${count(n)} people` });
const DEEDS = Object.freeze({
  "Antimatter Engine": { id: "c-antimatter", has: (all, date) => { const each = ruleNumber(all, "c-antimatter-people"); return peopled(all, date).filter((people) => people > 0 && people >= each).length; }, says: (n, all) => { const each = ruleNumber(all, "c-antimatter-people"); return `${count(n)} world${n === 1 ? "" : "s"} with ${each > 1 ? `${count(each)} people${n === 1 ? "" : " each"}` : "people of yours"}`; } },
  "Warp One": { id: "c-warp1", has: (all, date) => Math.floor(most(coloniesOf(all, date).map((one) => one.people))), says: (n) => `a city of ${count(n)} people in space` },
  "Warp Two": stars("c-warp2"), "First Wormhole": stars("c-wormhole"), "Warp Three": stars("c-warp3"), "The Far Door": stars("c-far"),
  "Second Earths": green("c-second"), Worldmaker: green("c-worldmaker"),
  "City Seeds": world("c-seeds"), Worldships: world("c-worldships"),
  "Star Gates": regions("c-gates"), "Seed Ships": regions("c-seedships"), "A Thousand Doors": regions("c-thousand"),
});
export const DEED_TECHS = Object.freeze(Object.keys(DEEDS));

/** What a find still takes before it can begin, on a day: { says, has, need }, or null where nothing is lacking. */
export const deedLacking = (all, name, date = ageOf(all).on) => {
  const deed = Object.hasOwn(DEEDS, name) ? DEEDS[name] : null, need = deed ? ruleNumber(all, deed.id) * (deed.times || 1) : 0; if (!(need > 0)) return null;
  const has = deed.has(all, date); return has >= need ? null : { says: deed.says(need, all), has, need };
};
export const deedSaid = ({ says, has }) => `${says} first. You have ${has ? count(has) : "none"} so far.`;

/** At how many stars but the Sun his people have to live before his first region of the galaxy begins. */
export const firstRegionAt = (all) => Math.max(1, Math.ceil(ruleNumber(all, "c-region")));
