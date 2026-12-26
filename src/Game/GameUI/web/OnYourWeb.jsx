/*! Open Historia — "Put her on the web", on anybody's page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import { classOf, putOnWeb, webGate, womanOf } from "../../../runtime/theWeb.js";
import { placeSaid } from "../../../runtime/webShape.js";
import { goTo } from "../window/trail.js";
import { useWeb } from "./useWeb.js";
import { STEP_SAID } from "./WebWoman.jsx";
import "./web.css";

export const WEB_SPOT = Object.freeze({ screen: "you", tab: "shadow" });
// Nothing for somebody who may never be on it. One whose age is on no record is said, as it is asked before a scene.
export const mayBeOnWeb = (world, name, date) => { const gate = webGate(world, name, { date }); return gate.ok || gate.needsAge.length > 0; };
export function OnYourWeb({ name }) {
  const { world, date, busy, error, locked, write } = useWeb(), her = womanOf(world, name);
  if (!her && (locked || !mayBeOnWeb(world, name, date))) return null;
  const kind = her && classOf(world, her.class)?.name, place = her && placeSaid(her.place);
  return <section className="ohc-card" aria-label="Your web" style={{ order: 5 }}><small>Your web</small>
    {her ? <><div className="pol-line"><span>{STEP_SAID[her.step]}</span><b data-no-translate>{[kind, place].filter(Boolean).join(", ")}</b></div><button type="button" className="oh-win-quiet" onClick={() => goTo(WEB_SPOT)}>See your web</button></>
      : <><button type="button" className="oh-win-quiet" disabled={busy} onClick={() => write((now, when) => putOnWeb(now, name, {}, when))}>Put her on the web</button>{error && <p role="alert" className="oh-web-no">{error}</p>}</>}
  </section>;
}
