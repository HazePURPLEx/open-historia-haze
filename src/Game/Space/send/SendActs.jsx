/*! Open Historia — what it is to do at the place he pressed, where that is more than one thing © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Beside his press on the map (SpaceMap.jsx). `all`: the mover's `acts` (movers.js); `its`: what the press does, with its days; `x`, `y`: where he pressed.
import React from "react";
import { daySaid, spanSaid } from "../spaceView.js";
import { isLongWay } from "./longWay.js";
import "./send.css";

export const SendActs = ({ name, all, its = null, x, y, busy, onPick, onClose }) => <div className="oh-send-acts" role="group" aria-label={name} style={{ left: x, top: y }}>
  <b>{name}</b>
  {isLongWay(its?.days) && <p><span>There on</span> <b data-no-translate="">{daySaid(its.due)}</b>, <span>{`${spanSaid(its.days)} on the way`}</span></p>}
  {all.map((one) => <button type="button" key={one.key} disabled={busy} onClick={() => onPick(one)}>{one.label}</button>)}
  <button type="button" data-quiet="" onClick={onClose}>Cancel</button>
</div>;
