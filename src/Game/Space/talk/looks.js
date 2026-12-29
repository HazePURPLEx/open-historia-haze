/*! Open Historia — how the people he talks to in a city are drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { drawnAs as madeAs } from "../../../runtime/lookAlone.js";
import { drawnAs as namedAs } from "../../../runtime/space/age/locals.js";

/** "her" or "him" for one of aboutNow's (runtime/talk/where.js): as he made them in the look maker, a woman who is his by his records, as the player said when asked (`drawn`, from their card), else as somebody of that name is there. `made`: his saved looks. */
export const drawnHere = ({ name, kind, hers = false, drawn = "" }, made = []) => madeAs(made, name, { hers: hers || kind === "partner" }) || drawn || namedAs(name);
/** Everybody wears what goes with their name (SceneMaker/js/people/newcomer.js); only a dealer is dressed for standing about at night. */
export const dealerWears = (look) => ({ ...look, wear: { ...look.wear, onepiece: "none", top: "turtleneck", over: "leather", bottom: "jeans", shoes: "boots" }, colours: { ...look.colours, top: "charcoal", over: "black", bottom: "black", shoes: "black" } });
