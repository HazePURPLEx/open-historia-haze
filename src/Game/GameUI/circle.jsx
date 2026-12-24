/*! Open Historia — the inner circle and friends panel © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everyone around the player (runtime/circle.js), on a launcher of the dock: a list of one line each, parted by who
// works for him and who is in his life, and the page of whoever he picks beside it ("woudnt this make the inner circle
// become congested?", HazePURPLEx, 2026-12-16). Those he has not met and the dead are folded away. A person's page is
// the one place everything of them is read and changed; what is kept elsewhere (her texts, her nights) it opens. The
// Advisor and the time skips change it as the story goes. Nothing is written while a turn is being worked out, nor in
// a shared game.

import { askAdvisor, commandText, normalizeQuickCommands } from "../../runtime/quickCommands.js";
import React, { useEffect, useMemo, useState } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { ageOn, bornFromAge, normalizeBorn } from "../../runtime/ages.js";
import { withWantTyped } from "../../runtime/wants.js";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { ROMANTIC_STAGES, STAGES, atWork, doesOf, findPerson, nameTaken, neverMet, normalizeCircle, saysStage, withPerson, withStage, withoutPerson, worksForHim } from "../../runtime/circle.js";
import { canRateLooks, normalizeHousehold, togetherWith, withAttraction, withLooks, withRecord, withStageRecord } from "../../runtime/household.js";
import { withContact } from "../../runtime/contacts.js";
import { cardRoleOf, peopleListsOf, settleAges, withRenamed } from "../../runtime/people.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";
import { requestDiplomaticChat } from "./chat.jsx";
import { PersonForm } from "./circleForm.jsx";
import { LOOKS_LABEL, STAGE_LABEL, STAGE_TONE, STANDING_LABEL, STANDING_TONE, STATUS_LABEL, STATUS_TONE, action, badge, field, looksBadge, pill, profileOf, recordOf, soft } from "./circleKit.jsx";
import { keepsBedroom } from "../../runtime/bedroom.js";
import { askForScene } from "./sceneOpen.js";
import { usesPhoneForChats } from "./hudDock.js";
import { followPersonRequests, openHouseholdOn, openPlanWith, openTextsWith } from "./personOpen.js";

const selectGame = (game) => ({ country: String(game?.country ?? ""), gameDate: String(game?.gameDate ?? ""), round: Number(game?.round) || 0 });
const selectCircle = (world) => world?.circle ?? null;
const selectCommands = (world) => world?.quickCommands ?? null;
// The household's records and the phone, for what each person's page reads of them (runtime/people.js).
const selectHousehold = (world) => world?.household ?? null;
const selectPhone = (world) => world?.phone ?? null;
const day = (date) => formatGameDateReadable(date, "D MMM YYYY") || date;

// Three heads: the launcher's mark.
export const CircleDockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="7.5" r="2.8" />
    <path d="M7 19c.6-3 2.6-4.6 5-4.6s4.4 1.6 5 4.6" />
    <circle cx="5" cy="10" r="2.1" />
    <path d="M1.8 18.5c.4-2 1.6-3.2 3.3-3.4" />
    <circle cx="19" cy="10" r="2.1" />
    <path d="M22.2 18.5c-.4-2-1.6-3.2-3.3-3.4" />
  </svg>
);

// --- The list -----------------------------------------------------------------------------------------

// What the list can be narrowed to. Each is shown only while someone is in it.
const FILTERS = [
  ["all", "Everyone", () => true],
  ["circle", "Inner Circle", (p) => p.group === "circle" && (p.stage !== "family" || atWork(p))],
  ["secret", "Secret Agents", (p) => p.group === "secret"],
  ["talking", "Talking", (p) => p.stage === "talking"],
  ["dating", "Dating", (p) => p.stage === "dating"],
  ["girlfriend", "Girlfriends", (p) => p.stage === "girlfriend"],
  ["wife", "Wives", (p) => p.stage === "wife"],
  ["ex", "Exes", (p) => p.stage === "ex"],
  ["friends", "Friends and family", (p) => p.stage === "friend" || p.stage === "family"],
];
// Where the list's parts begin. Someone who works for him stands with those, whatever else they are to him; his family
// with his life, unless they have work of his.
const PARTS = [
  ["works", "Works for you", false],
  ["life", "In your life", false],
  ["unmet", "Not met yet", true],
  ["dead", "Passed away", true],
];
const partOf = (person) => (person.status === "dead" ? "dead"
  : worksForHim(person) && (person.stage !== "family" || atWork(person)) ? "works"
  : person.stage ? "life" : "unmet");
// Whoever he saw or heard from last, first.
const byLatest = (a, b) => String(b.lastSeen || "").localeCompare(String(a.lastSeen || "")) || a.name.localeCompare(b.name);
const FIND_FROM = 12;

const PersonRow = ({ person, chosen, gameDate, onOpen }) => {
  const age = person.status === "dead" ? null : ageOn(person.born, gameDate);
  const working = partOf(person) === "works";
  const sub = working ? person.orders || person.where || person.title || person.role : [person.title || person.role, age === null ? "" : age].filter(Boolean).join(", ");
  return (
    <button type="button" data-oh-circle-person={person.name} aria-pressed={chosen} onClick={onOpen}
      style={{ alignItems: "center", background: chosen ? "var(--oh-ui-glass-active, rgba(59,130,246,0.16))" : "rgba(255,255,255,0.03)", border: `1px ${person.group === "secret" ? "dashed rgba(249,168,212,0.35)" : `solid ${chosen ? "rgba(96,165,250,0.4)" : "rgba(255,255,255,0.08)"}`}`, borderRadius: "8px", color: "white", cursor: "pointer", display: "flex", fontFamily: "inherit", gap: "0.5rem", marginBottom: "0.25rem", padding: "0.4rem 0.6rem", textAlign: "left", width: "100%" }}>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span data-no-translate style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{person.name}</span>
        {sub ? <span data-no-translate style={{ ...soft, display: "block", fontSize: "0.7rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sub}</span> : null}
      </span>
      {person.quiet && atWork(person) ? <span title="No word from them in the last time skip" style={badge("#fcd34d")}>No word</span> : null}
      {person.status !== "active" && person.status !== "dead" ? <span style={badge(STATUS_TONE[person.status])}>{STATUS_LABEL[person.status]}</span> : null}
      {person.stage && person.status !== "dead" ? <span style={badge(STAGE_TONE[person.stage])}>{STAGE_LABEL[person.stage]}</span> : null}
    </button>
  );
};

// --- One person's page --------------------------------------------------------------------------------

const DEEDS_SHOWN = 4;
const Told = ({ label, children }) => (children ? (
  <div style={{ marginTop: "0.6rem" }}>
    <div style={{ ...soft, color: "rgba(255,255,255,0.42)", fontSize: "0.7rem" }}>{label}</div>
    <div data-no-translate style={{ color: "rgba(255,255,255,0.88)", fontSize: "0.8rem", lineHeight: 1.5 }}>{children}</div>
  </div>
) : null);
// What they have been to him, each with its day where it is known.
const pastOf = (person) => person.stages.length > 1 || person.stages.some((entry) => entry.date)
  ? person.stages.map((entry) => `${STAGE_LABEL[entry.stage]}${entry.date ? ` ${day(entry.date)}` : ""}`).join(" → ") : "";
// The other lists they are on: the phone, and her contact's number and black card.
const otherLists = ({ contact, texts }) => [
  texts ? `${texts} text${texts === 1 ? "" : "s"}` : "",
  contact?.number ? "has your number" : "",
  contact?.card ? "has your black card" : "",
].filter(Boolean).join(" · ");

const PersonPage = ({ person, gameDate, household, phone, locked, busy, texting, commands, onStage, onEdit, onRemove, onTalk, onBack }) => {
  const [sure, setSure] = useState(false);
  const [allDeeds, setAllDeeds] = useState(false);
  const profile = profileOf(household, person.name) || {};
  const record = recordOf(household, person.name);
  const age = ageOn(person.born, gameDate);
  const young = age !== null && age < 18;
  const rating = canRateLooks(household, person.name, age ?? NaN) ? Number(profile.attraction) || 0 : 0;
  const works = worksForHim(person);
  const alive = person.status !== "dead";
  const deeds = [...person.deeds].reverse();
  const shown = allDeeds ? deeds : deeds.slice(0, DEEDS_SHOWN);
  const nights = togetherWith(household, person.name)?.nights || 0;
  const children = normalizeHousehold(household).children.filter((child) => child.mother.toLowerCase() === person.name.toLowerCase()).length;
  const kept = [nights ? `${nights} night${nights === 1 ? "" : "s"}` : "", children ? `${children} ${children === 1 ? "child" : "children"}` : ""].filter(Boolean).join(" · ");
  const bedroom = keepsBedroom(household?.bedroom);
  const romance = ["talking", "dating", "girlfriend", "wife"].includes(person.stage);
  return (
    <div data-oh-circle-page={person.name}>
      {onBack && <button type="button" onClick={onBack} style={{ ...pill(), marginBottom: "0.6rem" }}>Back to everyone</button>}
      <div data-no-translate style={{ fontSize: "1.1rem", fontWeight: 700 }}>{person.name}</div>
      <div data-no-translate style={soft}>{[doesOf(person), age === null || person.status === "dead" ? "" : `${/^-?\d+$/.test(person.born) ? "about " : ""}${age}`].filter(Boolean).join(" · ")}</div>
      <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.5rem" }}>
        {/* What they are to him, changed where it is read. */}
        <select aria-label="What they are to you" title="What they are to you" disabled={locked || busy} value={person.stage || ""} onChange={(event) => onStage(event.target.value)} style={{ ...badge(STAGE_TONE[person.stage] || "rgba(255,255,255,0.6)"), background: "#141a24", cursor: locked ? "default" : "pointer", fontFamily: "inherit" }}>
          <option value="">Not met yet</option>
          {STAGES.filter((stage) => !young || !ROMANTIC_STAGES.includes(stage)).map((stage) => <option key={stage} value={stage}>{STAGE_LABEL[stage]}</option>)}
        </select>
        {person.hush ? <span style={badge("#f9a8d4", { borderStyle: "dashed" })}>Secret</span> : null}
        {works ? <span style={badge("#7dd3fc", person.group === "secret" ? { borderStyle: "dashed" } : {})}>{person.group === "secret" ? "Secret Agent" : "Inner Circle"}</span> : null}
        {works || person.status !== "active" ? <span style={badge(STATUS_TONE[person.status])}>{STATUS_LABEL[person.status]}</span> : null}
        {person.standing ? <span title="How they get on with you" style={badge(STANDING_TONE[person.standing])}>{STANDING_LABEL[person.standing]}</span> : null}
        {rating ? <span title="How attractive they are" style={looksBadge(rating)}>{LOOKS_LABEL[rating]}</span> : null}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.7rem" }}>
        {!locked && alive && texting && <button type="button" onClick={() => openTextsWith({ name: person.name, role: cardRoleOf(person) })} style={pill(true)}>Text</button>}
        {!locked && alive && !texting && <button type="button" onClick={onTalk} style={pill()}>Talk to</button>}
        {!locked && alive && person.stage && <button type="button" onClick={() => openPlanWith(romance ? { what: `Date with ${person.name}`, kind: "date", with: person.name } : { what: `See ${person.name}`, kind: "social", with: person.name })} style={pill()}>{romance ? "Plan a date" : "Plan to see them"}</button>}
        {/* A scene with them, for a grown-up he is seeing and has met (runtime/sceneGate.js checks again before it starts). */}
        {!locked && alive && bedroom && romance && !young && !neverMet(person) && <button type="button" onClick={() => askForScene({ with: [person.name] })} style={pill()}>Start a scene</button>}
        {!locked && <button type="button" onClick={onEdit} style={pill()}>Edit</button>}
        {/* (A scenario's own Message button only wrote the same text through the Advisor: Text does it.) */}
        {commands.filter((command) => !texting || command.label !== "Message").map((command) => <button key={command.label} type="button" title={commandText(command, person.name)} onClick={() => askAdvisor(commandText(command, person.name))} style={pill()}>{command.label}</button>)}
      </div>
      {alive && neverMet(person) && person.stage ? <div style={{ ...soft, marginTop: "0.5rem" }}>You've only texted. You haven't met in person yet.</div> : null}
      {works && <>
        <Told label="Doing now">{person.where}</Told>
        <Told label="Orders">{person.orders ? `${person.orders}${person.ordersPeriods > 0 ? ` (no result yet after ${person.ordersPeriods} time skip${person.ordersPeriods > 1 ? "s" : ""}: due next skip)` : ""}` : ""}</Told>
        {/* Only for one still at work: a retired, missing or captured one owes no word (review, 2026-12-10). */}
        {person.quiet && atWork(person) ? <div style={{ color: "#fcd34d", fontSize: "0.75rem", marginTop: "0.3rem" }}>No word from them in the time skip to <span data-no-translate>{person.quiet}</span>. The next skip is told to answer them first.</div> : null}
        <Told label="Powers or skills">{person.powers}</Told>
        <Told label="The deal">{person.deal}</Told>
      </>}
      <Told label="Species">{person.species}</Told>
      <Told label="Appearance">{profile.looks || record?.looks}</Told>
      <Told label="How you met">{person.met}</Told>
      <Told label="You and them">{pastOf(person)}</Told>
      <Told label="Between you">{person.relationship && !saysStage(person) ? person.relationship : ""}</Told>
      {person.hush && record ? <Told label="Your secret">{[`Kept from ${record.deceiving || "everyone"}`, record.cover ? `kept quiet by: ${record.cover}` : "", record.suspicion ? `suspicion ${record.suspicion} of 100` : ""].filter(Boolean).join(" · ")}</Told> : null}
      {record?.foundOut ? <Told label="Found out">{[day(record.foundOut), record.foundBy].filter(Boolean).join(": ")}</Told> : null}
      {/* What they are after for themselves (runtime/wants.js): how it stands, and what they owe him. */}
      {alive && person.wants ? <>
        <Told label="Wants">{person.wants}</Told>
        <Told label="So far">{person.soFar}</Told>
        {person.told ? null : <div style={{ ...soft, fontSize: "0.72rem", marginTop: "0.3rem" }}>You've worked this out. They haven't said it.</div>}
      </> : null}
      {alive ? <Told label="Owes you">{person.owes}</Told> : null}
      <Told label="How they see you">{person.feels}</Told>
      <Told label="Loyalty">{person.loyalty}</Told>
      <Told label="What you see in them">{person.talent}</Told>
      <Told label="Who they're with">{person.partner}</Told>
      <Told label="Personality">{profile.personality}</Told>
      <Told label="Their life">{profile.life}</Told>
      {!young && <Told label="What they like">{profile.likes}</Told>}
      {!young && <Told label="What they won't do">{profile.limits}</Told>}
      {!works && <Told label="Where you'd find them">{person.where}</Told>}
      <Told label="Last seen or heard from">{person.lastSeen ? [day(person.lastSeen), otherLists(peopleListsOf({ household, phone }, person.name))].filter(Boolean).join(" · ") : ""}</Told>
      <Told label="Notes">{[person.notes, record?.notes && !String(person.notes).includes(record.notes) ? record.notes : ""].filter(Boolean).join(" ")}</Told>
      {deeds.length > 0 && (
        <div style={{ marginTop: "0.6rem" }}>
          <div style={{ ...soft, color: "rgba(255,255,255,0.42)", fontSize: "0.7rem" }}>What's happened</div>
          {shown.map((deed, index) => (
            <div key={`${deed.date}${deed.text}${index}`} data-no-translate style={{ ...soft, color: "rgba(255,255,255,0.8)", display: "flex", gap: "0.5rem", marginTop: "0.15rem" }}>
              <span style={{ color: "rgba(255,255,255,0.42)", minWidth: "5.6rem" }}>{day(deed.date)}</span>
              <span style={{ flex: 1 }}>{deed.text}</span>
            </div>
          ))}
          {deeds.length > DEEDS_SHOWN && <button type="button" onClick={() => setAllDeeds((was) => !was)} style={action()}>{allDeeds ? "Show fewer" : `Show all ${deeds.length}`}</button>}
        </div>
      )}
      <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.8rem" }}>
        {kept ? <button type="button" onClick={() => openHouseholdOn(person.name)} style={pill()}>Household record: <span data-no-translate>{kept}</span></button> : null}
        {!locked && (sure ? (
          <><span style={soft}>Remove them?</span><button type="button" style={action("danger")} onClick={() => { setSure(false); onRemove(); }}>Remove</button><button type="button" style={action()} onClick={() => setSure(false)}>Keep</button></>
        ) : <button type="button" style={action("danger")} onClick={() => setSure(true)}>Remove</button>)}
      </div>
    </div>
  );
};

// --- The panel ----------------------------------------------------------------------------------------

// Whether the list and a page fit side by side.
const NARROW = "(max-width: 760px)";
const useNarrow = () => {
  const [narrow, setNarrow] = useState(() => window.matchMedia?.(NARROW)?.matches === true);
  useEffect(() => {
    const query = window.matchMedia?.(NARROW);
    if (!query) return undefined;
    const follow = () => setNarrow(query.matches);
    query.addEventListener("change", follow);
    return () => query.removeEventListener("change", follow);
  }, []);
  return narrow;
};

export const CirclePanel = ({ onClose }) => {
  const game = useRuntimeState("game", selectGame);
  const gameDate = game?.gameDate || "";
  const stored = useRuntimeState("world", selectCircle);
  const circle = useMemo(() => normalizeCircle(stored), [stored]);
  const storedCommands = useRuntimeState("world", selectCommands);
  const personCommands = useMemo(() => normalizeQuickCommands(storedCommands).person, [storedCommands]);
  const household = useRuntimeState("world", selectHousehold);
  const phone = useRuntimeState("world", selectPhone);
  // His phone, in a game where he is one person (hudDock.js): his people are texted there.
  const texting = useRuntimeState("world", usesPhoneForChats);
  const [filter, setFilter] = useState("all");
  const [find, setFind] = useState("");
  const [openName, setOpenName] = useState("");
  const [unfolded, setUnfolded] = useState({});
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const locked = inSharedGame();
  const narrow = useNarrow();
  // The panel over the whole screen ("is there a way to expand out the box?", HazePURPLEx, 2026-12-16).
  const [wide, setWide] = useState(false);
  // Opened on someone, from the Household or wherever else names them.
  useEffect(() => followPersonRequests("circle", (request) => { setEditing(null); setFilter("all"); setFind(""); setOpenName(request.name || ""); }), []);

  const write = async (change) => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning();
      // Entered in the history of changes as the player's own (runtime/recordChanges.js).
      await mutateWorldState((world) => withRecordChange(world, settleAges(change({ ...world, circle: normalizeCircle(world?.circle) }), gameDate), { source: "You (Inner Circle)", date: gameDate, round: Number(game?.round) || 0, player: game?.country || "" }));
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  // What they are to him, on the card and the household's lists in one write, with a girlfriend's own boxes.
  const staged = (world, person, stage, extra = null) => {
    const card = withStage(person, stage, gameDate);
    const before = recordOf(world.household, person.name);
    const romance = stage === "girlfriend" || stage === "wife";
    let kept = world.household;
    if (before || romance) {
      kept = withStageRecord(kept, person.name, stage, { date: gameDate });
      const record = romance && extra ? recordOf(kept, person.name) : null;
      if (record) kept = withRecord(kept, stage === "wife" ? "brides" : "girlfriends", { ...record, ...extra });
    }
    return { ...world, circle: withPerson(world.circle, card), ...(kept ? { household: kept } : {}) };
  };
  // A person saved from their form, each part where it is kept. Renamed onto another card's name, it is refused and
  // said: it overwrote that card (review, 2026-12-10).
  const save = async ({ does, doesWas, works, notHuman, looks10, appearance, personality, life, likes, limits, togetherSince, secret, deceiving, cover, suspicion, foundOut, foundBy, ...draft }) => {
    if (nameTaken(circle, draft)) {
      setError(`${draft.name} already has a card.`);
      return;
    }
    // Born: a date or a year as typed, or their age now, kept as the year it gives (runtime/ages.js).
    const born = normalizeBorn(draft.born) && !/^\d{1,3}$/.test(String(draft.born).trim()) ? normalizeBorn(draft.born) : bornFromAge(draft.born, gameDate);
    const years = ageOn(born, gameDate) ?? NaN;
    const was = draft.id ? circle.people.find((person) => person.id === draft.id) : null;
    const stage = years < 18 && ROMANTIC_STAGES.includes(draft.stage) ? "met" : draft.stage || "";
    const card = {
      ...withWantTyped(draft, draft, was), born, loyalty: "",
      ...(does !== doesWas ? { title: "", role: does } : {}),
      ...(notHuman ? {} : { species: "" }),
      group: works || (stage === "friend" || stage === "family" ? "friend" : "people"),
      stage: was?.stage || "",
    };
    const saved = await write((read) => {
      const world = was && was.name !== draft.name ? withRenamed(read, was.name, draft.name) : read;
      const next = staged(world, card, stage, { since: togetherSince, ...(stage === "girlfriend" ? { secret, deceiving, cover, suspicion: Number(suspicion) || 0, foundOut, foundBy } : {}) });
      // Her profile: her looks and number only where he changed them (they are then his: the Advisor never changes
      // them), and who she is.
      let home = next.household ?? null;
      const profile = () => profileOf(home, draft.name) || {};
      if (appearance.trim() !== String(profile().looks || recordOf(home, draft.name)?.looks || "")) home = withLooks(home, draft.name, appearance, years);
      if ((Number(looks10) || 0) !== (Number(profile().attraction) || 0)) home = withAttraction(home, draft.name, looks10, years);
      const self = { personality, life, likes, limits };
      if (Object.keys(self).some((key) => String(self[key]).trim() !== String(profile()[key] || ""))) home = withRecord(home, "profiles", { ...profile(), name: profile().name || draft.name, ...self });
      return { ...next, ...(home ? { household: home } : {}) };
    });
    if (saved) { setEditing(null); setOpenName(String(draft.name).trim()); }
  };
  const remove = async (person) => {
    if (await write((world) => ({ ...world, circle: withoutPerson(world.circle, person.id), ...(recordOf(world.household, person.name) ? { household: withStageRecord(world.household, person.name, "") } : {}) }))) setOpenName("");
  };
  // A direct chat with them: made a contact first, with who they are, unless the world already knows the name (a
  // scenario's own channel), then opened in the diplomacy panel (runtime/contacts.js, chat.jsx).
  const talk = async (person) => {
    setError("");
    try {
      assertNoTurnRunning();
      let target = "";
      // A secret agent's contact says nothing of the deal: the note is what the world may read of them.
      const who = person.group === "secret" ? "a private contact of his" : [person.title, person.role, { friend: "a friend of his", people: "someone in his life" }[person.group] || "one of his inner circle"].filter(Boolean).join("; ");
      await mutateWorldState((world) => {
        // One of his circle: a person, but not of the household (runtime/contacts.js kind, review, 2026-12-10).
        const made = withContact(world, { name: person.name, who, player: game?.country || "", kind: "circle" });
        target = made.name;
        return made.made ? made.world : null;
      });
      // Opening the chat panel takes this one's place in the dock (one panel open at a time).
      if (target) requestDiplomaticChat(target);
    } catch (caught) {
      setError(String(caught?.message || caught));
    }
  };

  const wanted = find.trim().toLowerCase();
  const filters = FILTERS.map(([key, label, test]) => ({ key, label, people: circle.people.filter(test) })).filter(({ key, people }) => key === "all" || people.length);
  const current = filters.find(({ key }) => key === filter) || filters[0];
  const matching = current.people.filter((person) => !wanted || [person.name, person.title, person.role].some((said) => String(said || "").toLowerCase().includes(wanted))).sort(byLatest);
  const person = openName ? findPerson(circle, openName, { loose: false }) : null;
  const page = editing || person;
  const open = (name) => { setEditing(null); setOpenName(name); };
  // A new person opens on what the list is showing: under Secret Agents, an agent; under Dating, someone he is dating.
  const add = () => setEditing({ group: filter === "circle" || filter === "secret" ? filter : "people", stage: STAGES.includes(filter) ? filter : filter === "friends" ? "friend" : "met", status: "active", deeds: [], stages: [] });

  return (
    <div
      role="dialog"
      aria-label="Inner Circle"
      data-oh-circle-panel=""
      style={{
        background: "var(--oh-ui-glass-panel, rgba(13,18,27,0.94))",
        backdropFilter: "blur(14px)",
        border: "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.1))",
        borderRadius: "14px",
        bottom: "calc(4.75rem + env(safe-area-inset-bottom, 0px))",
        boxShadow: "0 18px 48px rgba(0,0,0,0.45)",
        color: "white",
        display: "flex",
        flexDirection: "column",
        left: "0.5rem",
        height: wide ? "calc(100vh - 8.75rem)" : "min(80vh, 780px)",
        maxHeight: wide ? "calc(100vh - 8.75rem)" : "min(80vh, 780px)",
        position: "fixed",
        width: wide ? "calc(100vw - 1rem)" : "min(900px, calc(100vw - 1rem))",
        zIndex: 9998,
      }}
    >
      <header style={{ alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", gap: "0.6rem", padding: "0.85rem 1.1rem" }}>
        <CircleDockIcon />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: "1.05rem", fontWeight: 700 }}>Inner Circle</div>
          <div style={soft}>Everyone around you. Click a name for their page.</div>
        </div>
        {!locked && <button type="button" onClick={add} style={pill()}>+ Add</button>}
        <button type="button" onClick={() => setWide((was) => !was)} style={pill(wide)}>{wide ? "Shrink" : "Expand"}</button>
        <button type="button" aria-label="Close" onClick={onClose} style={{ ...action(), fontSize: "1rem" }}>✕</button>
      </header>
      {(!narrow || !page) && (
        <nav aria-label="Show" style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", padding: "0.6rem 1.1rem 0" }}>
          {filters.map(({ key, label, people }) => <button key={key} type="button" aria-pressed={current.key === key} onClick={() => setFilter(key)} style={pill(current.key === key)}>{label} <span data-no-translate style={{ opacity: 0.6 }}>{people.length}</span></button>)}
        </nav>
      )}
      {locked ? <div style={{ ...soft, padding: "0.5rem 1.1rem 0" }}>In a shared game the host keeps the inner circle.</div> : null}
      {/* Above the parts that scroll, so a change refused far down the form is still seen. */}
      {error && <div role="alert" style={{ color: "#fca5a5", fontSize: "0.75rem", padding: "0.5rem 1.1rem 0" }}>{error}</div>}
      <div style={{ display: "grid", flex: 1, gap: "0.9rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : wide ? "minmax(0, 2fr) minmax(0, 5fr)" : "minmax(0, 5fr) minmax(0, 7fr)", minHeight: 0, padding: "0.6rem 1.1rem 1.1rem" }}>
        {(!narrow || !page) && (
          <div style={{ minHeight: 0, overflowY: "auto" }}>
            {circle.people.length >= FIND_FROM ? <input type="search" aria-label="Find someone" placeholder="Find someone" value={find} onChange={(event) => setFind(event.target.value)} style={{ ...field, marginBottom: "0.4rem" }} /> : null}
            {circle.people.length === 0 && <div style={soft}>Nobody yet. The Advisor adds people as they come into your story, or add one yourself.</div>}
            {circle.people.length > 0 && matching.length === 0 && <div style={soft}>Nobody by that name.</div>}
            {PARTS.map(([key, label, folds]) => {
              const here = matching.filter((entry) => partOf(entry) === key);
              if (!here.length) return null;
              // Looked for by name, or the whole of what the filter shows: never folded out of sight.
              const shown = !folds || unfolded[key] || Boolean(wanted) || here.length === matching.length;
              const title = <>{label} <span data-no-translate style={{ opacity: 0.6 }}>{here.length}</span></>;
              return (
                <section key={key} aria-label={label}>
                  {folds
                    ? <button type="button" aria-expanded={shown} onClick={() => setUnfolded((was) => ({ ...was, [key]: !was[key] }))} style={{ ...action(), color: "rgba(255,255,255,0.55)", display: "block", margin: "0.35rem 0 0.3rem", padding: "0.1rem 0" }}><span aria-hidden="true">{shown ? "▾" : "▸"}</span> {title}</button>
                    : <div style={{ ...soft, fontSize: "0.72rem", fontWeight: 700, margin: "0.35rem 0 0.3rem" }}>{title}</div>}
                  {shown && here.map((entry) => <PersonRow key={entry.id} person={entry} gameDate={gameDate} chosen={!editing && person?.id === entry.id} onOpen={() => open(entry.name)} />)}
                </section>
              );
            })}
          </div>
        )}
        {(!narrow || page) && (
          <div key={editing ? `edit-${editing.id || "new"}` : person?.id || "none"} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", minHeight: 0, overflowY: "auto", padding: "0.8rem 0.95rem" }}>
            {editing ? <PersonForm key={editing.id || "new"} person={editing} busy={busy} gameDate={gameDate} household={household} onCancel={() => setEditing(null)} onSave={save} />
              : person ? <PersonPage key={person.id} person={person} gameDate={gameDate} household={household} phone={phone} locked={locked} busy={busy} texting={texting} commands={personCommands}
                onStage={(stage) => write((world) => staged(world, findPerson(world.circle, person.name, { loose: false }) || person, stage))} onEdit={() => setEditing(person)} onRemove={() => remove(person)} onTalk={() => talk(person)} onBack={narrow ? () => setOpenName("") : null} />
                : <div style={soft}>Pick someone to see who they are, how things stand, and what's happened between you.</div>}
          </div>
        )}
      </div>
    </div>
  );
};

// The dock's launcher, and the panel it opens.
export const Circle = ({ hovered, setHovered, isOpen, onToggle }) => (
  <>
    {isOpen && <CirclePanel onClose={onToggle} />}
    <button
      type="button"
      title="Inner Circle"
      aria-label="Inner Circle"
      aria-pressed={isOpen}
      data-oh-dock-launcher="circle"
      style={{
        alignItems: "center",
        background: isOpen
          ? "var(--oh-ui-glass-active, rgba(59,130,246,0.16))"
          : hovered
            ? "var(--oh-ui-glass-hover, rgba(255,255,255,0.08))"
            : "var(--oh-ui-glass-chip, rgba(255,255,255,0.04))",
        border: isOpen ? "1px solid var(--oh-ui-glass-active-line, rgba(96,165,250,0.34))" : "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.1))",
        borderRadius: "10px",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05)",
        color: "white",
        cursor: "pointer",
        display: "flex",
        fontFamily: "inherit",
        height: "3.3rem",
        justifyContent: "center",
        outline: "none",
        transform: hovered ? "translateY(-1px)" : "translateY(0)",
        transition: "all 0.12s ease",
        width: "3.3rem",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onToggle}
    >
      <CircleDockIcon />
    </button>
  </>
);
