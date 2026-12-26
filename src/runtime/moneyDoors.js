/*! Open Historia — what his women in money, business and crime do for him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Three doors of the Architect's web (docs/integration/the-architect/plan.md, part 4), each asked by the sum it moves:
//
//             money                               business                        crime
//   local     a mortgage there costs a tenth      his firms there sell 10% more   a borough there 10% cheaper, its dealers sell 10% more
//             less in interest
//   regional  investors pay 10% more              20%                             20%
//   national  30%                                 30%                             30%, and the black market is 30% cheaper there
//   world     10% more again, in every country    his firms abroad 20% more       the same anywhere
//
// A second woman there makes it half as strong again. On top of his own stats, and said to nobody. Pure.
import { placeNamed } from "./regions/provinces.js";
import { doorAt, LOCAL, NATIONAL, openerOf, WORLD } from "./theWeb.js";
import { areaById } from "./turf/areas.js";
import { countryNow, homeNow } from "./countryNow.js";
import { atDoor, homeSpot, placeSaid } from "./webPlaces.js";

const INTEREST_LESS = 0.1;
const INVEST = Object.freeze([0, 0, 0.1, 0.3, 0.4]);
const SELLS = Object.freeze([0, 0.1, 0.2, 0.3, 0.3]), SELLS_ABROAD = 0.2; // (what one at the level of the world adds in a country that isn't his)
const STREETS = Object.freeze([0, 0.1, 0.2, 0.3, 0.3]), BLACK_MARKET = 0.3;
const clean = (value) => String(value ?? "").trim();

const at = (world, door, spot) => (atDoor(world, door).length ? doorAt(world, door, spot) : { level: 0, strength: 0, women: [] });
// Where a business is: where it was opened abroad, or at home with him.
export const firmSpot = (world, venture) => { const country = clean(venture?.country) && (countryNow(world, clean(venture.country)) || clean(venture.country)); return country ? { country, province: placeNamed(clean(venture.place), clean(venture.country))?.id || "" } : homeSpot(world); };

// --- Money ---------------------------------------------------------------------------------------------------------------------
// The part of its interest a mortgage is charged: where the property is, by its record or the town it was put near, or with him.
export const interestBy = (world, item) => { const { level, strength } = at(world, "money", (!item?.home && (placeSaid(world, item?.location) || placeSaid(world, item?.near))) || homeSpot(world)); return level >= LOCAL ? 1 - INTEREST_LESS * strength : 1; };
// How many times over investors pay, for a business where it is.
export const investorsBy = (world, venture = null) => { const { level, strength } = at(world, "money", firmSpot(world, venture)); return 1 + INVEST[level] * strength; };

// --- Business ------------------------------------------------------------------------------------------------------------------
// { "<venture id>": how many times over it sells }, those that sell more alone.
export const sellsMore = (world, ventures) => {
  if (!atDoor(world, "business").length) return {};
  const home = homeNow(world);
  return Object.fromEntries((Array.isArray(ventures) ? ventures : []).flatMap((venture) => {
    const spot = firmSpot(world, venture), { strength, women } = at(world, "business", spot), best = Math.max(0, ...women.map((id) => { const { level } = openerOf(world, id); return level === WORLD && spot.country !== home ? SELLS_ABROAD : SELLS[level]; }));
    return best ? [[venture.id, 1 + best * strength]] : [];
  }));
};

// --- Crime ---------------------------------------------------------------------------------------------------------------------
const inBorough = (world, area) => { const { city, id } = areaById(area) || {}; if (!city) return 0; const { level, strength } = at(world, "crime", { country: city.country, province: city.province, area: id }); return STREETS[level] * strength; };
// The part of its price a borough costs him, and how many times over a dealer there sells.
export const boroughPrice = (world, area) => 1 - inBorough(world, area);
export const dealersBy = (world, area) => 1 + inBorough(world, area);
// The part of its prices the black market asks, where he is.
export const blackMarketBy = (world) => { const country = countryNow(world, clean(world?.person?.at)) || homeNow(world), { level, strength } = at(world, "crime", { country }); return level >= NATIONAL ? 1 - BLACK_MARKET * strength : 1; };
