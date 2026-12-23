/*! Open Historia — sending his robots to a place on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On a province's card: which of them to send there, and they go, their job kept (runtime/regions/his/robots.js). It costs nothing, asks
// the AI for nothing, and has an Undo in the history of changes. Some of a squad is his Advisor's to split.
import React, { useState } from "react";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { canSend, withRobotsSent } from "../../runtime/regions/his/robots.js";
import { countOf } from "../../runtime/workshopRecords.js";

// `here`: the names of those who are there already.
export function RobotsHere({ world, id, here = [], date, player, round }) {
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(false), [said, setSaid] = useState("");
  const could = canSend(world).filter((robot) => !here.includes(robot.name));
  if (!could.length && !said) return null;
  const send = async (name) => {
    setBusy(true); setSaid("");
    try {
      assertNoTurnRunning();
      let told = "";
      await mutateWorldState((now) => {
        const done = withRobotsSent(now, { id, name }, { date });
        told = done.problem || "";
        return done.world === now ? now : withRecordChange(now, done.world, { source: "You (The map)", date, round, player });
      });
      if (told) setSaid(told); else setOpen(false);
    } catch (caught) { setSaid(String(caught?.message || caught)); } finally { setBusy(false); }
  };
  return <div className="oh-flat-spend">
    {could.length > 0 && <button type="button" className="oh-flat-more" aria-expanded={open} onClick={() => { setOpen(!open); setSaid(""); }}>Send robots here</button>}
    {open && <div role="group" aria-label="Which of them">{could.map((robot) => <button type="button" key={robot.id || robot.name} disabled={busy} onClick={() => void send(robot.name)} data-no-translate>{robot.name}{countOf(robot) > 1 ? ` ×${countOf(robot).toLocaleString("en-GB")}` : ""}</button>)}</div>}
    {said && <p role="status">{said}</p>}
  </div>;
}
