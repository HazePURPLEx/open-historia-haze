/*! Open Historia — "Take control" of a superweapon, on its cards © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He steers it himself from there (fly/FleetFlight.jsx), as a ship of a fleet: from the world it stands at, from beside the Sun, or from where it is on its way.
import React from "react";
import { canTake } from "../../../runtime/space/age/weaponHelm.js";
import { steered } from "../fly/system/inGame.js";

export const TakeIt = ({ one, world, when, map }) => (canTake(world, one.id, when.date, steered) ? <button type="button" className="oh-space-go" onClick={() => map.take(one.id)}>{map.steers === one.id ? "Back to it" : "Take control"}</button> : null);
