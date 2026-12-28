/*! Open Historia — "Go there" on the cards of the Earth's maps © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What a province's card and a plot's hand to Getting/GetOnEarth.jsx: the towns there, and how far each is from where he pressed. Everything is measured on the map as drawn.
import React from "react";
import { playerIsPerson } from "../../runtime/groups.js";
import { provinceView } from "../../runtime/regions/view.js";
import { GetOnEarth } from "../Getting/GetOnEarth.jsx";
import { placeOf } from "./geometry.js";
import { plotName } from "./plots/PlotCard.jsx";

const farFrom = (city, at) => { const [x, y] = placeOf(city.lng, city.lat); return Math.hypot(x - at.x, y - at.y); };
const nearestTo = (cities, at) => (at && cities.length ? cities.reduce((a, b) => (farFrom(b, at) < farFrom(a, at) ? b : a)).name : "");
/** `view`: provinceView's; `by`: where he pressed; `him`: where he is on the map, or null, and `within`: whether that is in this province. */
export function GetHere({ view, plot = null, by = null, him = null, within = false, world, date, player, round }) {
  if (!playerIsPerson(world, player)) return null;
  const cities = (view.cities || []).filter(({ lng, lat }) => Number.isFinite(lng) && Number.isFinite(lat)), shared = { world, date, player, round };
  if (plot) { const at = { x: (plot.box[0] + plot.box[2]) / 2, y: (plot.box[1] + plot.box[3]) / 2 }, town = nearestTo(cities, at) || view.name, name = plotName(plot, view.name); return <GetOnEarth key={plot.id} towns={[{ name: `${name}, ${town}`, far: 0 }]} {...shared} />; }
  const towns = cities.length ? cities.map((one) => ({ name: one.name, far: by ? farFrom(one, by) : -(one.people || 0) })) : [{ name: view.name, far: 0 }];
  return <GetOnEarth towns={towns} inside={view.country || ""} at={within ? nearestTo(cities, him) || view.name : ""} {...shared} />;
}
export const GetToPlot = ({ province, when, ...shared }) => { const view = province && shared.world ? provinceView(shared.world, province, when) : null; return view ? <GetHere view={view} {...shared} /> : null; };
