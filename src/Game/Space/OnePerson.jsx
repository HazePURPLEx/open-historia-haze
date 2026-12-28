/*! Open Historia — what in space is for one person alone © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Going there oneself, a ship to fly, growing no older: for whoever plays one person. A country that is played has the rest of the page without them.
import { playerIsPerson } from "../../runtime/groups.js";

export const OnePerson = ({ world, player, children }) => (playerIsPerson(world, player) ? children : null);
