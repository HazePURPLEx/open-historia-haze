/*! Open Historia — the Vault on the Moon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A stand-in for job 155's own file, with the one call Nova Prime needs of it: theirs takes its place.
import { ageOf } from "./record.js";
// The day he opened it, or "" where he has not by `date`, or where the game has no Vault.
export const vaultSince = (world, date) => { const on = String(ageOf(world).vault?.opened || ""); return on && (!date || on <= date) ? on : ""; };
