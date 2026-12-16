/*! Open Historia — the inner circle and friends panel © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The people around the player (runtime/circle.js) on a launcher of the dock, in two columns: his inner circle
// (advisors, commanders, spies) and his friends. A card each: their title, role, powers, where they are, their orders,
// status and loyalty, and what they have done. Everything can be changed by hand here; the Advisor and the time skips
// change it as the story goes. Talk to opens a direct chat with them. Nothing is written while a turn is being worked
// out, nor in a shared game.

import { askAdvisor, commandText, normalizeQuickCommands } from "../../runtime/quickCommands.js";
import React, { useMemo, useState } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { ageOn, bornFromAge, normalizeBorn } from "../../runtime/ages.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { CIRCLE_GROUPS, CIRCLE_STATUSES, STANDINGS, atWork, nameTaken, normalizeCircle, withPerson, withoutPerson } from "../../runtime/circle.js";
import { canRateLooks, withAttraction, withLooks } from "../../runtime/household.js";
import { withContact } from "../../runtime/contacts.js";
import { peopleListsOf, settleAges } from "../../runtime/people.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";
import { requestDiplomaticChat } from "./chat.jsx";

const selectGame = (game) => ({ country: String(game?.country ?? ""), gameDate: String(game?.gameDate ?? ""), round: Number(game?.round) || 0 });
const selectCircle = (world) => world?.circle ?? null;
const selectCommands = (world) => world?.quickCommands ?? null;
// The household's records and the phone, for the lists each person is on (runtime/people.js).
const selectHousehold = (world) => world?.household ?? null;
const selectPhone = (world) => world?.phone ?? null;

const soft = { color: "rgba(255,255,255,0.55)", fontSize: "0.75rem", lineHeight: 1.45 };
const field = {
  background: "rgba(0,0,0,0.35)",
  border: "1px solid rgba(255,255,255,0.14)",
  borderRadius: "8px",
  boxSizing: "border-box",
  color: "white",
  fontFamily: "inherit",
  fontSize: "0.8rem",
  padding: "0.4rem 0.55rem",
  width: "100%",
};
const pill = (active = false) => ({
  background: active ? "var(--oh-ui-glass-active, rgba(59,130,246,0.16))" : "var(--oh-ui-glass-chip, rgba(255,255,255,0.05))",
  border: "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.12))",
  borderRadius: "999px",
  color: active ? "white" : "rgba(255,255,255,0.75)",
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "0.72rem",
  fontWeight: 600,
  padding: "0.3rem 0.75rem",
  whiteSpace: "nowrap",
});
const action = (tone = "plain") => ({
  background: "transparent",
  border: "none",
  color: tone === "danger" ? "#fca5a5" : "rgba(255,255,255,0.7)",
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "0.72rem",
  fontWeight: 600,
  padding: "0.15rem 0.35rem",
});
const card = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", marginBottom: "0.45rem", padding: "0.55rem 0.7rem" };
// A status's colour on its chip: the well, the hurt, the gone.
const STATUS_TONE = { active: "#86efac", wounded: "#fcd34d", missing: "#fdba74", captured: "#fdba74", exposed: "#f9a8d4", retired: "rgba(255,255,255,0.55)", dead: "#fca5a5" };
const STATUS_LABEL = { active: "Active", wounded: "Wounded", missing: "Missing", captured: "Captured", exposed: "Exposed", retired: "Retired", dead: "Dead" };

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

const COLUMNS = { circle: "Inner Circle", friend: "Friends", secret: "Secret Agents", people: "People" };
const EMPTY = { circle: "Nobody yet. Add your advisors, commanders and agents here.", friend: "No friends yet.", secret: "No secret agents yet. Anyone or anything can work for you under a secret deal nobody else knows of.", people: "Everyone else in your life: a teacher, a boss, a colleague, a neighbour. The Advisor adds them as they come up." };
// How one of the People gets on with you: its word and colour on their card (never purple).
const STANDING_LABEL = { hostile: "Hostile", cold: "Cold", neutral: "Neutral", warm: "Warm", close: "Close" };
const STANDING_TONE = { hostile: "#fca5a5", cold: "#93c5fd", neutral: "rgba(255,255,255,0.6)", warm: "#fcd34d", close: "#86efac" };
// A secret agent's card: a dashed edge, so the column reads as hidden at a glance.
const secretCard = { ...card, background: "rgba(0,0,0,0.25)", border: "1px dashed rgba(249,168,212,0.35)" };
const FORM_FIELDS = [
  ["name", "Name"],
  ["title", "Title"],
  ["role", "Role (such as: psionic commander, spymaster, old friend)"],
  ["species", "Species"],
  ["powers", "Powers or skills"],
  ["deal", "The deal (secret agents: what they do for you, and what you give them)"],
  ["where", "Where they are and what they are doing (People: where you know them from)"],
  ["orders", "Standing orders (what they do without being asked)"],
  ["loyalty", "Loyalty"],
  ["feels", "How they see you, and why (People)"],
  ["met", "Where you met"],
  ["relationship", "Between you (such as: flirting, dating, ex, rivals)"],
  ["partner", "Relationship (who they are with: a name, and how it stands)"],
  ["born", "Born (a date such as 1996-03-14, a year, or their age now)"],
  ["notes", "Notes (the same notes as their contact and profile)"],
];

// Their age from what the form says: a date or a year, or an age typed as it is. NaN where it says none.
const ageTyped = (born, gameDate) => (/^\d{1,3}$/.test(String(born ?? "").trim()) ? Number(born) : ageOn(normalizeBorn(born), gameDate) ?? NaN);

const PersonForm = ({ person, busy, gameDate = "", household = null, onSave, onCancel }) => {
  const [draft, setDraft] = useState(() => ({ ...person, looks10: String(looksOf(household, person.name) || ""), appearance: appearanceOf(household, person.name) }));
  const rateable = canRateLooks(household, draft.name, ageTyped(draft.born, gameDate));
  const set = (key) => (event) => setDraft((was) => ({ ...was, [key]: event.target.value }));
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (String(draft.name || "").trim()) onSave(draft); }} style={{ ...card, display: "grid", gap: "0.35rem" }}>
      {FORM_FIELDS.map(([key, label]) => (
        <label key={key} style={{ ...soft, display: "grid", gap: "0.15rem" }}>
          <span>{label}</span>
          {key === "notes" || key === "orders" || key === "powers" || key === "deal"
            ? <textarea rows={2} value={draft[key] || ""} onChange={set(key)} style={{ ...field, resize: "vertical" }} />
            : <input value={draft[key] || ""} onChange={set(key)} style={field} />}
        </label>
      ))}
      {!(ageTyped(draft.born, gameDate) < 18) && (
        <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
          <span>Appearance (the AI reads this and never changes it)</span>
          <textarea rows={3} maxLength={900} value={draft.appearance} onChange={set("appearance")} placeholder="Face, hair, eyes, height, build, how they dress" style={{ ...field, resize: "vertical" }} />
        </label>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
        <label style={{ ...soft, display: "grid", flex: 1, gap: "0.15rem", minWidth: "8rem" }}>
          <span>Status</span>
          <select value={draft.status || "active"} onChange={set("status")} style={field}>
            {CIRCLE_STATUSES.map((status) => <option key={status} value={status}>{STATUS_LABEL[status]}</option>)}
          </select>
        </label>
        <label style={{ ...soft, display: "grid", flex: 1, gap: "0.15rem", minWidth: "8rem" }}>
          <span>How you get on</span>
          <select value={draft.standing || ""} onChange={set("standing")} style={field}>
            <option value="">Not set</option>
            {STANDINGS.map((standing) => <option key={standing} value={standing}>{STANDING_LABEL[standing]}</option>)}
          </select>
        </label>
        {rateable && (
          <label style={{ ...soft, display: "grid", flex: 1, gap: "0.15rem", minWidth: "8rem" }}>
            <span>Attractiveness</span>
            <select value={draft.looks10} onChange={set("looks10")} title="One you set is yours: the Advisor never changes it" style={field}>
              <option value="">Not set</option>
              {Object.keys(LOOKS_LABEL).map((number) => <option key={number} value={number}>{number} {LOOKS_LABEL[number]}</option>)}
            </select>
          </label>
        )}
        <label style={{ ...soft, display: "grid", flex: 1, gap: "0.15rem", minWidth: "8rem" }}>
          <span>Column</span>
          <select value={draft.group || "circle"} onChange={set("group")} style={field}>
            {CIRCLE_GROUPS.map((group) => <option key={group} value={group}>{COLUMNS[group]}</option>)}
          </select>
        </label>
      </div>
      <div style={{ display: "flex", gap: "0.4rem", justifyContent: "flex-end" }}>
        <button type="button" onClick={onCancel} style={pill()}>Cancel</button>
        <button type="submit" disabled={busy || !String(draft.name || "").trim()} style={pill(true)}>Save</button>
      </div>
    </form>
  );
};

const DEEDS_SHOWN = 3;
// The badge for each number out of 10 ("I want a icon like this", HazePURPLEx, 2026-12-16): warmer as it climbs, 10 gold.
const LOOKS_LABEL = { 1: "Average", 2: "Average", 3: "Average", 4: "Average", 5: "Average", 6: "Cute", 7: "Hot", 8: "Gorgeous", 9: "Breathtaking", 10: "One of a kind" };
const LOOKS_TONE = { 6: "#f9a8d4", 7: "#fb7185", 8: "#f472b6", 9: "#fda4af", 10: "#1a1405" };
const looksBadge = (rating) => ({ background: rating === 10 ? "#fbbf24" : "rgba(255,255,255,0.04)", borderRadius: "999px", color: LOOKS_TONE[rating] || "rgba(255,255,255,0.55)", fontSize: "0.62rem", fontWeight: 700, padding: "0.05rem 0.45rem", whiteSpace: "nowrap" });
// The attraction kept on their profile (runtime/household.js): 0 for none.
const profileOf = (household, name) => (Array.isArray(household?.profiles) ? household.profiles : []).find((profile) => String(profile?.name || "").trim().toLowerCase() === String(name || "").trim().toLowerCase());
const looksOf = (household, name) => Number(profileOf(household, name)?.attraction) || 0;
// What they look like, from the same profile.
const appearanceOf = (household, name) => String(profileOf(household, name)?.looks || "");
// The other lists they are on: her contact (with her number or black card), her profile, the texts.
const otherLists = ({ contact, profile, texts }) => [
  contact ? `Contacts${contact.number ? ", has your number" : ""}${contact.card ? ", has your black card" : ""}` : "",
  profile ? "Profile" : "",
  texts ? `Phone, ${texts} text${texts === 1 ? "" : "s"}` : "",
].filter(Boolean).join(" · ");

const PersonCard = ({ person, gameDate = "", lists = null, locked, onEdit, onRemove, onTalk, rating = 0, appearance = "", commands = [] }) => {
  const [sure, setSure] = useState(false);
  const [allDeeds, setAllDeeds] = useState(false);
  const deeds = [...person.deeds].reverse();
  const shown = allDeeds ? deeds : deeds.slice(0, DEEDS_SHOWN);
  const line = (label, value) => (value ? <div data-no-translate style={{ ...soft, marginTop: "0.15rem" }}><span style={{ color: "rgba(255,255,255,0.4)" }}>{label}: </span>{value}</div> : null);
  return (
    <div style={person.group === "secret" ? secretCard : card} data-oh-circle-person="">
      <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.35rem 0.4rem", marginBottom: "0.3rem" }}>
        <span data-no-translate style={{ fontSize: "0.9rem", fontWeight: 700 }}>{person.name}</span>
        <span style={{ border: `1px solid ${STATUS_TONE[person.status]}`, borderRadius: "999px", color: STATUS_TONE[person.status], fontSize: "0.62rem", fontWeight: 700, padding: "0.05rem 0.45rem" }}>{STATUS_LABEL[person.status]}</span>
        {person.standing ? <span title="How they get on with you" style={{ background: "rgba(255,255,255,0.04)", borderRadius: "999px", color: STANDING_TONE[person.standing], fontSize: "0.62rem", fontWeight: 700, padding: "0.05rem 0.45rem" }}>{STANDING_LABEL[person.standing]}</span> : null}
        {rating ? <span title="How attractive they are, out of 10" style={looksBadge(rating)}>{LOOKS_LABEL[rating]}</span> : null}
      </div>
      {person.title ? <div data-no-translate style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.75rem", fontStyle: "italic" }}>{person.title}</div> : null}
      {person.role ? <div data-no-translate style={{ ...soft, marginTop: "0.1rem" }}>{person.role}</div> : null}
      {line("Species", person.species)}
      {line("Powers", person.powers)}
      {line("The deal", person.deal)}
      {person.group === "people" ? line("Knows you from", person.where) : line("Now", person.where)}
      {line(person.group === "people" ? "How they see you" : "Feels", person.feels)}
      {line("Met", person.met)}
      {line("Age", ageOn(person.born, gameDate) === null ? "" : `${ageOn(person.born, gameDate)}${/^-?\d+$/.test(person.born) ? " (about)" : ""}`)}
      {line("Appearance", appearance)}
      {line("Known since", person.since)}
      {line("Between you", person.relationship)}
      {line("Relationship", person.partner)}
      {person.lastSeen ? line("Last seen", person.lastSeen) : null}
      {line("Orders", person.orders ? `${person.orders}${person.ordersPeriods > 0 ? ` (no result yet after ${person.ordersPeriods} time skip${person.ordersPeriods > 1 ? "s" : ""}: due next skip)` : ""}` : "")}
      {/* Only for one still at work: a retired, missing or captured one owes no word (review, 2026-12-10). */}
      {person.quiet && atWork(person) ? <div style={{ color: "#fcd34d", fontSize: "0.72rem", marginTop: "0.15rem" }}>No word from them in the time skip to <span data-no-translate>{person.quiet}</span>. The next skip is told to answer them first.</div> : null}
      {line("Loyalty", person.loyalty)}
      {person.notes ? <div data-no-translate style={{ ...soft, marginTop: "0.15rem" }}>{person.notes}</div> : null}
      {lists && otherLists(lists) ? <div style={{ ...soft, color: "rgba(255,255,255,0.45)", marginTop: "0.2rem" }}>Also in: {otherLists(lists)}</div> : null}
      {deeds.length > 0 && (
        <div style={{ marginTop: "0.35rem" }}>
          <div style={{ ...soft, fontWeight: 700 }}>Deeds</div>
          {shown.map((deed, index) => (
            <div key={`${deed.date}${deed.text}${index}`} data-no-translate style={{ ...soft, display: "flex", gap: "0.5rem" }}>
              <span style={{ color: "rgba(255,255,255,0.4)", minWidth: "4.8rem" }}>{deed.date}</span>
              <span style={{ flex: 1 }}>{deed.text}</span>
            </div>
          ))}
          {deeds.length > DEEDS_SHOWN && <button type="button" onClick={() => setAllDeeds((was) => !was)} style={action()}>{allDeeds ? "Show fewer" : `Show all ${deeds.length}`}</button>}
        </div>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.2rem", marginTop: "0.35rem" }}>
        {!locked && person.status !== "dead" && <button type="button" onClick={onTalk} style={action()}>Talk to</button>}
        {commands.map((command) => <button key={command.label} type="button" title={commandText(command, person.name)} onClick={() => askAdvisor(commandText(command, person.name))} style={action()}>{command.label}</button>)}
        {!locked && (sure ? (
          <><span style={soft}>Remove them?</span><button type="button" style={action("danger")} onClick={() => { setSure(false); onRemove(); }}>Remove</button><button type="button" style={action()} onClick={() => setSure(false)}>Keep</button></>
        ) : (
          <><button type="button" style={action()} onClick={onEdit}>Edit</button><button type="button" style={action("danger")} onClick={() => setSure(true)}>Remove</button></>
        ))}
      </div>
    </div>
  );
};

const CirclePanel = ({ onClose }) => {
  const game = useRuntimeState("game", selectGame);
  const stored = useRuntimeState("world", selectCircle);
  const circle = useMemo(() => normalizeCircle(stored), [stored]);
  const storedCommands = useRuntimeState("world", selectCommands);
  const personCommands = useMemo(() => normalizeQuickCommands(storedCommands).person, [storedCommands]);
  const household = useRuntimeState("world", selectHousehold);
  const phone = useRuntimeState("world", selectPhone);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const locked = inSharedGame();
  // The panel over the whole screen, its cards wider ("is there a way to expand out the box?", HazePURPLEx, 2026-12-16).
  const [wide, setWide] = useState(false);

  const write = async (change, also = (household) => household) => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning();
      // Entered in the history of changes as the player's own (runtime/recordChanges.js).
      await mutateWorldState((world) => withRecordChange(world, settleAges({ ...world, circle: change(normalizeCircle(world?.circle)), ...(world?.household || also(null) ? { household: also(world?.household) } : {}) }, game?.gameDate || ""), { source: "You (Inner Circle)", date: game?.gameDate || "", round: Number(game?.round) || 0, player: game?.country || "" }));
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  // A card saved from its form. Renamed onto another card's name, it is refused and said: it overwrote that card
  // (review, 2026-12-10).
  const save = async ({ looks10 = "", appearance = "", ...draft }) => {
    if (nameTaken(circle, draft)) {
      setError(`${draft.name} already has a card.`);
      return;
    }
    // Born: a date or a year as typed, or their age now, kept as the year it gives (runtime/ages.js).
    const born = normalizeBorn(draft.born) && !/^\d{1,3}$/.test(String(draft.born).trim()) ? normalizeBorn(draft.born) : bornFromAge(draft.born, game?.gameDate || "");
    // Their number out of 10, only where he changed it: one the Advisor gave stays the Advisor's otherwise.
    const years = ageOn(born, game?.gameDate || "") ?? NaN;
    const look = (kept) => (appearance.trim() === appearanceOf(kept, draft.name) ? kept ?? null : withLooks(kept, draft.name, appearance, years));
    const rate = (kept) => (Number(looks10) === looksOf(kept, draft.name) ? kept ?? null : withAttraction(kept, draft.name, looks10, years));
    if (await write((c) => withPerson(c, { ...draft, born }), (kept) => look(rate(kept)))) setEditing(null);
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
        height: wide ? "calc(100vh - 8.75rem)" : "auto",
        maxHeight: wide ? "calc(100vh - 8.75rem)" : "min(80vh, 780px)",
        position: "fixed",
        width: wide ? "calc(100vw - 1rem)" : "min(1240px, calc(100vw - 1rem))",
        zIndex: 9998,
      }}
    >
      <header style={{ alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", gap: "0.6rem", padding: "0.85rem 1.1rem" }}>
        <CircleDockIcon />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: "1.05rem", fontWeight: 700 }}>Inner Circle</div>
          <div style={soft}>The people around you, kept by the game.</div>
        </div>
        <button type="button" onClick={() => setWide((was) => !was)} style={pill(wide)}>{wide ? "Shrink" : "Expand"}</button>
        <button type="button" aria-label="Close" onClick={onClose} style={{ ...action(), fontSize: "1rem" }}>✕</button>
      </header>
      <div style={{ overflowY: "auto", padding: "0.6rem 1.1rem 1.1rem" }}>
        {locked ? <div style={{ ...soft, marginBottom: "0.5rem" }}>In a shared game the host keeps the inner circle.</div> : null}
        {error && <div role="alert" style={{ color: "#fca5a5", fontSize: "0.75rem", marginBottom: "0.5rem" }}>{error}</div>}
        <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
          {CIRCLE_GROUPS.map((group) => {
            const here = circle.people.filter((person) => person.group === group);
            const adding = editing && !editing.id && editing.group === group;
            return (
              <section key={group} aria-label={COLUMNS[group]}>
                <div style={{ alignItems: "center", display: "flex", margin: "0.3rem 0 0.45rem" }}>
                  <div style={{ ...soft, flex: 1, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" }}>{COLUMNS[group]} <span style={{ color: "rgba(255,255,255,0.35)" }}>{here.length}</span></div>
                  {!locked && !adding && <button type="button" onClick={() => setEditing({ group, status: "active" })} style={pill()}>+ Add</button>}
                </div>
                {adding && <PersonForm person={editing} busy={busy} gameDate={game?.gameDate || ""} household={household} onCancel={() => setEditing(null)} onSave={save} />}
                {here.length === 0 && !adding && <div style={soft}>{EMPTY[group]}</div>}
                {here.map((person) => (editing?.id === person.id
                  ? <PersonForm key={person.id} person={editing} busy={busy} gameDate={game?.gameDate || ""} household={household} onCancel={() => setEditing(null)} onSave={save} />
                  : <PersonCard key={person.id} person={person} gameDate={game?.gameDate || ""} lists={peopleListsOf({ household, phone }, person.name)} locked={locked} commands={personCommands} onEdit={() => setEditing(person)} onRemove={() => write((c) => withoutPerson(c, person.id))} onTalk={() => talk(person)}
                    rating={canRateLooks(household, person.name, ageOn(person.born, game?.gameDate || "") ?? NaN) ? looksOf(household, person.name) : 0} appearance={appearanceOf(household, person.name)} />))}
              </section>
            );
          })}
        </div>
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
