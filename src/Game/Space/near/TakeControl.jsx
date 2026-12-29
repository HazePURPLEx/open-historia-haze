/*! Open Historia — "Take control" of a fleet on its way, on its cards © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// While it flies between two worlds round the Sun he can sit down in one of its ships (fly/FleetFlight.jsx). Has it several kinds, he says in which.
import React from "react";
import { SHIPS } from "../../../runtime/space/age/aloft.js";
import { fleetHelm } from "../../../runtime/space/age/helm.js";
import { starOf } from "../../../runtime/space/age/stars.js";
import { inFormation } from "../ships/formation.js";

const roundSun = (place) => Boolean(place) && !starOf(place);
/** Whether it is on a way he can steer it on. `to`: the world the map still shows it flying to, where its trip took no time. */
export const canSteer = (world, id, date, to = "") => { const road = fleetHelm(id).road(world, date); return road ? roundSun(road.from) && roundSun(road.to) : roundSun(to); };
/** The kinds of ship in it, the one that leads it first. */
export const seatsOf = (fleet) => [...new Set(inFormation(fleet.ships).map(({ kind }) => kind))];
export const WhichShip = ({ fleet, map }) => <div role="group" aria-label="Which ship do you fly?"><p className="oh-near-says">Which ship do you fly?</p>{seatsOf(fleet).map((kind) => <button type="button" className="oh-win-row" key={kind} onClick={() => map.steer(fleet.id, kind)}><span>{SHIPS[kind].label}</span></button>)}</div>;
