/*! Open Historia — what changed in the player's records, shown and undone © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// runtime/recordChanges.js keeps the history: what the Advisor, a keeper, a time skip or the player changed in the
// household, the character sheet and the science. Here it is shown, two ways:
//   RecordChangeLine  under an Advisor's reply: what that reply saved, with its Undo; or, where it saved nothing,
//                     a button to check the message for what it describes and save what is ticked (AI/main.jsx
//                     proposeRecordsFromMessage, fileRecordLines).
//   RecordChangesList the history itself, newest first, each with its Undo (the Household and Character panels'
//                     Changes tab).
// An undo takes back the change and every later one to the same records (recordChanges.js undoRecordChange), and
// says so on its button before it is pressed.

import React, { useMemo, useState, useSyncExternalStore } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { normalizeRecordChanges, undoPlanFor, undoRecordChange } from "../../runtime/recordChanges.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { fileRecordLines, proposeRecordsFromMessage } from "../AI/main.jsx";
import { checkChangeId, recordCheckRunning, subscribeRecordChecks } from "../AI/recordCheckState.js";
import { DEFAULT_HOUSEHOLD_SETTINGS, applyOps, mentionOf, newPeopleIn, normalizeHousehold } from "../../runtime/household.js";
import { isActiveFeatureEnabled } from "../../runtime/gameFeatures.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { dayOf, soft } from "./window/kit.js";

const linkButton = (tone = "plain") => ({
  background: "transparent",
  border: "none",
  color: tone === "danger" ? "#f28b82" : "rgba(244,241,234,0.75)",
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "0.86rem",
  fontWeight: 600,
  padding: "0.1rem 0.3rem",
  textDecoration: "underline",
  textUnderlineOffset: "2px",
});
const box = {
  background: "rgba(244,241,234,0.03)",
  border: "1px solid rgba(244,241,234,0.08)",
  borderRadius: "8px",
  marginTop: "0.5rem",
  padding: "0.4rem 0.55rem",
};

const selectChanges = (world) => world?.recordChanges ?? null;
// Cheap, for every reply on screen: whether any of the records is kept at all (the panels' own tests normalize).
const any = (value) => Array.isArray(value) && value.length > 0;
const selectKeeps = (world) => Boolean(
  any(world?.household?.brides) || any(world?.household?.lovers) || any(world?.household?.contacts) || any(world?.household?.order) || any(world?.household?.log?.rows)
  || any(world?.character?.possessions) || any(world?.character?.powers) || any(world?.character?.businesses) || Boolean(world?.character?.body)
  || any(world?.science?.tree) || any(world?.science?.research)
  // (And the records since: girlfriends, profiles, cults, the circle, the government, the schedule. Review, 2026-12-10.)
  || any(world?.household?.girlfriends) || any(world?.household?.profiles) || any(world?.household?.cults)
  || any(world?.circle?.people) || any(world?.government?.institutions) || any(world?.schedule?.entries) || any(world?.schedule?.away)
  // (And everything else the Advisor's prompt carries records for: the rest of the household, the Bedroom, his health,
  // the labs and discoveries, a keeper's channel. Review, 2026-12-10.)
  || any(world?.household?.pregnancies) || any(world?.household?.children) || any(world?.household?.chronicle) || any(world?.household?.arrangements)
  || Boolean(world?.household?.bedroom?.rules || world?.household?.bedroom?.scenes) || any(world?.household?.bedroom?.voices) || any(world?.household?.bedroom?.practices)
  || Boolean(world?.character?.health?.condition) || any(world?.character?.health?.injuries)
  || any(world?.science?.labs) || any(world?.science?.discoveries)
  || [world?.household?.settings?.recordsKeeper ?? DEFAULT_HOUSEHOLD_SETTINGS.recordsKeeper, world?.household?.settings?.logKeeper ?? DEFAULT_HOUSEHOLD_SETTINGS.logKeeper].some((name) => name && world?.polityOverrides?.[name]),
);
// His Fortune (runtime/character.js fortuneOf), which the Advisor's prompt carries his sheet for.
// Read without normalising the whole sheet: this runs for every Advisor message on every change of the world.
const selectFortune = (world, player) => {
  if (!world || !player) return false;
  const key = world.character?.settings?.fortuneStat === undefined ? "fortune" : String(world.character.settings.fortuneStat);
  if (Array.isArray(world.person?.stats) && world.person.stats.some((stat) => stat?.key === key)) return true;
  return Number.isFinite(Number(world.countryStats?.[player]?.customStats?.[key]));
};
// The entries a reply saved: the one it was saved with, and any saved later from it ("Check this message for
// records"), oldest first, found without reading the whole history into shape (review, 2026-12-10: the later one was
// hidden behind the first).
const entriesFor = (changes, msg) => {
  // Its own entry, the automatic check's of it (AI/recordCheckState.js), and those saved from it by hand.
  const rows = (Array.isArray(changes) ? changes : []).filter((row) => (msg.recordChangeId && (row?.id === msg.recordChangeId || row?.id === checkChangeId(msg.recordChangeId))) || (msg.id && row?.messageId === msg.id));
  return rows.length ? normalizeRecordChanges(rows) : [];
};

const undo = async (id) => {
  assertNoTurnRunning({ kind: "space" });
  let blocked = "";
  await mutateWorldState((world) => {
    const done = undoRecordChange(world, id);
    if (done.blocked) {
      blocked = done.blocked;
      return null;
    }
    return done.world;
  }, { asItWas: true });
  if (blocked) throw new Error(blocked);
};

// The Undo button for one entry: what it takes back, or why it cannot.
const UndoButton = ({ entry, changes }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (entry.undone) return <span style={soft}>Undone</span>;
  if (!entry.undoable) return <span style={soft} title="A time skip is taken back with Rollback.">Roll the turn back to undo</span>;
  const plan = undoPlanFor({ recordChanges: changes }, entry.id);
  const later = Math.max(0, plan.entries.length - 1);
  return (
    <span>
      <button
        type="button"
        disabled={busy || Boolean(plan.blocked)}
        title={plan.blocked || (later ? `This also takes back ${later} later change${later === 1 ? "" : "s"} to the same records.` : "Put the records back as they were before this change.")}
        onClick={async () => {
          setBusy(true);
          setError("");
          try {
            await undo(entry.id);
          } catch (caught) {
            setError(String(caught?.message || caught));
          } finally {
            setBusy(false);
          }
        }}
        style={{ ...linkButton("danger"), opacity: plan.blocked ? 0.45 : 1, cursor: plan.blocked ? "default" : "pointer" }}
      >
        {busy ? "Undoing…" : later ? `Undo (and ${later} later)` : "Undo"}
      </button>
      {plan.blocked && <span style={{ ...soft, marginLeft: "0.3rem" }}>{plan.blocked}</span>}
      {error && <span role="alert" style={{ ...soft, color: "#f28b82", marginLeft: "0.3rem" }}>{error}</span>}
    </span>
  );
};

const NOTES_SHOWN = 4;
// What a reply asked for and could not be saved as it was written (runtime/recordChanges.js withUnsaved).
const Unsaved = ({ entry }) => (entry.unsaved?.length ? (
  <div style={{ color: "#e8c27a", marginTop: entry.notes.length ? "0.2rem" : 0 }}><strong>Not saved:</strong> {entry.unsaved.join(" · ")}</div>
) : null);
const Notes = ({ notes }) => {
  const [open, setOpen] = useState(false);
  const shown = open ? notes : notes.slice(0, NOTES_SHOWN);
  return (
    <span>
      {shown.join(" · ")}
      {notes.length > NOTES_SHOWN && (
        <button type="button" onClick={() => setOpen(!open)} style={linkButton()}>
          {open ? "less" : `+${notes.length - NOTES_SHOWN} more`}
        </button>
      )}
    </span>
  );
};

// A record line as he reads it: "[HOUSEHOLD] contact update | name: Sarah | status: dating" is
// "Household · contact update · name: Sarah · status: dating".
const readable = (line) => {
  const match = String(line).match(/^\[([A-Z]+)\]\s*(.*)$/);
  if (!match) return String(line);
  const area = { HOUSEHOLD: "Home and family", CHARACTER: "Character", SCIENCE: "Science", SCHEDULE: "Schedule", CIRCLE: "People", GOVERNMENT: "Government" }[match[1]] || match[1];
  return [area, ...match[2].split("|").map((part) => part.trim()).filter(Boolean)].join(" · ");
};

// One short request finds what a reply left unfiled; he ticks what is right and saves it (AI/main.jsx
// proposeRecordsFromMessage, fileRecordLines). `again`: offered beside what the reply did save, for what it missed.
const CheckForRecords = ({ msg, question, again = false }) => {
  // The automatic check of this reply, while it runs: this one waits, rather than file the same things twice.
  const checking = useSyncExternalStore(subscribeRecordChecks, () => recordCheckRunning(msg?.recordChangeId), () => false);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState("");
  const [lines, setLines] = useState(null);
  const [ticked, setTicked] = useState(new Set());
  if (lines) {
    return (
      <div style={{ ...box }} data-oh-record-check="">
        <div style={{ ...soft, color: "rgba(244,241,234,0.8)", fontWeight: 700, marginBottom: "0.25rem" }}>Found in this message: tick what to save</div>
        {lines.map((line, index) => (
          <label key={line} style={{ ...soft, alignItems: "flex-start", display: "flex", gap: "0.4rem", marginBottom: "0.15rem" }}>
            <input type="checkbox" checked={ticked.has(index)} onChange={() => setTicked((current) => { const next = new Set(current); if (next.has(index)) next.delete(index); else next.add(index); return next; })} />
            <span data-no-translate>{readable(line)}</span>
          </label>
        ))}
        <div style={{ display: "flex", gap: "0.3rem", marginTop: "0.3rem" }}>
          <button type="button" disabled={busy || !ticked.size} style={{ ...linkButton(), opacity: busy || !ticked.size ? 0.5 : 1 }} onClick={async () => {
            setBusy(true);
            try {
              assertNoTurnRunning({ kind: "space" });
              const result = await fileRecordLines({ lines: lines.filter((_, index) => ticked.has(index)), messageId: msg.id });
              setLines(null);
              setSaid(result.saved ? "Saved." : "Nothing new was saved: the records already had it.");
            } catch (caught) {
              setSaid(String(caught?.message || caught));
            } finally {
              setBusy(false);
            }
          }}>{busy ? "Saving…" : `Save ${ticked.size} ticked`}</button>
          <button type="button" disabled={busy} style={linkButton()} onClick={() => setLines(null)}>Cancel</button>
        </div>
        {said && <div style={{ ...soft, marginTop: "0.2rem" }}>{said}</div>}
      </div>
    );
  }
  if (checking) return <span style={{ ...soft, color: "rgba(244,241,234,0.5)" }}>Checking this message for records…</span>;
  return (
    <span>
      <button
        type="button"
        disabled={busy}
        title="Ask the AI to find the changes this message describes that your records do not show yet, and pick which to save."
        onClick={async () => {
          setBusy(true);
          setSaid("");
          try {
            assertNoTurnRunning({ kind: "space" });
            const found = await proposeRecordsFromMessage({ text: msg.text, question });
            if (!found.length) setSaid("Nothing in this message to save.");
            else { setLines(found); setTicked(new Set(found.map((_, index) => index))); }
          } catch (caught) {
            setSaid(String(caught?.message || caught));
          } finally {
            setBusy(false);
          }
        }}
        style={{ ...linkButton(), color: "rgba(244,241,234,0.5)" }}
      >
        {busy ? "Checking…" : again ? "Check for anything missed" : "Check this message for records"}
      </button>
      {said && <span style={{ ...soft, marginLeft: "0.3rem" }}>{said}</span>}
    </span>
  );
};

// The names a reply brings in that no record has, each to add to the Talking-to list in one click
// (runtime/household.js newPeopleIn): never anyone of his circle, the world's leaders or the powers.
// (Read for the latest reply only: the world's political actors are long. The same pick is handed back while what it
// reads is the same, and the actors are written out once each: review, 2026-12-10.)
const actorsTexts = new WeakMap();
const actorsTextOf = (actors) => {
  if (!actors || typeof actors !== "object") return "";
  if (!actorsTexts.has(actors)) actorsTexts.set(actors, JSON.stringify(actors));
  return actorsTexts.get(actors);
};
let lastNames = null;
const selectNamesWorld = (world) => {
  if (!world) return null;
  const from = [world.household, world.circle?.people, world.polityOverrides, world.politicalActors];
  if (lastNames && lastNames.from.every((value, index) => value === from[index])) return lastNames.picked;
  const picked = {
    household: world.household,
    known: [
      ...(Array.isArray(world.circle?.people) ? world.circle.people.map((person) => person?.name) : []),
      ...Object.entries(world.polityOverrides ?? {}).flatMap(([key, polity]) => [key, polity?.name]),
    ].filter((name) => typeof name === "string" && name),
    actorsText: actorsTextOf(world.politicalActors),
  };
  lastNames = { from, picked };
  return picked;
};
const selectGameDate = (game) => ({ date: game?.gameDate || "", round: Number(game?.round) || 0, country: game?.country || "" });
const NewPeople = ({ msg }) => {
  const picked = useRuntimeState("world", selectNamesWorld);
  const game = useRuntimeState("game", selectGameDate);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const names = useMemo(() => newPeopleIn(picked?.household, msg.text, { known: [...(picked?.known || []), game?.country].filter(Boolean), knownText: picked?.actorsText || "", self: game?.country || "" }), [picked, msg.text, game?.country]);
  if (!names.length) return null;
  return (
    <div style={{ ...soft, marginTop: "0.3rem" }} data-oh-new-people="">
      <span>New in this message:</span>
      {names.map((name) => (
        <button key={name} type="button" disabled={Boolean(busy)} title={`Add ${name} to your Talking To list`} style={linkButton()} onClick={async () => {
          setBusy(name);
          setError("");
          try {
            assertNoTurnRunning({ kind: "space" });
            await mutateWorldState((current) => {
              const household = applyOps(normalizeHousehold(current?.household), [{ kind: "contact", op: "add", fields: { name, ...(mentionOf(msg.text, name) ? { met: mentionOf(msg.text, name) } : {}) } }], { date: game.date }).household;
              return withRecordChange(current, { ...current, household }, { source: "You (from a message)", date: game.date, round: game.round, player: game.country });
            });
          } catch (caught) {
            // (Shown, not an unhandled rejection: review, 2026-12-10.)
            setError(String(caught?.message || caught));
          } finally {
            setBusy("");
          }
        }}><span data-no-translate>{`+ ${name}`}</span></button>
      ))}
      {error && <span role="alert" style={{ ...soft, color: "#f28b82", marginLeft: "0.3rem" }}>{error}</span>}
    </div>
  );
};

// Under an Advisor's reply: what it saved, with its Undo, and a check for what it missed; or, where it saved
// nothing, the check. And the names it brought in that no record has. `question`: his message it answered.
// Every entry saved for it is shown; the check stays in one place below them, so what it says ("Saved.") outlasts the
// entry it adds. It is offered wherever the Advisor's prompt carried records, the Personal screens on included.
const selectCountry = (game) => game?.country || "";
export const RecordChangeLine = ({ msg, question = "", latest = false }) => {
  const changes = useRuntimeState("world", selectChanges);
  const player = useRuntimeState("game", selectCountry);
  const keepsRecords = useRuntimeState("world", selectKeeps);
  const fortune = useRuntimeState("world", (world) => selectFortune(world, player), player);
  const keeps = keepsRecords || fortune || isActiveFeatureEnabled("personalScreens");
  if (!msg || msg.role !== "advisor" || msg.streaming || msg.silent || !String(msg.text || "").trim()) return null;
  const entries = entriesFor(changes, msg);
  if (!entries.length && !keeps) return null;
  const check = entries.length ? entries.some((entry) => !entry.undone) : true;
  return (
    <>
      {entries.map((entry) => (
        <div key={entry.id} role="status" style={{ ...box, ...soft, color: "rgba(244,241,234,0.7)" }} data-oh-record-change="">
          {entry.notes.length > 0 && <><strong style={{ color: "rgba(244,241,234,0.85)" }}>{entry.undone ? "Was saved, now undone:" : "Saved to your records:"}</strong>{" "}
          <Notes notes={entry.notes} /> <UndoButton entry={entry} changes={changes} /></>}
          <Unsaved entry={entry} />
        </div>
      ))}
      <div style={{ marginTop: "0.35rem" }}>
        {check && <CheckForRecords msg={msg} question={question} again={entries.length > 0} />}
        {latest && <NewPeople msg={msg} />}
      </div>
    </>
  );
};

// Every record the history keeps (runtime/recordChanges.js RECORD_SECTIONS): one without a label was shown as an empty
// name, a stray " · ," after the round (HazePURPLEx, 2026-12-11).
const SECTION_LABELS = { spaceOwners: "Others in space", spaceShared: "Others in space", lifeThreads: "Storylines", gangs: "Your streets", plots: "Your plots", ownMarkers: "Your markers", lifeCards: "Cards", freight: "Deliveries", schemes: "What people are up to", nature: "What people are like", taken: "Who is on something", votes: "Votes", countrySums: "Your country", regions: "The map", religions: "Religion", warOrders: "Your part in a war", hisUnits: "Your units", hisFormations: "Your formations", hisSpace: "Space", net: "The Net", web: "Your web", house: "The House", offices: "Who holds office", paths: "Standing orders", advisorOrders: "Advisor orders", household: "Home and family", character: "You and your things", science: "Science", schedule: "Schedule", circle: "People", government: "Government", domesticPolitics: "Political life", domesticEligibility: "Political eligibility", laws: "Laws", person: "Own stats", ventures: "Ventures", deals: "Deals", sceneNights: "Scene memories", sceneDrive: "Drive", sceneKeeps: "After a night", phone: "Contact state" };

// The history: newest first. `sections`: the records this panel keeps, shown first; "All" shows every one. `every`: opened on "All", where somebody looks
// for an order that no panel keeps, such as standing for a seat, a trading mandate or an order in space (BUGS.md B-591).
export const RecordChangesList = ({ sections = [], every = false }) => {
  const changes = useRuntimeState("world", selectChanges);
  const [all, setAll] = useState(every);
  const [limit, setLimit] = useState(20);
  const entries = normalizeRecordChanges(changes)
    .filter((entry) => all || !sections.length || entry.sections.some((key) => sections.includes(key)))
    .reverse();
  return (
    <div data-oh-record-changes="">
      <p style={{ ...soft, margin: "0 0 0.5rem" }}>
        Every change to your records, newest first: what changed, when, and who changed it. Undo puts the records back
        as they were before it, along with any later change to the same records.
      </p>
      {sections.length > 0 && (
        <div style={{ display: "flex", gap: "0.4rem", marginBottom: "0.5rem" }}>
          <button type="button" aria-pressed={!all} onClick={() => setAll(false)} style={linkButton()}>{sections.map((key) => SECTION_LABELS[key]).filter(Boolean).join(" and ")}</button>
          <button type="button" aria-pressed={all} onClick={() => setAll(true)} style={linkButton()}>All records</button>
        </div>
      )}
      {!entries.length && <div style={soft}>No changes yet.</div>}
      {entries.slice(0, limit).map((entry) => (
        <div key={entry.id} style={{ ...box, marginTop: 0, marginBottom: "0.4rem", opacity: entry.undone ? 0.55 : 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
            <span style={{ fontSize: "0.92rem", fontWeight: 700, color: "#f4f1ea" }} data-no-translate="">{entry.source}</span>
            <span style={soft}>
              {[entry.date ? dayOf(entry.date) : "", entry.round ? `round ${entry.round}` : "", entry.sections.map((key) => SECTION_LABELS[key]).filter(Boolean).join(", ")].filter(Boolean).join(" · ")}
            </span>
          </div>
          <div style={{ ...soft, color: "rgba(244,241,234,0.75)", marginTop: "0.2rem" }}><Notes notes={entry.notes} /><Unsaved entry={entry} /></div>
          {entry.notes.length > 0 && <div style={{ marginTop: "0.2rem" }}><UndoButton entry={entry} changes={changes} /></div>}
        </div>
      ))}
      {entries.length > limit && (
        <button type="button" onClick={() => setLimit(limit + 20)} style={linkButton()}>Show 20 more</button>
      )}
    </div>
  );
};
