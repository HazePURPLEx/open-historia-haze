/*! Open Historia — the character sheet panel © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The player's character sheet (runtime/character.js) on a launcher of the dock: his Fortune and businesses (whose
// income the game pays into Fortune every time skip) with the money's ledger, his possessions by category, his body as
// the player writes it, his powers, and his health and injuries. Everything can be changed by hand here; the Advisor
// and the time skips change it as the story goes. Nothing is written while a turn is being worked out, nor in a shared
// game.

import { EscapeCloses } from "./useEscape.js";
import React, { useEffect, useMemo, useState } from "react";
import { SLOTS } from "../../runtime/belongings.js";
import { SLOT_LABEL } from "./wornPanel.jsx";
import { CharacterHeader, OverviewTab, PossessionsTab, PropertiesTab, ensureScreenStyles, moneyWith } from "./characterScreen.jsx";
import { WarlordsLedgerTab } from "./warlordsLedgerTab.jsx";
import { bookOwner } from "../../runtime/dicksBook.js";
import { DickTab } from "./dickTab.jsx";
import { MirrorTab } from "./sophieTab.jsx";
import { MirrorsTab } from "./mirrorsTab.jsx";
import { ArchitectWomen, ParagonWomen, WarlordWomen } from "./threeForms.jsx";
import { ShadowLedgerTab } from "./shadowLedgerTab.jsx";
import { ParagonsLedgerTab } from "./paragonsLedgerTab.jsx";
import { homeBeforeUnread, homeOf, personStatRow } from "../../runtime/person.js";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { DateInput } from "./dateInput.jsx";
import { IdentitiesTab } from "./identityTab.jsx";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { residentsOf } from "../../runtime/property.js";
import { placeProperty } from "../Map/placingProperty.js";
import { RecordChangesList } from "./recordChanges.jsx";
import { ScheduleTab } from "./schedule.jsx";
import { VenturesTab } from "./ventures.jsx";
import { HOME_KINDS } from "../../runtime/homeRise.js";
import { groupOf, mirrorFormOf, onWantedTab, TAB_GROUPS, TABS, takeWantedTab } from "./characterTabs.js";
import { CorporationTop } from "./corporation.jsx";
import { InvestorsTab } from "./investors.jsx";
import { PressTab } from "./press.jsx";
import { DealsTab, DecisionsTab } from "./deals.jsx";
import { StorylinesTab } from "./storylines.jsx";
import { CompanyAccount } from "./companyAccount.jsx";
import { keepAYear } from "../../runtime/units.js";
import { companyBoost, companyMonthly, companyVentures } from "../../runtime/ventures.js";
import { moneyAYear } from "../../runtime/phoneLife.js";
import {
  BUSINESS_STATUSES, JOB_STATUSES, REGULAR_CHOICES, regularSaid, REGULAR_KINDS, STUDY_KINDS, STUDY_STATUSES, yearlyRegular, fileCharacterReply, fortuneOf, netWorthOf, worthWith, normalizeCharacter, powerReadiness, wornIdentity, withCharacterFields, withCharacterRecord, withoutCharacterRecord, ageOn, bornFrom, nextBirthday, yearlyIncome, yearlyPay, yearlyUpkeep,
  withHomeFollowed, PROPERTY_USES, taxRates,
} from "../../runtime/character.js";
import { LOOKS_LABEL, POWER_ACTS, settingsOf, withPowerSetting } from "../../runtime/character.js";
import { canUse, seenText } from "../../runtime/powersInPlay.js";
import { getLibraryState } from "../../runtime/library.js";
import { hostingSharedGame } from "../../runtime/humanPolities.js";
import { playerIsPerson } from "../../runtime/groups.js";
import { UNSEEN_EVENTS_CHANGED, unseenEvents } from "../../runtime/unseenEvents.js";
import { domesticContext } from "../../runtime/domesticPoliticsIntegration.js";
import { domesticView } from "../../runtime/domesticPolitics.js";
import { usesPhoneForChats } from "./hudDock.js";
import { politicsView } from "./politics/model.js";
import { PoliticsPage } from "./politics/PoliticsPage.jsx";
import { askAdvisor } from "../../runtime/quickCommands.js";
import { WorkshopTab } from "./workshopTab.jsx";
import { RobotsTab } from "./robotsTab.jsx";
import { SuitsPanel } from "./suits.jsx";
import { AisPanel } from "./ais.jsx";
import { keepsBedroom } from "../../runtime/bedroom.js";
import { readyPowersFor } from "../../runtime/readyPowers.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";

const selectKeepsBedroom = (world) => keepsBedroom(world?.household?.bedroom);
const selectGame = (game) => ({ country: String(game?.country ?? ""), gameDate: String(game?.gameDate ?? ""), round: Number(game?.round) || 0 });
const selectSheet = (world) => world?.character ?? null;
const selectStats = (world) => world?.countryStats ?? null;
// His own record (runtime/person.js), which keeps his Fortune when he is one person.
const selectPerson = (world) => world?.person ?? null;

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
const money = (value) => (Number.isFinite(Number(value)) ? Number(value).toLocaleString("en-US", { maximumFractionDigits: 2 }) : "—");

// A figure in a frame: the launcher's mark.
export const CharacterDockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3.5" y="3" width="17" height="18" rx="2.5" />
    <circle cx="12" cy="10" r="3" />
    <path d="M7 18c.8-2.4 2.7-3.6 5-3.6s4.2 1.2 5 3.6" />
  </svg>
);

const FIELDS = {
  businesses: [["name", "Name"], ["kind", "What it does"], ["stake", "Your stake (%)", "number"], ["value", "Value", "number"], ["income", "Income a year", "number"], ["status", "Status", "status"], ["heldBy", "In whose name", "holder"], ["cash", "Paid in cash", "check"], ["account", "Own business account", "check"], ["secret", "Secret", "check"], ["notes", "Notes"]],
  possessions: [["name", "Name"], ["category", "Category", "category"], ["location", "Where it is"], ["quantity", "Quantity", "number"], ["value", "Value (each)", "number"], ["upkeep", "Costs a year (rent, bills, upkeep)", "number"], ["slot", "Worn as", "slot"], ["from", "Who gave it to you"], ["got", "Got it on", "date"], ["heldBy", "In whose name", "holder"], ["secret", "Secret (nobody sees it)", "check"], ["notes", "Notes"]],
  powers: [["name", "Name"], ["level", "Level"], ["does", "What it does"], ["when", "When it comes into things"], ["always", "Always at work", "check"], ["every", "Days it can go unused before the story is reminded (empty for never)", "number"], ["scene", "Only in scenes", "check"], ["act", "What the game does when you use it", "act"], ["limits", "Limits and cost (such as: once a day; leaves you drained)"], ["settings", "Settings you can switch between (such as: Off, Low, Full)"], ["setting", "Set to now"], ["effects", "What the game applies (such as: stress rises ×0.5; learning ×2)"], ["secret", "Secret", "check"], ["notes", "Notes"]],
  injuries: [["what", "Injury"], ["since", "Since", "date"], ["heals", "Heals by", "date"], ["notes", "Notes"]],
  studies: [["name", "Where (school, college, university)"], ["kind", "Kind", "studyKind"], ["subject", "Subject or course"], ["year", "Year"], ["started", "Started", "date"], ["ends", "Ends", "date"], ["status", "Status", "studyStatus"], ["notes", "Notes"]],
  // His regular money (runtime/character.js regularFor): paid and charged by the game every time skip.
  regular: [["name", "Name (such as: Student loan, Rent)"], ["kind", "In or out", "regularKind"], ["amount", "Amount each time", "number"], ["every", "Every", "regularEvery"], ["from", "From", "date"], ["until", "Until", "date"], ["secret", "Secret", "check"], ["notes", "Notes"]],
  jobs: [["name", "Employer"], ["role", "Job"], ["pay", "Pay a year", "number"], ["hours", "Hours (such as: Saturdays, 9 to 5)"], ["started", "Started", "date"], ["status", "Status", "jobStatus"], ["notes", "Notes"]],
  identities: [["name", "Name you go by"], ["look", "How you look as him"], ["voice", "How you sound"], ["cover", "Cover story"], ["fame", "Fame (0 to 100)", "number"], ["fortune", "Money in its account", "number"], ["cash", "Cash on him", "number"], ["people", "Who has met him, and what they make of him"], ["knownBy", "Who knows it is you"], ["exposure", "Exposure"], ["status", "Status (active, dormant or burned)"], ["notes", "Notes"]],
};
const CHOICES = { studyKind: STUDY_KINDS, studyStatus: STUDY_STATUSES, jobStatus: JOB_STATUSES, regularKind: REGULAR_KINDS, regularEvery: REGULAR_CHOICES };
const TITLE = { businesses: (r) => r.name, possessions: (r) => `${r.quantity > 1 ? `${r.quantity}× ` : ""}${r.name}`, powers: (r) => r.name, injuries: (r) => r.what, identities: (r) => r.name, studies: (r) => r.name, jobs: (r) => (r.role ? `${r.role}, ${r.name}` : r.name), regular: (r) => r.name };
const LINE = {
  // Its income with what its ventures make it a year (`ventures`, the game's record), which is most of what a company of
  // his earns; its worth only where someone set one ("worth £0 · income £0" on a company taking £7,000 a month).
  businesses: (r, date, fmt = money, { ventures = null } = {}) => {
    const owned = companyVentures(ventures, r.name);
    const income = (r.income || 0) + (owned.length ? Math.round(companyMonthly(owned, companyBoost(r.directors, { account: Boolean(r.account) })) * 12) : 0);
    return [r.kind, `${r.stake}%`, r.value ? `worth ${fmt(r.value)}` : "", `income ${fmt(income)} a year${r.cash ? " in cash" : r.account ? " into its account" : ""}`, r.status, r.heldBy ? `in ${r.heldBy}'s name` : "", r.secret ? "secret" : ""].filter(Boolean).join(" · ");
  },
  possessions: (r, date, fmt = money) => [r.wearing ? "wearing" : "", r.heldBy ? `in ${r.heldBy}'s name` : "", r.location, r.value ? (r.quantity > 1 ? `worth ${fmt(r.value)} each, ${fmt(r.value * r.quantity)} in all` : `worth ${fmt(r.value)}`) : "", r.upkeep ? `costs ${fmt(r.upkeep)} a year` : "", r.secret ? "secret" : ""].filter(Boolean).join(" · "),
  // Its use as the game keeps it: the last time, whether its limits let him use it today, and who has seen it.
  powers: (r, date) => {
    const readiness = powerReadiness(r, date);
    return [
      r.level, r.always ? "always at work" : "", r.settings && `set to ${r.setting}`, r.does, r.limits && `limits: ${r.limits}`, r.effects && `the game applies: ${r.effects}`,
      // (One always at work is always in use: nothing of that is said.)
      r.always ? "" : r.lastUsed ? `last used ${[r.lastUsed, r.uses?.at(-1)?.note].filter(Boolean).join(" ")}` : "never used",
      readiness ? (readiness.ready ? `ready (${readiness.used} of ${readiness.count} used)` : `not ready until ${readiness.from || "later"}`) : "",
      r.secret ? "secret" : r.revealed ? `revealed ${r.revealed}` : "",
      r.seenBy?.length ? `seen by ${r.seenBy.join(", ")}` : "",
    ].filter(Boolean).join(" · ");
  },
  injuries: (r) => [r.since && `since ${r.since}`, r.heals && `heals by ${r.heals}`].filter(Boolean).join(" · "),
  studies: (r) => [r.kind, r.subject, r.year && `year ${r.year}`, r.status, r.started && `since ${r.started}`, r.ends && `until ${r.ends}`].filter(Boolean).join(" · "),
  jobs: (r, date, fmt = money) => [r.status, r.pay ? `pays ${fmt(r.pay)} a year` : "", r.hours, r.started && `since ${r.started}`].filter(Boolean).join(" · "),
  regular: (r, date, fmt = money) => [`${fmt(r.kind === "income" ? r.amount : -r.amount, { signed: true })} ${regularSaid(r.every)}`, r.from && `from ${r.from}`, r.until && `until ${r.until}`, r.secret ? "secret" : "", r.notes].filter(Boolean).join(" · "),
  identities: (r) => [r.status, r.exposure && `exposure ${r.exposure}`, r.cover, r.knownBy ? `known by ${r.knownBy}` : "known by nobody", r.notes].filter(Boolean).join(" · "),
};

// Dates a new record usually starts on the game's own day.
const FILL_DATES = new Set(["since", "started"]);

// `fields`: the boxes to show in place of the collection's own (a property's, on the Properties tab).
export const RecordForm = ({ collection, initial, categories, busy, onSave, onCancel, fresh = false, identities = [], businesses = [], people = [], fields: shownFields = null }) => {
  const [values, setValues] = useState(() => ({ ...(initial || {}) }));
  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const boxes = shownFields || FIELDS[collection];
  const first = boxes[0][0];
  const ready = String(values[first] ?? "").trim().length > 0 && !busy;
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (ready) onSave(values); }} style={{ ...card, display: "grid", gap: "0.4rem", gridTemplateColumns: "repeat(auto-fill, minmax(9.5rem, 1fr))" }}>
      {boxes.map(([key, label, type]) => type === "residents" ? (
        // Who lives at a property of his (characterScreen.jsx PROPERTY_FIELDS): picked from the people in his life; one the
        // list lacks (a cat, a name with no card) stays until taken off.
        <div key={key} role="group" aria-label={label} style={{ ...soft, display: "flex", flexWrap: "wrap", gap: "0.3rem", gridColumn: "1 / -1" }}>
          <span style={{ flexBasis: "100%" }}>{label}</span>
          {[...new Set([...residentsOf(values), ...people])].map((name) => {
            const here = residentsOf(values).includes(name);
            return <button key={name} type="button" data-no-translate aria-pressed={here} onClick={() => set(key, (here ? residentsOf(values).filter((entry) => entry !== name) : [...residentsOf(values), name]).join(", "))} style={pill(here)}>{name}</button>;
          })}
        </div>
      ) : (
        <label key={key} style={{ ...soft, display: "grid", gap: "0.15rem", gridColumn: ["notes", "does", "when", "limits", "cover", "look", "people"].includes(key) ? "1 / -1" : "auto" }}>
          <span>{label}</span>
          {type === "status" ? (
            <select value={values[key] || "running"} onChange={(event) => set(key, event.target.value)} style={field}>
              {BUSINESS_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          ) : ["studyKind", "studyStatus", "jobStatus", "regularKind", "regularEvery"].includes(type) ? (
            <select value={values[key] || CHOICES[type][0]} onChange={(event) => set(key, event.target.value)} style={field}>
              {[...CHOICES[type], ...(values[key] && !CHOICES[type].includes(values[key]) ? [values[key]] : [])].map((choice) => <option key={choice} value={choice}>{choice}</option>)}
            </select>
          ) : type === "act" ? (
            <select value={values[key] || ""} onChange={(event) => set(key, event.target.value)} style={field}>
              {Object.entries(POWER_ACTS).map(([act, word]) => <option key={act} value={act}>{word}</option>)}
            </select>
          ) : type === "holder" ? (
            <select value={values[key] || ""} onChange={(event) => set(key, event.target.value)} style={field}>
              <option value="">Yours</option>
              {identities.filter((identity) => identity.status !== "burned" || identity.name === values[key]).map((identity) => <option key={identity.id} value={identity.name}>{identity.name}</option>)}
            </select>
          ) : type === "usedBy" ? (
            // A business of his based in a property (characterScreen.jsx PROPERTY_FIELDS): his companies and ventures.
            <select value={values[key] || ""} onChange={(event) => set(key, event.target.value)} style={field}>
              <option value="">None</option>
              {[...new Set([...businesses, ...(values[key] ? [values[key]] : [])])].map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          ) : type === "homeKind" ? (
            <select value={values[key] || "room"} onChange={(event) => set(key, event.target.value)} style={field}>
              {Object.entries(HOME_KINDS).map(([value, entry]) => <option key={value} value={value}>{entry.label}</option>)}
            </select>
          ) : type === "use" ? (
            <select value={values[key] || ""} onChange={(event) => set(key, event.target.value)} style={field}>
              <option value="">Premises</option>
              {[...new Set([...PROPERTY_USES, ...(values[key] ? [values[key]] : [])])].map((use) => <option key={use} value={use}>{use}</option>)}
            </select>
          ) : type === "slot" ? (
            <select value={values[key] || ""} onChange={(event) => set(key, event.target.value)} style={field}>
              <option value="">Not worn</option>
              {SLOTS.map((slot) => <option key={slot} value={slot}>{SLOT_LABEL[slot]}</option>)}
            </select>
          ) : type === "category" ? (
            <select value={values[key] || categories[0]} onChange={(event) => set(key, event.target.value)} style={field}>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          ) : type === "check" ? (
            <input type="checkbox" checked={values[key] === true} onChange={(event) => set(key, event.target.checked)} />
          ) : type === "date" ? (
            <DateInput value={values[key] ?? ""} fill={fresh && FILL_DATES.has(key)} onChange={(value) => set(key, value)} style={field} />
          ) : (
            // ("signed": a number that can go below nothing, such as a fall in value; a list, such as work done, as one line.)
            <input type={type === "number" || type === "signed" ? "number" : "text"} min={type === "number" ? 0 : undefined} step="any" value={Array.isArray(values[key]) ? values[key].join(", ") : values[key] ?? ""} onChange={(event) => set(key, event.target.value)} style={field} />
          )}
        </label>
      ))}
      <div style={{ display: "flex", gap: "0.5rem", gridColumn: "1 / -1", justifyContent: "flex-end" }}>
        <button type="button" onClick={onCancel} style={pill(false)}>Cancel</button>
        <button type="submit" disabled={!ready} style={{ ...pill(true), opacity: ready ? 1 : 0.5 }}>Save</button>
      </div>
    </form>
  );
};

// `extra(record)`: more of a record's card, below its line (a company's own account: companyAccount.jsx).
const RecordList = ({ collection, records, categories, locked, busy, write, empty, defaults = null, date = "", fmt = money, identities = [], extra = null, context = {} }) => {
  const [editing, setEditing] = useState(null);
  const [sure, setSure] = useState("");
  return (
    <>
      {editing ? (
        <RecordForm key={editing === "new" ? "new" : editing.id} fresh={editing === "new"} collection={collection} initial={editing === "new" ? defaults : editing} categories={categories} identities={identities} busy={busy} onCancel={() => setEditing(null)}
          onSave={async (values) => { if (await write((c) => withCharacterRecord(c, collection, values))) setEditing(null); }} />
      ) : !locked ? (
        <button type="button" onClick={() => setEditing("new")} style={{ ...pill(false), marginBottom: "0.6rem" }}>Add</button>
      ) : null}
      {records.length === 0 && <div style={{ ...soft, marginBottom: "0.5rem" }}>{empty}</div>}
      {records.map((record) => (
        <div key={record.id} style={card}>
          <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem" }}>
            <span data-no-translate style={{ flex: 1, fontSize: "0.85rem", fontWeight: 700 }}>{TITLE[collection](record)}</span>
            {!locked && (sure === record.id ? (
              <><span style={soft}>Remove it?</span><button type="button" style={action("danger")} onClick={() => { setSure(""); write((c) => withoutCharacterRecord(c, collection, record.id)); }}>Remove</button><button type="button" style={action()} onClick={() => setSure("")}>Keep it</button></>
            ) : (
              <><button type="button" style={action()} onClick={() => setEditing(record)}>Edit</button><button type="button" style={action("danger")} onClick={() => setSure(record.id)}>Remove</button></>
            ))}
          </div>
          {LINE[collection](record, date, fmt, context) ? <div data-no-translate style={{ ...soft, marginTop: "0.2rem" }}>{LINE[collection](record, date, fmt, context)}</div> : null}
          {record.notes ? <div data-no-translate style={{ ...soft, marginTop: "0.15rem" }}>{record.notes}</div> : null}
          {extra ? extra(record) : null}
        </div>
      ))}
    </>
  );
};

// Using one of his powers: what he does with it, in his words, put in the Advisor's box as POWER > name: words, which the
// game acts on as he sends it (runtime/powersInPlay.js). Going back in time asks which moment; building has its own tab.
const USE_HINT = { go: "Where to?", heal: "Who? Leave empty for yourself", face: "One of your identities, or who to look like" };
const UsePower = ({ power, date, locked, onWorkshop }) => {
  const [open, setOpen] = useState(false);
  const [words, setWords] = useState("");
  if (locked || power.always || power.scene) return null;
  const ready = canUse(power, date);
  // i18n-ignore: a command, read by the game.
  const goBack = () => askAdvisor(`POWER > ${power.name}`);
  const go = (event) => {
    event.preventDefault();
    // i18n-ignore: a command, read by the game.
    askAdvisor(`POWER > ${power.name}${words.trim() ? `: ${words.trim()}` : ""}`);
    setOpen(false);
    setWords("");
  };
  if (!open) {
    return <button type="button" disabled={!ready} style={{ ...pill(true), marginTop: "0.4rem", opacity: ready ? 1 : 0.5 }}
      onClick={() => (power.act === "build" ? onWorkshop() : power.act === "back" ? goBack() : setOpen(true))}>{power.act === "build" ? "Open the workshop" : "Use"}</button>;
  }
  return (
    <form onSubmit={go} style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.4rem" }}>
      <input autoFocus aria-label={`What you do with ${power.name}`} placeholder={USE_HINT[power.act] || "What do you do with it?"} value={words} onChange={(event) => setWords(event.target.value)} style={{ ...field, flex: 1, minWidth: "12rem", width: "auto" }} />
      <button type="submit" style={pill(true)}>Use it</button>
      <button type="button" style={pill(false)} onClick={() => setOpen(false)}>Cancel</button>
    </form>
  );
};

// Powers ready to add (runtime/readyPowers.js), and settings for those of his that can have them: gone once he has them.
const ReadyPowers = ({ powers, locked, busy, write }) => {
  const bedroom = useRuntimeState("world", selectKeepsBedroom);
  const ready = readyPowersFor(powers, { bedroom });
  if (locked || !ready.length) return null;
  return (
    <div style={card}>
      <div style={{ ...soft, marginBottom: "0.4rem" }}>Ready to add. You can change or remove any of them after.</div>
      {ready.map(({ power, add, record }) => (
        <div key={power.name} style={{ alignItems: "center", display: "flex", gap: "0.6rem", padding: "0.3rem 0" }}>
          <div style={{ flex: 1 }}>
            <div data-no-translate style={{ fontSize: "0.82rem", fontWeight: 600 }}>{power.name}</div>
            <div data-no-translate style={soft}>{power.settings}</div>
          </div>
          <button type="button" disabled={busy} style={action()} onClick={() => write((c) => withCharacterRecord(c, "powers", record))}>{add ? "Add it" : "Add its switch"}</button>
        </div>
      ))}
    </div>
  );
};

const TextSetting = ({ label, value, locked, busy, multiline = false, onSave }) => {
  const [draft, setDraft] = useState(value);
  const changed = draft !== value;
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (changed) onSave(draft); }} style={{ display: "grid", gap: "0.3rem", marginBottom: "0.6rem" }}>
      <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
        <span>{label}</span>
        {multiline
          ? <textarea rows={10} disabled={locked} value={draft} onChange={(event) => setDraft(event.target.value)} style={{ ...field, resize: "vertical" }} />
          : <input disabled={locked} value={draft} onChange={(event) => setDraft(event.target.value)} style={field} />}
      </label>
      {!locked && <button type="submit" disabled={!changed || busy} style={{ ...pill(changed), justifySelf: "end", opacity: changed ? 1 : 0.5 }}>Save</button>}
    </form>
  );
};

// His date of birth (runtime/character.js `born`): typed by the player, or set by the start form or the Advisor, his
// age worked out from it on the game's date ("On this tab perhaps we could add a option to enter your custom dob as
// captured from form or manually by player", HazePURPLEx, 2026-12-12).
const BornSetting = ({ born, date, locked, busy, onSave }) => {
  const [draft, setDraft] = useState(born);
  const made = bornFrom(draft, date);
  const changed = draft.trim() !== born;
  const age = ageOn(born, date);
  const next = nextBirthday(born, date);
  const day = (value) => formatGameDateReadable(value);
  const status = changed && draft.trim()
    ? (made ? `Will be saved as ${day(made)}.` : "Write a date, such as 1989-03-03, or an age.")
    : !born ? "Not set. The start form or the Advisor sets it when his age is first given, or write it here."
      : age === null ? `${day(born)}. The game ages him as time passes.`
        : `${day(born)}: ${age} years old today, ${next.turns} on ${day(next.date)}. The game ages him as time passes.`;
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (changed && (made || !draft.trim())) onSave(draft.trim() ? made : ""); }} style={{ display: "grid", gap: "0.3rem", marginBottom: "0.9rem" }}>
      <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
        <span>Date of birth</span>
        <input disabled={locked} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="1989-03-03, 3 March 1989 or an age" style={field} data-no-translate />
      </label>
      <div style={soft}>{status}</div>
      {!locked && <button type="submit" disabled={!changed || busy || Boolean(draft.trim() && !made)} style={{ ...pill(changed), justifySelf: "end", opacity: changed ? 1 : 0.5 }}>Save</button>}
    </form>
  );
};

// The screen's tabs, grouped ("Right the charachter screen", HazePURPLEx, 2026-12-12).
const selectSchedule = (world) => world?.schedule ?? null;
const selectVentures = (world) => world?.ventures ?? null;
const selectUnits = (world) => world?.hisUnits;
const selectScience = (world) => world?.science ?? null;
const selectHasMirrors = (world) => Array.isArray(world?.household?.mirrors) && world.household.mirrors.length > 0;

// Those of them with a page of their own (mirrorsRecords.js `craves`), each by her form and first name, for the tabs: as
// one string, so the screen redraws only when it changes ("warlord:Seraphina|paragon:Sophie").
const selectHers = (world) => (Array.isArray(world?.household?.mirrors) ? world.household.mirrors : [])
  .filter((mirror) => mirror?.craves && mirror?.form && mirror?.name).map((mirror) => `${mirror.form}:${String(mirror.name).split(" ")[0]}`).join("|");

// The voice of his that keeps a book (runtime/dicksBook.js bookOwner), by its name.
const selectHisVoice = (world) => bookOwner(world);

const CharacterPanel = ({ onClose, resume, remember }) => {
  const game = useRuntimeState("game", selectGame);
  const stored = useRuntimeState("world", selectSheet);
  const stats = useRuntimeState("world", selectStats);
  const person = useRuntimeState("world", selectPerson);
  const schedule = useRuntimeState("world", selectSchedule);
  const ventures = useRuntimeState("world", selectVentures);
  const units = useRuntimeState("world", selectUnits);
  const science = useRuntimeState("world", selectScience);
  // The women from his past lives, where the scenario has them (mirrorsTab.jsx).
  const hasMirrors = useRuntimeState("world", selectHasMirrors);
  const hersPages = useRuntimeState("world", selectHers);
  const hers = useMemo(() => Object.fromEntries(String(hersPages || "").split("|").filter(Boolean).map((entry) => entry.split(":"))), [hersPages]);
  const hisVoice = useRuntimeState("world", selectHisVoice);
  const sheet = useMemo(() => normalizeCharacter(stored), [stored]);
  const campaign = getLibraryState()?.activeGameId;
  const returning = resume && campaign && resume.campaign === campaign && resume.player === game.country;
  const [tab, setTab] = useState(() => takeWantedTab() || (returning ? resume.tab : "overview"));
  useEffect(() => { remember(null); }, [remember]);
  useEffect(() => onWantedTab(() => { const asked = takeWantedTab(); if (asked) setTab(asked); }), []);
  // The page last open in each group, gone back to when the group is opened again.
  const [lastIn, setLastIn] = useState({});
  const soloPerson = useRuntimeState("world", world => playerIsPerson(world, game.country), game.country);
  // (Its pages are on the Power screen where there is one: hudDock.js usesPhoneForChats, a game played as one person.)
  const powered = useRuntimeState("world", usesPhoneForChats);
  const canBrowsePolitics = soloPerson && !powered && !inSharedGame() && !hostingSharedGame();
  const showPolitics = canBrowsePolitics && groupOf(tab) === "politics";
  const politicalWorld = useRuntimeState("world", world => showPolitics ? world : null, showPolitics);
  const hiddenPolitics = showPolitics && politicalWorld && unseenEvents.unseenFor(politicalWorld).size > 0;
  const domestic = showPolitics && politicalWorld && !hiddenPolitics ? domesticContext(politicalWorld, game, {
    campaignId: getLibraryState()?.activeGameId, shared: false,
  }) : null;
  const publicPolitics = domestic ? politicsView(politicalWorld, domestic, domesticView(politicalWorld, domestic)) : null;
  useEffect(() => {
    if (!canBrowsePolitics && groupOf(tab) === "politics") setTab("overview");
  }, [canBrowsePolitics, tab]);
  const openTab = (key) => { setTab(key); setLastIn((now) => ({ ...now, [groupOf(key)]: key })); };
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const locked = inSharedGame();
  useEffect(() => { ensureScreenStyles(); }, []);
  // Read as the game charges it (runtime/character.js fortuneOf): his own record when he is one person who keeps it
  // there, his country's sheet otherwise. Reading the sheet alone showed a person's Fortune as missing.
  const found = fortuneOf({ character: stored, person, countryStats: stats }, game.country);
  const fortune = found === null ? undefined : found;
  // What a year brings and costs him, with the businesses he owns himself: the sum the phone's Bank shows too (phoneLife.js moneyAYear).
  const yearKept = useRuntimeState("world", (world) => JSON.stringify(moneyAYear(world, game.country, { date: game.gameDate })), `${game.country}|${game.gameDate}`);
  const year = useMemo(() => JSON.parse(yearKept), [yearKept]), { own } = year;
  const worth = worthWith(netWorthOf(sheet, fortune === undefined ? null : fortune), own.worth);
  // His money in the currency of the stat that keeps it (£ in "Fate").
  const fortuneRow = personStatRow(person, sheet.settings.fortuneStat);
  const fmt = useMemo(() => moneyWith({ prefix: fortuneRow?.prefix || "", suffix: fortuneRow?.suffix || "" }), [fortuneRow?.prefix, fortuneRow?.suffix]);
  const home = homeOf({ person, schedule });
  // The header shows where he lives as far as he has read: a move in the latest skip's unread events waits for them,
  // as Politics does (the politics QA, 2026-12-20). Read again when he reads them.
  const [readTick, setReadTick] = useState(0);
  useEffect(() => {
    const onRead = () => setReadTick((tick) => tick + 1);
    window.addEventListener(UNSEEN_EVENTS_CHANGED, onRead);
    return () => window.removeEventListener(UNSEEN_EVENTS_CHANGED, onRead);
  }, []);
  const latestTurn = useRuntimeState("world", (world) => world?.simulationHistory?.[0] || null);
  const shownHome = useMemo(() => {
    const world = { person, simulationHistory: latestTurn ? [latestTurn] : [] };
    return homeBeforeUnread(world, latestTurn, unseenEvents.unseenFor(world).size > 0) ?? home;
  // readTick: reading the events changes what is unread, kept outside the world.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [person, latestTurn, home, readTick]);

  const write = async (change) => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning();
      // Entered in the history of changes as the player's own (runtime/recordChanges.js).
      // (A new home of his moves his Schedule's home, as one the Advisor files does.)
      await mutateWorldState((world) => { const before = normalizeCharacter(world?.character); const after = change(before); return withRecordChange(world, { ...withHomeFollowed(world, before, after), character: after }, { source: "You (Character sheet)", date: game?.gameDate || "", round: Number(game?.round) || 0, player: game?.country || "" }); });
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  // A record line filed as the Advisor's are (runtime/character.js fileCharacterReply), so his Fortune moves with it: a
  // company's Pay yourself and Put money in.
  const fileLine = async (line) => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning();
      await mutateWorldState((world) => withRecordChange(world, fileCharacterReply(world, line, { player: game?.country || "", date: game?.gameDate || "" }).world, { source: "You (Character sheet)", date: game?.gameDate || "", round: Number(game?.round) || 0, player: game?.country || "" }));
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  // What each of his forms keeps of his women, ahead of the rest of its ledger (threeForms.jsx).
  const mine = { date: game?.gameDate || "", player: game?.country || "", round: Number(game?.round) || 0, locked };
  const seenBy = seenText(sheet).replace(/^[^:]*:\s*/, "");
  const heading = (label) => <div style={{ ...soft, fontWeight: 700, letterSpacing: "0.06em", margin: "0.9rem 0 0.45rem", textTransform: "uppercase" }}>{label}</div>;
  const groups = TAB_GROUPS.map(([group, title, pages]) => {
    if (group === "politics" && !canBrowsePolitics) return null;
    const shown = TABS.filter(([key]) => (key !== "mirrors" || hasMirrors) && (!mirrorFormOf(key) || hers[mirrorFormOf(key)]) && (key !== "book" || hisVoice)).filter(([key]) => (key !== "workshop" && key !== "robots") || sheet.builds?.length || sheet.powers.some((power) => power.act === "build")).filter(([key]) => pages.includes(key)).sort((a, b) => pages.indexOf(a[0]) - pages.indexOf(b[0]));
    if (!shown.length) return null;
    return { group, title, shown, first: shown.find(([key]) => key === lastIn[group])?.[0] || shown[0][0] };
  }).filter(Boolean);
  const current = groups.find(item => item.group === groupOf(tab));

  const common = { categories: sheet.settings.categories, identities: sheet.identities, locked, busy, write, date: game?.gameDate || "", fmt };

  return (
    <div role="dialog" aria-label="Character" data-oh-character-panel="" className="ohc-screen">
      <EscapeCloses onClose={onClose} />
      <CharacterHeader name={game.country} sheet={sheet} person={person} home={shownHome} date={game.gameDate} fortune={fortune} fmt={fmt} onClose={onClose} />
      <div className="ohc-body">
        <nav aria-label="Character sheet" className={canBrowsePolitics ? "ohc-nav ohc-with-politics" : "ohc-nav"}>
          {canBrowsePolitics && current && <div className="pol-menus">
            <select aria-label="Character sheet" value={current.group}
              onChange={event => openTab(groups.find(item => item.group === event.target.value).first)}>
              {groups.map(item => <option key={item.group} value={item.group}>{item.title}</option>)}
            </select>
            <select aria-label={current.title} value={tab} onChange={event => openTab(event.target.value)}>
              {current.shown.map(([key, label]) => <option key={key} value={key}
                data-no-translate={mirrorFormOf(key) || key === "book" ? "" : undefined}>
                {mirrorFormOf(key) ? hers[mirrorFormOf(key)] : key === "book" ? hisVoice : label}
              </option>)}
            </select>
          </div>}
          {groups.map(({ group, title, shown, first }) => {
            const open = groupOf(tab) === group;
            return (
              <div key={group} className="ohc-group">
                <button type="button" className="ohc-group-name" aria-expanded={open} onClick={() => openTab(first)}>{title}</button>
                {open && <div role="group" aria-label={title} className="ohc-pages">{shown.map(([key, label]) => <button key={key} type="button" aria-pressed={tab === key} onClick={() => openTab(key)}>{mirrorFormOf(key) ? <span data-no-translate>{hers[mirrorFormOf(key)]}</span> : key === "book" ? <span data-no-translate>{hisVoice}</span> : label}</button>)}</div>}
              </div>
            );
          })}
        </nav>
        <div className="ohc-main">
        {locked ? <div style={{ ...soft, marginBottom: "0.5rem" }}>In a shared game the host keeps the character sheet.</div> : null}
        {error && <div role="alert" style={{ color: "#fca5a5", fontSize: "0.75rem", marginBottom: "0.5rem" }}>{error}</div>}
        {showPolitics && (hiddenPolitics
          ? <p>Finish reading the latest events to see political developments.</p>
          : <PoliticsPage page={tab} openTab={openTab} view={publicPolitics} world={politicalWorld} playerId={game.country} today={game.gameDate}
              fmt={fmt} restoreAsk={returning && resume.tab === tab} onAsk={question => {
                remember({ campaign, player: game.country, tab });
                onClose();
                askAdvisor(question);
              }} />)}
        {tab === "overview" && <OverviewTab sheet={sheet} worth={worth} fortune={fortune} fmt={fmt} date={game.gameDate} person={person} schedule={schedule} science={science} year={year} />}
        {tab === "wealth" && (<>
          {wornIdentity(sheet) ? <div style={{ ...card, border: "1px solid rgba(245,158,11,0.45)", color: "#fde68a", fontSize: "0.78rem" }}>{`You are ${wornIdentity(sheet).name} now: what you buy, spend and earn goes to him. His money and gear are on the Identities tab.`}</div> : null}
          {/* What he is worth in all (character.js netWorthOf): his Fortune, his share of his businesses, his possessions. */}
          <div style={{ ...card, display: "flex", flexWrap: "wrap", gap: "1.2rem" }} data-oh-net-worth="">
            <div><div style={soft}>Worth in all</div><div data-no-translate style={{ fontSize: "1.1rem", fontWeight: 800 }}>{fmt(worth.total)}</div></div>
            <div><div style={soft}>In the bank</div><div data-no-translate style={{ fontSize: "0.9rem", fontWeight: 700 }}>{fortune === undefined ? "—" : fmt(worth.fortune)}</div></div>
            <div><div style={soft}>Cash on you</div><div data-no-translate style={{ fontSize: "0.9rem", fontWeight: 700 }}>{fmt(worth.cash)}</div></div>
            {worth.accounts > 0 && <div><div style={soft}>In your companies' accounts</div><div data-no-translate style={{ fontSize: "0.9rem", fontWeight: 700 }}>{fmt(worth.accounts)}</div></div>}
            <div><div style={soft}>Businesses (your share)</div><div data-no-translate style={{ fontSize: "0.9rem", fontWeight: 700 }}>{fmt(worth.businesses)}</div></div>
            <div><div style={soft}>Possessions</div><div data-no-translate style={{ fontSize: "0.9rem", fontWeight: 700 }}>{fmt(worth.possessions)}</div></div>
          </div>
          <div style={{ ...card, display: "flex", flexWrap: "wrap", gap: "1.2rem" }}>
            <div><div style={soft}>Business income a year</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 700 }}>{fmt(yearlyIncome(sheet) + own.in)}</div></div>
            <div><div style={soft}>Pay a year</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 700 }}>{fmt(yearlyPay(sheet))}</div></div>
            <div><div style={soft}>Regular money in a year</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 700 }}>{fmt(yearlyRegular(sheet).in)}</div></div>
            <div><div style={soft}>Costs a year</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 700 }}>{fmt(yearlyUpkeep(sheet) + yearlyRegular(sheet).out + keepAYear(units, game?.gameDate || "") + own.out)}</div></div>
          </div>
          {fortune === undefined && <div style={{ ...soft, marginBottom: "0.5rem" }}>This game has no Fortune stat by the key set in Settings, so income and purchases are recorded but not paid.</div>}
          {heading("Regular money")}
          <RecordList collection="regular" records={sheet.regular} empty="Nothing regular yet. Money that comes in or goes out on its own (a student loan, an allowance, rent, bills, living costs) is paid and charged by every time skip. Add it here, or tell the Advisor." defaults={{ kind: "cost", every: "month" }} {...common} />
          {heading("Money in and out")}
          {sheet.ledger.length === 0 && <div style={soft}>Nothing yet.</div>}
          {[...sheet.ledger].reverse().slice(0, 60).map((line, index) => {
            // A cash line moved a wallet, not the bank: shown as cash.
            const sum = line.cash ? line.cash : line.amount;
            return (
              <div key={`${line.date}${line.text}${index}`} data-no-translate style={{ ...soft, borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", gap: "0.6rem", padding: "0.25rem 0" }}>
                <span style={{ minWidth: "5.5rem" }}>{line.date}</span>
                <span style={{ flex: 1 }}>{line.text}</span>
                {line.cash ? <span style={{ border: "1px solid rgba(250,204,21,0.5)", borderRadius: "999px", color: "#fde68a", fontSize: "0.62rem", fontWeight: 700, padding: "0 0.4rem" }}>cash</span> : null}
                <span style={{ color: sum < 0 ? "#fca5a5" : "#86efac" }}>{fmt(sum, { signed: true })}</span>
              </div>
            );
          })}
        </>)}
        {/* His companies, their accounts and what each owns: once half of Wealth (characterTabs.js). */}
        {tab === "corporation" && (<>
          <CorporationTop player={game?.country || ""} date={game?.gameDate || ""} round={Number(game?.round) || 0} locked={locked} busy={busy} write={write} fmt={fmt} />
          {heading(sheet.businesses.length ? "Accounts, directors and details" : "Businesses")}
          <RecordList collection="businesses" records={sheet.businesses} context={{ ventures }} defaults={{ account: true }} empty="No businesses yet. Each time skip pays their income, at your stake, into your bank, or as cash for one paid in cash. A company with its own business account keeps its money and its ventures' apart from yours." {...common}
            extra={(record) => <CompanyAccount company={record} fmt={fmt} locked={locked} busy={busy} fileLine={fileLine} taxRate={taxRates(sheet).company} date={String(game.gameDate || "")} />} />
        </>)}
        {tab === "mirrors" && hasMirrors && <MirrorsTab sheet={sheet} fmt={fmt} />}
        {mirrorFormOf(tab) && hers[mirrorFormOf(tab)] && <MirrorTab key={tab} form={mirrorFormOf(tab)} date={game?.gameDate || ""} fmt={fmt} />}
        {tab === "book" && hisVoice && <DickTab date={game?.gameDate || ""} />}
        {tab === "shadow" && <ShadowLedgerTab date={game?.gameDate || ""} fmt={fmt}><ArchitectWomen {...mine} /></ShadowLedgerTab>}
        {tab === "paragon" && <ParagonsLedgerTab sheet={sheet} date={game?.gameDate || ""} fmt={fmt} locked={locked} busy={busy} write={write}><ParagonWomen {...mine} /></ParagonsLedgerTab>}
        {tab === "ledger" && <WarlordsLedgerTab sheet={sheet} date={game?.gameDate || ""} fmt={fmt} locked={locked} busy={busy} write={write}><WarlordWomen {...mine} /></WarlordsLedgerTab>}
        {tab === "possessions" && (<>
          <PossessionsTab sheet={sheet} locked={locked} busy={busy} write={write} fmt={fmt} RecordForm={RecordForm} date={game?.gameDate || ""} schedule={schedule} />
          {/* His suits, a Workshop build in each slot (suits.jsx). */}
          <SuitsPanel sheet={sheet} locked={locked} busy={busy} write={write} />
        </>)}
        {tab === "properties" && <PropertiesTab sheet={sheet} locked={locked} busy={busy} write={write} fmt={fmt} RecordForm={RecordForm} fortune={fortune} onPlace={(what) => { placeProperty(what); onClose(); }} />}
        {tab === "body" && (<>
          <BornSetting key={`born-${sheet.born}`} born={sheet.born} date={game?.gameDate || ""} locked={locked} busy={busy} onSave={(born) => write((c) => withCharacterFields(c, { born }))} />
          <TextSetting key={sheet.body} label="Your body and look, as the Advisor should describe you" value={sheet.body} multiline locked={locked} busy={busy} onSave={(body) => write((c) => withCharacterFields(c, { body }))} />
          {/* How good-looking he is, out of 10, in the words he rates others in (character.js looksText). */}
          <label style={{ ...soft, display: "grid", gap: "0.3rem", marginBottom: "0.6rem" }}>
            <span>How good-looking you are. Strangers, time skips and scenes all go by it.</span>
            <select aria-label="How good-looking you are" value={sheet.looks || ""} disabled={locked || busy} onChange={(event) => { const looks = event.target.value; void write((c) => withCharacterFields(c, { looks })); }} style={{ ...field, width: "auto" }}>
              <option value="">Not set</option>
              {Object.keys(LOOKS_LABEL).map((number) => <option key={number} value={number}>{number} {LOOKS_LABEL[number]}</option>)}
            </select>
          </label>
          {heading("Health")}
          <TextSetting key={sheet.health.condition} label="Condition" value={sheet.health.condition} locked={locked} busy={busy} onSave={(condition) => write((c) => withCharacterFields(c, { health: { ...c.health, condition } }))} />
          {heading("Injuries")}
          <RecordList collection="injuries" records={sheet.health.injuries} empty="No injuries. One heals by itself when a time skip passes its date." {...common} />
        </>)}
        {tab === "work" && (<>
          {heading("Studies")}
          <RecordList collection="studies" records={sheet.studies} empty="Not studying. A school, college, university, course or apprenticeship shows here when he starts one." defaults={{ kind: "university", status: "attending" }} {...common} />
          {heading("Work")}
          <RecordList collection="jobs" records={sheet.jobs} empty="No job. A job he is working pays its wages into his Fortune each time skip." defaults={{ status: "working" }} {...common} />
        </>)}
        {tab === "workshop" && (<>
          {heading("Workshop")}
          <WorkshopTab character={sheet} builds={sheet.builds || []} fortune={fortune} fmt={fmt} locked={locked} busy={busy} fileLine={fileLine} date={game?.gameDate || ""} game={game} />
          {/* His AIs and their jobs (ais.jsx). */}
          <AisPanel sheet={sheet} ventures={ventures} locked={locked} busy={busy} write={write} />
        </>)}
        {tab === "robots" && (<>
          {heading("Robots")}
          <RobotsTab sheet={sheet} locked={locked} busy={busy} fileLine={fileLine} write={write} date={game?.gameDate || ""} onWorkshop={() => openTab("workshop")} onClose={onClose} />
        </>)}
        {tab === "powers" && (<>
          {heading("Powers")}
          <ReadyPowers powers={sheet.powers} locked={locked} busy={busy} write={write} />
          <RecordList collection="powers" records={sheet.powers} empty="No powers recorded." {...common}
            extra={(record) => (<>
              <UsePower power={record} date={game?.gameDate || ""} locked={locked} onWorkshop={() => openTab("workshop")} />
              {record.settings ? (
              <div role="group" aria-label={record.name} style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.4rem" }}>
                {settingsOf(record).map((word) => <button key={word} type="button" data-no-translate aria-pressed={record.setting === word} disabled={locked || busy} style={pill(record.setting === word)} onClick={() => write((c) => withPowerSetting(c, record.id, word))}>{word}</button>)}
              </div>
            ) : null}</>)} />
          {seenBy ? <><div>{heading("Who has seen them")}</div><div data-no-translate style={soft}>{seenBy}</div></> : null}
        </>)}
        {tab === "identities" && <IdentitiesTab sheet={sheet} fmt={fmt} locked={locked} busy={busy} write={write} RecordForm={RecordForm} common={common} />}
        {tab === "ventures" && <VenturesTab game={game} locked={locked} fmt={fmt} />}
        {tab === "press" && <PressTab game={game} locked={locked} fmt={fmt} />}
        {tab === "investors" && <InvestorsTab game={game} sheet={sheet} fortune={fortune} locked={locked} fmt={fmt} />}
        {tab === "deals" && <DealsTab game={game} locked={locked} fmt={fmt} />}
        {tab === "decisions" && <DecisionsTab game={game} locked={locked} />}
        {tab === "storylines" && <StorylinesTab game={game} locked={locked} />}
        {tab === "schedule" && <ScheduleTab game={game} locked={locked} />}
        {tab === "settings" && (<>
          <TextSetting key={`f${sheet.settings.fortuneStat}`} label="The stat that holds your Fortune (its key)" value={sheet.settings.fortuneStat} locked={locked} busy={busy} onSave={(fortuneStat) => write((c) => withCharacterFields(c, { settings: { ...c.settings, fortuneStat } }))} />
          <TextSetting key={`c${sheet.settings.categories.join()}`} label="Possession categories (comma-separated)" value={sheet.settings.categories.join(", ")} locked={locked} busy={busy} onSave={(text) => write((c) => withCharacterFields(c, { settings: { ...c.settings, categories: text.split(",").map((part) => part.trim()).filter(Boolean) } }))} />
          {/* Tax (character.js settleTaxes): a flat percent of his companies' profits and of what he earns, every time
              skip; cash untaxed; 0 for none. */}
          {heading("Tax")}
          <div style={{ ...soft, marginBottom: "0.4rem" }}>Taken every time skip, at the usual rates of the country you live in. Cash is never taxed. Type a rate of your own to fix it wherever you live, 0 for no tax, or empty the box to follow the country again.</div>
          <TextSetting key={`tc${taxRates(sheet).company}`} label="Tax on your companies' profits (%)" value={String(taxRates(sheet).company)} locked={locked} busy={busy} onSave={(rate) => write((c) => withCharacterFields(c, { settings: { ...c.settings, taxCompany: Math.max(0, Math.min(90, Number(rate) || 0)) } }))} />
          <TextSetting key={`tp${taxRates(sheet).personal}`} label="Tax on what you earn: salary, wages, rent, your own businesses, paying yourself (%)" value={String(taxRates(sheet).personal)} locked={locked} busy={busy} onSave={(rate) => write((c) => withCharacterFields(c, { settings: { ...c.settings, taxPersonal: Math.max(0, Math.min(90, Number(rate) || 0)) } }))} />
          {heading("Record of changes")}
          <RecordChangesList sections={["character"]} />
        </>)}
        </div>
      </div>
    </div>
  );
};

// The dock's launcher, and the panel it opens.
// The screen alone, for a phone's dock that has no room for its button: opened from his phone's Character app
// (phone.jsx), the review of 2026-12-12.
export const CharacterScreen = ({ isOpen, onClose }) => {
  const [resume, remember] = useState(null);
  return isOpen ? <CharacterPanel onClose={onClose} resume={resume} remember={remember} /> : null;
};

export const Character = ({ hovered, setHovered, isOpen, onToggle }) => (
  <>
    <CharacterScreen isOpen={isOpen} onClose={onToggle} />
    <button
      type="button"
      title="Character"
      aria-label="Character"
      aria-pressed={isOpen}
      data-oh-dock-launcher="character"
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
      <CharacterDockIcon />
    </button>
  </>
);
