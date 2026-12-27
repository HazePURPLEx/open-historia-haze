/*! Open Historia — something on Earth that wants him there, while he is up in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Said plainly where he would press it, with the way home beside it. It stops nothing: he can do it all the same.
import React, { useState } from "react";
import { mutateWorldState } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { upThere } from "../../runtime/schedule.js";
import { himOn, withHimHome } from "../../runtime/space/age/him.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { daySaid } from "./spaceView.js";

// `on`: the day he is wanted (today, where it is left out). `who`: whoever it is with: nothing is said where they are up there with him. `button`: how a button looks there.
export function HeIsAway({ date, on = "", who = "", round = 0, player = "", button = {} }) {
  const world = useRuntimeState("world", (value) => value), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const wanted = on || date, there = world && date ? upThere(world, wanted) : null, where = there && !(who && there.with.some((name) => name.toLowerCase() === who.toLowerCase())) ? there.where : "", now = where ? himOn(world, date) : null, home = now && now.state !== "coming" ? withHimHome(world, { date }) : null, back = home?.back?.due || now?.back?.due || "";
  if (!where) return null;
  const go = async () => {
    setBusy(true); setError("");
    try { assertNoTurnRunning({ kind: "space" }); await mutateWorldState((was) => { const next = withHimHome(was, { date }); return next.problem ? was : withRecordChange(was, next.world, { source: "You (Space)", date, round, player }); }); } catch (caught) { setError(String(caught?.message || caught)); } finally { setBusy(false); }
  };
  return <div data-oh-away="">
    <p style={{ margin: "0 0 .35rem" }}>{on && on > date ? "You will be away that day" : "You are away"}: <span data-no-translate="">{where}</span>.{home && back > date ? <> Come home now and you are back on <span data-no-translate="">{daySaid(back)}</span>{back > wanted ? ", after it" : ""}.</> : !home && back ? <> You are home on <span data-no-translate="">{daySaid(back)}</span>.</> : null}</p>
    {home && <button type="button" disabled={busy} onClick={() => void go()} {...button}>Come home</button>}
    {error && <p role="alert">{error}</p>}
  </div>;
}
