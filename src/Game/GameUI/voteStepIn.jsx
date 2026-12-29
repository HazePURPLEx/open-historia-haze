/*! Open Historia — stepping in to a vote from its card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What he can do for a side of a vote, on its card ("Brexit you can change": HazePURPLEx, 28 December 2026). Each button says what it does before he
// presses it; what there is, what it costs and what it comes to is runtime/stepIn.js. Each press is a line in the history of changes, with its Undo.
import React, { useMemo, useState } from "react";
import { offers, withStepIn } from "../../runtime/stepIn.js";
import { useSaid } from "./power/useSaid.js";
import "./voteStepIn.css";

const count = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)} billion` : n >= 1e6 ? `${(n / 1e6).toFixed(1).replace(/\.0$/, "")} million` : Math.round(n).toLocaleString("en-GB"));
const Points = ({ of }) => (of ? <b data-no-translate>+{of}</b> : null);

// `at`: { world, date, beats, player, round }.
export function VoteStepIn({ vote, at }) {
  const { world, date, beats, player, round } = at, { busy, error, setError, write } = useSaid({ player, date, round, source: "You (a vote)" });
  // (Whom he backed last, or else whoever is behind.)
  const behind = [...vote.sides].sort((a, b) => (a.electors ?? Number(a.share)) - (b.electors ?? Number(b.share)))[0].name;
  const [side, setSide] = useState(() => vote.moved[0]?.side || behind), [secret, setSecret] = useState(false);
  const about = useMemo(() => ({ side, secret, date, beats, player }), [side, secret, date, beats, player]), all = useMemo(() => offers(world, vote.id, about), [world, vote.id, about]);
  if (!all) return null;
  const press = (key) => void write((now) => withStepIn(now, vote.id, key, about)), choose = (set) => () => { setError(""); set(); };
  const button = (one, label) => <button type="button" key={one.key} disabled={busy || Boolean(one.off)} title={one.off || undefined} onClick={() => press(one.key)}>{label}</button>;
  const [force] = all.force, [politicians] = all.politicians;
  return <>
    <div className="oh-step">
      <h4>{all.of ? "Step in" : "Step in for"}</h4>
      <div className="oh-step-row">
        {all.sides.map((name) => <button type="button" key={name} aria-pressed={all.side === name} data-no-translate onClick={choose(() => setSide(name))}>{name}</button>)}
        {!all.of && <><span className="oh-step-gap" /><button type="button" aria-pressed={!secret} onClick={choose(() => setSecret(false))}>Openly</button><button type="button" aria-pressed={secret} onClick={choose(() => setSecret(true))}>In secret</button></>}
      </div>
    </div>
    {all.money.length > 0 && <div className="oh-step">
      <h4>{all.of ? "MPs change sides" : "Money"}</h4>
      <div className="oh-step-row">{all.money.map((one) => button(one, <span data-no-translate>{one.name}{all.of ? `, ${one.price}` : <Points of={one.points} />}</span>))}</div>
      {all.money.every((one) => one.off) && <div className="oh-step-row"><small>You don&apos;t have that much.</small></div>}
    </div>}
    {all.companies.length > 0 && <div className="oh-step">
      <h4>Your companies speak up</h4>
      {all.companies.map((one) => <div className="oh-step-row" data-wide="" key={one.key}><span><span data-no-translate>{one.name}</span> <small><span data-no-translate>{count(one.customers)}</span> <span>customers there</span></small></span>{button(one, one.off || <>Speak up<Points of={one.points} /></>)}</div>)}
    </div>}
    {all.people.length > 0 && <div className="oh-step">
      <h4>Your people</h4>
      {all.people.map((one) => <div className="oh-step-row" data-wide="" key={one.key}><span data-no-translate>{one.name}</span>{button(one, one.off || <>Take a side<Points of={one.points} /></>)}</div>)}
    </div>}
    {politicians && <div className="oh-step">
      <h4>Your politicians</h4>
      <div className="oh-step-row" data-wide=""><span><span data-no-translate>{politicians.votes} · {politicians.house}</span> <small>{politicians.off || "They vote as you ask"}</small></span>{button(politicians, "Ask them")}</div>
    </div>}
    {force && <div className="oh-step">
      <h4>{force.leads ? "Your decision" : "Force"}</h4>
      <div className="oh-step-row" data-wide=""><small>{force.ordered ? "It goes as you said." : force.leads ? "You lead the country, so it goes the way you say." : <span data-no-translate>{`${Math.round(force.behind)} behind you of the ${force.takes} it takes in ${force.country} today`}</span>}</small>{button(force, force.leads ? "Decide it" : "Order the result")}</div>
    </div>}
    {error && <div className="oh-step"><p role="alert">{error}</p></div>}
  </>;
}
