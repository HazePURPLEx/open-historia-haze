/*! Open Historia — what a country's change means to each system © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A country renamed or taken (docs/integration/THE-PLAN.md, "Shared pieces"). renamePolityInWorld named every record by hand, and
// a new one was easily left behind under a name nobody holds. Here each system gives its own part, from its own file, and there
// is one place to add it: PARTS.
//
//   polityChanged(world, { how: "renamed", from, to })     its records follow it to the new name
//   polityChanged(world, { how: "taken", from, to })       it is no more; `to` is who has its land, "" for several
//
// A part is (world, { how, from, to, same }) → world, `same(a, b)` telling whether two names are one country's. A country
// founded out of another joins here with the first part that needs it (an army's share by its people).
//
// Under server/ because the server's own rename calls it, and server code never imports src/. Pure.
import { sumsOnPolityChange } from "./countrySumsPolity.js";
import { warsOnPolityChange } from "./warsPolity.js";

const PARTS = [sumsOnPolityChange, warsOnPolityChange];
const exact = (a, b) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();
export const polityChanged = (world, { how = "", from = "", to = "", same = exact } = {}) =>
  PARTS.reduce((next, part) => part(next, { how, from, to, same }), world);
