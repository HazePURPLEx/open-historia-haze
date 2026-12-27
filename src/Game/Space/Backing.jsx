/*! Open Historia — asking a country to back him in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same few lines on a country's card on the Political map and on the Space screen: whether it backs him, what it sends, and what it takes where it
// doesn't yet. All of it is runtime/space/age/backers.js, and none of it is told to the AI.
import React, { useMemo } from "react";
import { BACKS_AT, backersAmong, backingOf, withBacker, withoutBacker } from "../../runtime/space/age/backers.js";
import { backedPeople, backedPrice, SENDS, wouldAdd } from "../../runtime/space/age/backing.js";
import { Folded } from "../PoliticalMap/Folded.jsx";
import { openPower } from "../GameUI/power/openPower.js";
import { shutSpace } from "./openSpace.js";
import { daySaid } from "./spaceView.js";
import { useSpaceSaid } from "./useSpaceSaid.js";
import "./countries.css";

const many = (value) => Math.round(value).toLocaleString("en-GB"), hundredths = (part) => Number((part * 100).toFixed(1));
const GIVES = { people: (some) => `Up to ${many(some)} more people a month, as your colonies have room, and each fills quicker.`, works: (some) => `Ships and buildings cost ${hundredths(some)}% less.` };
// What all who send the same bring him together.
const ALL = { people: (world, date) => `All who send people: up to ${many(backedPeople(world, date))} a month.`, works: (world, date) => `All who send factories: ${hundredths(1 - backedPrice(world, date))}% off what you build.` };

// Where a grip is won: the Power screen, at that country.
const Win = ({ country }) => <div className="oh-backing-do"><button type="button" className="oh-win-quiet" onClick={() => { shutSpace(); openPower({ place: country, tab: "standing" }); }}>Win more grip there</button></div>;

export function Backing({ world, country, player, when, said }) {
  const { date } = when, { back, say, may } = useMemo(() => backingOf(world, country, { date, player }), [world, country, date, player]), ask = (sends) => void said.write((was) => withBacker(was, player, country, sends, when));
  if (!back) return <>
    <p>{may ? `Your grip there is ${say}, so it says yes. Choose what it sends.` : `It backs you once you are an Insider there, with a grip of ${BACKS_AT}. Yours is ${say} now.`}</p>
    <div className="oh-backing">{Object.entries(SENDS).map(([key, one]) => <button type="button" key={key} disabled={said.busy || !may} onClick={() => ask(key)}><b>{one.name}</b><span>{GIVES[key](wouldAdd(world, key, date))}</span></button>)}</div>
    {!may && <Win country={country} />}
  </>;
  const other = Object.keys(SENDS).find((key) => key !== back.sends);
  return <>
    <p>{back.off ? `It stopped on ${daySaid(back.off)}: your grip there is ${say}, and it takes ${BACKS_AT}. It begins again by itself once you have it back.` : `It ${SENDS[back.sends].sent}, since ${daySaid(back.since)}.`}</p>
    {back.off && <Win country={country} />}
    {!back.off && <p>{ALL[back.sends](world, date)}</p>}
    <div className="oh-backing-do"><button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => ask(other)}>{other === "people" ? "Have its people instead" : "Have its factories instead"}</button><button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => void said.write((was) => withoutBacker(was, country))}>Stop</button></div>
  </>;
}
// Before he has pressed any: who backs him, who would, and those he is nearest to.
const FIRST = 6;
export function Backers({ world, player, date, onPick }) {
  const all = useMemo(() => backersAmong(world, { date, player }).sort((a, b) => Boolean(b.back) - Boolean(a.back)), [world, date, player]);
  return <article>
    <small>Backing you</small>
    <p>Countries send you people or factories once you are an Insider there, with a grip of {BACKS_AT}. {all.length ? "" : "Press any country to see yours."}</p>
    {all.slice(0, FIRST).map(({ country, back, say, may }) => <button type="button" className="oh-win-row" key={country} onClick={() => onPick(country)}><span data-no-translate="">{country}</span><em>{back && !back.off ? (back.sends === "people" ? "Sends its people" : "Sends its factories") : may ? "Would if you ask" : `Your grip is ${say}`}</em></button>)}
  </article>;
}
// On a country's card on the Political map.
export function BackHere({ world, country, player, date, round }) {
  const said = useSpaceSaid({ player, date, round }), { back, say, may } = useMemo(() => backingOf(world, country, { date, player }), [world, country, date, player]);
  // (Open from the start only where he can ask now.)
  return <Folded name="Backing you in space" first={may && !back} says={back ? (back.off ? "Stopped" : back.sends === "people" ? "Sends its people" : "Sends its factories") : may ? "Would if you ask" : `Your grip is ${say} of ${BACKS_AT}`}><Backing {...{ world, country, player, said }} when={{ date, round }} />{said.error && <p role="alert" className="warn">{said.error}</p>}</Folded>;
}
