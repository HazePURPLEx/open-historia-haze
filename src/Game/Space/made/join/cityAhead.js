/*! Open Historia — made worlds in the game: a city is made while he still flies round its world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Made only once the clouds had closed, it kept him in them for half a minute. So it is begun as soon as he has flown there for a moment: on a canvas nobody sees, the whole of it, people and pictures in the graphics card too, one short piece with each picture of his flight
// (runtime/quiet.js). Once the clouds have closed it goes on as fast as it can, and CityWalk.jsx takes it over as it is, finished or not. If he flies on instead, all of it is let go of.
import { early, inBreaths, letsGoOf, quietly } from "../../../../runtime/quiet.js";
import { flownShip } from "../../../../runtime/space/age/pilot.js";
import { MAKER_BASE } from "../../../GameUI/makerReady.js";
import { readyHands } from "../../arms/hands.js";
import { craftFor } from "../../fly/craft.js";
import { lawsFor, walkFor } from "../doings/walkFor.js";
import { fetchPlace } from "../planet/list.js";
import { earlyIn } from "../scene.js";
import { cityOptions } from "./cityOptions.js";
import { footRules } from "../../../../runtime/space/age/footPowers.js";
import { castAhead } from "./peopleIn.js";

let held = null;
const shown = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 1.5)];
// (What of his save it is made by: if any of that is another by the time he comes down, it is made anew.)
const madeBy = (city, { world, when }) => JSON.stringify([lawsFor(city, { world, when }), footRules(world), flownShip(world)?.kind, world?.hisSpace?.age?.design || null]);

/** `under`: cities.js's; `now()`: { world, when } as his game has them. Asked for again it does nothing. Settles once it is done, and never fails. */
export const cityAhead = (under, now) => {
  if (held) return held.over; const mine = held = { gone: false, walk: null, tell: () => {}, canvas: document.createElement("canvas"), loud: quietly() };
  mine.over = (async () => {
    await castAhead(MAKER_BASE).catch(() => {}); const { city: key, options } = await cityOptions(under), { default: city } = await fetchPlace(key); if (mine.gone) return;
    await inBreaths(readyHands()); for (const [name, work] of earlyIn(city.say)) { if (mine.gone) return; await early(name, work); } if (mine.gone) return;
    const { world, when } = now(); if (!flownShip(world)) return; mine.city = city; mine.by = madeBy(city, { world, when }); const [w, h, ratio] = shown();
    mine.canvas.width = Math.round(w * ratio); mine.canvas.height = Math.round(h * ratio); mine.walk = walkFor({ canvas: mine.canvas, city, options: options(key), laws: lawsFor(city, { world, when }), heard: (...what) => mine.heard?.(...what), kept: () => {}, /* (Which powers he has is asked of whoever shows it, for they can change.) */ powers: { has: (does) => Boolean(mine.has?.(does)), rules: footRules(world) }, comes: craftFor(world) }); mine.walk.size(w, h, ratio);
    mine.ready = mine.walk.ready((at) => mine.tell(at)); await mine.ready;
  })().catch((error) => { console.warn("[city] made ahead", error); if (held === mine) leavesCity(); });
  return mine.over;
};
/** The clouds have closed: nobody sees any more that it is being made. */
export const hurriesCity = () => held?.loud();
/** He flew on: all of it is let go of. */
export const leavesCity = () => { const mine = held; held = null; letsGoOf(); if (!mine) return; mine.gone = true; mine.loud(); mine.walk?.dispose(); };
/** For whoever shows it: { walk, canvas, ready(tell), hears(heard, has) }, or null where there is none for him as he is now. It is theirs from then on. */
export const takesCity = (city, { comes, world, when }) => {
  const mine = held; if (!mine) return null; /* (He went down at once: what lies ready of it is taken by whoever makes it now.) */ if (!mine.walk) { held = null; mine.gone = true; mine.loud(); return null; } if (!comes || mine.city !== city || mine.by !== madeBy(city, { world, when })) { leavesCity(); return null; }
  held = null; mine.loud(); letsGoOf(); return { walk: mine.walk, canvas: mine.canvas, hears(heard, has) { mine.heard = heard; mine.has = has; }, ready(tell) { mine.tell = tell; return mine.ready; } };
};
