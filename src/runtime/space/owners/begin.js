/*! Open Historia — a new game begins with others in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A new game is made with `world.spaceRivals: true` (server/libraryStore.js and web/libraryStore.js createGame), and its books are begun with the first days that go by (program.js spaceDays). A game from before that
// has no such mark, and nothing in it changes. Nothing here is told to the AI. Pure.
//
// Who is in it: every row of rows.js whose country is on this scenario's map, and the companies whose home is. In a game that begins before 2016 nobody of them does anything until then: what happened in space up to
// then is what really did (age/programmes.js). Who begins when after that: rows.js `ready`.
import COUNTRY_NAMES from "../../generated/countryNames.js";
import { ageOf, SHARED, withAge } from "../age/record.js";
import { normalizeSpace } from "../atWork.js";
import { hasOwners, withOwners } from "./books.js";
import { OWNER_ROWS } from "./rows.js";

const FIRST = "2016-01-01", fold = (name) => String(name ?? "").trim().toLowerCase();
// The countries of this scenario's map, or null where it is the world's own.
const onMap = (world) => {
  const owners = Array.isArray(world.ownerCodes) ? world.ownerCodes : []; if (!owners.length) return null;
  return new Set(owners.flatMap((code) => [code, COUNTRY_NAMES[code], world.polityOverrides?.[code]?.name]).filter(Boolean).map(fold));
};
/** The world with the others in it, if it was made to have them and hasn't yet. `from`: the day its first days go by from. */
export const withRivalsBegun = (world, player, from) => {
  if (!world?.spaceRivals || world.spaceBook || hasOwners(world)) return world;
  const map = onMap(world), refs = OWNER_ROWS.filter(({ kind, name, home }) => !map || map.has(fold(kind === "country" ? name : home))).map(({ ref }) => ref); if (!refs.length) return world;
  // (What a scenario had of the sky before is one for everybody from now on.)
  const had = normalizeSpace(world.hisSpace).age ? ageOf(world) : null, begun = withOwners(world, { refs, player, date: from > FIRST ? from : FIRST, seed: world.nature?.seed, rivals: true });
  return had && SHARED.some((key) => had[key]) ? withAge(begun, () => Object.fromEntries(SHARED.filter((key) => had[key]).map((key) => [key, had[key]]))) : begun;
};
