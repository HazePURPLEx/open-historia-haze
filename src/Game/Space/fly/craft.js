/*! Open Historia — the ship he flies, as fly/scene.js takes it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { helpOf } from "../../../runtime/space/age/crewed.js";
import { ruleNumber } from "../../../runtime/rules/numbers.js";
import { armorNow, fittedOf, weaponNow } from "../../../runtime/space/age/gear.js";
import { designOf } from "../../../runtime/space/age/design.js";
import { flownShip, OWN_DESIGN } from "../../../runtime/space/age/pilot.js";
import { craftOfDesign } from "./design.js";
import { craftOf } from "./scene.js";

/** With what is fitted to it (runtime/space/age/gear.js), and what its crew adds: a pilot turns it quicker, a gunner's shots do more (runtime/space/age/crewed.js). */
export const craftFor = (world) => { const { id, kind } = flownShip(world), craft = kind === OWN_DESIGN ? craftOfDesign(designOf(world), world) : craftOf(kind), { turn, aim, mend } = helpOf(world, id), { row } = craft, { weapons, armor } = fittedOf(world); return { ...craft, mend, weapons: weapons.map((one) => { const it = weaponNow(one); return { ...it, harm: it.harm * aim, ...(it.key === "mines" ? { most: Math.max(1, ruleNumber(world, "b-mines")) } : {}) }; }), armor: armorNow(armor), row: { ...row, turn: row.turn * turn, shot: { ...row.shot, harm: row.shot.harm * aim } } }; };
