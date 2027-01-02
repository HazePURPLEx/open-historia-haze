/*! Open Historia — the day he dies of old age: who carries on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Time has stopped by itself on that day, and no more goes by until somebody of his family carries on (runtime/heirs/end.js). Put away, it waits under Today.
import React, { useEffect, useMemo, useState } from "react";
import { carryOnAs, runOnFor } from "../../AI/gameplayLazy.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { diedOn, namedHeir, nextOfAge } from "../../../runtime/heirs/end.js";
import { heirsFor } from "../../../runtime/heirs/succession.js";
import { hostingSharedGame } from "../../../runtime/humanPolities.js";
import { keepsPerson } from "../../../runtime/person.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { inSharedGame } from "../../../multiplayer/client/sharedGameBridge.js";
import { useLife } from "./useLife.js";

const startOf = (game) => String(game?.startDate ?? "").slice(0, 10), readable = (date) => formatGameDateReadable(date, "D MMMM YYYY");
/** The day he died, where nobody carries on yet, or "". */
export const useDied = ({ world, date, player }) => { const start = useRuntimeState("game", startOf) || ""; return useMemo(() => (date && keepsPerson(world) && !inSharedGame() && !hostingSharedGame() ? diedOn(world, { date, player, start }) : ""), [world, date, player, start]); };
export const ASK_HEIR = "oh:who-carries-on";

export function WhoCarriesOn() {
  // (While somebody takes over, the question stays about whoever died, and once that is done it is put away at once: the game has its new player a moment before the rest.)
  const now = useLife(), [asked, setAsked] = useState(null), busy = Boolean(asked), life = asked || now, { world, date, player } = life, died = useDied(life), [away, setAway] = useState(""), [step, setStep] = useState(""), [problem, setProblem] = useState("");
  useEffect(() => { const open = () => setAway(""); window.addEventListener(ASK_HEIR, open); return () => window.removeEventListener(ASK_HEIR, open); }, []);
  if (!died && away) setAway("");
  const all = useMemo(() => (died ? heirsFor(world, date, player) : []), [died, world, date, player]), ready = all.filter((one) => one.ready), will = died ? namedHeir(world, all) : null, next = died && !ready.length ? nextOfAge(world, date, player) : null;
  if (!busy && (!died || away === died)) return null;
  const run = (what) => async () => { setAsked(life); setProblem(""); setStep(""); try { await what(); setAway(died); } catch (error) { setProblem(String(error?.message || error)); } setAsked(null); };
  const as = (one) => run(() => carryOnAs({ heir: one.key, how: "died" }));
  return <div className="oh-heir-veil"><section className="oh-heir-ask" role="dialog" aria-label="Who carries on?">
    <h2>You have died of old age</h2>
    <p><span data-no-translate="">{player}</span>{world?.character?.born && <>, <span data-no-translate="">{readable(world.character.born)}</span> <span>to</span> <span data-no-translate="">{readable(died || date)}</span></>}</p>
    {will ? <><p><b data-no-translate="">{will.name}</b> <span>carries on, as you named them.</span></p><div className="oh-heir-press"><button type="button" data-strong="" disabled={busy} onClick={as(will)}>Carry on as them</button></div></>
      : next ? <><p><span>Nobody of your family is 18 yet. Time runs on to</span> <b data-no-translate="">{readable(next.on)}</b><span>, the day</span> <b data-no-translate="">{next.name}</b> <span>turns 18, and they carry on from there.</span></p><div className="oh-heir-press"><button type="button" data-strong="" disabled={busy} onClick={run(() => runOnFor({ onProgress: ({ label = "", detail = "" } = {}) => setStep(label && `${label}${detail ? ` (${detail})` : ""}`) }))}>Let the years go by</button></div></>
        : <><h3>Who carries on?</h3><ul>{ready.map((one) => <li key={one.key}><span><b data-no-translate="">{one.name}</b><em><span>{one.kin}</span>{one.age === null ? "" : <span data-no-translate="">, {one.age}</span>}</em></span><button type="button" disabled={busy} onClick={as(one)}>Carry on as them</button></li>)}</ul></>}
    <p><span>One heir gets everything. There is no tax on what you leave.</span></p>
    {busy && <p role="status">{step || "One moment"}</p>}
    {problem && <p role="alert">{problem}</p>}
    <div className="oh-heir-press"><button type="button" disabled={busy} onClick={() => setAway(died)}>Not now</button><small>Time waits until somebody carries on. Undo takes you back, and the switch for old age is on the Rules & AI page.</small></div>
  </section></div>;
}
export default WhoCarriesOn;
