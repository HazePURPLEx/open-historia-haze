/*! Open Historia — the People screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everybody in his life in one place ("we also need one for "random" people we haven't met, people we know etc", HazePURPLEx, 2026-12-23
// 21:36; docs/integration/one-look/plan.md): his circle, the people he knows and those he hasn't met, one page each; and his home and family,
// his followers, what he remembers with them, and how much each of them wants him (with the log). Till 2026-12-24 it was the Inner Circle and the Household, two panels. On the one
// window (window/OneWindow.jsx). Nothing on it is sent to the AI by being read.
import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { getLibraryState } from "../../../runtime/library.js";
import { getActiveWorldDirection } from "../../../runtime/gameFeatures.js";
import { normalizeCircle } from "../../../runtime/circle.js";
import { dueSoon, normalizeHousehold } from "../../../runtime/household.js";
import { ORDERS } from "../../../runtime/lust.js";
import { lifeOnMap } from "../../../runtime/lifeOnMap.js";
import { hasUpThere } from "../../../runtime/space/age/upThere.js";
import { canEditOwnLook } from "../../../runtime/lookAlone.js";
import { invitationsOpen } from "../../../runtime/personalLife.js";
import { ADVISOR_PROMPT_EVENT, normalizeQuickCommands } from "../../../runtime/quickCommands.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { mix } from "../../PoliticalMap/paint.js";
import { MARK_LABEL } from "../../../runtime/marks.js";
import { getPlaceFinder, subscribePlaceFinder } from "../../Map/whereHeIs.js";
import { keepsBedroom } from "../../../runtime/bedroom.js";
import LifeCardsHost from "../lifeCards/LifeCardsHost.jsx";
import { BedroomTab } from "../bedroom.jsx";
import { PersonForm } from "../circleForm.jsx";
import { LOOKS_LABEL, looksBadge } from "../circleKit.jsx";
import { CultsTab } from "../cults.jsx";
import { SettingsForm, toYou } from "../household.jsx";
import { usesPhoneForChats } from "../hudDock.js";
import { useOwnPages } from "../menu/clear.js";
import { LOVE_TABS, lastPage, leftOn, ownPageOf } from "../menu/ownPages.js";
import { askForScene } from "../sceneOpen.js";
import { followPersonRequests, openPersonPage } from "../personOpen.js";
import { RecordChangesList } from "../recordChanges.jsx";
import { OneWindow } from "../window/OneWindow.jsx";
import { FamilyTree } from "./FamilyTree.jsx";
import { HomeTab, MemoriesTab } from "./HouseholdTabs.jsx";
import { LustTab } from "./LustTab.jsx";
import { Face, LOOKS_BIG, PersonPage } from "./PersonPage.jsx";
import { PlansPage } from "./PlansPage.jsx";
import { ScenesPage } from "./ScenesPage.jsx";
import { StrangerPage } from "./StrangerPage.jsx";
import { UpThereTab } from "./UpThere.jsx";
import { lookForSomebody, sayOfFinding, useFinding } from "./finding.js";
import { GROUPS, TABS, everybody, fold, midLine, narrowings } from "./model.js";
import { NEW_GROUPS, fits, strangersOf } from "./strangers.js";
import { clip, ofYou } from "./text.js";
import { usePeople } from "./usePeople.js";
import "./people.css";

const selectGame = (game) => ({ country: String(game?.country ?? ""), gameDate: String(game?.gameDate ?? ""), round: Number(game?.round) || 0 });
const whole = (value) => value;
const FIRST = 9, MANY = 12;
const Find = ({ find, onFind }) => <label className="oh-people-find"><small>Find somebody</small><input type="search" placeholder="A name, a job or a place" autoComplete="off" value={find} onChange={(event) => onFind(event.target.value)} /></label>;
// Where he was last, while the page is open.
const START = Object.freeze({ tab: "circle", name: "", who: "", toAnswer: false });
let kept = START, keptIn = "";

// How they look, on every card of somebody rated: the number here, its word on their page.
const LooksNumber = ({ rating }) => (rating ? <span className="oh-person-looks" title={LOOKS_LABEL[rating]} aria-label={`Attractiveness ${rating} out of 10`} data-no-translate style={{ ...looksBadge(rating), ...LOOKS_BIG }}>{rating}</span> : null);
const Tile = ({ one, line, onOpen }) => <button type="button" className="ohc-card oh-person" data-oh-person={one.name} style={{ "--party": one.colour, "--light": mix(one.colour, "#ffffff", 0.45) }} onClick={onOpen}>
  <span className="oh-person-top"><Face name={one.name} colour={one.colour} /><span><b data-no-translate>{one.name}</b><em data-no-translate>{line}</em></span><LooksNumber rating={one.rating || one.card?.rating} /></span>
  {one.wants && <span className="oh-person-wants"><span>Wants</span> <b data-no-translate>{midLine(one.wants)}</b></span>}
  {one.owes && <span className="oh-person-wants"><span>Owes you</span> <b data-no-translate>{midLine(one.owes)}</b></span>}
  {one.heard && <span className="oh-person-wants"><span>You've heard:</span> <b data-no-translate>{clip(one.heard, 130)}</b></span>}
  {one.said && <span className="oh-person-wants" data-no-translate>{clip(one.said, 130)}</span>}
  {one.good && <span className="oh-person-wants"><span>Your Talent Eye:</span> <b data-no-translate>{clip(one.good, 130)}</b></span>}
</button>;
const lineOf = (one) => [clip(ofYou(one.job), 90), toYou(one.tie)].filter(Boolean).join(" · ");
// Some of them, under a heading; the rest behind "Show all".
function Tiles({ name = "", people, line = lineOf, onOpen, first = FIRST }) {
  const [all, setAll] = useState(false);
  if (!people.length) return null;
  return <section aria-label={name || undefined}>{name && <small>{name}</small>}
    <div className="oh-people">{(all ? people : people.slice(0, first)).map((one) => <Tile key={one.key || one.name} one={one} line={line(one)} onOpen={() => onOpen(one)} />)}</div>
    {people.length > first && <button type="button" className="oh-win-quiet" onClick={() => setAll(!all)}>{all ? "Show fewer" : <><span>Show all</span> <span data-no-translate>{people.length}</span></>}</button>}
  </section>;
}

// Somebody new, before anything is said of them.
const SOMEBODY = Object.freeze({ group: "people", stage: "met", status: "active", deeds: [], stages: [] });
export function PeopleScreen({ onClose }) {
  const game = useRuntimeState("game", selectGame), world = useRuntimeState("world", whole), texting = useRuntimeState("world", usesPhoneForChats);
  const date = game?.gameDate || "", player = game?.country || "", apart = useOwnPages();
  const campaign = getLibraryState()?.activeGameId || "";
  const [first] = useState(() => (keptIn !== campaign ? START : apart && ownPageOf("people", kept.tab) ? { ...START, tab: lastPage("people") } : kept)), [at, setAt] = useState(first), [editing, setEditing] = useState(null), [narrow, setNarrow] = useState(""), [find, setFind] = useState(""), [order, setOrder] = useState(ORDERS[0][0]);
  const go = (next) => { people.setError(""); setEditing(null); setAt((was) => ({ ...was, name: "", who: "", toAnswer: false, ...next })); };
  useEffect(() => { kept = { ...at, toAnswer: false }; keptIn = campaign; leftOn("people", at.tab); }, [at, campaign]);
  // (Somebody's page asked for from the family tree isn't the tree again.)
  useEffect(() => followPersonRequests("people", ({ tab, name, who, add: wanted, find: looked }) => { setEditing(wanted ? { ...SOMEBODY, ...(name ? { name } : {}) } : null); setNarrow(""); setFind(looked || ""); setAt((was) => ({ tab: tab || (who ? "new" : was.tab === "tree" ? "circle" : was.tab), name: wanted ? "" : name, who })); }), []);
  // (What he asks his Advisor from here is in the Advisor's box: this makes way for it, and is where he left it when he comes back.)
  useEffect(() => { window.addEventListener(ADVISOR_PROMPT_EVENT, onClose); return () => window.removeEventListener(ADVISOR_PROMPT_EVENT, onClose); }, [onClose]);

  const circle = useMemo(() => normalizeCircle(world?.circle), [world]), household = useMemo(() => normalizeHousehold(world?.household), [world]);
  const people = { ...usePeople({ game, circle, world }), circle, household };
  const rows = useMemo(() => everybody(world, date), [world, date]);
  const finder = useSyncExternalStore(subscribePlaceFinder, getPlaceFinder, getPlaceFinder), places = useMemo(() => new Map(lifeOnMap(world, date, finder).things.filter((thing) => ["circle", "friend", "agent", "people"].includes(thing.kind)).map((thing) => [fold(thing.name), thing])), [world, date, finder]);
  const near = useMemo(() => new Set([...places.values()].filter((thing) => thing.nearHim).map((thing) => fold(thing.name))), [places]);
  const strangers = useMemo(() => strangersOf(world, rows, { date, player, beats: getActiveWorldDirection()?.scriptedEvents || [], near }), [world, rows, date, player, near]);
  const commands = normalizeQuickCommands(world?.quickCommands ?? null).person;
  if (!world) return null;
  // (The family tree is the whole of the window: FamilyTree.jsx. `name`: whose, where it isn't his own.)
  if (at.tab === "tree" && !people.locked) return <FamilyTree key={at.name} world={world} date={date} player={player} who={at.name} pages={new Set(rows.map((each) => fold(each.name)))} onWho={(name) => go({ tab: "tree", name })} onOpen={openPersonPage} onBack={() => go({ tab: "home" })} onClose={onClose} />;

  const one = at.name ? rows.find((each) => fold(each.name) === fold(at.name)) : null, stranger = !one && (at.who ? strangers.find((each) => each.key === at.who) : at.name ? strangers.find((each) => fold(each.name) === fold(at.name)) : null);
  const way = one?.place === "new" ? strangers.find((each) => each.card?.id === one.card.id) : null;
  const shown = one || stranger, love = apart && !one && !stranger && !editing && ownPageOf("people", at.tab), tabs = (love ? LOVE_TABS : TABS.filter(([key]) => !apart || !ownPageOf("people", key))).filter(([key]) => (!people.locked || key !== "home") && (key !== "space" || hasUpThere(world)) && (key !== "scenes" || canEditOwnLook(world.character?.born, date).shown)), tab = tabs.some(([key]) => key === at.tab) ? at.tab : tabs[0][0], windowName = love ? love.name : "People";
  // (The list somebody is on is the page he is on, wherever he came from.)
  const menu = editing ? tab : one ? one.place : stranger ? "new" : tab;
  const open = (each) => go(each.card || !each.key ? { name: each.name } : { who: each.key });
  // (From a window of its own their page is another window, with a Back to this.)
  const openName = (name) => (love ? openPersonPage(name) : go({ name }));
  const choices = narrowings(rows, household), chosen = choices.find(({ key }) => key === narrow) || null;
  const add = () => setEditing({ ...SOMEBODY, group: narrow === "works" ? "circle" : narrow === "secret" ? "secret" : "people", stage: ["talking", "dating", "girlfriend", "wife", "ex"].includes(narrow) ? narrow : narrow === "friends" ? "friend" : "met" });
  // (Only what can still be answered, and from here: nobody missing, and nobody in a shared game.)
  const waiting = people.locked ? [] : rows.filter((each) => !each.gone && invitationsOpen(household, each.card, date).length);
  const soon = dueSoon(household, date), typed = find.trim();
  const lists = { rows: typed ? rows.filter((each) => fits(each, typed)) : rows, open, typed }, many = rows.filter((each) => each.place === tab).length >= MANY || typed;
  return <OneWindow name={editing ? (editing.id ? editing.name : "Add somebody") : shown ? shown.name : windowName} className="oh-people-screen" tabs={tabs} tab={menu} onTab={(key) => { setNarrow(""); setFind(""); go({ tab: key }); }} page={`${menu}:${at.name}:${at.who}:${editing ? "edit" : ""}`}
    spot={{ screen: "people", tab: menu, name: one ? one.name : "", who: stranger ? stranger.key : "" }} said={shown ? shown.name : windowName} up={editing ? { said: editing.id ? editing.name : "People", go: () => setEditing(null) } : shown ? { said: "People", go: () => go({ tab: menu }) } : null} onClose={onClose}
    hold={Boolean(editing)}
    beside={!shown && !editing && ["circle", "know"].includes(tab) && <div className="oh-win-top" role="group" aria-label="Show">
      {choices.length > 1 && <select aria-label="Show" value={narrow} onChange={(event) => setNarrow(event.target.value)}><option value="">Everyone</option>{choices.map(({ key, label, people: who }) => <option key={key} value={key}>{`${label} (${who.length})`}</option>)}</select>}
      {!people.locked && <button type="button" onClick={add}>Add somebody</button>}
    </div> || !shown && !editing && tab === "log" && <div className="oh-win-top" role="group" aria-label="Order"><select aria-label="Order" value={order} onChange={(event) => setOrder(event.target.value)}>{ORDERS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></div>}>
    {people.error && <p role="alert" className="oh-people-error">{people.error}</p>}
    {people.locked && <p>In a shared game the host keeps your people.</p>}
    {editing ? <article className="ohc-card"><PersonForm key={editing.id || "new"} person={editing} busy={people.busy} gameDate={date} household={household} onSave={async (draft) => { const name = await people.save(draft); if (name) go({ name }); }} onCancel={() => setEditing(null)} /></article>
      : one ? <PersonPage key={one.name} one={one} world={world} date={date} player={player} people={people} commands={commands} texting={texting} at={places.get(fold(one.name))} knows={way?.knows} meet={way?.meet} toAnswer={at.toAnswer} onEdit={() => setEditing(one.card)} onGone={() => go({ tab: menu })} />
      : stranger ? <StrangerPage key={stranger.key} one={stranger.where ? { ...stranger, at: getPlaceFinder()?.(stranger.where) } : stranger} world={world} date={date} player={player} people={people} onGone={() => go({ tab: "new" })} />
      : (at.name || at.who) && at !== first ? <p>Nobody by that name is kept any more.</p>
      : <div className="oh-people-page">
        {["circle", "know"].includes(tab) && (soon.length > 0 || waiting.length > 0) && tab === "circle" && !chosen && <article className="ohc-card" aria-label="Coming up"><small>Coming up</small>
          {soon.map((item) => <div className="oh-person-lately" key={`${item.date}${item.text}`} data-no-translate><time>{item.date}</time><span>{item.text}</span></div>)}
          {waiting.map((each) => <button type="button" className="oh-win-row" key={each.name} onClick={() => go({ name: each.name, toAnswer: true })}><span data-no-translate>{each.name}</span><em>Has asked you something</em></button>)}
        </article>}
        {["circle", "know"].includes(tab) && !chosen && many && <article className="ohc-card"><Find find={find} onFind={setFind} /></article>}
        {chosen && ["circle", "know"].includes(tab) ? <Tiles key={chosen.key} name={chosen.label} people={chosen.people} onOpen={open} first={60} />
          : tab === "circle" ? <CirclePage {...lists} />
          : tab === "know" ? <KnowPage {...lists} />
          : tab === "new" ? <NewPage strangers={strangers} rows={rows} typed={typed} find={find} onFind={setFind} open={open} locked={people.locked} onFound={(name) => { setFind(""); go({ tab: "new", name }); }} />
          : tab === "space" ? <UpThereTab world={world} date={date} />
          : tab === "home" ? <HomeTab world={world} people={people} date={date} open={openName} onTree={() => go({ tab: "tree" })} />
          : tab === "plans" ? <PlansPage world={world} date={date} player={player} busy={people.busy} locked={people.locked} onOpen={openName} write={(change) => people.write((now) => { const done = change(now); if (done.problem) throw Error(done.problem); return done.world; }, "Plans")} cards={<LifeCardsHost only="schemes" />} />
          : tab === "followers" ? <div><CultsTab household={household} locked={people.locked} busy={people.busy} write={people.home} onOpen={openName} player={player} /></div>
          : tab === "memories" ? <MemoriesTab world={world} rows={rows} people={people} />
          : tab === "log" ? <LustTab world={world} people={people} date={date} open={openName} order={order} near={near} />
          : tab === "bedroom" ? <div>{!people.locked && keepsBedroom(household.bedroom) && <button type="button" className="oh-win-quiet" onClick={() => askForScene({})}>Start a scene</button>}<BedroomTab household={household} circle={world.circle ?? null} date={date} locked={people.locked} busy={people.busy} write={people.home} /></div>
          : tab === "scenes" ? <ScenesPage world={world} you={player} date={date} />
          : tab === "records" ? <article className="ohc-card"><small>How your records are kept</small><SettingsForm of="love" household={household} locked={people.locked} busy={people.busy} write={people.home} /></article>
          : <><article className="ohc-card"><small>How your records are kept</small><SettingsForm of={apart ? "people" : ""} household={household} locked={people.locked} busy={people.busy} write={people.home} /></article><article className="ohc-card"><small>What changed</small><div className="oh-people-changes"><RecordChangesList sections={["household", "circle", "nature"]} /></div></article></>}
      </div>}
  </OneWindow>;
}

const NONE = "Nobody yet. Your Advisor adds people as they come into your story, or add one yourself.";
function CirclePage({ rows, open, typed }) {
  const mine = rows.filter((one) => one.place === "circle");
  if (!mine.length) return <p>{typed ? "Nobody like that in your circle." : NONE}</p>;
  return GROUPS.map(([key, name]) => <Tiles key={key} name={name} people={mine.filter((one) => one.group === key)} onOpen={open} first={60} />);
}
function KnowPage({ rows, open, typed }) {
  const [gone, setGone] = useState(false), know = rows.filter((one) => one.place === "know" && !one.gone), dead = rows.filter((one) => one.gone);
  return <>
    <article className="ohc-card"><p className="oh-people-line">Neighbours, old friends, people you've met once. They stay here until they matter more, or less.</p></article>
    {know.length ? <Tiles people={know} onOpen={open} first={60} /> : <p>{typed ? "Nobody like that here." : "Nobody yet."}</p>}
    {dead.length > 0 && <div><button type="button" className="oh-win-quiet" aria-expanded={gone} onClick={() => setGone(!gone)}><span>Passed away</span> <span data-no-translate>{dead.length}</span></button>{gone && <Tiles people={dead} onOpen={open} first={60} />}</div>}
  </>;
}
const strangerLine = (one) => [clip(one.job, 90), MARK_LABEL[one.mark]].filter(Boolean).join(", ");
function NewPage({ strangers, rows, typed, find, onFind, open, locked, onFound }) {
  const { looking, said } = useFinding(), here = useRef(true);
  useEffect(() => { here.current = true; return () => { here.current = false; sayOfFinding(""); }; }, []);
  // One request to his AI, only when he presses this. (Somebody the game has by that very name already is opened, and nothing is asked.)
  const lookFor = async () => {
    const had = typed && [...rows, ...strangers].find((one) => fold(one.name) === fold(typed));
    if (had) { open(had); return; }
    const found = await lookForSomebody(typed);
    if (!found) return;
    if (!found.made && ![...rows, ...strangers].some((one) => fold(one.name) === fold(found.name))) { sayOfFinding("Somebody you have already came back. Press it again for somebody else."); return; }
    // Their page opens only if he is still on this list: wherever else he is by then, they wait here, under "Somebody new".
    if (here.current) onFound(found.name);
  };
  const known = typed ? rows.filter((one) => one.place !== "new" && fits(one, typed)) : [], found = typed ? strangers.filter((one) => fits(one, typed)) : strangers;
  return <>
    <article className="ohc-card"><Find find={find} onFind={onFind} />
      {!locked && <div className="oh-person-press"><button type="button" data-strong="" disabled={looking} onClick={lookFor}>{looking ? "Looking for them…" : "Somebody new, who fits this"}</button></div>}
      {said && <p role="alert" className="oh-people-error">{said}</p>}
    </article>
    {NEW_GROUPS.map(([key, name]) => <Tiles key={key} name={name} people={found.filter((one) => one.group === key)} line={strangerLine} onOpen={open} />)}
    <Tiles name="You know them already" people={known} onOpen={open} />
    {!found.length && !known.length && <p>{typed ? "Nobody like that is known in your world yet." : "Nobody yet. People turn up here from the news, from Rostra and through those you know."}</p>}
  </>;
}
export default PeopleScreen;
