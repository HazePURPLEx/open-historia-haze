/*! Open Historia — what a fleet of his would do for a country, or against it, before he says so © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Said by the same sums that decide it, on a copy where the fleet is there already: the war's (hisPart.js), his demand's (takeover.js) and the country's
// own numbers (space/age/aloft.js). Nothing here is written, and nothing of it is told to the AI.
import React, { useEffect, useRef } from "react";
import { polityDisplayName } from "../../runtime/polityNames.js";
import { canMarchOn, marchOdds } from "../../runtime/hisPart.js";
import { withThe } from "../../runtime/hisOffice.js";
import { warSaid } from "../../runtime/withThe.js";
import { behindHim } from "../../runtime/takeover.js";
import { fold } from "../../runtime/space/atWork.js";
import { fleetsOf } from "../../runtime/space/age/fleets.js";
import { knows } from "../../runtime/space/age/knows.js";
import { againstHim, fleetsOver, inGarrisons, isTold, partsFromSpace, warsWith } from "../../runtime/space/age/aloft.js";
import { withAgeOn } from "../../runtime/space/age/record.js";
import { daySaid } from "./spaceView.js";

const number = (value) => Math.round(value).toLocaleString("en-GB"), about = (value) => number(value >= 1000 ? Number(value.toPrecision(2)) : value);
export const named = (country) => withThe(polityDisplayName(country));
const capital = (text) => text.slice(0, 1).toUpperCase() + text.slice(1);
const and = (names) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0] || "");
// The countries there are in this game, by the names he knows them by; for a fight, those that are not his own already.
export const landsFor = (world, what, others) => {
  const all = what === "fight" ? canMarchOn(world) : [...new Set(Object.values(world?.regionOwnershipOverrides || {}))].filter(Boolean);
  return (all.length ? all : others).map((country) => [country, polityDisplayName(country)]).sort((a, b) => a[1].localeCompare(b[1], "en-GB"));
};
// Who a country is at war with today.
const foesOf = (world, country) => [...new Set(warsWith(world, country).filter((war) => !isTold(war)).flatMap((war) => { const [a, b] = [war.sideA || [], war.sideB || []], on = (side) => side.some((name) => fold(name) === fold(country)); return on(a) ? b : on(b) ? a : []; }))];
// (A war against somebody who holds no country on the map is the story's: the game works out no day of it, with ships over it or without.)
const Story = ({ world, country }) => (warsWith(world, country).some(isTold) ? <p className="oh-space-under">The story tells <span data-no-translate="">{and(warsWith(world, country).filter(isTold).map((war) => warSaid(war).replace(/^The /, "the ")))}</span>, not the game. Write an Action to say what your ships do in it.</p> : null);
// The fleet over the country already.
const there = (world, id, date) => withAgeOn(world, date, () => ({ fleets: fleetsOf(world).map((one) => (one.id === id ? { ...one, at: "earth", leg: null } : one)) }));

// One that guards a country which has come into a war against him: it fights for neither.
export const TurnedOnHim = ({ country }) => <p className="oh-space-under"><span data-no-translate="">{capital(named(country))}</span> is at war with you now. While it is, your ships won't fight for it, and they don't attack it unless you tell them to.</p>;

// `tried`: the world with the order given. `begins`: nobody is at war with it, so to fight it is to begin one.
export function OverCountry({ tried, fleet, order, date, player, begins = false }) {
  const world = there(tried, fleet.id, date), land = named(order.to), foes = foesOf(tried, order.to).map(named), own = fleetsOver(world, order.to, date).find((one) => one.id === fleet.id), worth = own && <>
    <div className="oh-space-line"><span>Your ships count for</span><b>{number(own.soldiers - own.landed)} soldiers</b></div>
    {own.landed > 0 ? <div className="oh-space-line"><span>And bring from your garrisons</span><b>{number(own.landed)}</b></div> : inGarrisons(world, date) > 0 && !knows(world, "Lift Engine", date) ? <p className="oh-space-under">Find the Lift Engine and the soldiers of your garrisons come down with them.</p> : null}
  </>;
  if (order.do === "help") {
    const without = withAgeOn(tried, date, (age) => ({ fleets: age.fleets.filter((one) => one.id !== fleet.id) })), [was, now] = [partsFromSpace(without, order.to, date), partsFromSpace(world, order.to, date)], more = (key) => Math.round(((now[key] || 0) - (was[key] || 0)) * 10) / 10;
    return <>
      <div className="oh-space-line"><span>Its hospitals and schools</span><b>+{more("services")}</b></div>
      <div className="oh-space-line"><span>How safe people are</span><b>+{more("safety")}</b></div>
      <p className="oh-space-under">For as long as the ships are there, and people there remember who sent them.</p>
    </>;
  }
  if (order.do === "stand") {
    const guns = behindHim(world, order.to, { date, player }).rows.find((row) => row.key === "guns");
    return <>{worth}{guns && <div className="oh-space-line"><span>Guns behind what you demand</span><b>{guns.got} of {guns.most}</b></div>}<p className="oh-space-under">They count from the day you demand something of it, on the Power screen. This starts no war.</p></>;
  }
  if (order.do === "guard" && againstHim(tried, order.to)) return <TurnedOnHim country={order.to} />;
  if (order.do === "guard") return <>{worth}<p className="oh-space-under">{foes.length ? <><span data-no-translate="">{and(foes)}</span> {foes.length === 1 ? "is" : "are"} at war with it. Your ships fight only for its own land.</> : warsWith(tried, order.to).length ? "No other country is at war with it today. Your ships fight for its land from the day one is." : "Nobody is at war with it today. Your ships fight for its land from the day somebody is."}</p><Story world={tried} country={order.to} /></>;
  const odds = marchOdds(world, order.to), strong = odds.friends.length && begins ? odds.enoughForAll : odds.enough;
  return <>
    {worth}
    <div className="oh-space-line"><span>Its army at home counts for</span><b>{about(odds.theirs)}</b></div>
    {begins && odds.friends.length > 0 && <div className="oh-space-line"><span>{odds.friends.length === 1 ? "With the friend who would come" : `With the ${number(odds.friends.length)} friends who would come`}</span><b>{about(odds.all)}</b></div>}
    <p className="oh-space-under">{begins ? (strong ? (odds.friends.length ? "You're stronger than all of them." : "You're strong enough to take ground.") : odds.enough ? "You'd take ground, until its friends get there." : "You're not strong enough alone. An army of yours can go in as well.") : <>Your ships fight beside <span data-no-translate="">{and(foes)}</span>, against {<span data-no-translate="">{land}</span>}.</>}</p>
  </>;
}
// The second press: what it is, in as many words.
export function BeginsWar({ country, due, date, busy, onYes, onNo }) {
  const land = named(country), box = useRef(null);
  useEffect(() => { box.current?.scrollIntoView({ block: "nearest" }); }, []);
  return <div className="oh-fleet-war" role="alert" ref={box}>
    <p><b>This begins a war.</b> You are at peace with <span data-no-translate="">{land}</span>. Your ships attack it {due && due > date ? <>on <span data-no-translate="">{daySaid(due)}</span></> : "in the next time skip"}, and from then on you are at war with it.</p>
    <button type="button" className="oh-space-go" disabled={busy} onClick={onYes}>Begin a war with <span data-no-translate="">{land}</span></button>
    <button type="button" className="oh-win-quiet" onClick={onNo}>No, keep the peace</button>
  </div>;
}
