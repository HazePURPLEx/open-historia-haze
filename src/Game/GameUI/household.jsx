/*! Open Historia — the household's lists and forms © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The player's household records (runtime/household.js), each to read and to change by hand: the pregnancies and children, the chronicle,
// the lovers with the log of nights and the standing arrangements that fill it, his black cards and the records' own settings (who keeps
// them, which channels are private, the stats they keep in step). The People screen (people/PeopleScreen.jsx) puts each where it belongs:
// till 2026-12-24 they were a panel of their own. The keepers' channels and the Advisor change the same records as they talk; nothing here
// is written while a turn is being worked out, nor in a shared game.

import React, { useMemo, useState } from "react";
import { DateInput } from "./dateInput.jsx";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import {
  PREGNANCY_KINDS, applyOps, arrangementActs, blackCardHolders, arrangementCounts, arrangementPeople, knownWomen, allRanks, stageOf, totalTimes,
  withHouseholdSettings, withLogColumns, withLogRow, withRecord, withoutRecord,
  groupNights, nightsCount,
} from "../../runtime/household.js";
import { action, card, faint, field, nameLink, pill, soft } from "./window/kit.js";

const day = (date) => (date ? formatGameDateReadable(date, "D MMM YYYY") || date : "—");

// What each record holds, as the panel edits it.
const FIELDS = {
  // (Brides, girlfriends and contacts are changed on their page in the Inner Circle: circleForm.jsx.)
  pregnancies: [["mother", "Mother"], ["kind", "Kind", "kind"], ["conceived", "Conceived", "date"], ["due", "Due", "date"], ["raisedBy", "Raised by"], ["notes", "Notes"]],
  children: [["name", "Name"], ["born", "Born", "date"], ["mother", "Mother"], ["father", "Father, where it isn't you"], ["adopted", "Adopted", "check"], ["job", "Work"], ["died", "Died", "date"], ["secret", "Secret", "check"], ["raisedBy", "Raised by"], ["suspicion", "Suspicion (0 to 100)", "number"], ["notes", "Notes"]],
  family: [["name", "Name"], ["born", "Born", "date"], ["parents", "Parents (their names, with a comma between)"], ["adopted", "Adopted", "check"], ["job", "Work"], ["died", "Died", "date"], ["notes", "Notes"]],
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
  family: (r) => r.name || "(unnamed)",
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
  brides: (r, h) => [r.died && "died", r.age, r.job, rankIn(h, r.name), r.since && `since ${day(r.since)}`].filter(Boolean).join(" · "),
  girlfriends: (r, h) => [r.died && "died", r.secret ? `SECRET from ${r.deceiving || "everyone"}` : "", r.secret && r.suspicion ? `suspicion ${r.suspicion}` : "", r.foundOut ? `found out${r.foundBy ? ` by ${r.foundBy}` : ""} ${day(r.foundOut)}` : "", r.age, r.job, rankIn(h, r.name), r.since && `since ${day(r.since)}`].filter(Boolean).join(" · "),
  pregnancies: (r) => [r.kind, r.due && `due ${day(r.due)}`, r.raisedBy && `raised by ${r.raisedBy}`].filter(Boolean).join(" · "),
  family: (r) => [`parents ${r.parents.join(" and ")}`, r.adopted && "adopted", r.born && `born ${day(r.born)}`, r.died && `died ${day(r.died)}`, r.job].filter(Boolean).join(" · "),
  children: (r) => [r.mother && `mother ${r.mother}`, r.father && `father ${r.father}`, r.adopted && "adopted", r.born && `born ${day(r.born)}`, r.died && `died ${day(r.died)}`, r.job, r.secret ? `secret${r.raisedBy ? `, raised by ${r.raisedBy}` : ""}` : "household", r.secret && r.suspicion ? `suspicion ${r.suspicion}` : ""].filter(Boolean).join(" · "),
  chronicle: (r) => r.text,
  lovers: (r, h) => [r.died && "died", r.bride ? "Bride" : "", rankIn(h, r.name), r.cheatingOn ? `taken: ${r.cheatingOn}` : "single", r.firstNight && `first night ${day(r.firstNight)}`].filter(Boolean).join(" · "),
  order: (r, h) => [r.rank, r.bloomed && `since ${day(r.bloomed)}`, h?.brides?.some((bride) => bride.name.toLowerCase() === r.name.toLowerCase()) ? "Bride" : ""].filter(Boolean).join(" · "),
  contacts: (r) => [r.met && `met ${r.met}`, r.number ? "has your number" : "", r.card ? "has your black card" : "", r.status, r.lastSpoke && `last spoke ${day(r.lastSpoke)}`].filter(Boolean).join(" · "),
  profiles: (r) => [r.age, r.job, r.personality].filter(Boolean).join(" · "),
  arrangements: (r, h) => [r.every, r.what, Object.entries(arrangementCounts(r.acts)).map(([label, value]) => `+${value} ${label}`).join(", ") || (r.acts && !r.what ? r.acts : ""), r.active ? "" : "paused", r.from && `from ${day(r.from)}`, r.until && `until ${day(r.until)}`, (() => { const people = arrangementPeople(h, r); return people.length > 1 || (people[0] && people[0] !== r.with) ? `${people.length} ${people.length === 1 ? "woman" : "women"}` : ""; })()].filter(Boolean).join(" · "),
};

// Dates a new record usually starts on the game's own day.
const FILL_DATES = new Set(["since", "date", "firstNight", "bloomed", "lastSpoke", "from"]);

// `without`: boxes left out, such as the band on the page of somebody under 18.
export const RecordForm = ({ collection, initial, busy, onSave, onCancel, ranks = [], without = [] }) => {
  const [values, setValues] = useState(() => ({ ...(collection === "arrangements" && !initial ? { active: true } : {}), ...(collection === "order" && !initial ? { rank: ranks[0] || "" } : {}), ...(initial || {}) }));
  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const first = FIELDS[collection][0][0];
  const ready = String(values[first] ?? "").trim().length > 0 && !busy;
  return (
    <form
      onSubmit={(event) => { event.preventDefault(); if (ready) onSave(values); }}
      style={{ ...card, display: "grid", gap: "0.4rem", gridTemplateColumns: "repeat(auto-fill, minmax(9.5rem, 1fr))" }}
    >
      {FIELDS[collection].filter(([key]) => !without.includes(key)).map(([key, label, type]) => (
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
// `adding` false: a list of some of them, on somebody's own page.
export const RecordList = ({ collection, records, locked, busy, write, empty, household = null, onOpen = null, adding = true }) => {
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
      ) : !locked && adding ? (
        <button type="button" onClick={() => setEditing("new")} style={{ ...pill(false), marginBottom: "0.6rem" }}>Add</button>
      ) : null}
      {records.length >= LIST_FIND_FROM ? (
        <input type="search" placeholder="Find (a name, a place, a word)" value={find} onChange={(event) => { const value = event.target.value; setFind(value); setShown(LIST_PAGE); }} style={{ ...field, marginBottom: "0.6rem" }} />
      ) : null}
      {records.length === 0 && empty && <div style={{ ...soft, marginBottom: "0.5rem" }}>{empty}</div>}
      {records.length > 0 && matching.length === 0 && <div style={{ ...soft, marginBottom: "0.5rem" }}>Nothing matches.</div>}
      {page.map((record) => (
        <div key={record.id} style={card}>
          <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem" }}>
            {onOpen && PERSON_OF[collection]?.(record) ? (
              <button type="button" data-no-translate title="Open her profile" onClick={() => onOpen(PERSON_OF[collection](record))} style={{ ...nameLink, flex: 1 }}>{TITLE_OF[collection](record)}</button>
            ) : <span data-no-translate style={{ flex: 1, fontSize: "1rem", fontWeight: 700 }}>{TITLE_OF[collection](record)}</span>}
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
export const ChronicleList = ({ records, locked, busy, write }) => {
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
              <span data-no-translate style={{ flex: 1, fontSize: "1rem", fontWeight: 700 }}>{record.date ? day(record.date) : "undated"}{who ? ` · ${who}` : ""}</span>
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
          <span data-no-translate style={{ fontSize: "1rem", fontWeight: 700 }}>{record.name}</span>
          {line(record) ? <span data-no-translate style={{ ...soft, ...twoLines, marginTop: "0.15rem" }}>{line(record)}</span> : null}
        </button>
      ))}
      {records.length > shown ? <button type="button" onClick={() => setShown((current) => current + LIST_PAGE)} style={{ ...pill(false), marginTop: "0.2rem" }}><span>Show more</span> <span data-no-translate>({records.length - shown})</span></button> : null}
    </>
  );
};
// A black card given by hand, to anyone on his cards or contacts who holds none. (`under`: nobody under 18 is offered it: sceneGate.js.)
export const GiveCard = ({ household, circle, under = () => false, busy, write }) => {
  const [name, setName] = useState("");
  const held = new Set(blackCardHolders(household).map((holder) => fold(holder.name)));
  const names = [...new Set([...circle.people.filter((person) => person.status !== "dead").map((person) => person.name), ...household.contacts.map((contact) => contact.name)])].filter((other) => !held.has(fold(other)) && !under(other)).sort((a, b) => a.localeCompare(b));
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
export const BlackCards = ({ household, locked, write, onOpen }) => {
  const holders = blackCardHolders(household);
  const [sure, setSure] = useState("");
  if (!holders.length) return <div style={{ ...soft, marginBottom: "0.5rem" }}>Nobody holds one yet.</div>;
  return (
    <div style={{ ...card, display: "grid", gap: "0.3rem" }}>
      <div style={soft}><span>Cards given:</span> <span data-no-translate>{holders.length}</span></div>
      {holders.map((holder) => (
        <div key={holder.id} style={{ alignItems: "baseline", display: "flex", gap: "0.5rem" }}>
          <button type="button" data-no-translate title="Open her profile" onClick={() => onOpen(holder.name)} style={{ ...nameLink, flex: 1, fontSize: "0.95rem" }}>{holder.name}</button>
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
      <div style={{ fontSize: "0.95rem", fontWeight: 700, marginBottom: "0.3rem" }}>Group nights</div>
      {rows.map((row, at) => (
        <div key={`${at}${row.date}${row.names.join()}`} style={{ ...soft, display: "flex", gap: "0.5rem", marginBottom: "0.2rem" }}>
          <span data-no-translate style={{ color: "rgba(244,241,234,0.6)", minWidth: "4.8rem" }}>{row.date ? day(row.date) : "undated"}</span>
          <span style={{ flex: 1 }}>
            <span>With</span>{" "}
            {row.names.map((name, index) => (
              <span key={name} data-no-translate>
                {index ? (index === row.names.length - 1 ? " and " : ", ") : ""}
                {onOpen ? <button type="button" title="Open her profile" onClick={() => onOpen(name)} style={{ ...nameLink, fontSize: "0.88rem" }}>{name}</button> : name}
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

export const LogTable = ({ household, locked, write, today, onOpen = null }) => {
  const [column, setColumn] = useState("");
  const [night, setNight] = useState(null);
  const total = totalTimes(household);
  // His stage as the game counts it (runtime/household.js stageOf): by nights or by times, as the tiers say.
  const stage = stageOf(household);
  const { columns, rows } = household.log;
  const cell = { borderBottom: "1px solid rgba(244,241,234,0.08)", padding: "0.3rem 0.4rem", textAlign: "left" };
  return (
    <>
      <div style={{ fontSize: "1rem", fontWeight: 700, margin: "0.2rem 0 0.5rem" }}>
        <span>Nights</span> <span data-no-translate>{nightsCount(household)}</span> · <span>Times, with each of them</span> <span data-no-translate>{total}</span>{(stage.by === "scenes" || stage.tier) && <span data-no-translate>{`${stage.by === "scenes" ? ` · ${stage.count} played ${stage.count === 1 ? "scene" : "scenes"}` : ""}${stage.tier ? ` (${stage.tier})` : ""}`}</span>}
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse", fontSize: "0.88rem", width: "100%" }}>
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
                <td style={cell} data-no-translate>{onOpen ? <button type="button" title="Open her profile" onClick={() => onOpen(row.name)} style={{ ...nameLink, fontSize: "0.88rem", fontWeight: 600 }}>{row.name}</button> : row.name}</td>
                <td style={cell}>
                  {locked ? row.times : <LogNumber label="Times" value={row.times} onCommit={(times) => write((h) => withLogRow(h, { ...row, times }))} />}
                </td>
                {columns.map((name) => (
                  <td key={name} style={cell}>
                    {locked ? (row.counts[name] || 0) : <LogNumber label={name} value={row.counts[name] || 0} onCommit={(count) => write((h) => withLogRow(h, { ...row, counts: { ...row.counts, [name]: count } }))} />}
                  </td>
                ))}
                <td style={cell} data-no-translate>{row.lastNight ? day(row.lastNight) : ""}</td>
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
// ("he is dating them" is the game's own word for it: people.js cardRoleOf.)
export const toYou = (line) => String(line ?? "").replace(/\bhe is dating them\b/g, "you're dating").replace(/(?<!\bit )\b(H|h)is\b/g, (_, h) => (h === "H" ? "Your" : "your")).replace(/\b(H|h)im\b/g, (_, h) => (h === "H" ? "You" : "you"));

// Her time with him and her own words in bed, on her card ("Her intimate record", HazePURPLEx, 2026-12-11): what the
// log counts of her, and her profile's likes and what she won't do, the two her scenes and her own chat keep to.
const figure = { background: "rgba(244,241,234,0.04)", border: "1px solid rgba(244,241,234,0.08)", borderRadius: "10px", minWidth: 0, padding: "0.45rem 0.55rem" };
const figureLabel = { ...soft, fontSize: "0.78rem", fontWeight: 700, };
export const Together = ({ together, profile }) => (
  <>
    {together && (
      <>
        <div style={{ ...figureLabel, margin: "0.2rem 0 0.35rem" }}>Together</div>
        <div style={{ display: "grid", gap: "0.35rem", gridTemplateColumns: "repeat(auto-fit, minmax(6.5rem, 1fr))", marginBottom: "0.45rem" }}>
          <div style={figure}><div style={figureLabel}>Nights</div><div data-no-translate style={{ color: "#fb7185", fontSize: "1.1rem", fontWeight: 800 }}>{together.nights}</div></div>
          <div style={figure}><div style={figureLabel}>First night</div><div data-no-translate style={{ fontSize: "0.95rem", fontWeight: 700, marginTop: "0.2rem" }}>{day(together.first)}</div></div>
          <div style={figure}><div style={figureLabel}>Last night</div><div data-no-translate style={{ fontSize: "0.95rem", fontWeight: 700, marginTop: "0.2rem" }}>{day(together.last)}</div></div>
          <div style={figure}><div style={figureLabel}>Regular</div><div data-no-translate style={{ fontSize: "0.95rem", fontWeight: 700, marginTop: "0.2rem" }}>{together.regular || "—"}</div></div>
        </div>
        {together.acts.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem", marginBottom: "0.5rem" }}>
            {together.acts.map((act) => <span key={act.name} data-no-translate style={{ ...pill(false), cursor: "default", minHeight: 0 }}>{act.name} <strong style={{ color: "#7dd3fc" }}>{act.count}</strong></span>)}
          </div>
        )}
      </>
    )}
    {(profile?.likes || profile?.limits) && (
      <div style={{ display: "grid", gap: "0.35rem", gridTemplateColumns: "repeat(auto-fit, minmax(11rem, 1fr))", marginBottom: "0.5rem" }}>
        <div style={{ ...figure, borderColor: "rgba(34,197,94,0.35)" }}><div style={{ ...figureLabel, color: "#86efac" }}>What she likes</div><div data-no-translate style={{ ...soft, color: "#f4f1ea", marginTop: "0.2rem" }}>{profile.likes || "—"}</div></div>
        <div style={{ ...figure, borderColor: "rgba(251,113,133,0.4)" }}><div style={{ ...figureLabel, color: "#fda4af" }}>What she won't do</div><div data-no-translate style={{ ...soft, color: "#f4f1ea", marginTop: "0.2rem" }}>{profile.limits || "—"}</div></div>
      </div>
    )}
    {together?.recent.length > 0 && (
      <div style={{ ...soft, marginBottom: "0.5rem" }}>
        <span>Latest nights:</span> <span data-no-translate>{together.recent.map((night) => `${night.date ? day(night.date) : "undated"}${night.with.length ? ` (with ${listNames(night.with)})` : ""}`).join(", ")}</span>
      </div>
    )}
  </>
);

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
// `of`: "love" for what only his love life needs, "people" for the rest of them, all of them where neither is said.
const OF_LOVE = ["logKeeper", "bridesStat", "childrenStat", "pregnancyDays", "tiers", "tiersBy"];
export const SettingsForm = ({ household, locked, busy, write, of = "" }) => {
  const [values, setValues] = useState(() => ({ ...household.settings, privateChannels: household.settings.privateChannels.join(", ") }));
  return (
    <form
      onSubmit={(event) => { event.preventDefault(); write((h) => withHouseholdSettings(h, { ...values, privateChannels: String(values.privateChannels).split(",").map((name) => name.trim()).filter(Boolean) })); }}
      style={{ display: "grid", gap: "0.5rem" }}
    >
      {of !== "love" && <label style={{ ...soft, alignItems: "center", display: "flex", gap: "0.4rem" }}>
        <input type="checkbox" disabled={locked} checked={values.keeperLetters !== "off"} onChange={(event) => { const on = event.target.checked; setValues((current) => ({ ...current, keeperLetters: on ? "on" : "off" })); }} />
        <span>The keeper writes to you after each time skip (births, what is coming up, who has gone quiet)</span>
      </label>}
      {SETTINGS.filter(([key]) => !of || OF_LOVE.includes(key) === (of === "love")).map(([key, label]) => (
        <label key={key} style={{ ...soft, display: "grid", gap: "0.15rem" }}>
          <span>{label}</span>
          <input disabled={locked} value={values[key] ?? ""} onChange={(event) => setValues((current) => ({ ...current, [key]: event.target.value }))} style={field} />
        </label>
      ))}
      {!locked && <button type="submit" disabled={busy} style={{ ...pill(true), justifySelf: "end" }}>Save settings</button>}
    </form>
  );
};
