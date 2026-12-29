/*! Open Historia — those who have a say in how a people is ruled © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One row for each: who, what they weigh, which way they lean, and pressed, every reason with its number. For a council (Council.jsx) and for houses (HurnCard.jsx).
import React from "react";
import { daySaid } from "../spaceView.js";
import { pointsSaid, VOICE_WHY } from "./peopleSaid.js";

/** `from`: how much it takes for a yes, marked on the bar (null: no mark). `share`: the bar is how much of the whole they have. `nameOf(reason)`: words of its own for one, or "". */
export const Voice = ({ name, under, lean, yes, from, says, reasons, nameOf = null, share = false, children }) => <details className="oh-voice" data-yes={yes ? "" : undefined} data-share={share ? "" : undefined}>
  <summary>
    <span>{name}{under && <em>{under}</em>}</span><b>{says}</b>
    <i aria-hidden="true"><u style={{ width: `${lean}%` }} />{from !== null && <s style={{ left: `${Math.min(100, from)}%` }} />}</i>
  </summary>
  {reasons.map((row) => <div className="oh-space-line" key={`${row.kind}${row.with || ""}`}><span>{nameOf?.(row) || VOICE_WHY[row.kind]}{row.till && <em className="oh-people-till">{`until ${daySaid(row.till)}`}</em>}</span><b data-no-translate="">{pointsSaid(row)}</b></div>)}
  {children}
</details>;
