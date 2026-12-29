/*! Open Historia — winning her, by hand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "I'd rather the player does the seudctin manually" (HazePURPLEx, 2026-12-25; docs/integration/the-architect/plan.md, part 2). Each thing he can
// do opens what the game has already: her chat, a call, the scene screen at its first and gentlest step, a present, a scene where she is. He says
// what he likes; how it went is hers to say, with the answer she gives anyway (webTold.js), once a day. A time skip moves none of it.
import React from "react";
import { CLOSE_AT, TEMPTED_AT } from "../../../runtime/theWeb.js";
import { placeSaid } from "../../../runtime/webShape.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { usesPhoneForChats } from "../hudDock.js";
import { openTextsWith } from "../personOpen.js";
import { askForEvening } from "../evening/eveningOpen.js";
import { goTo } from "../window/trail.js";

export function WinHer({ her, date }) {
  const texting = useRuntimeState("world", usesPhoneForChats), { name, card } = her, who = { name, role: card.role || card.title || "" }, today = her.today?.date === date ? her.today.gained : 0, next = her.warmth < CLOSE_AT ? CLOSE_AT : TEMPTED_AT;
  return <>
    <h4>Win her</h4>
    <div className="oh-web-chips">
      {texting && <button type="button" className="oh-web-chip" onClick={() => openTextsWith(who)}>Text her</button>}
      {texting && <button type="button" className="oh-web-chip" onClick={() => openTextsWith({ ...who, call: true })}>Call her</button>}
      <button type="button" className="oh-web-chip" onClick={() => askForEvening({ with: name, drawn: "her" })}>Take her out</button>
      {texting && <button type="button" className="oh-web-chip" onClick={() => goTo({ screen: "phone", app: "gifts", who: name })}>Give her something</button>}
      <button type="button" className="oh-web-chip" onClick={() => askForEvening({ with: name, place: card.where || placeSaid(her.place), drawn: "her" })}>Be where she is</button>
    </div>
    <div className="oh-web-warm" role="img" aria-label={`${Math.round(her.warmth)} of 100`}><i style={{ width: `${her.warmth}%` }} /><span style={{ left: `${CLOSE_AT}%` }} /><span style={{ left: `${TEMPTED_AT}%` }} /></div>
    <p>{today > 0 ? "She warmed to you today." : her.warmth >= TEMPTED_AT ? "She thinks about you when you aren't there. The rest is a scene, and her choice." : next === CLOSE_AT ? "She hardly knows you yet." : "She likes your company."}</p>
    <details><summary>What tends to work</summary><ul><li>Nobody hears her: listen.</li><li>She is bored: dare her.</li><li>She wants to rise: lift her up.</li><li>She has been let down: wait for her.</li></ul></details>
  </>;
}
