/*! Open Historia — made worlds: a walk in a city for him as he is just now © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What CityWalk.jsx and whoever makes the city while he still flies (join/cityAhead.js) have to do in the same way: the law of the place, his weapons, and the walk itself.
import { armsSoldBy } from "../../../../runtime/space/age/cityGoods.js";
import { armsWithHim } from "../../../../runtime/carriedArms.js";
import { normalizeCharacter } from "../../../../runtime/character.js";
import { cityRules } from "../../../../runtime/space/age/crimes.js";
import { guardsOn, prisonRules } from "../../../../runtime/space/age/prison.js";
import { createLaw } from "../law/law.js";
import { inHand } from "../law/inHand.js";
import { createKeep } from "../prison/createKeep.js";
import { createCityWalk } from "./cityWalk.js";

/** What they go by there, as his save has it: the weapons he may hold and the rules, or those of the prison; or null. */
export const lawsFor = (city, { world, when }) => (city.law ? { rules: cityRules(world, city.law.people), arms: [...armsWithHim(normalizeCharacter(world?.character)).map(inHand), ...armsSoldBy(city.law.people).map(({ kind, look }) => ({ arm: kind, look }))] } : city.keep ? { rules: prisonRules(world), times: guardsOn(world, "quiet", when.date) } : null);
/** `heard`, `kept`: what law/law.js and prison/keep.js tell; `powers`: { has, rules }, powers/walkPowers.js's; the rest as doings/cityWalk.js has it. */
export const walkFor = ({ canvas, city, options, laws, heard, kept, powers = null, sails = false, comes = null }) => createCityWalk({ canvas, city, calm: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches, ...(city.law ? { law: (parts) => createLaw({ ...parts, ...laws, high: city.law.high, dress: city.law.dress, tell: heard }) } : city.keep ? { law: (parts) => createKeep({ ...parts, ...laws, keep: city.keep, tell: kept }) } : {}), powers, ...options, sails, comes });
