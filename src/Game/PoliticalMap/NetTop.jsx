/*! Open Historia — what stands over the Net: its two views and what the colours are © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import { NET_SYSTEMS, NOTICE_STEPS } from "./netSystems.js";

export const NetMark = ({ mark, colour = "currentColor", size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={colour} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={mark} /></svg>;

// `rowRef`: the row's own place, between the way out of the game and the date (topRow.js).
export const NetViews = ({ rowRef, risk, onRisk }) => <div className="oh-flat-layers" ref={rowRef} role="group" aria-label="What the Net shows">
  <button type="button" aria-pressed={!risk} onClick={() => onRisk(false)}>Systems</button>
  <button type="button" aria-pressed={risk} onClick={() => onRisk(true)}>Risk</button>
</div>;

export const NetKey = ({ risk }) => (risk
  ? <p className="oh-flat-key"><span>Unnoticed</span><span aria-hidden="true">{NOTICE_STEPS.map(([from, colour]) => <i key={from} style={{ background: colour }} />)}</span><span>Caught</span></p>
  : <ul className="oh-flat-key" data-many="">{NET_SYSTEMS.map(({ key, name, colour, mark }) => <li key={key}><NetMark mark={mark} colour={colour} /><span>{name}</span></li>)}</ul>);
