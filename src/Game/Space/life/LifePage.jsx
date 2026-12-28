/*! Open Historia — life on other worlds, on the card of the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The young peoples he has met and the book of life, each in a list; one that is pressed has its own card: `pick` is a people ("young-1") or a world
// ("p:tau-ceti:3"). Before there is anything it says how to find some. All of it is runtime/space/age/young.js and lifeFound.js; nothing is told to the AI.
import React from "react";
import { ruleNumber } from "../../../runtime/rules/numbers.js";
import { bookOf, knownOn, withLifeName } from "../../../runtime/space/age/lifeFound.js";
import { placeName } from "../../../runtime/space/places.js";
import { youngMet, youngOnWorld, warns } from "../../../runtime/space/age/young.js";
import { LifePicture } from "./LifePicture.jsx";
import { YoungCard } from "./YoungCard.jsx";
import "./life.css";

const DOES = { alone: "", watch: "You are watching them", trade: "You trade with them", help: "You are helping them" };
export const knownSaid = ({ all, known }) => `${all === 1 ? "1 kind" : `${all} kinds`}, ${known.length === all ? "all known" : `${known.length} known`}`;
// (The small picture in a row is of an animal, where one is known: a plant stands thin and high in it.)
const shown = (known) => known.find(({ rooted }) => !rooted) || known[0];
/** One of the young peoples in a row that opens its card. */
export const YoungRow = ({ one, onOpen }) => <button type="button" className="oh-life-row" onClick={onOpen}><span><b data-no-translate="">The {one.people.name}</b><em>{one.stands}{DOES[one.deal] && `. ${DOES[one.deal]}`}</em></span></button>;

export function LifePage(shared) {
  const { world, when, pick, onPick } = shared, { date } = when;
  const one = youngMet(world, date).find(({ id }) => id === pick); if (one) return <YoungCard key={pick} {...shared} one={one} />;
  if (pick.startsWith("p:")) return <WorldPage key={pick} {...shared} place={pick} />;
  const met = youngMet(world, date), book = bookOf(world, date), months = Math.round(ruleNumber(world, "o-life-months")), days = ruleNumber(world, "o-life-days"), useful = ruleNumber(world, "o-life-use"), first = ruleNumber(world, "o-young-first");
  return <>
    <article>
      <small>Peoples you have met</small>
      {met.length ? <div className="oh-life-list">{met.map((each) => <YoungRow key={each.id} one={each} onOpen={() => onPick(each.id)} />)}</div>
        : <p>Nobody yet. Somewhere out there are thirty peoples who have never left their own world. {Number.isFinite(first) && `You meet the first once you have ${first} regions of the galaxy.`} You meet the others when your ships come to their star or your people to their region.</p>}
    </article>
    <article>
      <small>The book of life</small>
      {book.length ? <div className="oh-life-list">{book.map((each) => <button type="button" className="oh-life-row" key={each.place} onClick={() => onPick(each.place)}>{each.known[0] && <LifePicture kind={shown(each.known)} place={each.place} size={64} />}<span><b data-no-translate="">{each.name}</b><em>{knownSaid(each)}</em></span></button>)}</div>
        : <p>Nothing is known to live anywhere but on the Earth. Send a ship to another star, and it sees the largest of what lives there from orbit.</p>}
      {Number.isFinite(months) && <p className="oh-space-under">Your people find another kind every {months} months on a world they live on. Each does {days === 1 ? "a day" : `${days} days`} of research at once, in everything you have under way, and one that is of use to people {useful} days.</p>}
    </article>
  </>;
}

// One world of the book: everything known to live there, each with its picture and a name he can change.
function WorldPage({ world, when, said, go, onPick, place }) {
  const { date } = when, now = knownOn(world, place, date), people = youngOnWorld(world, place, date);
  return <>
    <article>
      <button type="button" className="oh-win-quiet" onClick={() => onPick("")}>‹ All of them</button>
      <h3 data-no-translate="">{placeName(place)}</h3>
      <p>{knownSaid(now)}.{now.more > 0 && (now.known.length ? " Your people find the others once they live there." : " All of it is under the ice, where nobody sees it from orbit. Your people find it once they live there.")}</p>
      <button type="button" className="oh-win-row" onClick={() => go({ place, level: 1 })}><span>The world itself</span><em>Go there</em></button>
      {people && <YoungRow one={people} onOpen={() => onPick(people.id)} />}
    </article>
    {now.known.map((kind) => <article key={kind.id} className="oh-life-kind">
      <LifePicture kind={kind} place={place} size={320} />
      <label><span className="oh-life-hidden">Its name</span><input key={kind.name} defaultValue={kind.name} maxLength={40} disabled={said.busy} data-no-translate="" onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }} onBlur={(event) => { const name = event.target.value; if (name.trim() !== kind.name) void said.write((was) => withLifeName(was, place, kind.id, name, when)); }} /></label>
      {kind.was && <p className="oh-space-under">First called {kind.was}. Empty the name to have it back.</p>}
      <p>{kind.says}</p>
    </article>)}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
  </>;
}

/** On the card of a world: who lives there, and what. */
export function LifeHere({ place, world, when, onLife }) {
  const now = knownOn(world, place, when.date), people = youngOnWorld(world, place, when.date); if (!now.all && !people) return null;
  return <article>
    <small>What lives here</small>
    {people && <YoungRow one={people} onOpen={() => onLife(people.id)} />}
    {now.all > 0 && <button type="button" className="oh-life-row" onClick={() => onLife(place)}>{now.known[0] && <LifePicture kind={shown(now.known)} place={place} size={64} />}<span><b>Something lives here</b><em>{knownSaid(now)}</em></span></button>}
  </article>;
}
/** How many of the peoples may soon fight each other over his help, for the number on the page's tab. */
export const youngWarnings = (world, date) => youngMet(world, date).filter((one) => one.deal === "help" && warns(world, one)).length;
