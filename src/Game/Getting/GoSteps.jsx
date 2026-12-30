/*! Open Historia — what it takes to go to a world, one step under the other © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the small card of a world he has no ship for (GetInSpace.jsx). The steps are age/toGo.js's; the one button does the first he can do now.
import React from "react";
import { stepNow } from "../../runtime/space/age/toGo.js";
import { withResearch } from "../../runtime/space/age/tree.js";
import { creditSaid, moneySaid, spanSaid } from "../Space/spaceView.js";

const NAMES = { site: "A launch site of your own", ship: "A ship of your own" }, PRESS = { site: "Build a launch site", ship: "Choose a ship" };
const aside = ({ key, amount, going, still, days, before }) => (key !== "find" ? (amount > 0 ? (key === "ship" ? creditSaid : moneySaid)(amount) : "Free") : still ? "Waits for money" : going ? (days ? `${spanSaid(days)} to go` : "Under way") : before > 0 ? `${before} finds before it` : days ? spanSaid(days) : "");
export function GoSteps({ steps, when, said, go }) {
  // (`now` can be nobody's: the compiler reads what `press` asks of it before anything is pressed.)
  const now = stepNow(steps), key = now?.key, tech = now?.tech, press = () => (key === "find" ? void said.write((was) => withResearch(was, tech, when)) : go({ place: "orbit", form: key }));
  return <div className="oh-go-steps">
    <b>To come here you need</b>
    <ol>{steps.map((one) => <li key={one.tech || one.key} data-now={one === now ? "" : undefined} data-going={one.going ? "" : undefined}><span>{one.key === "find" ? `Research ${one.tech}` : NAMES[one.key]}</span><em>{aside(one)}</em></li>)}</ol>
    {now && <button type="button" disabled={said.busy} onClick={press}>{key === "find" ? `Research ${tech}` : PRESS[key]}</button>}
    {now && <p>{now.costs}</p>}
  </div>;
}
