/*! Open Historia — his home and family, and what he remembers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The household's records as pages of the People screen: what was Home and Bloodline, and Chronicle (Lovers & Log and Affairs are LustTab.jsx). The lists and
// forms are the household's own (household.jsx, HomeLife.jsx), each writing what it always wrote.
import React, { useMemo, useState } from "react";
import { comeAfterHim, normalizeHousehold } from "../../../runtime/household.js";
import { normalizeCharacter } from "../../../runtime/character.js";
import { ageNow } from "../../../runtime/ages.js";
import { livingWith } from "../../../runtime/expecting.js";
import { residentsOf } from "../../../runtime/property.js";
import { memoriesIn } from "../../../runtime/phoneLife.js";
import { Expecting } from "../expecting.jsx";
import { HomeLife } from "../HomeLife.jsx";
import { ChronicleList, RecordList, toYou } from "../household.jsx";
import { card, field, pill } from "../window/kit.js";
import { Link } from "../window/Link.jsx";
import { Past } from "./PersonPage.jsx";
import { fold, pastWith } from "./model.js";

const Part = ({ title, children }) => <article className="ohc-card" aria-label={title}><small>{title}</small>{children}</article>;
const Name = ({ circle, name }) => { const known = circle.people.find((person) => fold(person.name) === fold(name)); return known ? <Link to={{ kind: "person", id: known.id, name: known.name }}>{known.name}</Link> : <span data-no-translate>{name}</span>; };

export function HomeTab({ world, people, date, open, onTree }) {
  const { circle, household, locked, busy, home: write } = people, sheet = normalizeCharacter(world?.character), home = sheet.possessions.find((item) => item.home);
  const family = circle.people.filter((person) => person.stage === "family" || person.stage === "wife"), living = livingWith(world, date, home ? residentsOf(home) : []);
  const list = { locked, busy, write, household, onOpen: open };
  return <>
    <div className="oh-win-two">
      <Part title="Home">
        {home ? <div className="pol-line"><span>You live at</span><b data-no-translate>{home.name}</b></div> : <p>{world?.schedule?.settings?.home || "No home of yours is kept yet."}</p>}
        <div className="pol-line"><span>Lives with you</span><b>{living.length ? living.map((name, at) => <React.Fragment key={name}>{at ? ", " : ""}<Name circle={circle} name={name} /></React.Fragment>) : "Nobody yet"}</b></div>
      </Part>
      <Part title="Family">
        {family.map((person) => { const age = ageNow(person, date); return <div className="pol-line" key={person.id}><span data-no-translate>{person.stage === "wife" ? "Wife" : toYou(person.relationship || person.title || "Family")}</span><b><Name circle={circle} name={person.name} /><em>{person.status === "dead" ? "Passed away" : age}</em></b></div>; })}
        <div className="pol-line"><span>Children</span><b data-no-translate>{household.children.length || "None"}</b></div>
        {[...comeAfterHim(household)].some((one) => !one.died) && <div className="pol-line"><span>Grandchildren and those after them</span><b data-no-translate>{[...comeAfterHim(household)].filter((one) => !one.died).length}</b></div>}
        {!locked && <div className="oh-person-press"><button type="button" data-strong onClick={onTree}>Family tree</button></div>}
      </Part>
    </div>
    <Part title="Your children, and on the way"><Expecting /></Part>
    <details className="ohc-card oh-fold"><summary>Change the records by hand</summary>
      <small>On the way</small><RecordList collection="pregnancies" records={household.pregnancies} empty="No pregnancies." {...list} />
      <small>Your children</small><RecordList collection="children" records={household.children} empty="No children yet." {...list} household={null} onOpen={null} />
      {household.family?.length > 0 && <><small>Those who come after your children</small><RecordList collection="family" records={household.family} empty="" adding={false} {...list} household={null} onOpen={null} /></>}
    </details>
    {!locked && <Part title="Your time at home"><HomeLife household={household} schedule={world?.schedule} character={world?.character} circle={circle} busy={busy} styles={{ field, card, pill }} send={people.routine} /></Part>}
  </>;
}

export function MemoriesTab({ world, rows, people }) {
  const [who, setWho] = useState(""), { household, locked, busy, home: write } = people;
  const past = useMemo(() => {
    const rowsOf = memoriesIn(world);
    return rows.map((one) => ({ one, told: pastWith(world, one, rowsOf) })).filter(({ told }) => told.length).sort((a, b) => b.told.length - a.told.length);
  }, [world, rows]);
  const chosen = past.find(({ one }) => one.name === who);
  return <>
    {past.length > 0 && <label className="oh-people-find"><small>With</small><select value={who} onChange={(event) => setWho(event.target.value)}><option value="">Everyone</option>{past.map(({ one, told }) => <option key={one.name} value={one.name} data-no-translate="">{`${one.name} (${told.length})`}</option>)}</select></label>}
    {chosen ? <Past key={who} title="What you'll both remember" rows={chosen.told} /> : <Part title="What you'll remember"><ChronicleList records={[...normalizeHousehold(household).chronicle].reverse()} locked={locked} busy={busy} write={write} /></Part>}
  </>;
}
