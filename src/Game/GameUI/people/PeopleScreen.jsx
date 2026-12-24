/*! Open Historia — the People screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everybody on one screen (docs/integration/one-look/plan.md; "we also need one for "random" people we haven't met, people we know etc",
// HazePURPLEx, 2026-12-23): his circle, people he knows, those he hasn't met, his family, his followers, what happened, and what only he sees.
// It stands where the Inner Circle and the Household stood, and keeps what they kept, where they kept it. Who is on which page is worked out in
// runtime/peoplePages.js. Nothing on it is sent to the AI.
import React, { useEffect, useMemo, useState } from "react";
import { normalizeCircle } from "../../../runtime/circle.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { getActiveWorldDirection, isFeatureEnabled, useActiveFeatures } from "../../../runtime/gameFeatures.js";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { dueSoon, keepsHousehold, normalizeHousehold } from "../../../runtime/household.js";
import { inPowerWhere } from "../../../runtime/inPower/index.js";
import { peoplePages } from "../../../runtime/peoplePages.js";
import { ADVISOR_PROMPT_EVENT, normalizeQuickCommands } from "../../../runtime/quickCommands.js";
import { normalizeRostra, profileOf as rostraProfileOf, withFollow } from "../../../runtime/rostraPeople.js";
import { socialFeedView } from "../../../runtime/socialFeed.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { HomeLife } from "../HomeLife.jsx";
import { AffairsTab } from "../affairsTab.jsx";
import { BedroomTab } from "../bedroom.jsx";
import { PersonForm } from "../circleForm.jsx";
import { card as box, field, pill } from "../circleKit.jsx";
import { CultsTab } from "../cults.jsx";
import { BlackCards, ChronicleList, GiveCard, LogTable, RecordList, SettingsForm } from "../household.jsx";
import { usesPhoneForChats } from "../hudDock.js";
import { RecordChangesList } from "../recordChanges.jsx";
import { useUnseenEventIds } from "../useUnseenEvents.js";
import { OneWindow } from "../window/OneWindow.jsx";
import { Link } from "../window/Link.jsx";
import { afresh, goTo } from "../window/trail.js";
import { PersonCard, colourOf } from "./PersonCard.jsx";
import { PersonPage } from "./PersonPage.jsx";
import { PEOPLE_TABS, onWantedPeople, takeWantedPeople } from "./openPeople.js";
import { useRecords } from "./useRecords.js";
import "./people.css";

const MANY = 12, FEW = 9, DEEDS = 20;
const selectGame = (game) => ({ country: String(game?.country ?? ""), gameDate: String(game?.gameDate ?? ""), round: Number(game?.round) || 0 });
const PRIVATE = [["lovers", "Lovers and the log"], ["affairs", "Affairs"], ["bedroom", "Bedroom"], ["cards", "Black cards"], ["changes", "Changes"], ["settings", "Settings"]];
// What a long circle can be narrowed to, each only while somebody is in it.
const ONLY = [["wife", "Wives"], ["girlfriend", "Girlfriends"], ["dating", "Dating"], ["talking", "Talking"], ["friend", "Friends"], ["family", "Family"]].map(([stage, name]) => [stage, name, (row) => row.card?.stage === stage])
  .concat([["work", "Works for you", (row) => row.card?.group === "circle"], ["secret", "Secret agents", (row) => row.card?.group === "secret"], ["against", "Against you", (row) => row.card?.standing === "hostile"]]);
const fits = (row, words) => [row.name, row.what, row.tie, row.heard, row.card?.where, row.card?.title, row.card?.role].some((said) => String(said || "").toLowerCase().includes(words));
// Where he was last, while the page is open.
let kept = { tab: "circle", person: "", part: "lovers" };

const Section = ({ name, children }) => <section aria-label={name}><small>{name}</small>{children}</section>;
function Grid({ people, cardOf }) {
  const [all, setAll] = useState(false);
  return <><div className="oh-who-grid">{(all ? people : people.slice(0, FEW)).map(cardOf)}</div>
    {people.length > FEW && <button type="button" className="oh-win-quiet" onClick={() => setAll((was) => !was)}>{all ? "Show fewer" : `Show all ${people.length}`}</button>}</>;
}
// What happened with everybody, the latest first: what their cards keep.
function Deeds({ circle }) {
  const [shown, setShown] = useState(DEEDS);
  const rows = circle.people.flatMap((person) => person.deeds.map((deed) => ({ ...deed, name: person.name, id: person.id }))).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  if (!rows.length) return <p>Nothing yet. What you do with somebody is kept here as the story goes.</p>;
  return <><div className="oh-who-when">{rows.slice(0, shown).map((row, at) => <div key={`${row.id}${row.date}${at}`}><time data-no-translate>{formatGameDateReadable(row.date, "D MMM YYYY") || row.date}</time><span><Link to={{ kind: "person", id: row.id, name: row.name }}>{row.name}</Link> <span data-no-translate>{row.text}</span></span></div>)}</div>
    {rows.length > shown && <button type="button" className="oh-win-quiet" onClick={() => setShown((was) => was + DEEDS)}>Show more</button>}</>;
}

export function PeopleScreen({ onClose }) {
  const world = useRuntimeState("world", (value) => value), game = useRuntimeState("game", selectGame), date = game?.gameDate || "", player = game?.country || "";
  const texting = useRuntimeState("world", usesPhoneForChats), features = useActiveFeatures();
  const [at, setAt] = useState(() => { const wanted = takeWantedPeople(); return wanted ? { ...kept, person: wanted.person, tab: wanted.tab || kept.tab, part: wanted.part || kept.part } : kept; });
  const [editing, setEditing] = useState(null), [find, setFind] = useState(""), [only, setOnly] = useState("");
  const go = (next) => { setEditing(null); setFind(""); setAt((was) => ({ ...was, person: "", ...next })); };
  useEffect(() => onWantedPeople(() => { const wanted = takeWantedPeople(); if (wanted) { setEditing(null); setFind(""); setAt((was) => ({ ...was, person: wanted.person, tab: wanted.tab || was.tab, part: wanted.part || was.part })); } }), []);
  useEffect(() => { kept = at; }, [at]);
  // (What he asks his Advisor from here is in the Advisor's box: this makes way for it.)
  useEffect(() => { window.addEventListener(ADVISOR_PROMPT_EVENT, onClose); return () => window.removeEventListener(ADVISOR_PROMPT_EVENT, onClose); }, [onClose]);
  const circle = useMemo(() => normalizeCircle(world?.circle), [world?.circle]), household = useMemo(() => normalizeHousehold(world?.household), [world?.household]);
  const pages = useMemo(() => (world ? peoplePages(world, { date, player, beats: getActiveWorldDirection()?.scriptedEvents || [] }) : null), [world, date, player]);
  const records = useRecords(game, circle), { busy, locked, error, keep } = records;
  const commands = useMemo(() => normalizeQuickCommands(world?.quickCommands).person, [world?.quickCommands]);
  const unread = useUnseenEventIds().size > 0;
  if (!pages) return null;

  const homely = keepsHousehold(world) || isFeatureEnabled(features, "personalScreens");
  const tabs = PEOPLE_TABS.filter(([key]) => homely || !["home", "followers", "private"].includes(key));
  const everybody = [...pages.all, ...pages.unmet.flatMap((part) => part.people)], row = at.person ? everybody.find((one) => one.name.toLowerCase() === at.person.toLowerCase()) : null;
  // (Somebody's page stands under the page they are on, wherever he came from.)
  const pageOf = (one) => (one.part === "heard" ? "unmet" : one.part === "know" || one.part === "gone" ? "know" : "circle");
  const tab = row ? pageOf(row) : tabs.some(([key]) => key === at.tab) ? at.tab : "circle";
  const colour = (one) => colourOf(one, (party) => (world?.politicalActors?.byPolity?.[inPowerWhere(one.name)]?.parties || []).find(({ name, shortName }) => [name, shortName].includes(party))?.color || "");
  // Somebody in power whom he hasn't met has their page on Power: what they want, what he can ask of them, how they lean.
  const open = (one) => goTo(one.person && one.country ? { screen: "power", place: one.country, tab: "politicians", person: one.person } : { screen: "people", tab: pageOf(one), person: one.name, part: at.part });
  const openName = (name) => goTo({ screen: "people", tab, person: name, part: at.part });
  const cardOf = (one) => <PersonCard key={one.key} row={one} colour={colour(one)} onOpen={() => open(one)} />;
  const words = find.trim().toLowerCase(), found = words ? everybody.filter((one) => fits(one, words)) : [];
  const posts = (name) => rostraProfileOf(socialFeedView(world?.socialFeed), name);
  const follows = row ? normalizeRostra(world?.rostra).follows.some((one) => one.author.toLowerCase() === row.name.toLowerCase()) : false;
  const finder = (big = false) => (big || pages.all.length >= MANY) && <section className={big ? "ohc-card" : undefined}><small>Find somebody</small>
    <div className="oh-people-find"><input type="search" aria-label="Find somebody" placeholder="A name, a job or a place" value={find} onChange={(event) => setFind(event.target.value)} style={field} /></div></section>;
  const results = <Section name="Everybody who fits">{found.length ? <Grid people={found} cardOf={cardOf} /> : <p>Nobody you know of fits that.</p>}</Section>;
  const soon = dueSoon(household, date), inCircle = pages.circle.flatMap((part) => part.people), narrowed = inCircle.length >= MANY ? ONLY.filter(([, , test]) => inCircle.some(test)) : [], narrow = narrowed.find(([key]) => key === only);
  const lists = { household, locked, busy, write: keep };
  const add = (more = {}) => setEditing({ group: "people", stage: "met", status: "active", deeds: [], stages: [], ...more });
  const saved = async (draft) => { const name = await records.save(draft); if (name) { setEditing(null); setAt((was) => ({ ...was, person: name })); } };

  const body = () => {
    if (unread) return <p>Finish reading the latest events first. This page has what came of them.</p>;
    if (editing) return <PersonForm key={editing.id || "new"} person={editing} busy={busy} gameDate={date} household={world?.household} onSave={saved} onCancel={() => setEditing(null)} />;
    if (row) return <PersonPage key={row.key} row={row} colour={colour(row)} world={world} date={date} records={records} texting={texting} commands={commands} busy={busy} locked={locked} postsOf={posts} follows={follows}
      onEdit={() => setEditing(row.card)} onAdd={() => add({ name: row.name, role: row.what, stage: row.part === "heard" ? "" : "met" })} onRemoved={() => go({ tab })}
      onFollow={(who, on) => mutateWorldState((was) => ({ ...was, rostra: withFollow(was.rostra, { author: who.author, country: who.country }, on) }))} />;
    if (tab === "circle") return <div className="oh-people-lists">
      {finder()}{words ? results : <>
        {narrowed.length > 1 && <div className="oh-win-top" role="group" aria-label="Show">{[["", "Everyone"], ...narrowed].map(([key, name]) => <button type="button" key={key} aria-pressed={(narrow?.[0] || "") === key} onClick={() => setOnly(key)}>{name}</button>)}</div>}
        {narrow ? <Section name={narrow[1]}><Grid key={narrow[0]} people={inCircle.filter(narrow[2])} cardOf={cardOf} /></Section>
          : pages.circle.map((part) => <Section key={part.key} name={part.name}><Grid people={part.people} cardOf={cardOf} /></Section>)}
        {!pages.circle.length && <p>Nobody yet. People come in as they come into your story, or add one yourself.</p>}</>}
    </div>;
    if (tab === "know") return <div className="oh-people-lists">
      {finder()}{words ? results : <>
        {pages.know.length ? <Grid people={pages.know} cardOf={cardOf} /> : <p>Nobody outside your circle yet.</p>}
        {pages.gone.length > 0 && <details><summary>Passed away ({pages.gone.length})</summary><Grid people={pages.gone} cardOf={cardOf} /></details>}</>}
    </div>;
    if (tab === "unmet") return <div className="oh-people-lists">
      {finder(true)}{words ? results : pages.unmet.length ? pages.unmet.map((part) => <Section key={part.key} name={part.name}><Grid people={part.people} cardOf={cardOf} /></Section>)
        : <p>You haven't heard of anybody you haven't met. They come in from the news, your work and your story.</p>}
    </div>;
    if (tab === "home") return <div className="oh-people-lists">
      {soon.length > 0 && <Section name="Coming up"><div className="ohc-card oh-who-when">{soon.map((one) => <div key={`${one.date}${one.text}`} data-no-translate><time>{one.date ? formatGameDateReadable(one.date, "D MMM YYYY") || one.date : ""}</time><span>{one.text}</span></div>)}</div></Section>}
      {!locked && <Section name="Home"><div className="ohc-card"><HomeLife {...{ household, circle, busy }} schedule={world?.schedule || null} character={world?.character || null} styles={{ field, card: box, pill }} send={(action) => keep(null, { home: true, action })} /></div></Section>}
      <Section name="Expecting"><RecordList collection="pregnancies" onOpen={openName} records={household.pregnancies} {...lists} empty="No pregnancies." /></Section>
      <Section name="Children"><RecordList collection="children" records={household.children} {...lists} empty="No children yet." /></Section>
    </div>;
    if (tab === "followers") return <CultsTab {...lists} onOpen={openName} player={player} />;
    if (tab === "memories") return <div className="oh-people-lists">
      <Section name="What's happened"><div className="ohc-card"><Deeds circle={circle} /></div></Section>
      {homely && <Section name="Your chronicle"><ChronicleList records={[...household.chronicle].reverse()} locked={locked} busy={busy} write={keep} /></Section>}
    </div>;
    return <>
      <div className="oh-win-top" role="group" aria-label="Private">{PRIVATE.map(([key, name]) => <button type="button" key={key} aria-pressed={at.part === key} onClick={() => go({ part: key })}>{name}</button>)}</div>
      {at.part === "lovers" && <div className="oh-people-lists">
        <Section name="Lovers"><RecordList collection="lovers" onOpen={openName} records={household.lovers} {...lists} empty="No lovers yet." /></Section>
        <Section name="The log"><LogTable household={household} locked={locked || busy} write={keep} today={date} onOpen={openName} /></Section>
        <Section name="Standing arrangements"><p>Each time skip logs the nights these cover, once per woman per day.</p><RecordList collection="arrangements" records={household.arrangements} {...lists} empty="No arrangements. Add one here, or tell the Advisor." /></Section>
      </div>}
      {at.part === "affairs" && <AffairsTab {...lists} date={date} />}
      {at.part === "bedroom" && <BedroomTab {...lists} circle={world?.circle ?? null} date={date} />}
      {at.part === "cards" && <><p>Everyone holding your black card. Give one by telling the Advisor, or here.</p>{!locked && <GiveCard household={household} circle={circle} busy={busy} write={keep} />}<BlackCards household={household} locked={locked || busy} write={keep} onOpen={openName} /></>}
      {at.part === "changes" && <RecordChangesList sections={["household"]} />}
      {at.part === "settings" && <SettingsForm household={household} locked={locked} busy={busy} write={keep} />}
    </>;
  };
  return <OneWindow name={row && !editing ? row.name : "People"} className="oh-people" tabs={tabs} tab={tab} onTab={(key) => { afresh("people"); go({ tab: key }); }} page={`${tab}:${at.part}:${row?.key || ""}:${editing ? "edit" : ""}`} onClose={onClose}
    spot={{ screen: "people", tab, person: row?.name || "", part: at.part }} said={row ? row.name : "People"}
    beside={!locked && !row && !editing && !unread && ["circle", "know", "unmet"].includes(tab) && <div className="oh-win-top"><button type="button" onClick={() => add()}>Add somebody</button></div>}>
    {error && <p role="alert" className="oh-people-err">{error}</p>}
    {locked && <p>In a shared game the host keeps your people.</p>}
    {body()}
  </OneWindow>;
}
