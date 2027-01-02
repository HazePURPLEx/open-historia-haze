/*! Open Historia — "Take control" of a fleet, on its cards © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where it rests at a world, or while it flies between two worlds round the Sun or another star or from one star to another, he can sit down in one of its ships (fly/FleetFlight.jsx). Has it several kinds, he says in which.
import React from "react";
import { SHIPS } from "../../../runtime/space/age/aloft.js";
import { fleetHelm, OWN_HELM } from "../../../runtime/space/age/helm.js";
import { starOf } from "../../../runtime/space/age/stars.js";
import { amongStars } from "../fly/system/amongStars.js";
import { roundAStar } from "../fly/system/farWorlds.js";
import { inFormation } from "../ships/formation.js";

const roundSun = (place) => Boolean(place) && !starOf(place), can = (road) => amongStars(road) || [road.from, road.to].every((one) => roundSun(one) || roundAStar(one));
/** Whether it rests at a world, or is on a way he can steer it on. `to`: the world the map still shows it flying to, where its trip took no time. */
export const canSteer = (world, id, date, to = "") => { const road = fleetHelm(id).road(world, date); return road ? can(road) : to ? roundSun(to) : Boolean(fleetHelm(id).round(world, date)); };
/** The same of his own ship. */
export const canSteerOwn = (world, date) => { const road = OWN_HELM.road(world, date); return Boolean(road) && can(road); };
/** The kinds of ship in it, the one that leads it first. */
export const seatsOf = (fleet) => [...new Set(inFormation(fleet.ships).map(({ kind }) => kind))];
export const WhichShip = ({ fleet, onPick }) => <div role="group" aria-label="Which ship do you fly?"><p className="oh-near-says">Which ship do you fly?</p>{seatsOf(fleet).map((kind) => <button type="button" className="oh-win-row" key={kind} onClick={() => onPick(kind)}><span>{SHIPS[kind].label}</span></button>)}</div>;
