/*! Open Historia — money for one place of a country he leads © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On a province's card (runtime/inCharge.js): what on, then how much. Two taps, and an Undo in the history of changes.
import React, { useState } from "react";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { AMOUNTS, spendsIn, withSpending } from "../../runtime/inCharge.js";
import { withRecordChange } from "../../runtime/recordChanges.js";

export function SpendHere({ world, id, date, player, round }) {
  const [open, setOpen] = useState(false), [on, setOn] = useState(""), [busy, setBusy] = useState(false), [said, setSaid] = useState("");
  const spends = spendsIn(world, id, player);
  if (!spends.length) return null;
  const spend = async (size) => {
    setBusy(true); setSaid("");
    try {
      assertNoTurnRunning();
      let told = "";
      await mutateWorldState((now) => {
        const done = withSpending(now, { id, on, size }, { date, player });
        told = done.problem || "";
        return done.world === now ? now : withRecordChange(now, done.world, { source: "You (The map)", date, round, player });
      });
      if (told) setSaid(told); else { setOpen(false); setOn(""); setSaid("Done. The rows above have it."); }
    } catch (caught) { setSaid(String(caught?.message || caught)); } finally { setBusy(false); }
  };
  return <div className="oh-flat-spend">
    <button type="button" className="oh-flat-more" aria-expanded={open} onClick={() => { setOpen(!open); setOn(""); setSaid(""); }}>Spend money here</button>
    {open && <div role="group" aria-label="What on">{spends.map((one) => <button type="button" key={one.key} aria-pressed={on === one.key} onClick={() => setOn(one.key)}>{one.name}</button>)}</div>}
    {open && on && <div role="group" aria-label="How much">{Object.entries(AMOUNTS).map(([size, name]) => <button type="button" key={size} disabled={busy} onClick={() => void spend(size)}>{name}</button>)}</div>}
    {said && <p role="status">{said}</p>}
  </div>;
}
