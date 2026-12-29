/*! Open Historia — a change he makes to his own record by hand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same wherever he makes it, on his page or on his Things while he walks: a home of his that goes takes what was in it along, a company goes by its new
// name everywhere, and his Schedule's home follows the one he lives in.
import { normalizeCharacter, withHomeFollowed, withThingsAlong } from "./character.js";
import { withNamesFollowed } from "./companyNames.js";

export const withOwnChange = (world, change) => { const before = normalizeCharacter(world?.character), after = withThingsAlong(before, change(before)); return withNamesFollowed(world, { ...withHomeFollowed(world, before, after), character: after }); };
