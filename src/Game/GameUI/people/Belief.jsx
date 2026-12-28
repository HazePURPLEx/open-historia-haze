/*! Open Historia — what somebody believes, on their card and on You © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Empty until he writes it down: the game fills it in for nobody (runtime/religions/religions.js withBelief). `his`: his own, on You.
import React, { useState } from "react";
import { inSharedGame } from "../../../multiplayer/client/sharedGameBridge.js";
import { beliefOf, hisBelief, religionsIn, withBelief } from "../../../runtime/religions/religions.js";
import { OTHER } from "../../../runtime/religions/names.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { useSaid } from "../power/useSaid.js";

const kept = (world) => world?.religions, dateOf = (game) => String(game?.gameDate ?? ""), playerOf = (game) => String(game?.country ?? ""), roundOf = (game) => Number(game?.round) || 0;
const FIELD = Object.freeze({ background: "#171b20", border: "1px solid rgba(244, 241, 234, .25)", borderRadius: "9px", boxSizing: "border-box", color: "inherit", font: "inherit", marginTop: ".4rem", minHeight: "40px", padding: ".4rem .6rem", width: "100%" });
export function Belief({ name = "", his = false }) {
  const religions = useRuntimeState("world", kept), date = useRuntimeState("game", dateOf) || "", player = useRuntimeState("game", playerOf) || "", round = useRuntimeState("game", roundOf) || 0;
  const { busy, error, write } = useSaid({ player, date, round, source: his ? "You (Your page)" : "You (People)" }), [open, setOpen] = useState(false);
  const world = { religions }, now = his ? hisBelief(world) : beliefOf(world, name), said = <b data-no-translate={now ? "" : undefined}>{now || (his ? "Not chosen" : "Not known")}</b>;
  if (inSharedGame()) return <div className="pol-line"><span>Religion</span>{said}</div>;
  return <>
    <div className="pol-line"><span>Religion</span><button type="button" className="oh-win-quiet" aria-expanded={open} onClick={() => setOpen(!open)}>{said}</button></div>
    {open && <select className="oh-belief" style={FIELD} aria-label={his ? "Your religion" : "Their religion"} disabled={busy} value={now} onChange={({ target }) => { const religion = target.value; void write((read) => withBelief(read, { name, his, religion }), () => setOpen(false)); }}>
      <option value="">{his ? "Not chosen" : "Not known"}</option>
      {religionsIn(world).filter(({ key }) => key !== OTHER).map((one) => <option key={one.key} value={one.name} data-no-translate={one.own ? "" : undefined}>{one.name}</option>)}
    </select>}
    {error && <p role="alert">{error}</p>}
  </>;
}
