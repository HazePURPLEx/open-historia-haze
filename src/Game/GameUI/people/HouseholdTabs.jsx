/*! Open Historia — his home and family, the log, and what he remembers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The household's records as pages of the People screen: what was Home and Bloodline, Lovers & Log and Affairs, and Chronicle. The lists and
// forms are the household's own (household.jsx, HomeLife.jsx, affairsTab.jsx), each writing what it always wrote.
import React, { useMemo, useState } from "react";
import { blackCardHolders, normalizeHousehold } from "../../../runtime/household.js";
import { normalizeCharacter } from "../../../runtime/character.js";
import { ageOn } from "../../../runtime/ages.js";
import { residentsOf } from "../../../runtime/property.js";
import { AffairsTab } from "../affairsTab.jsx";
import { Expecting } from "../expecting.jsx";
import { HomeLife } from "../HomeLife.jsx";
import { BlackCards, ChronicleList, GiveCard, LogTable, RecordList, toYou } from "../household.jsx";
import { card, field, pill } from "../window/kit.js";
import { Link } from "../window/Link.jsx";
import { Past } from "./PersonPage.jsx";
import { fold, pastWith } from "./model.js";

const Part = ({ title, children }) => <article className="ohc-card" aria-label={title}><small>{title}</small>{children}</article>;
const Name = ({ circle, name }) => { const known = circle.people.find((person) => fold(person.name) === fold(name)); return known ? <Link to={{ kind: "person", id: known.id, name: known.name }}>{known.name}</Link> : <span data-no-translate>{name}</span>; };

export function HomeTab({ world, people, date, open }) {
  const { circle, household, locked, busy, home: write } = people, sheet = normalizeCharacter(world?.character), home = sheet.possessions.find((item) => item.home);
  const family = circle.people.filter((person) => person.stage === "family" || person.stage === "wife"), living = home ? residentsOf(home) : [];
  const list = { locked, busy, write, household, onOpen: open };
  return <>
    <div className="oh-win-two">
      <Part title="Home">
        {home ? <div className="pol-line"><span>You live at</span><b data-no-translate>{home.name}</b></div> : <p>{world?.schedule?.settings?.home || "No home of yours is kept yet."}</p>}
        <div className="pol-line"><span>Lives with you</span><b>{living.length ? living.map((name, at) => <React.Fragment key={name}>{at ? ", " : ""}<Name circle={circle} name={name} /></React.Fragment>) : "Nobody yet"}</b></div>
      </Part>
      <Part title="Family">
        {family.map((person) => { const age = ageOn(person.born, date); return <div className="pol-line" key={person.id}><span data-no-translate>{person.stage === "wife" ? "Wife" : toYou(person.relationship || person.title || "Family")}</span><b><Name circle={circle} name={person.name} /><em>{person.status === "dead" ? "Passed away" : age}</em></b></div>; })}
        <div className="pol-line"><span>Children</span><b data-no-translate>{household.children.length || "None"}</b></div>
      </Part>
    </div>
    <Part title="Your children, and on the way"><Expecting /></Part>
    <details className="ohc-card oh-fold"><summary>Change the records by hand</summary>
      <small>On the way</small><RecordList collection="pregnancies" records={household.pregnancies} empty="No pregnancies." {...list} />
      <small>Your children</small><RecordList collection="children" records={household.children} empty="No children yet." {...list} household={null} onOpen={null} />
    </details>
    {!locked && <Part title="Your time at home"><HomeLife household={household} schedule={world?.schedule} character={world?.character} circle={circle} busy={busy} styles={{ field, card, pill }} send={people.routine} /></Part>}
  </>;
}

export function LogTab({ world, people, date, open }) {
  const { circle, household, locked, busy, home: write } = people;
  // (A Bride or a girlfriend who is on the lovers' list too: whoever is neither has her card just above.)
  const his = new Set([...household.brides, ...household.girlfriends].map((one) => fold(one.name))), also = household.lovers.filter((lover) => lover.bride || his.has(fold(lover.name)));
  const list = { locked, busy, write, household, onOpen: open };
  return <>
    <Part title="The log"><LogTable household={household} locked={locked || busy} write={write} today={date} onOpen={open} /></Part>
    <Part title="Agreed nights"><p className="oh-people-note">Each time skip logs the nights these cover, once for each of them a day.</p><RecordList collection="arrangements" records={household.arrangements} empty="None yet. Add one here, or tell your Advisor." {...list} onOpen={null} /></Part>
    <Part title="Lovers"><AffairsTab household={household} date={date} locked={locked} busy={busy} write={write} onOpen={open} /></Part>
    {also.length > 0 && <Part title="Lovers who are yours now"><RecordList collection="lovers" records={also} empty="" {...list} adding={false} /></Part>}
    <Part title="Your black card"><p className="oh-people-note">Everyone holding one. Give one here, on their page, or by telling your Advisor.</p>
      {!locked && <GiveCard household={household} circle={circle} busy={busy} write={write} />}
      {blackCardHolders(household).length > 0 && <BlackCards household={household} locked={locked || busy} write={write} onOpen={open} />}
    </Part>
  </>;
}

export function MemoriesTab({ world, rows, people }) {
  const [who, setWho] = useState(""), { household, locked, busy, home: write } = people;
  const past = useMemo(() => rows.map((one) => ({ one, told: pastWith(world, one) })).filter(({ told }) => told.length).sort((a, b) => b.told.length - a.told.length), [world, rows]);
  const chosen = past.find(({ one }) => one.name === who);
  return <>
    {past.length > 0 && <label className="oh-people-find"><small>With</small><select value={who} onChange={(event) => setWho(event.target.value)}><option value="">Everyone</option>{past.map(({ one, told }) => <option key={one.name} value={one.name} data-no-translate="">{`${one.name} (${told.length})`}</option>)}</select></label>}
    {chosen ? <Past key={who} title="What you'll both remember" rows={chosen.told} /> : <Part title="What you'll remember"><ChronicleList records={[...normalizeHousehold(household).chronicle].reverse()} locked={locked} busy={busy} write={write} /></Part>}
  </>;
}
