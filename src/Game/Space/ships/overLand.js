/*! Open Historia — his fleets that are over a country, and those drawn on the 3D globe © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Political map (FleetsOver.jsx) and the globe (Map/SpaceLayer.jsx) both ask here which they are. On the globe they are the same ship pictures, small,
// on the canvas the satellites are on. Pure but for the canvas it is given.
import { polityDisplayName } from "../../../runtime/polityNames.js";
import { fleetAt, fleetsOf } from "../../../runtime/space/age/fleets.js";
import { doingSaid } from "../spaceView.js";
import { drawFleet, inkOf } from "./drawFleet.js";
import { fewOf, inFormation } from "./formation.js";

const TOP = { flagship: 1, cruiser: 7, scout: 2, ark: 1, builder: 1, freighter: 2 };
const fold = (text) => String(text || "").trim().toLowerCase();
const shorter = (ships) => Object.fromEntries(Object.entries(ships).map(([kind, many]) => [kind, Math.min(TOP[kind] || 0, many)]));

// Each fleet that is over a country, with the country's middle and its main land, as `model` has them: [{ id, name, colour, few, all, spot, box, nth }].
export const fleetsAbove = (world, date, model) => {
  const many = new Map();
  return fleetsOf(world).flatMap((one) => {
    const over = fleetAt(world, one.id, date)?.over, country = over && model.countries.find(({ name }) => fold(name) === fold(over) || fold(polityDisplayName(name)) === fold(over));
    if (!country) return [];
    const nth = many.get(country.name) || 0; many.set(country.name, nth + 1);
    return [{ id: one.id, name: one.name, colour: one.colour, does: doingSaid(world, one, date), few: fewOf(one.ships), all: inFormation(shorter(one.ships)), spot: country.shape.name, box: country.main, nth }];
  });
};
// The same for the globe, whose countries are where it writes their names (runtime/placeSearch.js: [{ owner, lng, lat }]). `spot` is [lng, lat].
export const fleetsOnGlobe = (world, date, places) => fleetsAbove(world, date, { countries: places.map(({ owner, lng, lat }) => ({ name: owner, shape: { name: [lng, lat] }, main: null })) });

const WAY = 14, UP = 50, LEAST = 22, MOST = 36, A_FEW = 27, DEGREES = 1.5;
// `at(lng, lat)`: where that is on the screen, { x, y }, or null round the back. `seconds`: null where nothing may move. Gives what can be pressed, as spaceScene.js does: [{ x, y, r, fleet }].
export const drawOnGlobe = (g, fleets, { at, ships = null, seconds = null, ratio = 1, design = null }) => fleets.flatMap((one) => {
  const [lng, lat] = one.spot, here = at(lng, lat), beside = here && (at(lng, lat + 1) || at(lng, lat - 1));
  if (!beside) return [];
  const long = Math.max(LEAST, Math.min(MOST, Math.hypot(beside.x - here.x, beside.y - here.y) * DEGREES)), x = here.x + (one.nth % 2 ? -1 : 1) * Math.ceil(one.nth / 2) * long * 1.6, y = here.y - long * 0.9 - one.nth * long * 0.9;
  const box = drawFleet(g, ships, long < A_FEW ? one.few.slice(0, 1) : one.all, { x, y, way: WAY, up: UP, long, burn: 0.34, seconds, ratio, design });
  if (!box) { g.fillStyle = `rgb(${inkOf(one.colour)})`; g.beginPath(); g.arc(x, y, 3.5, 0, Math.PI * 2); g.fill(); }
  g.font = "600 12px Figtree, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 3; g.lineJoin = "round"; g.strokeStyle = "rgba(5, 8, 12, .85)"; g.fillStyle = `rgb(${inkOf(one.colour)})`;
  const top = (box ? box[1] : y - 4) - 11; g.strokeText(one.name, x, top); g.fillText(one.name, x, top); g.textAlign = "start";
  return [{ x, y, r: Math.max(16, long * 0.75), fleet: one.id }];
});
