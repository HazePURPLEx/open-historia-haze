/*! Open Historia — the household panel © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The player's household records (runtime/household.js), on a launcher of the dock in a game that keeps them: the
// roster with the people he is talking to, the order's members and ranks, the bloodline, the chronicle, and the lovers
// with the log of nights and the standing arrangements that fill it, each to read and to change by hand, with
// what is due soon on top and the records' settings (who keeps them, which channels are private, the stats they keep in
// step) on a tab of their own. The keepers' channels and the Advisor change the same records as they talk; nothing here
// is written while a turn is being worked out, nor in a shared game.

import { askAdvisor, commandText, normalizeQuickCommands } from "../../runtime/quickCommands.js";
import React, { useEffect, useMemo, useState } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { DateInput } from "./dateInput.jsx";
import { homeAction } from "../../runtime/homeLife.js";
import { HomeLife } from "./HomeLife.jsx";
import { privateAction } from "../../runtime/privateContinuity.js";
import { personalAction } from "../../runtime/personalLife.js";
import { PersonalLife } from "./PersonalLife.jsx";
import { AffairsTab } from "./affairsTab.jsx";
import { Expecting } from "./expecting.jsx";
import { mutateWorldState } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { RecordChangesList } from "./recordChanges.jsx";
import { CultsTab } from "./cults.jsx";
import { BedroomTab } from "./bedroom.jsx";
import { keepsBedroom } from "../../runtime/bedroom.js";
import {
  PREGNANCY_KINDS, applyOps, arrangementActs, blackCardHolders, cardsHandedOut, arrangementCounts, arrangementPeople, dueSoon, knownWomen, normalizeHousehold, personLines, personOf, allRanks, talkingTo, stageOf, togetherWith, totalTimes,
  withHouseholdSettings, withHouseholdStats, withLogColumns, withLogRow, withRecord, withoutRecord,
  groupNights,
} from "../../runtime/household.js";
import { withCardsHandedOut } from "../../runtime/character.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";
import { findPerson, normalizeCircle } from "../../runtime/circle.js";
import { askForScene } from "./sceneOpen.js";
import { usesPhoneForChats } from "./hudDock.js";
import { followPersonRequests, openPersonPage, openTextsWith } from "./personOpen.js";

// (Its round too: a change made here was recorded as round 0, review 2026-12-10.)
const selectGame = (game) => ({ country: String(game?.country ?? ""), gameDate: String(game?.gameDate ?? ""), round: Number(game?.round) || 0 });
const selectHousehold = (world) => world?.household ?? null;
const selectLifePaths = world => world?.paths || null;
const selectLifeSchedule = world => world?.schedule || null;
const selectLifeCharacter = world => world?.character || null;
const selectCircle = (world) => world?.circle ?? null;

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
// A name that opens her profile.
const nameLink = { background: "transparent", border: "none", color: "white", cursor: "pointer", fontFamily: "inherit", fontSize: "0.85rem", fontWeight: 700, padding: 0, textAlign: "left", textDecoration: "underline", textDecorationColor: "rgba(255,255,255,0.25)", textUnderlineOffset: "3px" };
const card = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", marginBottom: "0.45rem", padding: "0.55rem 0.7rem" };

// A house with a heart: the launcher's mark.
export const HouseholdDockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9v11h14V9" />
    <path d="M12 17.5s-3-1.9-3-4a1.6 1.6 0 0 1 3-.8 1.6 1.6 0 0 1 3 .8c0 2.1-3 4-3 4Z" />
  </svg>
);

// What each record holds, as the panel edits it.
const FIELDS = {
  // (Brides, girlfriends and contacts are changed on their page in the Inner Circle: circleForm.jsx.)
  pregnancies: [["mother", "Mother"], ["kind", "Kind", "kind"], ["conceived", "Conceived", "date"], ["due", "Due", "date"], ["raisedBy", "Raised by"], ["notes", "Notes"]],
  children: [["name", "Name"], ["born", "Born", "date"], ["mother", "Mother"], ["secret", "Secret", "check"], ["raisedBy", "Raised by"], ["suspicion", "Suspicion (0 to 100)", "number"], ["notes", "Notes"]],
  chronicle: [["date", "Date", "date"], ["text", "What happened"]],
  lovers: [["name", "Name"], ["met", "Where they met"], ["firstNight", "First night", "date"], ["cheatingOn", "Cheating on"], ["bride", "Bride", "check"], ["notes", "Notes"]],
  order: [["name", "Name"], ["rank", "Rank", "rank"], ["bloomed", "Joined (her Blooming)", "date"], ["notes", "Notes"]],
  // Her looks, age, work, notes and who she is are on her page in the Inner Circle: here only what is kept nowhere else.
  profiles: [["name", "Name"], ["aka", "Also known as"], ["band", "Band (as the Bedroom names them)"]],
  arrangements: [["with", "With (names, or a rank such as the Buds)"], ["what", "What it is"], ["every", "How often (daily, Tuesday, every 3 days, weekends…)"], ["acts", "What each night counts (e.g. oral 1, anal 1)"], ["from", "From", "date"], ["until", "Until", "date"], ["active", "Active", "check"], ["notes", "Notes"]],
};
const TITLE_OF = {
  brides: (r) => r.name,
  girlfriends: (r) => r.name,
  pregnancies: (r) => r.mother,
  children: (r) => r.name || "(unnamed)",
  chronicle: (r) => r.date || "undated",
  lovers: (r) => r.name,
  order: (r) => r.name,
  contacts: (r) => r.name,
  arrangements: (r) => r.with,
  profiles: (r) => r.name,
};
// Whose profile a record's name opens.
const PERSON_OF = { brides: (r) => r.name, girlfriends: (r) => r.name, lovers: (r) => r.name, order: (r) => r.name, contacts: (r) => r.name, pregnancies: (r) => r.mother, profiles: (r) => r.name };
// A woman's rank, from her first cult.
const rankIn = (h, name) => h?.order?.find((sister) => sister.name.trim().toLowerCase() === String(name ?? "").trim().toLowerCase())?.rank || "";
const LINE_OF = {
  brides: (r, h) => [r.age, r.job, rankIn(h, r.name), r.since && `since ${r.since}`].filter(Boolean).join(" · "),
  girlfriends: (r, h) => [r.secret ? `SECRET from ${r.deceiving || "everyone"}` : "", r.secret && r.suspicion ? `suspicion ${r.suspicion}` : "", r.foundOut ? `found out${r.foundBy ? ` by ${r.foundBy}` : ""} ${r.foundOut}` : "", r.age, r.job, rankIn(h, r.name), r.since && `since ${r.since}`].filter(Boolean).join(" · "),
  pregnancies: (r) => [r.kind, r.due && `due ${r.due}`, r.raisedBy && `raised by ${r.raisedBy}`].filter(Boolean).join(" · "),
  children: (r) => [r.mother && `mother ${r.mother}`, r.born && `born ${r.born}`, r.secret ? `secret${r.raisedBy ? `, raised by ${r.raisedBy}` : ""}` : "household", r.secret && r.suspicion ? `suspicion ${r.suspicion}` : ""].filter(Boolean).join(" · "),
  chronicle: (r) => r.text,
  lovers: (r, h) => [r.bride ? "Bride" : "", rankIn(h, r.name), r.cheatingOn ? `taken: ${r.cheatingOn}` : "single", r.firstNight && `first night ${r.firstNight}`].filter(Boolean).join(" · "),
  order: (r, h) => [r.rank, r.bloomed && `since ${r.bloomed}`, h?.brides?.some((bride) => bride.name.toLowerCase() === r.name.toLowerCase()) ? "Bride" : ""].filter(Boolean).join(" · "),
  contacts: (r) => [r.met && `met ${r.met}`, r.number ? "has your number" : "", r.card ? "has your black card" : "", r.status, r.lastSpoke && `last spoke ${r.lastSpoke}`].filter(Boolean).join(" · "),
  profiles: (r) => [r.age, r.job, r.personality].filter(Boolean).join(" · "),
  arrangements: (r, h) => [r.every, r.what, Object.entries(arrangementCounts(r.acts)).map(([label, value]) => `+${value} ${label}`).join(", ") || (r.acts && !r.what ? r.acts : ""), r.active ? "" : "paused", r.from && `from ${r.from}`, r.until && `until ${r.until}`, (() => { const people = arrangementPeople(h, r); return people.length > 1 || (people[0] && people[0] !== r.with) ? `${people.length} ${people.length === 1 ? "woman" : "women"}` : ""; })()].filter(Boolean).join(" · "),
};

// Dates a new record usually starts on the game's own day.
const FILL_DATES = new Set(["since", "date", "firstNight", "bloomed", "lastSpoke", "from"]);

const RecordForm = ({ collection, initial, busy, onSave, onCancel, ranks = [] }) => {
  const [values, setValues] = useState(() => ({ ...(collection === "arrangements" && !initial ? { active: true } : {}), ...(collection === "order" && !initial ? { rank: ranks[0] || "" } : {}), ...(initial || {}) }));
  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const first = FIELDS[collection][0][0];
  const ready = String(values[first] ?? "").trim().length > 0 && !busy;
  return (
    <form
      onSubmit={(event) => { event.preventDefault(); if (ready) onSave(values); }}
      style={{ ...card, display: "grid", gap: "0.4rem", gridTemplateColumns: "repeat(auto-fill, minmax(9.5rem, 1fr))" }}
    >
      {FIELDS[collection].map(([key, label, type]) => (
        <label key={key} style={{ ...soft, display: "grid", gap: "0.15rem", gridColumn: ["notes", "text", "looks", "with", "every", "acts", "personality", "life", "likes", "limits"].includes(key) ? "1 / -1" : "auto" }}>
          <span>{label}</span>
          {type === "rank" ? (
            <select value={values[key] || ""} onChange={(event) => { const rank = event.target.value; set(key, rank); }} style={field}>
              {[...new Set([...ranks, values[key] || ""])].filter(Boolean).map((rank) => <option key={rank} value={rank}>{rank}</option>)}
            </select>
          ) : type === "kind" ? (
            <select value={values[key] || "lover"} onChange={(event) => { const kind = event.target.value; set(key, kind); }} style={field}>
              {PREGNANCY_KINDS.map((kind) => <option key={kind} value={kind}>{kind}</option>)}
            </select>
          ) : type === "check" ? (
            <input type="checkbox" checked={values[key] === true} onChange={(event) => { const checked = event.target.checked; set(key, checked); }} />
          ) : type === "date" ? (
            <DateInput value={values[key] ?? ""} fill={!initial && FILL_DATES.has(key)} onChange={(value) => set(key, value)} style={field} />
          ) : (
            <input type={type === "number" ? "number" : "text"} min={type === "number" ? 0 : undefined} max={type === "number" ? 100 : undefined} value={values[key] ?? ""} onChange={(event) => { const value = event.target.value; set(key, type === "number" ? Number(value) : value); }} style={field} />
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

// Fork: an arrangement made by picking, not typing: who (any of the women the records know, an order rank, or others
// by name), how often, what each time adds to her line of the log (a number per column), and from and until when.
// Every time skip then logs the days it covers (settleArrangements), a night for each woman in it.
const EVERY = [
  ["daily", "Every day"],
  ["every other day", "Every other day"],
  ["3 times a week", "Three times a week"],
  ["twice a week", "Twice a week"],
  ["weekly", "Once a week"],
  ["weekends", "Weekends"],
  ["weekdays", "Weekdays"],
  ["days", "On these days"],
  ["interval", "Every so many days"],
  ["written", "As written"],
];
const DAYS = [["Mon", "Mon"], ["Tue", "Tue"], ["Wed", "Wed"], ["Thu", "Thu"], ["Fri", "Fri"], ["Sat", "Sat"], ["Sun", "Sun"]];
const splitNames = (said) => String(said || "").split(/,|&|\band\b|\+/i).map((part) => part.trim()).filter(Boolean);
const fold = (name) => String(name || "").trim().toLowerCase();

const ArrangementForm = ({ initial, busy, onSave, onCancel, household }) => {
  const women = useMemo(() => knownWomen(household), [household]);
  const ranks = useMemo(() => allRanks(household), [household]);
  const start = useMemo(() => {
    const said = splitNames(initial?.with);
    const picked = said.filter((name) => women.some((woman) => fold(woman) === fold(name)) || ranks.some((rank) => fold(`the ${rank}s`) === fold(name)));
    const every = fold(initial?.every || "daily");
    const known = EVERY.find(([value]) => value === every && value !== "written");
    const interval = every.match(/^every\s+(\d+)\s*days?$/);
    // Days only when it is nothing but days ("Mon, Thu"); anything else ("monthly", "fortnightly", "every 2 weeks",
    // "nightly") is kept as written until changed here (review, 2026-12-10: "monthly" opened as Mondays).
    const words = every.split(/[\s,;&]+|\band\b/).filter(Boolean);
    const onlyDays = words.length > 0 && words.every((word) => /^(mon|monday|tue|tues|tuesday|wed|weds|wednesday|thu|thur|thurs|thursday|fri|friday|sat|saturday|sun|sunday)s?\.?$/.test(word));
    const days = onlyDays ? DAYS.filter(([value]) => words.some((word) => word.startsWith(value.toLowerCase()))).map(([value]) => value) : [];
    return {
      picked,
      others: said.filter((name) => !picked.includes(name)).join(", "),
      written: initial?.every || "",
      mode: known ? known[0] : interval ? "interval" : days.length ? "days" : initial?.every ? "written" : "daily",
      gap: interval ? Number(interval[1]) : 3,
      days,
      counts: arrangementCounts(initial?.acts),
    };
  }, [initial, women, ranks]);
  const [picked, setPicked] = useState(start.picked);
  const [others, setOthers] = useState(start.others);
  const [mode, setMode] = useState(start.mode);
  const [gap, setGap] = useState(start.gap);
  const [days, setDays] = useState(start.days);
  const [written, setWritten] = useState(start.written);
  const [counts, setCounts] = useState(start.counts);
  const [extra, setExtra] = useState("");
  // An arrangement written before this form, with what it is in its counts' place ("morning blowjob"), opens with that
  // as what it is and no counts, to be set.
  const [what, setWhat] = useState(initial?.what || (initial?.acts && !Object.keys(start.counts).length ? initial.acts : ""));
  const [from, setFrom] = useState(initial?.from || "");
  const [until, setUntil] = useState(initial?.until || "");
  const [active, setActive] = useState(initial ? initial.active !== false : true);
  const columns = [...new Set([...(household?.log?.columns || []), ...Object.keys(counts)])];
  const who = [...picked, ...splitNames(others)];
  const every = mode === "interval" ? `every ${Math.max(1, Math.min(365, Math.trunc(Number(gap)) || 1))} days` : mode === "days" ? days.join(", ") : mode === "written" ? written.trim() : mode;
  const ready = who.length > 0 && (mode !== "days" || days.length > 0) && (mode !== "written" || written.trim().length > 0) && !busy;
  const toggle = (list, setList, value) => setList(list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value]);
  const box = { ...field, display: "flex", flexWrap: "wrap", gap: "0.3rem 0.8rem", maxHeight: "9rem", overflowY: "auto" };
  const row = { ...soft, display: "grid", gap: "0.15rem", gridColumn: "1 / -1" };
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!ready) return;
        onSave({ ...(initial || {}), with: who.join(", "), what, every, acts: arrangementActs(counts), from, until, active });
      }}
      style={{ ...card, display: "grid", gap: "0.5rem", gridTemplateColumns: "repeat(auto-fill, minmax(9.5rem, 1fr))" }}
    >
      <div style={row}>
        <span>Who</span>
        <div style={box}>
          {women.map((name) => (
            <label key={name} data-no-translate style={{ alignItems: "center", display: "flex", gap: "0.3rem" }}>
              <input type="checkbox" checked={picked.includes(name)} onChange={() => toggle(picked, setPicked, name)} />{name}
            </label>
          ))}
          {ranks.map((rank) => (
            <label key={rank} style={{ alignItems: "center", display: "flex", gap: "0.3rem" }}>
              <input type="checkbox" checked={picked.includes(`the ${rank}s`)} onChange={() => toggle(picked, setPicked, `the ${rank}s`)} />
              <span>All of rank</span> <span data-no-translate>{rank}</span>
            </label>
          ))}
          {women.length === 0 && ranks.length === 0 ? <span>No one in the records yet: name them below.</span> : null}
        </div>
        <input type="text" placeholder="Others, by name (comma between names)" value={others} onChange={(event) => { const value = event.target.value; setOthers(value); }} style={field} />
      </div>
      <label style={row}>
        <span>What it is (optional)</span>
        <input type="text" placeholder="e.g. morning blowjob" value={what} onChange={(event) => { const value = event.target.value; setWhat(value); }} style={field} />
      </label>
      <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
        <span>How often</span>
        <select value={mode} onChange={(event) => { const value = event.target.value; setMode(value); }} style={field}>
          {EVERY.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      {mode === "interval" ? (
        <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
          <span>Every how many days</span>
          <input type="number" min={1} max={365} value={gap} onChange={(event) => { const value = event.target.value; setGap(value); }} style={field} />
        </label>
      ) : null}
      {mode === "written" ? (
        <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
          <span>How often, in words</span>
          <input type="text" placeholder="e.g. monthly, fortnightly, Mon-Fri" value={written} onChange={(event) => { const value = event.target.value; setWritten(value); }} style={field} data-no-translate />
        </label>
      ) : null}
      {mode === "days" ? (
        <div style={row}>
          <span>Which days</span>
          <div style={box}>
            {DAYS.map(([value, label]) => (
              <label key={value} style={{ alignItems: "center", display: "flex", gap: "0.3rem" }}>
                <input type="checkbox" checked={days.includes(value)} onChange={() => toggle(days, setDays, value)} />{label}
              </label>
            ))}
          </div>
        </div>
      ) : null}
      <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
        <span>From</span>
        <DateInput value={from} fill={!initial} onChange={setFrom} style={field} />
      </label>
      <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
        <span>Until (optional)</span>
        <DateInput value={until} onChange={setUntil} style={field} />
      </label>
      <div style={row}>
        <span>Each time adds to her line of the log</span>
        <div style={{ display: "grid", gap: "0.35rem", gridTemplateColumns: "repeat(auto-fill, minmax(7rem, 1fr))" }}>
          {columns.map((column) => (
            <label key={column} style={{ display: "grid", gap: "0.1rem" }}>
              <span data-no-translate>{column}</span>
              <input type="number" min={0} max={50} value={counts[column] ?? 0} onChange={(event) => { const value = Math.max(0, Math.trunc(Number(event.target.value)) || 0); setCounts((current) => ({ ...current, [column]: value })); }} style={field} />
            </label>
          ))}
        </div>
        <div style={{ display: "flex", gap: "0.4rem" }}>
          <input type="text" placeholder="Another count (e.g. titjob)" value={extra} onChange={(event) => { const value = event.target.value; setExtra(value); }} style={field} />
          <button type="button" style={pill(false)} onClick={() => { const label = extra.trim().toLowerCase(); if (label) { setCounts((current) => ({ ...current, [label]: current[label] || 1 })); setExtra(""); } }}>Add count</button>
        </div>
      </div>
      <label style={{ ...soft, alignItems: "center", display: "flex", gap: "0.4rem", gridColumn: "1 / -1" }}>
        <input type="checkbox" checked={active} onChange={(event) => { const checked = event.target.checked; setActive(checked); }} />
        <span>Active</span>
      </label>
      <div style={{ ...soft, gridColumn: "1 / -1" }}>Each time skip logs every day this covers: a night for each woman in it, with these counts, in the Log.</div>
      <div style={{ display: "flex", gap: "0.5rem", gridColumn: "1 / -1", justifyContent: "flex-end" }}>
        <button type="button" onClick={onCancel} style={pill(false)}>Cancel</button>
        <button type="submit" disabled={!ready} style={{ ...pill(true), opacity: ready ? 1 : 0.5 }}>Save</button>
      </div>
    </form>
  );
};

// Fork: every list reads like the chronicle (ChronicleList): its record's long lines two lines high until clicked
// open, LIST_PAGE at a time with Show more, and, once a list is long, a box to find a name or a word in it.
const LIST_PAGE = 20;
const LIST_FIND_FROM = 8;
const twoLines = { WebkitBoxOrient: "vertical", WebkitLineClamp: 2, display: "-webkit-box", overflow: "hidden" };
const RecordList = ({ collection, records, locked, busy, write, empty, household = null, onOpen = null }) => {
  const [editing, setEditing] = useState(null);
  const [sure, setSure] = useState("");
  const [find, setFind] = useState("");
  const [shown, setShown] = useState(LIST_PAGE);
  const [open, setOpen] = useState(() => new Set());
  const wanted = find.trim().toLowerCase();
  const textOf = (record) => [TITLE_OF[collection](record), LINE_OF[collection](record, household), record.notes].filter(Boolean).join(" ").toLowerCase();
  const matching = wanted ? records.filter((record) => textOf(record).includes(wanted)) : records;
  const page = matching.slice(0, shown);
  const flip = (id) => setOpen((current) => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const folded = { background: "transparent", border: "none", color: "inherit", cursor: "pointer", display: "block", fontFamily: "inherit", padding: 0, textAlign: "left", width: "100%" };
  return (
    <>
      {editing ? (
        collection === "arrangements" ? (
          <ArrangementForm key={editing === "new" ? "new" : editing.id} initial={editing === "new" ? null : editing} busy={busy} household={household} onCancel={() => setEditing(null)}
            onSave={async (values) => { if (await write((h) => withRecord(h, collection, values))) setEditing(null); }} />
        ) : (
          <RecordForm key={editing === "new" ? "new" : editing.id} collection={collection} initial={editing === "new" ? null : editing} busy={busy} ranks={household ? allRanks(household) : []} onCancel={() => setEditing(null)}
            onSave={async (values) => { if (await write((h) => withRecord(h, collection, values))) setEditing(null); }} />
        )
      ) : !locked ? (
        <button type="button" onClick={() => setEditing("new")} style={{ ...pill(false), marginBottom: "0.6rem" }}>Add</button>
      ) : null}
      {records.length >= LIST_FIND_FROM ? (
        <input type="search" placeholder="Find (a name, a place, a word)" value={find} onChange={(event) => { const value = event.target.value; setFind(value); setShown(LIST_PAGE); }} style={{ ...field, marginBottom: "0.6rem" }} />
      ) : null}
      {records.length === 0 && <div style={{ ...soft, marginBottom: "0.5rem" }}>{empty}</div>}
      {records.length > 0 && matching.length === 0 && <div style={{ ...soft, marginBottom: "0.5rem" }}>Nothing matches.</div>}
      {page.map((record) => (
        <div key={record.id} style={card}>
          <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem" }}>
            {onOpen && PERSON_OF[collection]?.(record) ? (
              <button type="button" data-no-translate title="Open her profile" onClick={() => onOpen(PERSON_OF[collection](record))} style={{ ...nameLink, flex: 1 }}>{TITLE_OF[collection](record)}</button>
            ) : <span data-no-translate style={{ flex: 1, fontSize: "0.85rem", fontWeight: 700 }}>{TITLE_OF[collection](record)}</span>}
            {!locked && (sure === record.id ? (
              <><span style={soft}>Remove it?</span><button type="button" style={action("danger")} onClick={() => { setSure(""); write((h) => withoutRecord(h, collection, record.id)); }}>Remove</button><button type="button" style={action()} onClick={() => setSure("")}>Keep it</button></>
            ) : (
              <><button type="button" style={action()} onClick={() => setEditing(record)}>Edit</button><button type="button" style={action("danger")} onClick={() => setSure(record.id)}>Remove</button></>
            ))}
          </div>
          {LINE_OF[collection](record, household) || (record.notes && collection !== "chronicle") ? (
            <button type="button" onClick={() => flip(record.id)} title={open.has(record.id) ? "Show less" : "Show all"} style={folded}>
              {LINE_OF[collection](record, household) ? <div data-no-translate style={{ ...soft, marginTop: "0.2rem", ...(open.has(record.id) ? {} : twoLines) }}>{LINE_OF[collection](record, household)}</div> : null}
              {record.notes && collection !== "chronicle" ? <div data-no-translate style={{ ...soft, marginTop: "0.15rem", ...(open.has(record.id) ? {} : twoLines) }}>{record.notes}</div> : null}
            </button>
          ) : null}
        </div>
      ))}
      {matching.length > shown ? (
        <button type="button" onClick={() => setShown((current) => current + LIST_PAGE)} style={{ ...pill(false), marginTop: "0.2rem" }}>
          <span>Show more</span> <span data-no-translate>({matching.length - shown})</span>
        </button>
      ) : null}
    </>
  );
};

// Fork: the chronicle as a list to read, not a wall of text: newest first, each entry its date and whom it is about
// over two lines of it (a click opens the rest), the latest CHRONICLE_PAGE at a time, and a box to find one woman's.
const CHRONICLE_PAGE = 20;
const chronicleWho = (text) => {
  const head = String(text || "").match(/^([^:]{2,120}):\s/);
  return head ? head[1].trim() : "";
};
const ChronicleList = ({ records, locked, busy, write }) => {
  const [find, setFind] = useState("");
  const [shown, setShown] = useState(CHRONICLE_PAGE);
  const [open, setOpen] = useState(() => new Set());
  const [editing, setEditing] = useState(null);
  const [sure, setSure] = useState("");
  const wanted = find.trim().toLowerCase();
  const matching = wanted ? records.filter((record) => `${record.date} ${record.text}`.toLowerCase().includes(wanted)) : records;
  const page = matching.slice(0, shown);
  const flip = (id) => setOpen((current) => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const clamp = { WebkitBoxOrient: "vertical", WebkitLineClamp: 2, display: "-webkit-box", overflow: "hidden" };
  return (
    <>
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.6rem" }}>
        {!locked && !editing ? <button type="button" onClick={() => setEditing("new")} style={pill(false)}>Add</button> : null}
        <input type="search" placeholder="Find (a name, a place, a word)" value={find} onChange={(event) => { const value = event.target.value; setFind(value); setShown(CHRONICLE_PAGE); }} style={field} />
      </div>
      {editing ? (
        <RecordForm key={editing === "new" ? "new" : editing.id} collection="chronicle" initial={editing === "new" ? null : editing} busy={busy} onCancel={() => setEditing(null)}
          onSave={async (values) => { if (await write((h) => withRecord(h, "chronicle", values))) setEditing(null); }} />
      ) : null}
      {records.length === 0 && <div style={{ ...soft, marginBottom: "0.5rem" }}>Nothing recorded yet.</div>}
      {records.length > 0 && matching.length === 0 && <div style={{ ...soft, marginBottom: "0.5rem" }}>Nothing matches.</div>}
      {page.map((record) => {
        const who = chronicleWho(record.text);
        const body = who ? record.text.slice(record.text.indexOf(":") + 1).trim() : record.text;
        const isOpen = open.has(record.id);
        return (
          <div key={record.id} style={card}>
            <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem" }}>
              <span data-no-translate style={{ flex: 1, fontSize: "0.85rem", fontWeight: 700 }}>{record.date || "undated"}{who ? ` · ${who}` : ""}</span>
              {!locked && (sure === record.id ? (
                <><span style={soft}>Remove it?</span><button type="button" style={action("danger")} onClick={() => { setSure(""); write((h) => withoutRecord(h, "chronicle", record.id)); }}>Remove</button><button type="button" style={action()} onClick={() => setSure("")}>Keep it</button></>
              ) : (
                <><button type="button" style={action()} onClick={() => setEditing(record)}>Edit</button><button type="button" style={action("danger")} onClick={() => setSure(record.id)}>Remove</button></>
              ))}
            </div>
            <button type="button" onClick={() => flip(record.id)} title={isOpen ? "Show less" : "Show all"}
              style={{ background: "transparent", border: "none", color: "inherit", cursor: "pointer", fontFamily: "inherit", marginTop: "0.2rem", padding: 0, textAlign: "left", width: "100%" }}>
              <div data-no-translate style={{ ...soft, ...(isOpen ? {} : clamp) }}>{body}</div>
            </button>
          </div>
        );
      })}
      {matching.length > shown ? (
        <button type="button" onClick={() => setShown((current) => current + CHRONICLE_PAGE)} style={{ ...pill(false), marginTop: "0.2rem" }}>
          <span>Show more</span> <span data-no-translate>({matching.length - shown})</span>
        </button>
      ) : null}
    </>
  );
};

// Who he is with and talking to, to be seen at a glance: each name opens her page in the Inner Circle, the one place
// she is changed ("is there any point having multiple places for this?", HazePURPLEx, 2026-12-16).
const PeopleOf = ({ collection, records, household, onOpen, empty }) => {
  const [shown, setShown] = useState(LIST_PAGE);
  if (!records.length) return <div style={{ ...soft, marginBottom: "0.5rem" }}>{empty}</div>;
  const line = (record) => (record.stage ? [record.stage === "dating" ? "dating" : "", LINE_OF[collection](record, household)].filter(Boolean).join(" · ") : LINE_OF[collection](record, household));
  return (
    <>
      {records.slice(0, shown).map((record) => (
        <button key={record.id || record.name} type="button" title="Open her page" onClick={() => onOpen(record.name)} style={{ ...card, color: "white", cursor: "pointer", display: "block", fontFamily: "inherit", textAlign: "left", width: "100%" }}>
          <span data-no-translate style={{ fontSize: "0.85rem", fontWeight: 700 }}>{record.name}</span>
          {line(record) ? <span data-no-translate style={{ ...soft, ...twoLines, marginTop: "0.15rem" }}>{line(record)}</span> : null}
        </button>
      ))}
      {records.length > shown ? <button type="button" onClick={() => setShown((current) => current + LIST_PAGE)} style={{ ...pill(false), marginTop: "0.2rem" }}><span>Show more</span> <span data-no-translate>({records.length - shown})</span></button> : null}
    </>
  );
};
// A black card given by hand, to anyone on his cards or contacts who holds none.
const GiveCard = ({ household, circle, busy, write }) => {
  const [name, setName] = useState("");
  const held = new Set(blackCardHolders(household).map((holder) => fold(holder.name)));
  const names = [...new Set([...circle.people.filter((person) => person.status !== "dead").map((person) => person.name), ...household.contacts.map((contact) => contact.name)])].filter((other) => !held.has(fold(other))).sort((a, b) => a.localeCompare(b));
  if (!names.length) return null;
  const give = async () => {
    const contact = household.contacts.find((entry) => fold(entry.name) === fold(name));
    if (await write((h) => withRecord(h, "contacts", { ...(contact || { name }), card: true }))) setName("");
  };
  return (
    <div style={{ display: "flex", gap: "0.4rem", marginBottom: "0.5rem" }}>
      <select aria-label="Who to give a black card" value={name} onChange={(event) => setName(event.target.value)} style={field}>
        <option value="">Give a black card to…</option>
        {names.map((other) => <option key={other} value={other} data-no-translate>{other}</option>)}
      </select>
      <button type="button" disabled={busy || !name} onClick={give} style={{ ...pill(true), opacity: name ? 1 : 0.5 }}>Give</button>
    </div>
  );
};

// Fork: the black card as the power it is: every holder at a glance, each a click from her profile and a click from
// having it taken back (it turns to ash; she stays on the contacts).
const BlackCards = ({ household, locked, write, onOpen }) => {
  const holders = blackCardHolders(household);
  const [sure, setSure] = useState("");
  if (!holders.length) return <div style={{ ...soft, marginBottom: "0.5rem" }}>Nobody holds one yet.</div>;
  return (
    <div style={{ ...card, display: "grid", gap: "0.3rem" }}>
      <div style={soft}><span>Cards given:</span> <span data-no-translate>{holders.length}</span></div>
      {holders.map((holder) => (
        <div key={holder.id} style={{ alignItems: "baseline", display: "flex", gap: "0.5rem" }}>
          <button type="button" data-no-translate title="Open her profile" onClick={() => onOpen(holder.name)} style={{ ...nameLink, flex: 1, fontSize: "0.8rem" }}>{holder.name}</button>
          {!locked && (sure === holder.id ? (
            <><span style={soft}>Take it back?</span>
              <button type="button" style={action("danger")} onClick={() => { setSure(""); write((h) => withRecord(h, "contacts", { ...holder, card: false })); }}>Take it back</button>
              <button type="button" style={action()} onClick={() => setSure("")}>Keep it</button></>
          ) : <button type="button" style={action("danger")} onClick={() => setSure(holder.id)}>Take it back</button>)}
        </div>
      ))}
    </div>
  );
};

const listNames = (names) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0] || "");
const GroupNights = ({ household, onOpen }) => {
  const rows = groupNights(household);
  if (!rows.length) return null;
  return (
    <div style={{ marginTop: "0.8rem" }}>
      <div style={{ fontSize: "0.8rem", fontWeight: 700, marginBottom: "0.3rem" }}>Group nights</div>
      {rows.map((row) => (
        <div key={`${row.date}${row.names.join()}`} style={{ ...soft, display: "flex", gap: "0.5rem", marginBottom: "0.2rem" }}>
          <span data-no-translate style={{ color: "rgba(255,255,255,0.4)", minWidth: "4.8rem" }}>{row.date || "undated"}</span>
          <span style={{ flex: 1 }}>
            <span>With</span>{" "}
            {row.names.map((name, index) => (
              <span key={name} data-no-translate>
                {index ? (index === row.names.length - 1 ? " and " : ", ") : ""}
                {onOpen ? <button type="button" title="Open her profile" onClick={() => onOpen(name)} style={{ ...nameLink, fontSize: "0.75rem" }}>{name}</button> : name}
              </span>
            ))}
            {row.where ? <span data-no-translate>{` · ${row.where}`}</span> : null}
          </span>
        </div>
      ))}
    </div>
  );
};

// A number of the log typed as a draft, written when the field is left or Enter is pressed: every keystroke had written
// the world, and a field cleared on the way to a new number took the woman's row off the log (review, 2026-12-10). An
// empty field writes nothing and goes back to the number.
const LogNumber = ({ label, value, onCommit }) => {
  const [draft, setDraft] = useState(null);
  const commit = () => {
    const said = draft;
    setDraft(null);
    if (said === null || String(said).trim() === "") return;
    const next = Math.max(0, Math.trunc(Number(said)) || 0);
    if (next !== value) onCommit(next);
  };
  return (
    <input aria-label={label} type="number" min={0} value={draft ?? value} onChange={(event) => { const typed = event.target.value; setDraft(typed); }}
      onBlur={commit} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); commit(); } if (event.key === "Escape") setDraft(null); }}
      style={{ ...field, width: "4rem" }} />
  );
};

const LogTable = ({ household, locked, write, today, onOpen = null }) => {
  const [column, setColumn] = useState("");
  const [night, setNight] = useState(null);
  const total = totalTimes(household);
  // His stage as the game counts it (runtime/household.js stageOf): by nights or by times, as the tiers say.
  const stage = stageOf(household);
  const { columns, rows } = household.log;
  const cell = { borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "0.3rem 0.4rem", textAlign: "left" };
  return (
    <>
      <div style={{ fontSize: "0.85rem", fontWeight: 700, margin: "0.2rem 0 0.5rem" }}>
        <span>Times</span> <span data-no-translate>{total}{stage.by === "nights" ? ` · ${stage.count} nights` : stage.by === "scenes" ? ` · ${stage.count} played scenes` : ""}{stage.tier ? ` (${stage.tier})` : ""}</span>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse", fontSize: "0.75rem", width: "100%" }}>
          <thead>
            <tr>
              <th style={cell}>Name</th>
              <th style={cell}>Times</th>
              {columns.map((name) => <th key={name} style={cell} data-no-translate>{name}</th>)}
              <th style={cell}>Last night</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.name}>
                <td style={cell} data-no-translate>{onOpen ? <button type="button" title="Open her profile" onClick={() => onOpen(row.name)} style={{ ...nameLink, fontSize: "0.75rem", fontWeight: 600 }}>{row.name}</button> : row.name}</td>
                <td style={cell}>
                  {locked ? row.times : <LogNumber label="Times" value={row.times} onCommit={(times) => write((h) => withLogRow(h, { ...row, times }))} />}
                </td>
                {columns.map((name) => (
                  <td key={name} style={cell}>
                    {locked ? (row.counts[name] || 0) : <LogNumber label={name} value={row.counts[name] || 0} onCommit={(count) => write((h) => withLogRow(h, { ...row, counts: { ...row.counts, [name]: count } }))} />}
                  </td>
                ))}
                <td style={cell} data-no-translate>{row.lastNight || ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && <div style={{ ...soft, margin: "0.5rem 0" }}>No nights logged yet. The Advisor's night reports are filed here as they are written.</div>}
      <GroupNights household={household} onOpen={onOpen} />
      {!locked && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.6rem" }}>
          {night ? (
            <form onSubmit={(event) => { event.preventDefault(); if (night.name.trim()) { write((h) => applyOps(h, [{ kind: "night", op: "add", fields: { name: night.name.trim(), date: night.date, __byHand: true } }], { date: night.date }).household); setNight(null); } }} style={{ display: "flex", gap: "0.4rem" }}>
              <input aria-label="Name" placeholder="Name" value={night.name} onChange={(event) => setNight({ ...night, name: event.target.value })} style={{ ...field, width: "10rem" }} />
              <DateInput aria-label="Date" value={night.date} onChange={(date) => setNight({ ...night, date })} style={{ ...field, width: "9rem" }} />
              <button type="submit" style={pill(true)}>Log it</button>
              <button type="button" onClick={() => setNight(null)} style={pill(false)}>Cancel</button>
            </form>
          ) : <button type="button" onClick={() => setNight({ name: "", date: today })} style={pill(false)}>Log a night</button>}
          <form onSubmit={(event) => { event.preventDefault(); if (column.trim()) { write((h) => withLogColumns(h, [...h.log.columns, column.trim()])); setColumn(""); } }} style={{ display: "flex", gap: "0.4rem" }}>
            <input aria-label="New column" placeholder="New column" value={column} onChange={(event) => setColumn(event.target.value)} style={{ ...field, width: "9rem" }} />
            <button type="submit" style={pill(false)}>Add column</button>
          </form>
        </div>
      )}
    </>
  );
};

// A line the records write of him ("Nights with him", "she holds his black card"), as the player reads it ("Nights with
// you", "your black card"), but a partner who "believes it his" still believes it his: "the wording neutral … instead of he" (HazePURPLEx, 2026-12-10).
export const toYou = (line) => String(line ?? "").replace(/(?<!\bit )\b(H|h)is\b/g, (_, h) => (h === "H" ? "Your" : "your")).replace(/\b(H|h)im\b/g, (_, h) => (h === "H" ? "You" : "you"));

// One woman, from every record (runtime/household.js personOf): what the records hold of her, as her own chat is shown
// it, her profile to edit, and her records to open in their tabs.
const selectCommands = (world) => world?.quickCommands ?? null;
// Her time with him and her own words in bed, on her card ("Her intimate record", HazePURPLEx, 2026-12-11): what the
// log counts of her, and her profile's likes and what she won't do, the two her scenes and her own chat keep to.
const figure = { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", minWidth: 0, padding: "0.45rem 0.55rem" };
const figureLabel = { ...soft, fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" };
const Together = ({ together, profile }) => (
  <>
    {together && (
      <>
        <div style={{ ...figureLabel, margin: "0.2rem 0 0.35rem" }}>Together</div>
        <div style={{ display: "grid", gap: "0.35rem", gridTemplateColumns: "repeat(auto-fit, minmax(6.5rem, 1fr))", marginBottom: "0.45rem" }}>
          <div style={figure}><div style={figureLabel}>Nights</div><div data-no-translate style={{ color: "#fb7185", fontSize: "1.1rem", fontWeight: 800 }}>{together.nights}</div></div>
          <div style={figure}><div style={figureLabel}>First night</div><div data-no-translate style={{ fontSize: "0.8rem", fontWeight: 700, marginTop: "0.2rem" }}>{together.first || "—"}</div></div>
          <div style={figure}><div style={figureLabel}>Last night</div><div data-no-translate style={{ fontSize: "0.8rem", fontWeight: 700, marginTop: "0.2rem" }}>{together.last || "—"}</div></div>
          <div style={figure}><div style={figureLabel}>Regular</div><div data-no-translate style={{ fontSize: "0.8rem", fontWeight: 700, marginTop: "0.2rem" }}>{together.regular || "—"}</div></div>
        </div>
        {together.acts.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem", marginBottom: "0.5rem" }}>
            {together.acts.map((act) => <span key={act.name} data-no-translate style={{ ...pill(false), cursor: "default" }}>{act.name} <strong style={{ color: "#7dd3fc" }}>{act.count}</strong></span>)}
          </div>
        )}
      </>
    )}
    {(profile?.likes || profile?.limits) && (
      <div style={{ display: "grid", gap: "0.35rem", gridTemplateColumns: "repeat(auto-fit, minmax(11rem, 1fr))", marginBottom: "0.5rem" }}>
        <div style={{ ...figure, borderColor: "rgba(34,197,94,0.35)" }}><div style={{ ...figureLabel, color: "#86efac" }}>What she likes</div><div data-no-translate style={{ ...soft, color: "rgba(255,255,255,0.8)", marginTop: "0.2rem" }}>{profile.likes || "—"}</div></div>
        <div style={{ ...figure, borderColor: "rgba(251,113,133,0.4)" }}><div style={{ ...figureLabel, color: "#fda4af" }}>What she won't do</div><div data-no-translate style={{ ...soft, color: "rgba(255,255,255,0.8)", marginTop: "0.2rem" }}>{profile.limits || "—"}</div></div>
      </div>
    )}
    {together?.recent.length > 0 && (
      <div style={{ ...soft, marginBottom: "0.5rem" }}>
        <span>Latest nights:</span> <span data-no-translate>{together.recent.map((night) => `${night.date || "undated"}${night.with.length ? ` (with ${listNames(night.with)})` : ""}`).join(", ")}</span>
      </div>
    )}
  </>
);

const ProfileView = ({ household, name, locked, busy, write, onBack, onTab }) => {
  const [editing, setEditing] = useState(false);
  const storedCommands = useRuntimeState("world", selectCommands);
  const commands = normalizeQuickCommands(storedCommands).person;
  const texting = useRuntimeState("world", usesPhoneForChats);
  const person = personOf(household, name);
  // Written for her own chat, of him; shown to the player, of "you".
  const lines = personLines(household, person).map(toYou);
  // Her time with him, counted from the log (runtime/household.js togetherWith).
  const together = togetherWith(household, name);
  const where = [["circle", "Inner Circle page"], (person.bride || person.girlfriend || person.contact) && ["roster", "Roster"], person.cults?.length && ["cults", "Cults"], (person.lover || person.log) && ["lovers", "Lovers & Log"], (person.pregnancies.length || person.children.length) && ["bloodline", "Bloodline"], person.chronicle.length && ["chronicle", "Chronicle"]].filter(Boolean);
  return (
    <>
      <div style={{ alignItems: "center", display: "flex", gap: "0.5rem", margin: "0.2rem 0 0.6rem" }}>
        <button type="button" onClick={onBack} style={pill(false)}>Back</button>
        <span data-no-translate style={{ flex: 1, fontSize: "1rem", fontWeight: 700 }}>{name}</span>
        {!locked && !editing && <button type="button" onClick={() => setEditing(true)} style={pill(false)}>Edit nickname and band</button>}
      </div>
      {editing ? (
        <RecordForm collection="profiles" initial={person.profile || { name }} busy={busy} onCancel={() => setEditing(false)}
          onSave={async (values) => {
            // A band or attraction he set himself is his: the Advisor never changes it (runtime/household.js).
            const mine = {
              ...(String(values.band ?? "") !== String(person.profile?.band ?? "") ? { bandBy: "you" } : {}),
              ...(String(values.attraction ?? "") !== String(person.profile?.attraction ?? "") ? { attractionBy: "you" } : {}),
            };
            if (await write((h) => withRecord(h, "profiles", { ...values, ...mine, name: person.profile?.name || name }))) setEditing(false);
          }} />
      ) : null}
      <div style={card}>
        {lines.length ? lines.map((line) => <div key={line} data-no-translate style={{ ...soft, color: "rgba(255,255,255,0.8)", marginBottom: "0.2rem" }}>{line}</div>) : <div style={soft}>Nothing recorded about her yet.</div>}
      </div>
      {/* For the scene screen (runtime/scene.js sceneTonight): her band and how attractive he finds her; never shown to her own chat. */}
      {person.profile?.band || person.profile?.attraction ? (
        <div data-no-translate style={{ ...soft, marginBottom: "0.5rem" }}>
          {[person.profile.band ? `Band: ${person.profile.band}` : "", person.profile.attraction ? `Attractiveness: ${person.profile.attraction}/10` : ""].filter(Boolean).join(" · ")}
        </div>
      ) : null}
      <Expecting mother={name} />
      <Together together={together} profile={person.profile} />
      {/* A scene with her on the scene screen (GameUI/scene.jsx), from the Advisor panel's picker. */}
      {!locked && keepsBedroom(household.bedroom) && (
        <button type="button" onClick={() => askForScene({ with: [name] })}
          style={{ ...pill(false), borderColor: "rgba(251,113,133,0.55)", color: "#fecdd3", marginBottom: "0.5rem" }}>Start a scene with her</button>
      )}
      {commands.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginBottom: "0.5rem" }}>
          {commands.map((command) => (texting && command.label === "Message"
            ? <button key={command.label} type="button" onClick={() => openTextsWith({ name })} style={pill(false)}>Text</button>
            : <button key={command.label} type="button" title={commandText(command, name)} onClick={() => askAdvisor(commandText(command, name))} style={pill(false)}>{command.label}</button>))}
        </div>
      )}
      {where.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
          {where.map(([key, label]) => <button key={key} type="button" onClick={() => (key === "circle" ? openPersonPage(name) : onTab(key))} style={pill(false)}>{label}</button>)}
        </div>
      )}
      <div style={{ ...soft, marginTop: "0.6rem" }}>This is what her own chat is shown of her life with you. She never sees anyone else's.</div>
    </>
  );
};

const SETTINGS = [
  ["recordsKeeper", "Keeper of the roster, bloodline and chronicle"],
  ["logKeeper", "Keeper of the lovers and the log"],
  ["privateChannels", "Private channels, read by nobody else (comma-separated)"],
  ["bridesStat", "Stat that counts the Brides (its key)"],
  ["childrenStat", "Stat that counts the household's children (its key)"],
  ["pregnancyDays", "Days a pregnancy lasts when no due date is given"],
  ["reminderDays", "Days ahead the keeper reminds you"],
  ["tiers", "Tiers by times, e.g. Eager 0, Confident 11"],
  ["tiersBy", "What the tiers count: times, nights or scenes"],
];
const SettingsForm = ({ household, locked, busy, write }) => {
  const [values, setValues] = useState(() => ({ ...household.settings, privateChannels: household.settings.privateChannels.join(", ") }));
  return (
    <form
      onSubmit={(event) => { event.preventDefault(); write((h) => withHouseholdSettings(h, { ...values, privateChannels: String(values.privateChannels).split(",").map((name) => name.trim()).filter(Boolean) })); }}
      style={{ display: "grid", gap: "0.5rem" }}
    >
      <label style={{ ...soft, alignItems: "center", display: "flex", gap: "0.4rem" }}>
        <input type="checkbox" disabled={locked} checked={values.keeperLetters !== "off"} onChange={(event) => { const on = event.target.checked; setValues((current) => ({ ...current, keeperLetters: on ? "on" : "off" })); }} />
        <span>The keeper writes to you after each time skip (births, what is coming up, who has gone quiet)</span>
      </label>
      {SETTINGS.map(([key, label]) => (
        <label key={key} style={{ ...soft, display: "grid", gap: "0.15rem" }}>
          <span>{label}</span>
          <input disabled={locked} value={values[key] ?? ""} onChange={(event) => setValues((current) => ({ ...current, [key]: event.target.value }))} style={field} />
        </label>
      ))}
      {!locked && <button type="submit" disabled={busy} style={{ ...pill(true), justifySelf: "end" }}>Save settings</button>}
    </form>
  );
};

const TABS = [["roster", "Roster"], ["personal", "Personal life"], ["home", "Home"], ["cults", "Cults"], ["bloodline", "Bloodline"], ["chronicle", "Chronicle"], ["lovers", "Lovers & Log"], ["affairs", "Affairs"], ["bedroom", "Bedroom"], ["changes", "Changes"], ["settings", "Settings"]];

const HouseholdPanel = ({ onClose }) => {
  const game = useRuntimeState("game", selectGame);
  const stored = useRuntimeState("world", selectHousehold);
  const household = useMemo(() => normalizeHousehold(stored), [stored]);
  const [tab, setTab] = useState("roster");
  const paths = useRuntimeState("world", selectLifePaths);
  const schedule = useRuntimeState("world", selectLifeSchedule);
  const character = useRuntimeState("world", selectLifeCharacter);
  const storedCircle = useRuntimeState("world", selectCircle);
  const circle = useMemo(() => normalizeCircle(storedCircle), [storedCircle]);
  // The woman whose private record is open, over the tabs.
  const [profile, setProfile] = useState("");
  useEffect(() => followPersonRequests("household", (request) => setProfile(request.name || "")), []);
  // Her page in the Inner Circle; her record here where she has no card (one he took off, or past the cards' limit).
  const openPage = (name) => { if (findPerson(circle, name, { loose: false })) openPersonPage(name); else setProfile(name); };
  const openTab = (key) => { setProfile(""); setTab(key); };
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const locked = inSharedGame();
  const soon = dueSoon(household, game.gameDate);

  // Every change is one write of the records, with the player's stats following them.
  const write = async (change, personal = null) => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning();
      await mutateWorldState((world) => {
        const before = normalizeHousehold(world?.household);
        if (personal) {
          const next = personal.home ? homeAction(world,personal.action,game.gameDate) : (personal.action.private ? privateAction : personalAction)(world, personal.id, personal.action, game.gameDate, game.country);
          return next === world ? world : withRecordChange(world, next, { source: "Personal life", date: game.gameDate, round: game.round, player: game.country });
        }
        const household = change(before);
        // A black card marked given (or taken back) here comes off (or goes back on) his sheet's card item too.
        const cards = withCardsHandedOut(world?.character, cardsHandedOut(before, household));
        // Entered in the history of changes as the player's own (runtime/recordChanges.js).
        return withRecordChange(world, withHouseholdStats({ ...world, household, ...(cards.taken ? { character: cards.character } : {}) }, game.country), { source: "You (Household)", date: game?.gameDate || "", round: Number(game?.round) || 0, player: game?.country || "" });
      });
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const heading = (label) => <div style={{ ...soft, fontWeight: 700, letterSpacing: "0.06em", margin: "0.6rem 0 0.4rem", textTransform: "uppercase" }}>{label}</div>;

  return (
    <div
      role="dialog"
      aria-label="Household"
      data-oh-household-panel=""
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
        maxHeight: "min(80vh, 780px)",
        position: "fixed",
        width: "min(640px, calc(100vw - 1rem))",
        zIndex: 9998,
      }}
    >
      <header style={{ alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", gap: "0.6rem", padding: "0.85rem 1.1rem" }}>
        <HouseholdDockIcon />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: "1.05rem", fontWeight: 700 }}>Household</div>
          <div style={soft}>Private records, kept by the game.</div>
        </div>
        <button type="button" aria-label="Close" onClick={onClose} style={{ ...action(), fontSize: "1rem" }}>✕</button>
      </header>
      <nav aria-label="Household records" style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", padding: "0.6rem 1.1rem 0" }}>
        {TABS.filter(([key]) => !locked || !["home","personal"].includes(key)).map(([key, label]) => <button key={key} type="button" aria-pressed={!profile && tab === key} onClick={() => openTab(key)} style={pill(!profile && tab === key)}>{label}</button>)}
      </nav>
      {/* Above the scrolling list, so a change refused far down it is still seen. */}
      {error && <div role="alert" style={{ background: "rgba(239,68,68,0.12)", borderBottom: "1px solid rgba(239,68,68,0.3)", color: "#fca5a5", fontSize: "0.75rem", padding: "0.45rem 1.1rem" }}>{error}</div>}
      <div style={{ overflowY: "auto", padding: "0.6rem 1.1rem 1.1rem" }}>
        {soon.length > 0 && tab !== "settings" && (
          <div style={{ ...card, borderColor: "rgba(251,191,36,0.35)" }}>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, marginBottom: "0.2rem" }}>Due soon</div>
            {soon.map((item) => <div key={`${item.date}${item.text}`} data-no-translate style={soft}>{item.date ? `${item.date}: ` : ""}{item.text}</div>)}
          </div>
        )}
        {locked ? <div style={{ ...soft, marginBottom: "0.5rem" }}>In a shared game the host keeps the household.</div> : null}
        {profile ? <ProfileView key={profile} household={household} name={profile} locked={locked} busy={busy} write={write} onBack={() => setProfile("")} onTab={openTab} /> : null}
        {!profile && tab === "roster" && (<>
          <div style={{ ...soft, marginBottom: "0.4rem" }}>Who's who lives in your Inner Circle now. Click a name for her page, where you change what she is to you and everything else about her.</div>
          {heading("Brides")}
          <PeopleOf collection="brides" records={household.brides} household={household} onOpen={openPage} empty="Nobody on the roster yet." />
          {heading("Girlfriends")}
          <PeopleOf collection="girlfriends" records={household.girlfriends} household={household} onOpen={openPage} empty="No girlfriends." />
          {heading("Talking to")}
          <PeopleOf collection="contacts" records={talkingTo(household, circle)} household={household} onOpen={openPage} empty="Nobody yet." />
          {heading("Black cards")}
          <div style={{ ...soft, marginBottom: "0.4rem" }}>Everyone holding your black card. Give one by telling the Advisor, or here.</div>
          {!locked && <GiveCard household={household} circle={circle} busy={busy} write={write} />}
          <BlackCards household={household} locked={locked || busy} write={write} onOpen={setProfile} />
        </>)}
        {!profile && tab === "cults" && <CultsTab household={household} locked={locked} busy={busy} write={write} onOpen={setProfile} player={game?.country || ""} />}
        {!profile && tab === "bloodline" && (<>
          <Expecting />
          {heading("Pregnant")}
          <RecordList collection="pregnancies" onOpen={setProfile} records={household.pregnancies} household={household} locked={locked} busy={busy} write={write} empty="No pregnancies." />
          {heading("Children")}
          <RecordList collection="children" records={household.children} locked={locked} busy={busy} write={write} empty="No children yet." />
        </>)}
        {!profile && tab === "chronicle" && (<>{heading("Chronicle")}<ChronicleList records={[...household.chronicle].reverse()} locked={locked} busy={busy} write={write} /></>)}
        {!profile && tab === "affairs" && <AffairsTab household={household} date={game.gameDate} locked={locked} busy={busy} write={write} />}
        {!profile && tab === "lovers" && (<>
          {heading("Lovers")}
          <RecordList collection="lovers" onOpen={setProfile} records={household.lovers} household={household} locked={locked} busy={busy} write={write} empty="No lovers yet." />
          {heading("Log")}
          <LogTable household={household} locked={locked || busy} write={write} today={game.gameDate} onOpen={setProfile} />
          {heading("Standing arrangements")}
          <div style={{ ...soft, marginBottom: "0.4rem" }}>Each time skip logs the nights these cover in the Log, once per woman per day.</div>
          <RecordList collection="arrangements" records={household.arrangements} household={household} locked={locked} busy={busy} write={write} empty="No arrangements. Add one here, or tell Scarlet or the Advisor." />
        </>)}
        {!profile && tab === "bedroom" && <BedroomTab household={household} circle={storedCircle} date={game.gameDate} locked={locked} busy={busy} write={write} />}
        {!profile && !locked && tab === "home" && <HomeLife {...{ household, schedule, character, circle, busy }} styles={{ field, card, pill }} send={action => write(null,{home:true,action})} />}
        {!profile && !locked && tab === "personal" && <PersonalLife world={{ character, household, circle, paths }} circle={circle} household={household} date={game.gameDate} busy={busy} styles={{ field, card, pill }} act={(id,action) => write(null,{id,action})} />}
        {!profile && tab === "changes" && <RecordChangesList sections={["household"]} />}
        {!profile && tab === "settings" && <SettingsForm household={household} locked={locked} busy={busy} write={write} />}
      </div>
    </div>
  );
};

// The dock's launcher, and the panel it opens.
export const Household = ({ hovered, setHovered, isOpen, onToggle }) => (
  <>
    {isOpen && <HouseholdPanel onClose={onToggle} />}
    <button
      type="button"
      title="Household"
      aria-label="Household"
      aria-pressed={isOpen}
      data-oh-dock-launcher="household"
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
      <HouseholdDockIcon />
    </button>
  </>
);
