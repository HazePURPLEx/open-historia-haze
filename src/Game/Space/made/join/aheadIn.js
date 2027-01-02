/*! Open Historia — made worlds in the game: the people of a city are opened while he is still flying © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Their bodies, skins, heads and clothes take some ten seconds to open, one after the other, and all of that is done beside the page (SceneMaker/js/people/opening.js): so it is asked for as soon as he flies near them, and lies ready when the city is made.
// Nobody is made of it yet, and nothing goes to the graphics card.
import { MAKER_BASE } from "../../../GameUI/makerReady.js";
import { whoIn } from "../crowd/pack.js";
import { NEAR } from "../doings/liss/city.js";
import { fetchPlace } from "../planet/list.js";
import { castAhead, letsGo, looksBy } from "./peopleIn.js";

let going = null;
/** Who of a city stands there as one of the game's whole models from the start: those who keep its shops, and the looks kept for whoever is close to him (crowd/near.js). */
export const wholeOnes = async (city, people, file) => [...(city.keepers || []).map(({ row }) => row), ...(await whoIn(file)).map(people.body).filter(Boolean).slice(0, NEAR)];
/** `under`: cities.js's; `base`: where the game's files lie; `assets`: where the people's do. Asked for again it does nothing. Settles once all of it is open, and never fails: what didn't come is opened with the city. */
export const peopleAhead = (under, { base = import.meta.env?.BASE_URL || "/", assets = MAKER_BASE } = {}) => (going ||= (async () => {
  const mine = { left: false }; left = () => { mine.left = true; };
  const [{ city: key, dressed }, { default: people }] = await Promise.all([under.load(), import("../crowd/peoples/liss.js")]), [{ default: city }, wears, file, cast] = await Promise.all([fetchPlace(key), dressed(), fetch(`${base}space-age/made/${people.pack}`).then((got) => got.arrayBuffer()), castAhead(assets)]), looks = looksBy(wears, base);
  for (const row of await wholeOnes(city, people, file)) { if (mine.left) return; const as = await looks(row); if (as?.look) await cast.ahead(row.drawn, as); }
})().catch((error) => { console.warn("[city] opened ahead", error); }));
let left = () => {};
/** He flew on: all of it is let go of, unless a city has taken it by now. */
export const leavesPeople = () => { left(); going = null; letsGo(); };
