/*! Open Historia — his fleets over the countries, on the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A fleet told to fight for a country, guard it or stand over it is seen above it, its ships in formation with their shadow on the ground. Its name over
// it is a button to its card. The ships are the same pictures as on the planets (ships/pictures.js); this holds a canvas over the map, moved with it.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { polityDisplayName } from "../../runtime/polityNames.js";
import { fleetAt, fleetsOf, orderSaid } from "../../runtime/space/age/fleets.js";
import { openSpace } from "./openSpace.js";
import { drawFleet, inkOf } from "./ships/drawFleet.js";
import { fewOf, inFormation, seatOn } from "./ships/formation.js";

const STEP_MS = 90, UP = 50, WAY = 14, FAR = 30, TOP = { flagship: 1, cruiser: 7, scout: 2, ark: 1, builder: 1, freighter: 2 }, NOBODY = [];
const fold = (text) => String(text || "").trim().toLowerCase();
const shorter = (ships) => Object.fromEntries(Object.entries(ships).map(([kind, many]) => [kind, Math.min(TOP[kind] || 0, many)]));

// Each fleet that is over a country, with the country's middle and its main land, in the map's own km: [{ id, name, colour, few, all, spot, box, nth }].
export const fleetsAbove = (world, date, model) => {
  const many = new Map();
  return fleetsOf(world).flatMap((one) => {
    const over = fleetAt(world, one.id, date)?.over, country = over && model.countries.find(({ name }) => fold(name) === fold(over) || fold(polityDisplayName(name)) === fold(over));
    if (!country) return [];
    const nth = many.get(country.name) || 0; many.set(country.name, nth + 1);
    return [{ id: one.id, name: one.name, colour: one.colour, does: orderSaid(world, one.order), few: fewOf(one.ships), all: inFormation(shorter(one.ships)), spot: country.shape.name, box: country.main, nth }];
  });
};
// Where one is on the screen and how long a Cruiser is there: one small ship for all of them over a small country or the whole world, and never so big that they hide the land.
export const placeAbove = (one, see) => {
  const w = (one.box[2] - one.box[0]) * see.k, h = (one.box[3] - one.box[1]) * see.k, long = Math.max(FAR, Math.min(72, w * 0.11, h * 0.15));
  return { long, x: see.width / 2 + (one.spot[0] - see.x) * see.k + (one.nth % 2 ? -1 : 1) * Math.ceil(one.nth / 2) * long * 1.4, y: see.height / 2 + (one.spot[1] - see.y) * see.k - long * 0.75 - 14 - one.nth * long * 0.9 };
};

// `view()`: the map's own, { x, y, k, width, height, ratio }. `shown`: whether the map is as he plays on it, and not a film or another layer.
export function FleetsOver({ world, date, model, view, shown }) {
  const canvas = useRef(null), names = useRef(new Map()), [ships, setShips] = useState(null);
  const above = useMemo(() => (shown && world && date ? fleetsAbove(world, date, model) : NOBODY), [shown, world, date, model]), any = above.length > 0;
  useEffect(() => { if (!any) return undefined; let gone = false; void import("./ships/pictures.js").then((all) => all.shipPictures()).then((maker) => { if (!gone) setShips(maker); }); return () => { gone = true; }; }, [any]);
  useEffect(() => {
    if (!any) return undefined;
    const own = canvas.current, g = own.getContext("2d");
    let next = 0, last = "", drawn = -Infinity;
    const draw = (now) => {
      next = requestAnimationFrame(draw);
      const see = view();
      if (!see || document.hidden) return;
      // (With the map at once when he moves it, and otherwise slowly: a drift needs no more.)
      const still = reduceMotionEnabled(), at = [see.x, see.y, see.k, see.width, see.height, see.ratio].join();
      if (at === last && (still || now - drawn < STEP_MS)) return;
      last = at; drawn = now;
      const wide = Math.round(see.width * see.ratio), high = Math.round(see.height * see.ratio);
      if (own.width !== wide || own.height !== high) { own.width = wide; own.height = high; }
      g.setTransform(see.ratio, 0, 0, see.ratio, 0, 0); g.clearRect(0, 0, see.width, see.height);
      for (const one of above) {
        const { x, y, long } = placeAbove(one, see), name = names.current.get(one.id), off = x < -long * 4 || y < -long * 4 || x > see.width + long * 4 || y > see.height + long * 4, seats = long <= FAR ? one.few.slice(0, 1) : one.all;
        if (name) name.hidden = off;
        if (off) continue;
        g.fillStyle = "rgba(8,12,16,.3)";
        if (ships) for (const seat of seats) { const spot = seatOn(seat, WAY, UP), size = ships.sizeOf(seat.kind) * long; g.beginPath(); g.ellipse(x + spot.x * long + long * 0.1, y + spot.y * long + long * 0.42, size * 0.42, size * 0.09, -WAY * Math.PI / 360, 0, Math.PI * 2); g.fill(); }
        const box = drawFleet(g, ships, seats, { x, y, way: WAY, up: UP, long, burn: 0.34, seconds: still ? null : now / 1000, ratio: see.ratio });
        if (!box) { g.fillStyle = `rgb(${inkOf(one.colour)})`; g.beginPath(); g.arc(x, y, 3.5, 0, Math.PI * 2); g.fill(); }
        if (name) name.style.transform = `translate(${Math.round(x + long * 0.3)}px, ${Math.round(y - long * 0.45 - 6)}px) translate(-50%, -100%)`;
      }
    };
    next = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(next);
  }, [any, above, ships, view]);
  if (!any) return null;
  return <>
    <canvas ref={canvas} className="oh-flat-sky" aria-hidden="true" />
    {above.map((one) => <button key={one.id} type="button" className="oh-flat-fleet" ref={(node) => { if (node) names.current.set(one.id, node); else names.current.delete(one.id); }} style={{ color: `rgb(${inkOf(one.colour)})` }} title={one.does} onClick={() => openSpace({ craft: one.id })}><span data-no-translate="">{one.name}</span></button>)}
  </>;
}
