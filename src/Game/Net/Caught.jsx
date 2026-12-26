/*! Open Historia — a country has caught him on the Net: the day, and his three answers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (docs/integration/the-net/plan.md, "Risk".) What they take back and when is said before it ever happens, and so is what doing nothing comes to.
import React, { useMemo } from "react";
import { BUSY, CAUGHT } from "../../runtime/net/numbers.js";
import { withThe } from "../../runtime/hisOffice.js";
import { withAnswer } from "../../runtime/net/program.js";
import { keeperOf, takesBack } from "../../runtime/net/told.js";
import { caughtSaid } from "./countrySaid.js";
import "./country.css";

// "The United States", as a sentence begins.
const theirName = (name) => withThe(name).replace(/^./, (first) => first.toUpperCase());

// On the country's own card. `caught`: what countrySaid.js gives; `net`: what useNet gives.
export function CaughtBox({ caught, net, names }) {
  const { world, date, busy, write } = net, { country, how, missing } = caught, keeper = keeperOf(world);
  const answer = (as) => void write((was, when) => withAnswer(was, { country, answer: as }, when));
  return <section className="oh-net-caught" role="alert">
    <b><span data-no-translate>{theirName(names(country))}</span> has caught you</b>
    {!how && <p data-day="">{takesBack(caught, date)}</p>}
    {!how && (missing ? <p>{missing === 1 ? `Do nothing and that is what happens: ${keeper} needs 1 more spare server to hold it.` : `Do nothing and that is what happens: ${keeper} needs ${missing} more spare servers to hold it.`}</p> : <p>{`Do nothing and ${keeper} holds it that day, if ${BUSY.holding} servers are still spare.`}</p>)}
    {how === "hold" && <p>{`${BUSY.holding} of your servers are holding them off. They lose you when Notice falls below ${CAUGHT.lost}.`}</p>}
    {how === "quiet" && <p>{`You've gone quiet and keep what is yours. They lose you when Notice falls below ${CAUGHT.lost}.`}</p>}
    {how !== "quiet" && <div>
      {!how && <button type="button" disabled={busy || missing > 0} title="Keeps them out until they lose you" onClick={() => answer("hold")}>{`Hold it, ${BUSY.holding} servers`}</button>}
      <button type="button" disabled={busy} title="Everything you are doing there stops, and you keep what is yours" onClick={() => answer("quiet")}>Go quiet</button>
      <button type="button" disabled={busy} title="They get that one system and stop looking" onClick={() => answer("let go")}>Let it go</button>
    </div>}
  </section>;
}

// On his own network's card: a line for each country that is after him, which opens it.
export function CaughtLines({ net, names, onOpen }) {
  const { world, date } = net, rows = useMemo(() => (world ? caughtSaid(world, date) : []), [world, date]);
  return rows.map((caught) => <button type="button" className="oh-net-caught" key={caught.country} onClick={() => onOpen(caught.country)}>
    <b><span data-no-translate>{theirName(names(caught.country))}</span> has caught you</b>
    <span>{caught.how === "hold" ? "Your servers are holding them off." : caught.how === "quiet" ? "You've gone quiet there." : takesBack(caught, date)}</span>
  </button>);
}
