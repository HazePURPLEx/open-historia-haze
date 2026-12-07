/*! Open Historia — the Divine Shield: ground no battlefield can take © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Yes to divine shield" ... "what about the dome?" (a player, 2026-12-07). A
// scenario may put a country under a shield (runtime/warSettings.js
// `shielded`): a dome of light over a city, a barrier round a country. On a
// battlefield its own ground is never taken. The line cannot be pushed into
// it, so no region of it changes hands, no city of it falls and the other
// side's troops stop at its edge. Its own troops fight as any do and may go
// out from it; ground of its that the other side held before the shield was
// raised can still be won back, and is shielded once it is.
//
// Each cell of a battlefield's field is marked with the side whose shielded
// ground it is (field.shield, 1 + the side; 0 for none), from the region under
// it and the country that region belongs to (its lawful sovereign, else who
// holds it). The one place a cell changes hands (field.js write) refuses to
// hand one of those over to the other side.
//
// Pure, and runs in bare node.

import { sideOfName } from "./battle.js";

const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();

// Marks the battle's field with its shielded ground, or clears the mark where nothing on it is shielded.
export const shieldField = (battle, run) => {
  const field = battle?.field;
  if (!field) return;
  const names = Array.isArray(run?.input?.shielded) ? run.input.shielded.map(fold).filter(Boolean) : [];
  if (names.length === 0) {
    field.shield = null;
    return;
  }
  const wanted = new Set(names);
  const { arena } = field;
  const count = arena.ids.length;
  const sideOf = new Uint8Array(count);
  let any = false;
  for (let index = 1; index < count; index += 1) {
    const id = arena.ids[index];
    const owner = run.sovereignOf?.(id) || run.controllerOf?.(id) || "";
    if (!wanted.has(fold(owner))) continue;
    const side = sideOfName(battle, owner);
    if (side !== 0 && side !== 1) continue;
    sideOf[index] = side + 1;
    any = true;
  }
  if (!any) {
    field.shield = null;
    return;
  }
  const shield = new Uint8Array(field.size);
  for (let cell = 0; cell < field.size; cell += 1) shield[cell] = sideOf[arena.region[cell]] ?? 0;
  field.shield = shield;
};

// Whether a cell is shielded ground of its holder's, which the other side may not take.
export const isShieldedFrom = (field, index, holder) => {
  const mark = field.shield ? field.shield[index] : 0;
  return mark > 0 && field.holders[index] === mark - 1 && holder !== mark - 1;
};
