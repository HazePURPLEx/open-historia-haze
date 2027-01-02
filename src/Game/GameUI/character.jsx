/*! Open Historia — the character sheet panel © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The player's character sheet (runtime/character.js) on a launcher of the dock: his Fortune and businesses (whose
// income the game pays into Fortune every time skip) with the money's ledger, his possessions by category, his body as
// the player writes it, his powers, and his health and injuries. Everything can be changed by hand here; the Advisor
// and the time skips change it as the story goes. Nothing is written while a turn is being worked out, nor in a shared
// game.

import React, { useEffect, useMemo, useRef, useState } from "react";
import { SLOTS } from "../../runtime/belongings.js";
import { SLOT_LABEL } from "./wornPanel.jsx";
import { EditLook } from "./editLook.jsx";
import { canEditOwnLook } from "../../runtime/lookAlone.js";
import { ageNow, hasStopped } from "../../runtime/ages.js";
import { CharacterHeader, OverviewTab, PossessionsTab, PropertiesTab, moneyWith, shortMoneyWith } from "./characterScreen.jsx";
import { useClear, useOwnPages } from "./menu/clear.js";
import { lastPage, leftOn, ownPageOf } from "./menu/ownPages.js";
import { FromResearch } from "../Space/WorthNow.jsx";
import { WarlordsLedgerTab } from "./warlordsLedgerTab.jsx";
import { bookOwner } from "../../runtime/dicksBook.js";
import { DickTab } from "./dickTab.jsx";
import { MirrorTab } from "./sophieTab.jsx";
import { MirrorsTab } from "./mirrorsTab.jsx";
import { YearsTab } from "./lives/YearsTab.jsx";
import { StorySoFar } from "./you/StorySoFar.jsx";
import { YourLegend } from "./you/YourLegend.jsx";
import { futureKnowledgeOf } from "../../runtime/foresight.js";
import { ArchitectWomen, ParagonWomen, WarlordWomen } from "./threeForms.jsx";
import { ShadowLedgerTab } from "./shadowLedgerTab.jsx";
import { ParagonsLedgerTab } from "./paragonsLedgerTab.jsx";
import { homeBeforeUnread, homeOf, personStatRow } from "../../runtime/person.js";
import { compareGameDates, formatGameDateReadable, isGameDate } from "../../runtime/gameDates.js";
import { DateInput } from "./dateInput.jsx";
import { IdentitiesTab } from "./identityTab.jsx";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { residentsOf } from "../../runtime/property.js";
import { placeProperty } from "../Map/placingProperty.js";
import { RecordChangesList } from "./recordChanges.jsx";
import { CompaniesPage, CompanyPage, MarketPage, VentureDetail } from "./business/BusinessPages.jsx";
import { companyKey } from "./business/keys.js";
import { holdingOf, holdingsOf } from "./business/model.js";
import { useDesk } from "./companyDesk.jsx";
import { useVentures } from "./ventures.jsx";
import "./people/people.css";
import "./sheet.css";
import { HOME_KINDS } from "../../runtime/homeRise.js";
import { MAP_LOOKS } from "../../runtime/mapLook.js";
import { TABS, WINDOWS, mirrorFormOf, onWantedTab, placeOfTab, spotOfTab, takeWantedTab } from "./characterTabs.js";
import { OneWindow } from "./window/OneWindow.jsx";
import { ReadFirst } from "./window/ReadFirst.jsx";
import { ShipsBehind, useTripsBehind } from "./window/ShipsBehind.jsx";
import "./window/openSpot.js";
import { goTo } from "./window/trail.js";
import { InvestorsTab } from "./investors.jsx";
import { PressTab } from "./press.jsx";
import { DealsTab } from "./deals.jsx";
import { CompanyAccount } from "./companyAccount.jsx";
import { keepAYear, keepPart } from "../../runtime/units.js";
import { nameTaken } from "../../runtime/companyNames.js";
import { withOwnChange } from "../../runtime/ownChange.js";
import { companyBoost, companyVentures, monthInAll } from "../../runtime/ventures.js";
import { sharesHeld } from "../../runtime/enterprise.js";
import { centresWorth } from "../../runtime/net/kept.js";
import { moneyAYear } from "../../runtime/phoneLife.js";
import { spaceAYear } from "../../runtime/space/program.js";
import { openSpace } from "../Space/openSpace.js";
import { postsOf } from "../../runtime/posts.js";
import {
  BUSINESS_STATUSES, JOB_STATUSES, REGULAR_CHOICES, regularSaid, REGULAR_KINDS, STUDY_KINDS, STUDY_STATUSES, yearlyRegular, fileCharacterReply, fortuneOf, netWorthOf, withCentres, worthWith, normalizeCharacter, powerReadiness, wornIdentity, withCharacterFields, withCharacterRecord, withoutCharacterRecord, ageOn, bornFrom, nextBirthday, yearlyIncome, yearlyPay, yearlyUpkeep,
  PROPERTY_USES, taxRates,
} from "../../runtime/character.js";
import { BodyAndLooks } from "./you/BodyAndLooks.jsx";
import { MoneyLasts } from "./moneyLasts.jsx";
import { PaydayAhead } from "./payday.jsx";
import { HomesNear } from "./you/HomesNear.jsx";
import { WorkAndStudy } from "./you/WorkAndStudy.jsx";
import { newestFirst, POWER_ACTS, settingsOf, withPowerSetting } from "../../runtime/character.js";
import { canUse, seenText } from "../../runtime/powersInPlay.js";
import { POWER_SPACE, powerInSpace } from "../../runtime/powerSpace.js";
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
import { MoneyUpThere } from "./business/MoneyUpThere.jsx";
import { SuitsPanel } from "./suits.jsx";
import { keepsBedroom } from "../../runtime/bedroom.js";
import { readyPowersFor } from "../../runtime/readyPowers.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";
import { action, card, dayOf, field, pill, soft } from "./window/kit.js";

const capital = (text) => String(text || "").charAt(0).toUpperCase() + String(text || "").slice(1);

const selectKeepsBedroom = (world) => keepsBedroom(world?.household?.bedroom);
const selectGame = (game) => ({ country: String(game?.country ?? ""), gameDate: String(game?.gameDate ?? ""), round: Number(game?.round) || 0 });
const selectSheet = (world) => world?.character ?? null;
const selectStats = (world) => world?.countryStats ?? null;
// His own record (runtime/person.js), which keeps his Fortune when he is one person.
const selectPerson = (world) => world?.person ?? null;

const money = (value) => (Number.isFinite(Number(value)) ? Number(value).toLocaleString("en-US", { maximumFractionDigits: 2 }) : "—");

const FIELDS = {
  businesses: [["name", "Name"], ["kind", "What it does"], ["stake", "Your stake (%)", "number"], ["value", "Value", "number"], ["income", "Income a year", "number"], ["status", "Status", "status"], ["heldBy", "In whose name", "holder"], ["cash", "Paid in cash", "check"], ["account", "Own business account", "check"], ["icon", "Its icon on the map", "icon"], ["secret", "Secret", "check"], ["notes", "Notes"]],
  possessions: [["name", "Name"], ["category", "Category", "category"], ["location", "Where it is"], ["quantity", "Quantity", "number"], ["value", "Value (each)", "number"], ["upkeep", "Costs a year (rent, bills, upkeep)", "number"], ["slot", "Worn as", "slot"], ["from", "Who gave it to you"], ["got", "Got it on", "date"], ["heldBy", "In whose name", "holder"], ["icon", "Its icon on the map", "icon"], ["secret", "Secret (nobody sees it)", "check"], ["notes", "Notes"]],
  powers: [["name", "Name"], ["level", "Level"], ["does", "What it does"], ["when", "When it comes into things"], ["always", "Always at work", "check"], ["every", "Days it can go unused before the story is reminded (empty for never)", "number"], ["scene", "Only in scenes", "check"], ["act", "What the game does when you use it", "act"], ["space", "What it does in space", "space"], ["limits", "Limits and cost (such as: once a day; leaves you drained)"], ["settings", "Settings you can switch between (such as: Off, Low, Full)"], ["setting", "Set to now"], ["effects", "What the game applies (such as: stress rises ×0.5; learning ×2)"], ["secret", "Secret", "check"], ["notes", "Notes"]],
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
    const income = (r.income || 0) + (owned.length ? Math.round(owned.reduce((sum, venture) => sum + monthInAll(venture, companyBoost(r.directors, { account: Boolean(r.account) })), 0) * 12) : 0);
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
  injuries: (r) => [r.since && `since ${dayOf(r.since)}`, r.heals && `heals by ${dayOf(r.heals)}`].filter(Boolean).join(" · "),
  // (A year told in words, "Graduated", has said already that it is over.)
  studies: (r) => [capital(r.kind), r.subject, r.year && (Number(r.year) ? `year ${r.year}` : r.year), !(r.status === "finished" && r.year && !Number(r.year)) && r.status, r.started && `since ${dayOf(r.started)}`, r.ends && `until ${dayOf(r.ends)}`].filter(Boolean).join(" · "),
  jobs: (r, date, fmt = money) => [r.status, r.pay ? `${["left", "fired"].includes(r.status) ? "paid" : "pays"} ${fmt(r.pay)} a year` : "", r.hours, r.started && `since ${dayOf(r.started)}`].filter(Boolean).join(" · "),
  regular: (r, date, fmt = money) => [`${fmt(r.kind === "income" ? r.amount : -r.amount, { signed: true })} ${regularSaid(r.every)}`, r.from && `from ${dayOf(r.from)}`, r.until && `until ${dayOf(r.until)}`, r.secret ? "secret" : "", r.notes].filter(Boolean).join(" · "),
  identities: (r) => [r.status, r.exposure && `exposure ${r.exposure}`, r.cover, r.knownBy ? `known by ${r.knownBy}` : "known by nobody", r.notes].filter(Boolean).join(" · "),
};

// Dates a new record usually starts on the game's own day.
const FILL_DATES = new Set(["since", "started"]);
// The first and the last day of a record, and what its form says while the last is before the first (GitHub reports 227, 230). It can be saved all the same.
const SPANS = { injuries: ["since", "heals", "This heals before it happens. Check the two dates."], studies: ["started", "ends", "This ends before it starts. Check the two dates."], regular: ["from", "until", "This ends before it starts. Check the two dates."] };
const backwards = (collection, values) => { const [from, to, says] = SPANS[collection] || []; return says && isGameDate(values[from]) && isGameDate(values[to]) && compareGameDates(values[to], values[from]) < 0 ? says : ""; };

// `fields`: the boxes to show in place of the collection's own (a property's, on the Properties tab).
export const RecordForm = ({ collection, initial, categories, busy, onSave, onCancel, fresh = false, identities = [], businesses = [], people = [], fields: shownFields = null }) => {
  const [values, setValues] = useState(() => ({ ...(initial || {}) }));
  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const boxes = shownFields || FIELDS[collection];
  const first = boxes[0][0];
  const ready = String(values[first] ?? "").trim().length > 0 && !busy;
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (ready) onSave(values); }} style={{ ...card, display: "grid", gap: "0.4rem", gridTemplateColumns: "repeat(auto-fill, minmax(9.5rem, 1fr))" }}>
      {/* (Of his things only a car, a boat or a plane is on the map, with an icon to choose.) */}
      {boxes.filter(([key]) => key !== "icon" || collection !== "possessions" || values.category === "Vehicles").map(([key, label, type]) => type === "residents" ? (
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
        <label key={key} style={{ ...soft, display: "grid", gap: "0.15rem", gridColumn: ["notes", "does", "when", "limits", "space", "cover", "look", "people"].includes(key) ? "1 / -1" : "auto" }}>
          <span>{label}</span>
          {type === "status" ? (
            <select value={values[key] || "running"} onChange={(event) => set(key, event.target.value)} style={field}>
              {BUSINESS_STATUSES.map((status) => <option key={status} value={status}>{capital(status)}</option>)}
            </select>
          ) : ["studyKind", "studyStatus", "jobStatus", "regularKind", "regularEvery"].includes(type) ? (
            <select value={values[key] || CHOICES[type][0]} onChange={(event) => set(key, event.target.value)} style={field}>
              {[...CHOICES[type], ...(values[key] && !CHOICES[type].includes(values[key]) ? [values[key]] : [])].map((choice) => <option key={choice} value={choice}>{capital(choice)}</option>)}
            </select>
          ) : type === "act" ? (
            <select value={values[key] || ""} onChange={(event) => set(key, event.target.value)} style={field}>
              {Object.entries(POWER_ACTS).map(([act, word]) => <option key={act} value={act}>{word}</option>)}
            </select>
          ) : type === "space" ? (
            // (What it comes to, in words: also where it goes by what it does on the Earth.)
            <>
              <select value={values[key] || ""} onChange={(event) => set(key, event.target.value)} style={field}>
                {Object.entries(POWER_SPACE).map(([kind, { name }]) => <option key={kind} value={kind}>{name}</option>)}
              </select>
              {POWER_SPACE[powerInSpace(values)].says && <span>{POWER_SPACE[powerInSpace(values)].says}</span>}
            </>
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
              {[...new Set([...PROPERTY_USES, ...(values[key] ? [values[key]] : [])])].map((use) => <option key={use} value={use}>{capital(use)}</option>)}
            </select>
          ) : type === "icon" ? (
            <select value={values[key] || ""} onChange={(event) => set(key, event.target.value)} style={field}>
              <option value="">The usual one</option>
              {Object.entries(MAP_LOOKS).map(([look, name]) => <option key={look} value={look}>{name}</option>)}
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
      {backwards(collection, values) && <p role="alert" className="oh-people-error" style={{ gridColumn: "1 / -1", margin: 0 }}>{backwards(collection, values)}</p>}
      <div style={{ display: "flex", gap: "0.5rem", gridColumn: "1 / -1", justifyContent: "flex-end" }}>
        <button type="button" onClick={onCancel} style={pill(false)}>Cancel</button>
        <button type="submit" disabled={!ready} style={{ ...pill(true), opacity: ready ? 1 : 0.5 }}>Save</button>
      </div>
    </form>
  );
};

// The lists of short cards, which stand side by side where there is room.
const GRID = ["powers", "regular", "injuries", "studies", "jobs"];
// `extra(record)`: more of a record's card, below its line (a company's own account: companyAccount.jsx).
const RecordList = ({ collection, records, categories, locked, busy, write, empty, defaults = null, date = "", fmt = money, identities = [], extra = null, context = {}, addLabel = "Add" }) => {
  const [editing, setEditing] = useState(null);
  const [sure, setSure] = useState("");
  return (
    <>
      {editing ? (
        <RecordForm key={editing === "new" ? "new" : editing.id} fresh={editing === "new"} collection={collection} initial={editing === "new" ? defaults : editing} categories={categories} identities={identities} busy={busy} onCancel={() => setEditing(null)}
          onSave={async (values) => { if (await write((c) => withCharacterRecord(c, collection, values))) setEditing(null); }} />
      ) : !locked ? (
        <button type="button" onClick={() => setEditing("new")} style={{ ...pill(false), marginBottom: "0.6rem" }}>{addLabel}</button>
      ) : null}
      {records.length === 0 && <div style={{ ...soft, marginBottom: "0.5rem" }}>{empty}</div>}
      <div className={GRID.includes(collection) ? "oh-sheet-grid" : undefined}>{records.map((record) => (
        <div key={record.id} style={card}>
          <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem" }}>
            <span data-no-translate style={{ flex: 1, fontSize: "1rem", fontWeight: 700 }}>{TITLE[collection](record)}</span>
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
      ))}</div>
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
            <div data-no-translate style={{ fontSize: "0.96rem", fontWeight: 600 }}>{power.name}</div>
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
const BornSetting = ({ born, stopped = "", date, locked, busy, onSave }) => {
  const [draft, setDraft] = useState(born);
  const made = bornFrom(draft, date);
  const changed = draft.trim() !== born;
  const still = hasStopped({ born, stopped }, date), age = still ? ageNow({ born, stopped }, date) : ageOn(born, date);
  const next = nextBirthday(born, date);
  const day = (value) => formatGameDateReadable(value);
  const status = changed && draft.trim()
    ? (made ? `Will be saved as ${day(made)}.` : "Write a date, such as 1989-03-03, or an age.")
    : !born ? "Not set. The start form or the Advisor sets it when your age is first given, or write it here."
      : age === null ? `${day(born)}. You get older as time passes.`
        : still ? `${day(born)}: ${age} years old, and you stay ${age}.`
        : `${day(born)}: ${age} years old today, ${next.turns} on ${day(next.date)}. You get older as time passes.`;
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
const selectRemembers = (world) => futureKnowledgeOf(world).known;
const selectHasMirrors = (world) => Array.isArray(world?.household?.mirrors) && world.household.mirrors.length > 0;

// Those of them with a page of their own (mirrorsRecords.js `craves`), each by her form and first name, for the tabs: as
// one string, so the screen redraws only when it changes ("warlord:Seraphina|paragon:Sophie").
const selectHers = (world) => (Array.isArray(world?.household?.mirrors) ? world.household.mirrors : [])
  .filter((mirror) => mirror?.craves && mirror?.form && mirror?.name).map((mirror) => `${mirror.form}:${String(mirror.name).split(" ")[0]}`).join("|");

// The voice of his that keeps a book (runtime/dicksBook.js bookOwner), by its name.
const selectHisVoice = (world) => bookOwner(world);

// Where he was last on each of the two windows, while the page is open.
const kept = { you: { tab: "overview", one: "" }, business: { tab: "corporation", one: "" } };
// What he asked his Advisor of from a Politics page, for coming back to it: { campaign, player, tab }.
let asked = null;

export const SheetScreen = ({ which, onClose }) => {
  const [resume] = useState(() => asked);
  const game = useRuntimeState("game", selectGame);
  const stored = useRuntimeState("world", selectSheet);
  const stats = useRuntimeState("world", selectStats);
  const person = useRuntimeState("world", selectPerson);
  const schedule = useRuntimeState("world", selectSchedule);
  const ventures = useRuntimeState("world", selectVentures);
  const units = useRuntimeState("world", selectUnits), unitsPart = useRuntimeState("world", keepPart) ?? 1;
  const science = useRuntimeState("world", selectScience);
  // Whether he has lived the years to come (foresight.js), for their page (lives/YearsTab.jsx).
  const remembers = useRuntimeState("world", selectRemembers);
  // The women from his past lives, where the scenario has them (mirrorsTab.jsx).
  const hasMirrors = useRuntimeState("world", selectHasMirrors);
  const hersPages = useRuntimeState("world", selectHers);
  const hers = useMemo(() => Object.fromEntries(String(hersPages || "").split("|").filter(Boolean).map((entry) => entry.split(":"))), [hersPages]);
  const hisVoice = useRuntimeState("world", selectHisVoice);
  const sheet = useMemo(() => normalizeCharacter(stored), [stored]), trips = useTripsBehind(sheet.ledger);
  const campaign = getLibraryState()?.activeGameId;
  const returning = resume && campaign && resume.campaign === campaign && resume.player === game.country;
  // (A page asked for that is on the other window waits for that one: it is opening.)
  // `one`: the company whose page is open, by its key (business/model.js).
  const clear = useClear(), apart = useOwnPages();
  const [at, setAt] = useState(() => takeWantedTab(which) || (returning && placeOfTab(resume.tab).screen === which ? { tab: resume.tab, one: "" } : apart && which === "you" ? { tab: lastPage("you"), one: "" } : kept[which]));
  // (Some pages have a button of their own, and are a window of their own: menu/ownPages.js.)
  const ownPage = apart ? ownPageOf(which, at.tab) : null;
  const { tab, one } = at, setTab = (key) => setAt({ tab: key, one: "" }), openOne = (key) => setAt({ tab: "corporation", one: key });
  useEffect(() => { asked = null; }, []);
  useEffect(() => onWantedTab(() => { const wanted = takeWantedTab(which); if (wanted) setAt(wanted); }), [which]);
  useEffect(() => { kept[which] = at; leftOn(which, at.tab); }, [which, at]);
  const soloPerson = useRuntimeState("world", world => playerIsPerson(world, game.country), game.country);
  // (Its pages are on the Power screen where there is one: hudDock.js usesPhoneForChats, a game played as one person.)
  const powered = useRuntimeState("world", usesPhoneForChats);
  const canBrowsePolitics = soloPerson && !powered && !inSharedGame() && !hostingSharedGame();
  const showPolitics = canBrowsePolitics && placeOfTab(tab).page === "politics";
  const politicalWorld = useRuntimeState("world", world => showPolitics ? world : null, showPolitics);
  const hiddenPolitics = showPolitics && politicalWorld && unseenEvents.unseenFor(politicalWorld).size > 0;
  const domestic = showPolitics && politicalWorld && !hiddenPolitics ? domesticContext(politicalWorld, game, {
    campaignId: getLibraryState()?.activeGameId, shared: false,
  }) : null;
  const publicPolitics = domestic ? politicsView(politicalWorld, domestic, domesticView(politicalWorld, domestic)) : null;
  useEffect(() => {
    if (!canBrowsePolitics && placeOfTab(tab).page === "politics") setAt({ tab: "overview", one: "" });
  }, [canBrowsePolitics, tab]);
  // (Nor has a man who remembers nothing of the years to come a page of them: kept from another game, or asked for by its name.)
  useEffect(() => { if (tab === "years" && remembers === false) setAt({ tab: "ledger", one: "" }); }, [tab, remembers]);
  // A page of the other window opens that one, with a Back to this.
  // (spotOfTab: the workshop and the robots are on Science now, his days on Plan.)
  const openTab = (key) => { const spot = spotOfTab(key); if (spot.screen === which && !(apart && ownPageOf(which, key) !== ownPage)) setTab(key); else goTo({ ...spot, one: "" }); };
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(""), hush = useRef(null);
  const locked = inSharedGame();
  // Read as the game charges it (runtime/character.js fortuneOf): his own record when he is one person who keeps it
  // there, his country's sheet otherwise. Reading the sheet alone showed a person's Fortune as missing.
  const found = fortuneOf({ character: stored, person, countryStats: stats }, game.country);
  const fortune = found === null ? undefined : found;
  // What a year brings and costs him, with the businesses he owns himself: the sum the phone's Bank shows too (phoneLife.js moneyAYear).
  const yearKept = useRuntimeState("world", (world) => JSON.stringify(moneyAYear(world, game.country, { date: game.gameDate })), `${game.country}|${game.gameDate}`);
  const year = useMemo(() => JSON.parse(yearKept), [yearKept]), { own, streets } = year;
  // (What space brings, after what it costs: a line of its own here, though the sum of the year has it already.)
  const space = useRuntimeState("world", (world) => { const its = spaceAYear(world, game.gameDate); return its.in || its.out ? Math.round(its.in - its.out) : null; }, `space|${game.gameDate}`) ?? null;
  const postsKept = useRuntimeState("world", (world) => JSON.stringify(postsOf(world, game.country, { date: game.gameDate })), `${game.country}|${game.gameDate}`), posts = useMemo(() => JSON.parse(postsKept), [postsKept]);
  // (And the shares he holds: Money and You had left them out, and the market's page had not. enterprise.js sharesHeld.)
  const shares = useRuntimeState("world", sharesHeld) || 0, sum = withCentres(worthWith(netWorthOf(sheet, fortune === undefined ? null : fortune), own.worth), useRuntimeState("world", centresWorth) || 0);
  const worth = { ...sum, shares, total: sum.total + shares };
  // His money in the currency of the stat that keeps it (£ in "Fate").
  const fortuneRow = personStatRow(person, sheet.settings.fortuneStat);
  const fmt = useMemo(() => moneyWith({ prefix: fortuneRow?.prefix || "", suffix: fortuneRow?.suffix || "" }), [fortuneRow?.prefix, fortuneRow?.suffix]);
  // (Where many companies stand together, £3bn and not every pound of it: the books have those.)
  const brief = useMemo(() => shortMoneyWith({ prefix: fortuneRow?.prefix || "", suffix: fortuneRow?.suffix || "" }), [fortuneRow?.prefix, fortuneRow?.suffix]);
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

  const writeWorld = async (change) => {
    hush.current?.();
    setBusy(true);
    try {
      assertNoTurnRunning({ kind: which === "business" ? "order" : "space" });
      // Entered in the history of changes as the player's own (runtime/recordChanges.js).
      await mutateWorldState((world) => withRecordChange(world, change(world), { source: which === "business" ? "You (Business)" : "You (Your page)", date: game?.gameDate || "", round: Number(game?.round) || 0, player: game?.country || "" }));
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  // (A new home of his moves his Schedule's home, as one the Advisor files does.)
  const write = (change) => writeWorld((world) => withOwnChange(world, change));
  // A record line filed as the Advisor's are (runtime/character.js fileCharacterReply), so his Fortune moves with it: a
  // company's Pay yourself and Put money in.
  const fileLine = async (line) => {
    hush.current?.();
    setBusy(true);
    try {
      assertNoTurnRunning({ kind: which === "business" ? "order" : "space" });
      await mutateWorldState((world) => withRecordChange(world, fileCharacterReply(world, line, { player: game?.country || "", date: game?.gameDate || "" }).world, { source: which === "business" ? "You (Business)" : "You (Your page)", date: game?.gameDate || "", round: Number(game?.round) || 0, player: game?.country || "" }));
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
  const heading = (label) => <div style={{ ...soft, fontWeight: 700, margin: "0.9rem 0 0.45rem" }}>{label}</div>;
  // Which of the sheet's pages there are in this game, and what each is called.
  const form = mirrorFormOf;
  const has = (key) => (key === "mirrors" ? hasMirrors : form(key) ? Boolean(hers[form(key)]) : key === "book" ? Boolean(hisVoice) : key === "years" ? remembers : placeOfTab(key).page !== "politics" || canBrowsePolitics);
  const nameOf = (key) => (form(key) ? hers[form(key)] : key === "book" ? hisVoice : TABS.find(([one]) => one === key)?.[1] || "");
  const [listName, all] = WINDOWS[which], windowName = ownPage ? ownPage.name : listName, pages = (ownPage ? ownPage.pages.map((key) => all.find(([each]) => each === key)) : all.filter(([, , [first]]) => !apart || !ownPageOf(which, first))).map(([page, name, keys]) => [page, name, keys.filter(has)]).filter(([, , keys]) => keys.length);
  const { page } = placeOfTab(tab), along = pages.find(([one]) => one === page)?.[2] || [];
  // (Each page of more than one opens where he was on it.)
  const [lastOn, setLastOn] = useState({});
  useEffect(() => { setLastOn((was) => ({ ...was, [page]: tab })); }, [page, tab]);

  // The Business window's own: everything that trades, and what its pages write with.
  const businessWorld = useRuntimeState("world", (world) => (which === "business" ? world ?? null : null), which);
  const holdings = useMemo(() => (businessWorld ? holdingsOf(businessWorld, game.country) : []), [businessWorld, game.country]);
  // (What went wrong, or was done, is said once, at the top, for what he did last, and is gone on another page.)
  const begin = () => hush.current?.(), desk = useVentures(game, { begin }), acts = useDesk(game, { begin }), [show, setShow] = useState("");
  useEffect(() => { hush.current = () => { setError(""); desk.clear(); acts.clear(); }; });
  useEffect(() => { hush.current?.(); }, [tab, one]);
  const wrong = error || acts.error || desk.error, done = wrong ? "" : acts.message || desk.said;
  // A page this game doesn't have (the Mirrors, left open in another): the first there is.
  const there = has(tab);
  useEffect(() => { if (!there) setAt({ tab: which === "business" ? "corporation" : ownPage ? ownPage.tabs[0] : "overview", one: "" }); }, [there, which, ownPage]);
  const common = { categories: sheet.settings.categories, identities: sheet.identities, locked, busy, write, date: game?.gameDate || "", fmt };

  const holding = which === "business" && one ? holdingOf(holdings, one) : null, listed = { said: windowName, go: () => setTab("corporation") };
  // A company's own record: its form (`done`: the name it is kept under, or ""), and taking it off his sheet.
  const businessForm = (initial, done) => <RecordForm collection="businesses" fresh={!initial.id} initial={initial} categories={common.categories} identities={sheet.identities} busy={busy} onCancel={() => done("")} onSave={async (values) => {
    if (String(values.name).trim() !== initial.name && nameTaken({ character: sheet }, "company", values.name, values.id)) { begin(); setError("You already have a company of that name."); return; }
    if (await write((c) => withCharacterRecord(c, "businesses", values))) done(String(values.name).trim());
  }} />;
  const recordOf = { form: businessForm, remove: (record) => write((c) => withoutCharacterRecord(c, "businesses", record.id)) };

  // (The same press on Overview and on Body and looks.)
  const ownLook = canEditOwnLook(sheet.born, game?.gameDate), editOwn = !locked && ownLook.shown && game?.country ? <EditLook own name={game.country} sheet={sheet} date={game.gameDate || ""} {...ownLook} /> : null;
  return (
    <OneWindow name={holding ? holding.name : windowName} className="oh-people-screen oh-sheet" tabs={pages.map(([key, name]) => [key, name])} tab={page} onTab={(key) => setTab(lastOn[key] || pages.find(([each]) => each === key)[2][0])} page={`${tab}:${one}`} spot={{ screen: which, tab, one }} said={holding ? holding.name : windowName} up={one ? listed : null} onClose={onClose}>
        {along.length > 1 && !one && page !== "companies" && <div className="oh-win-top oh-sheet-along" role="group" aria-label={windowName}>{along.map((key) => <button key={key} type="button" aria-pressed={tab === key} data-no-translate={form(key) || key === "book" ? "" : undefined} onClick={() => setTab(key)}>{nameOf(key)}</button>)}</div>}
        {locked ? <div style={{ ...soft, marginBottom: "0.5rem" }}>In a shared game the host keeps the character sheet.</div> : null}
        {wrong && <p role="alert" className="oh-people-error oh-sheet-said">{wrong}</p>}
        {done && <p role="status" className="oh-sheet-said" data-done="" data-no-translate>{done}</p>}
        {showPolitics && (hiddenPolitics
          ? <ReadFirst onClose={onClose}>Finish reading the latest events to see political developments.</ReadFirst>
          : <PoliticsPage page={tab} openTab={openTab} view={publicPolitics} world={politicalWorld} playerId={game.country} today={game.gameDate}
              fmt={fmt} restoreAsk={returning && resume.tab === tab} onAsk={question => {
                asked = { campaign, player: game.country, tab };
                onClose();
                askAdvisor(question);
              }} />)}
        {tab === "overview" && <CharacterHeader name={game.country} sheet={sheet} person={person} home={shownHome} date={game.gameDate} fortune={fortune} fmt={fmt} onMoney={() => openTab("wealth")}>{editOwn}</CharacterHeader>}
        {tab === "overview" && <OverviewTab sheet={sheet} worth={worth} fortune={fortune} fmt={fmt} date={game.gameDate} person={person} schedule={schedule} science={science} year={year} posts={posts} onPowers={() => openTab("powers")} />}
        {tab === "story" && <StorySoFar fmt={fmt} onClose={onClose} />}
        {tab === "legend" && <YourLegend onClose={onClose} />}
        {tab === "wealth" && (<>
          {wornIdentity(sheet) ? <div style={{ ...card, border: "1px solid rgba(245,158,11,0.45)", color: "#fde68a", fontSize: "0.92rem" }}>{`You are ${wornIdentity(sheet).name} now: what you buy, spend and earn goes to him. His money and gear are under Who you are.`}</div> : null}
          {/* What he is worth in all (character.js netWorthOf): his Fortune, his share of his businesses, his possessions. */}
          <div style={{ ...card, display: "flex", flexWrap: "wrap", gap: "1.2rem" }} data-oh-net-worth="">
            <div><div style={soft}>Worth in all</div><div data-no-translate style={{ fontSize: "1.1rem", fontWeight: 800 }}>{fmt(worth.total)}</div></div>
            <div><div style={soft}>In the bank</div><div data-no-translate style={{ fontSize: "1.05rem", fontWeight: 700 }}>{fortune === undefined ? "—" : fmt(worth.fortune)}</div></div>
            <div><div style={soft}>Cash on you</div><div data-no-translate style={{ fontSize: "1.05rem", fontWeight: 700 }}>{fmt(worth.cash)}</div></div>
            {worth.accounts > 0 && <div><div style={soft}>In your companies' accounts</div><div data-no-translate style={{ fontSize: "1.05rem", fontWeight: 700 }}>{fmt(worth.accounts)}</div></div>}
            <div><div style={soft}>Businesses (your share)</div><div data-no-translate style={{ fontSize: "1.05rem", fontWeight: 700 }}>{fmt(worth.businesses)}</div></div>
            {worth.centres > 0 && <div><div style={soft}>Data centres</div><div data-no-translate style={{ fontSize: "1.05rem", fontWeight: 700 }}>{fmt(worth.centres)}</div></div>}
            {worth.shares > 0 && <div><div style={soft}>Shares</div><div data-no-translate style={{ fontSize: "1.05rem", fontWeight: 700 }}>{fmt(worth.shares)}</div></div>}
            <div><div style={soft}>Possessions</div><div data-no-translate style={{ fontSize: "1.05rem", fontWeight: 700 }}>{fmt(worth.possessions)}</div></div>
          </div>
          <MoneyUpThere player={game.country} date={game.gameDate} round={game.round} fmt={fmt} />
          <div style={{ ...card, display: "flex", flexWrap: "wrap", gap: "1.2rem" }}>
            <div><div style={soft}>Business income a year</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 700 }}>{fmt(yearlyIncome(sheet) + own.in)}</div></div>
            <div><div style={soft}>Pay a year</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 700 }}>{fmt(yearlyPay(sheet, game?.gameDate) + posts.reduce((sum, post) => sum + post.pay, 0))}</div></div>
            <div><div style={soft}>Regular money in a year</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 700 }}>{fmt(yearlyRegular(sheet, game?.gameDate).in)}</div></div>
            {space !== null && <div data-oh-space-money=""><div style={soft}>Space a year, after its costs</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 700 }}>{fmt(space)}</div><button type="button" className="oh-win-quiet" onClick={() => { onClose(); openSpace({ level: 2, star: "sun" }); }}>Open Space</button></div>}
            {streets > 0 && <div><div style={soft}>Your streets a year</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 700 }}>{fmt(streets)}</div></div>}
            <div><div style={soft}>Costs a year</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 700 }}>{fmt(yearlyUpkeep(sheet) + yearlyRegular(sheet, game?.gameDate).out + keepAYear(units, game?.gameDate || "", unitsPart) + own.out)}</div></div>
          </div>
          <MoneyLasts player={game.country} date={game.gameDate} />
          <PaydayAhead player={game.country} date={game.gameDate} fmt={fmt} style={card} />
          {fortune === undefined && <div style={{ ...soft, marginBottom: "0.5rem" }}>This game has no Fortune stat by the key set in Settings, so income and purchases are recorded but not paid.</div>}
          {heading("Regular money")}
          <RecordList collection="regular" records={sheet.regular} empty="Nothing regular yet. Money that comes in or goes out on its own (a student loan, an allowance, rent, bills, living costs) is paid and charged on the 1st of each month. Add it here, or tell the Advisor." defaults={{ kind: "cost", every: "month" }} {...common} />
          {heading("Money in and out")}
          {sheet.ledger.length === 0 && <div style={soft}>Nothing yet.</div>}
          {newestFirst(sheet.ledger).slice(0, 60).map((line, index) => {
            // A cash line moved a wallet, not the bank: shown as cash.
            const sum = line.cash ? line.cash : line.amount;
            return (
              <React.Fragment key={`${line.date}${line.text}${index}`}>
              <div data-no-translate style={{ ...soft, borderBottom: "1px solid rgba(244,241,234,0.05)", display: "flex", gap: "0.6rem", padding: "0.25rem 0" }}>
                <span style={{ minWidth: "5.5rem" }}>{dayOf(line.date)}</span>
                <span style={{ flex: 1 }}>{line.text}</span>
                {line.cash ? <span style={{ border: "1px solid rgba(250,204,21,0.5)", borderRadius: "999px", color: "#fde68a", fontSize: "0.78rem", fontWeight: 700, padding: "0 0.4rem" }}>cash</span> : null}
                <span style={{ color: sum < 0 ? "#f28b82" : "#86efac" }}>{fmt(sum, { signed: true })}</span>
              </div>
              <ShipsBehind trips={trips.get(line)} fmt={fmt} />
              </React.Fragment>
            );
          })}
        </>)}
        {/* His companies and what they sell, each on a page of its own, and the market (business/BusinessPages.jsx). */}
        {page === "companies" && !one && <CompaniesPage game={game} world={businessWorld} rows={holdings} desk={desk} acts={acts} fmt={fmt} brief={clear ? brief : fmt} locked={locked} show={show} onShow={setShow} onOpen={openOne} onMarket={() => setTab("market")}
          addRecord={(done) => businessForm({ account: true }, done)} />}
        {one && !holding && <p>That business is no longer kept.</p>}
        {holding?.kind === "company" && <CompanyPage key={holding.key} game={game} world={businessWorld} one={holding} rows={holdings} desk={desk} acts={acts} fmt={fmt} locked={locked} busy={busy} write={write} edit={recordOf} onNamed={(name) => openOne(companyKey(name))} onGone={() => setTab("corporation")}
          said={holding.business?.notes || ""} books={(record) => <CompanyAccount company={record} fmt={fmt} locked={locked} busy={busy} fileLine={fileLine} taxRate={taxRates(sheet).company} date={String(game.gameDate || "")} />} />}
        {holding?.kind === "venture" && <VentureDetail key={holding.key} game={game} world={businessWorld} one={holding} rows={holdings} desk={desk} fmt={fmt} locked={locked} onGone={() => setTab("corporation")} />}
        {tab === "market" && <MarketPage game={game} world={businessWorld} desk={desk} acts={acts} fmt={fmt} locked={locked} />}
        {tab === "mirrors" && hasMirrors && <MirrorsTab sheet={sheet} fmt={fmt} />}
        {mirrorFormOf(tab) && hers[mirrorFormOf(tab)] && <MirrorTab key={tab} form={mirrorFormOf(tab)} date={game?.gameDate || ""} fmt={fmt} />}
        {tab === "book" && hisVoice && <DickTab date={game?.gameDate || ""} />}
        {tab === "shadow" && <ShadowLedgerTab date={game?.gameDate || ""} fmt={fmt}><ArchitectWomen {...mine} /></ShadowLedgerTab>}
        {tab === "years" && <YearsTab />}
        {tab === "paragon" && <ParagonsLedgerTab sheet={sheet} date={game?.gameDate || ""} fmt={fmt} locked={locked} busy={busy} write={write}><ParagonWomen {...mine} /></ParagonsLedgerTab>}
        {tab === "ledger" && <WarlordsLedgerTab sheet={sheet} date={game?.gameDate || ""} fmt={fmt} locked={locked} busy={busy} write={write}><WarlordWomen {...mine} /></WarlordsLedgerTab>}
        {tab === "possessions" && (<>
          <PossessionsTab figure={canEditOwnLook(sheet.born, game?.gameDate).ready ? game.country : ""} sheet={sheet} locked={locked} busy={busy} write={write} writeWorld={writeWorld} fmt={fmt} RecordForm={RecordForm} date={game?.gameDate || ""} schedule={schedule} />
          {/* His suits, a Workshop build in each slot (suits.jsx). */}
          <SuitsPanel sheet={sheet} locked={locked} busy={busy} write={write} />
        </>)}
        {tab === "properties" && <PropertiesTab sheet={sheet} locked={locked} busy={busy} write={write} fmt={fmt} RecordForm={RecordForm} fortune={fortune} near={<HomesNear game={game} fmt={fmt} locked={locked} busy={busy} writeWorld={writeWorld} />} onPlace={(what) => { placeProperty(what); onClose(); }} />}
        {tab === "body" && (<>
          <BornSetting key={`born-${sheet.born}`} born={sheet.born} stopped={sheet.stopped} date={game?.gameDate || ""} locked={locked} busy={busy} onSave={(born) => write((c) => withCharacterFields(c, { born }))} />
          <BodyAndLooks name={game?.country || ""} date={game?.gameDate || ""} edit={editOwn} sheet={sheet} locked={locked} busy={busy} write={write} figure={canEditOwnLook(sheet.born, game?.gameDate).ready ? game.country : ""} />
          {heading("Health")}
          <FromResearch of={["healing", "training"]} />
          <TextSetting key={sheet.health.condition} label="Condition" value={sheet.health.condition} locked={locked} busy={busy} onSave={(condition) => write((c) => withCharacterFields(c, { health: { ...c.health, condition } }))} />
          {heading("Injuries")}
          <RecordList collection="injuries" records={sheet.health.injuries} empty="No injuries. One heals by itself when a time skip passes its date." {...common} />
        </>)}
        {tab === "work" && <WorkAndStudy game={game} sheet={sheet} fmt={fmt} locked={locked} busy={busy} writeWorld={writeWorld} List={RecordList} common={common} />}

        {tab === "powers" && (<>
          {!ownPage && heading("Powers")}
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
        {tab === "press" && <PressTab game={game} locked={locked} fmt={fmt} />}
        {tab === "investors" && <InvestorsTab game={game} sheet={sheet} fortune={fortune} locked={locked} fmt={fmt} />}
        {tab === "deals" && <DealsTab game={game} locked={locked} fmt={fmt} />}
        {tab === "settings" && (<>
          <TextSetting key={`f${sheet.settings.fortuneStat}`} label="The stat your Fortune is kept in" value={sheet.settings.fortuneStat} locked={locked} busy={busy} onSave={(fortuneStat) => write((c) => withCharacterFields(c, { settings: { ...c.settings, fortuneStat } }))} />
          <TextSetting key={`c${sheet.settings.categories.join()}`} label="Possession categories (comma-separated)" value={sheet.settings.categories.join(", ")} locked={locked} busy={busy} onSave={(text) => write((c) => withCharacterFields(c, { settings: { ...c.settings, categories: text.split(",").map((part) => part.trim()).filter(Boolean) } }))} />
          {/* Tax (character.js settleTaxes): a flat percent of his companies' profits and of what he earns, every time
              skip; cash untaxed; 0 for none. */}
          {heading("Tax")}
          <div style={{ ...soft, marginBottom: "0.4rem" }}>Yours is taken on the 1st of each month, your companies' as the days pass, at the usual rates of the country you live in. Cash is never taxed. Type a rate of your own to fix it wherever you live, 0 for no tax, or empty the box to follow the country again.</div>
          <TextSetting key={`tc${taxRates(sheet).company}`} label="Tax on your companies' profits (%)" value={String(taxRates(sheet).company)} locked={locked} busy={busy} onSave={(rate) => write((c) => withCharacterFields(c, { settings: { ...c.settings, taxCompany: Math.max(0, Math.min(90, Number(rate) || 0)) } }))} />
          <TextSetting key={`tp${taxRates(sheet).personal}`} label="Tax on what you earn: salary, wages, rent, your own businesses, paying yourself (%)" value={String(taxRates(sheet).personal)} locked={locked} busy={busy} onSave={(rate) => write((c) => withCharacterFields(c, { settings: { ...c.settings, taxPersonal: Math.max(0, Math.min(90, Number(rate) || 0)) } }))} />
          {heading("Drinking")}
          <label style={{ ...soft, alignItems: "center", display: "flex", gap: "0.5rem", marginBottom: "0.6rem" }}>
            <input type="checkbox" checked={!sheet.settings.noHangover} disabled={locked || busy} onChange={(event) => { const noHangover = !event.target.checked; write((c) => withCharacterFields(c, { settings: { ...c.settings, noHangover } })); }} />
            <span>A hangover the day after you were very drunk. People may tease you, and nothing else changes.</span>
          </label>
          {heading("Record of changes")}
          <RecordChangesList sections={["character"]} every />
        </>)}
    </OneWindow>
  );
};
