/*! Open Historia — people in power, and a page for each © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Look at the quality of womens screens and then compare with politcans" (HazePURPLEx, 2026-12-23 02:37). So each has what the
// women's pages have (sophieTab.jsx): a colour of their own, their party's; a line on how they stand with him; what they want and
// what is in the way; what they've been doing, with dates; and things to press, which put his words in the Advisor's box and send
// nothing by themselves. Who they are is runtime/inPower/; once he has met one, their card in his circle is the one that is kept.
// A real politician has only what is public.
import React, { useState } from "react";
import { diffGameDays, formatGameDateReadable } from "../../../runtime/gameDates.js";
import { bornInPower } from "../../../runtime/inPower/born.js";
import { realPolitician } from "../../../runtime/inPower/index.js";
import { canEditLook } from "../../../runtime/lookAlone.js";
import { askAdvisor } from "../../../runtime/quickCommands.js";
import { mix } from "../../PoliticalMap/paint.js";
import { EditLook } from "../editLook.jsx";
import { FacePick, PhotoOr } from "../people/FacePhoto.jsx";
import { openPersonPage, openTextsWith } from "../personOpen.js";

const PLAIN = "#a8a296", FEW = 6, TOP = 4, STALE = 90;
const HEX = /^#[0-9a-f]{6}$/i;
const colourOf = (person) => (HEX.test(person.colour || "") ? person.colour : PLAIN);
const initials = (name) => name.replace(/\b(Dame|Sir|Lord|Lady|Dr|Prince|King|Queen|Sheikh)\b\.?/g, "").trim().split(/\s+/).map((word) => word[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
const LOCKED = { owes: "Once they owe you", his: "Once they're yours" };
const jobOf = (person) => [person.role, person.party].filter(Boolean).join(" · ");
const askOf = (person, say) => (say === "Ask for a meeting" ? `I ask ${person.name}, ${person.role}, for a meeting.` : `I ask ${person.name}, ${person.role}: "${say}"`);

// Before they have met: what was written of them, but for whoever is on the news every week.
const lineOf = (person, famous) => (person.his ? "On your side. They do what you ask." : person.owes) || person.stands || (famous && (!person.opening || person.real) ? "Knows your name from the news" : person.opening) || "You haven't met";

const Face = ({ person, big = false }) => <span className="oh-face" data-big={big ? "" : undefined} aria-hidden="true" style={{ background: mix(colourOf(person), "#0f1318", 0.55), borderColor: colourOf(person), color: mix(colourOf(person), "#ffffff", 0.7) }}><PhotoOr name={person.name}>{initials(person.name)}</PhotoOr></span>;
const Stands = ({ person }) => (person.his ? <span className="oh-win-badge" data-yours="">Yours</span> : person.owes ? <span className="oh-win-badge">Owes you</span> : null);

function PersonCard({ person, famous, onOpen }) {
  return <button type="button" className="ohc-card oh-person" style={{ "--party": colourOf(person), "--light": mix(colourOf(person), "#ffffff", 0.45) }} onClick={onOpen}>
    <span className="oh-person-top"><Face person={person} /><span><b data-no-translate>{person.name}</b><em data-no-translate>{jobOf(person)}</em></span><Stands person={person} /></span>
    {person.wants && <span className="pol-line"><span>Wants</span><b data-no-translate>{person.wants}</b></span>}
    {!person.his && !person.owes && <span className="oh-person-said" data-no-translate>{lineOf(person, famous)}</span>}
  </button>;
}

// (`world`, `player`, `place`: the game, his own name and the country, for "Edit how they look": the invented ones', met or not. A year of birth is kept of each, inPower/born.js. A real one has a portrait, editLook.jsx; whoever only the record names, like the Queen, has a photo and nothing to press.)
export function PersonPage({ person, listens, famous = false, date = "", world = null, player = "", place = "", onBack }) {
  const born = person.real ? "" : bornInPower(person.id), look = (born && world) || realPolitician(person.name) ? canEditLook(world, person.name, date, { born }) : null;
  // (What they did in the spring is not news in July.)
  const lately = person.lately.filter((one) => !date || (diffGameDays(one.date, date) ?? 0) <= STALE);
  const light = mix(colourOf(person), "#ffffff", 0.45), first = person.name.split(" ").at(-1);
  return <div className="oh-person-page" style={{ "--party": colourOf(person), "--light": light }}>
    <button type="button" className="oh-win-quiet" onClick={onBack}>‹ <span>Everyone in power</span></button>
    <section className="ohc-card oh-person-hero" aria-label={person.name}>
      <FacePick name={person.name}><Face person={person} big /></FacePick>
      <div>
        <h3 data-no-translate>{person.name}</h3>
        <p className="oh-person-line" data-no-translate>{lineOf(person, famous)}</p>
        <p data-no-translate>{[jobOf(person), person.province].filter(Boolean).join(" · ")}</p>
        <div className="oh-person-press">
          {person.met
            ? <><button type="button" data-strong="" onClick={() => openTextsWith({ name: person.name, role: person.role })}>Message them</button><button type="button" onClick={() => openPersonPage(person.name)}>Their page in your circle</button></>
            : <button type="button" data-strong="" onClick={() => askAdvisor(`I find a way to meet ${person.name}, ${person.role}.`)}>Get to meet them</button>}
          {look?.shown && <EditLook name={person.name} you={player} ready={look.ready} why={look.why} world={world} date={date} born={born} origin={place} />}
        </div>
      </div>
      <Stands person={person} />
    </section>
    <div className="oh-win-two">
      {person.wants && <section className="ohc-card"><small>What they want</small>
        <p className="oh-person-want" data-no-translate>{person.wants}</p>
        {person.soFar && <p><span>So far:</span> <span data-no-translate>{person.soFar}</span></p>}
        {person.stuck && <p><span>In the way:</span> <span data-no-translate>{person.stuck}</span></p>}
        <button type="button" className="oh-win-quiet" onClick={() => askAdvisor(`How could I help ${person.name} get this: ${person.wants}?`)}>How could I help?</button>
      </section>}
      {person.asks.length > 0 && <section className="ohc-card"><small>What you can ask</small>
        <p>{person.owes && !person.his ? "They owe you one. Ask, and they'd do it." : listens ? "They'd do what you ask." : "Press one to put it in your own words. They answer for themselves."}</p>
        {person.asks.map((ask) => { const open = ask.open || listens; return <button type="button" key={ask.say} className="oh-win-row" disabled={!open} onClick={() => askAdvisor(askOf(person, ask.say))}><span data-no-translate>{ask.say}</span>{!open && <em>{LOCKED[ask.needs] || "Not yet"}</em>}</button>; })}
      </section>}
      {lately.length > 0 && <section className="ohc-card"><small>Lately</small>
        {lately.map((one) => <div className="oh-person-lately" key={`${one.date}:${one.text}`} data-no-translate><time>{formatGameDateReadable(one.date, "D MMM")}</time><span>{one.text}</span></div>)}
      </section>}
      {person.leans.length > 0 && <section className="ohc-card"><small>How they lean</small>
        {person.leans.map((lean) => <div className="pol-line" key={lean.vote}><span data-no-translate>{lean.vote}</span><b data-no-translate>{lean.side}</b></div>)}
      </section>}
      <section className="ohc-card"><small>What you have</small>
        <p>{person.his ? "They're yours. They vote how you say and tell you things." : person.owes ? "A favour, until you call it in." : <><span>Nothing yet. Do</span> <span data-no-translate>{first}</span> <span>a favour and that changes.</span></>}</p>
      </section>
    </div>
  </div>;
}

// Those he could get to first, the ones nearest his own height before the rest; and whoever is at the top, the leader first.
const HEAD = "Head of state", atTop = (one) => one.weight >= TOP || one.leads || one.role === HEAD;
const near = (one) => (one.his ? 0 : one.owes ? 1 : one.met ? 2 : 3);
function Group({ name, people, famous, onPerson }) {
  const [all, setAll] = useState(false), shown = all ? people : people.slice(0, FEW);
  if (!people.length) return null;
  return <section aria-label={name}><small>{name}</small>
    <div className="oh-people">{shown.map((one) => <PersonCard key={one.id} person={one} famous={famous} onOpen={() => onPerson(one.id)} />)}</div>
    {people.length > FEW && <button type="button" className="oh-win-quiet" onClick={() => setAll(!all)}>{all ? "Show fewer" : <><span>Show all</span> <span data-no-translate>{people.length}</span></>}</button>}
  </section>;
}
export function PoliticiansTab({ people, person, listensTo, grip, date, world = null, player = "", place = "", onPerson }) {
  const one = people.find(({ id }) => id === person), famous = grip.famous;
  if (one) return <PersonPage person={one} listens={listensTo(one)} famous={famous} date={date} world={world} player={player} place={place} onBack={() => onPerson("")} />;
  const height = grip.step + 1, order = (a, b) => near(a) - near(b) || Math.abs(a.weight - height) - Math.abs(b.weight - height) || b.weight - a.weight;
  const yours = people.filter((each) => each.met), rest = people.filter((each) => !each.met);
  return <div className="oh-people-page">
    <Group name="People you know" people={[...yours].sort(order)} famous={famous} onPerson={onPerson} />
    <Group name="Within reach" people={rest.filter((each) => !atTop(each)).sort(order)} famous={famous} onPerson={onPerson} />
    <Group name="At the top" people={rest.filter(atTop).sort((a, b) => Number(b.leads) - Number(a.leads) || b.weight - a.weight)} famous={famous} onPerson={onPerson} />
  </div>;
}
