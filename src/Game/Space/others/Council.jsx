/*! Open Historia — who decides for the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The seven Tidemothers, how each would vote today and why, and a present for one of them: runtime/space/age/councilLiss.js and liss.js. Each press has its Undo.
import React from "react";
import { councilOn } from "../../../runtime/space/age/councilLiss.js";
import { lissRule, turnedTill, turnPrice, withTidemotherPresent } from "../../../runtime/space/age/liss.js";
import { creditSaid, daySaid } from "../spaceView.js";
import { CARES } from "./peopleSaid.js";
import { Voice } from "./Voices.jsx";

export function Council({ world, player, when, said }) {
  const now = councilOn(world, when.date); if (!now) return null; const from = lissRule(world, "treaty-from");
  return <article>
    <small>Who decides</small>
    <p>{`The seven Tidemothers, the eldest of the Liss, with a vote each. Nobody can overrule them, and an eighth chair stands empty. Asked for a treaty today, ${now.yes} of them would say yes. It takes ${now.takes}. Each says yes from ${from} of 100.`}</p>
    {now.voices.map((one) => { const till = turnedTill(world, one.id, when.date); return <Voice key={one.id} name={one.name} lean={one.lean} yes={one.yes} from={from} says={one.yes ? `Yes, ${one.lean}` : `No, ${one.lean}`} reasons={one.reasons}>
      <p className="oh-space-under">{CARES[one.cares]}</p>
      <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy || Boolean(till)} onClick={() => void said.write((was) => withTidemotherPresent(was, player, one.id, when))}>Send her a present, {creditSaid(turnPrice(world))}</button>
      <p className="oh-space-under">{till ? `She takes another from ${daySaid(till)}.` : `She thinks ${lissRule(world, "turn")} points better of you for ${lissRule(world, "turn-years")} years.`}</p>
    </Voice>; })}
  </article>;
}
