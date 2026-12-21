/*! Open Historia — the schedule, on the Character sheet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The player's schedule (runtime/schedule.js) as the Character sheet's Schedule tab: the coming week day by day as the
// game will run it, what the last time skip left clashing, his home, his places, appearances and work, his days away,
// and the diary the time skips keep of every day. His nights are the household's arrangements, shown in the week and
// changed in the Household panel. Every change here is entered in the history of changes as the player's own, with
// its Undo. Nothing is written while a turn is being worked out, nor in a shared game.

import { NativeReminders } from "./nativeEvents/NativeEventsHost.jsx";
import { monthSaid } from "../../runtime/tidyLife.js";
import React, { useEffect, useMemo, useState } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { diffGameDays } from "../../runtime/gameDates.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import {
  buildsOf, normalizeSchedule, progressKey, weekPlan, withAwayDay, withoutAwayDay, withoutScheduleEntry, withScheduleEntry, withScheduleFade, withScheduleHome,
} from "../../runtime/schedule.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { personStatRow } from "../../runtime/person.js";
import { RecordChangesList } from "./recordChanges.jsx";
import { StandingOrders } from "./standingOrders.jsx";

const selectSchedule = (world) => world?.schedule ?? null;
const selectHousehold = (world) => world?.household ?? null;
// His own stats (runtime/person.js), to name a stat a routine builds as his sheet does.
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
const heading = (label) => <div style={{ ...soft, fontWeight: 700, letterSpacing: "0.06em", margin: "0.7rem 0 0.4rem", textTransform: "uppercase" }}>{label}</div>;

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
// Counted from a known Monday, as runtime/schedule.js does: Date cannot read a BC year ("-0218-03-01") and gave none
// (review, 2026-12-10).
const weekdayOf = (date) => {
  const days = diffGameDays("2001-01-01", date);
  return days === null ? "" : WEEKDAYS[((days % 7) + 7) % 7];
};

// Each kind's form: [key, label, type].
const FIELDS = {
  place: [["what", "Place"], ["every", "When (weekends, Tuesday, daily…)"], ["near", "Also called (the city it is in…)"], ["from", "From", "date"], ["until", "Until", "date"], ["notes", "Notes"]],
  appearance: [["what", "Appearance"], ["where", "Where"], ["with", "With"], ["every", "When (Thursday, monthly…)"], ["from", "From", "date"], ["until", "Until", "date"], ["notes", "Notes"]],
  work: [["what", "Work"], ["where", "Where"], ["with", "With"], ["every", "When (Mon, Wed; weekdays…)"], ["builds", "What a month of it does (business +1, stress +2)"], ["from", "From", "date"], ["until", "Until", "date"], ["notes", "Notes"]],
  routine: [["what", "Routine"], ["where", "Where"], ["with", "With"], ["every", "When (Mon, Wed, Fri; daily…)"], ["builds", "What a month of it builds (fitness +2, stress -1)"], ["from", "From", "date"], ["until", "Until", "date"], ["notes", "Notes"]],
  away: [["date", "From", "date"], ["until", "Until (for more than a day)", "date"], ["where", "Where"], ["why", "Why"]],
};
const KINDS = [["place", "Places", "Where you are on the days each comes round (the most particular one wins). No place set: your home."], ["appearance", "Appearances", "Public events. An appearance with a place puts you there that day."], ["work", "Work", "Time with ministers, labs and the like."],
  ["routine", "Routines", "What you do regularly to get better: the gym, a course, practice. Say what a month of it builds, and each time skip moves those stats by itself, as far as you kept it. A day away is a day missed."]];

const Form = ({ kind, initial, busy, onSave, onCancel }) => {
  const [values, setValues] = useState(() => ({ ...(initial || {}) }));
  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const first = FIELDS[kind][0][0];
  const ready = String(values[first] ?? "").trim().length > 0 && !busy;
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (ready) onSave(values); }} style={{ ...card, display: "grid", gap: "0.4rem", gridTemplateColumns: "repeat(auto-fill, minmax(9.5rem, 1fr))" }}>
      {FIELDS[kind].map(([key, label, type]) => (
        <label key={key} style={{ ...soft, display: "grid", gap: "0.15rem", gridColumn: ["notes", "why", "builds"].includes(key) ? "1 / -1" : "auto" }}>
          <span>{label}</span>
          <input type={type === "date" ? "date" : "text"} value={values[key] ?? ""} onChange={(event) => set(key, event.target.value)} style={field} />
        </label>
      ))}
      <div style={{ display: "flex", gap: "0.5rem", gridColumn: "1 / -1", justifyContent: "flex-end" }}>
        <button type="button" onClick={onCancel} style={pill(false)}>Cancel</button>
        <button type="submit" disabled={!ready} style={{ ...pill(true), opacity: ready ? 1 : 0.5 }}>Save</button>
      </div>
    </form>
  );
};

const entryLine = (entry) => [entry.where, entry.with ? `with ${entry.with}` : "", entry.every, entry.near ? `also ${entry.near}` : "", entry.builds ? `builds ${entry.builds} a month` : "", entry.from ? `from ${entry.from}` : "", entry.until ? `until ${entry.until}` : "", entry.active ? "" : "paused"].filter(Boolean).join(" · ");
const KIND_WORD = { appearance: "Appearance", work: "Work", routine: "Routine", plan: "Planned" };

// What the routines are building (runtime/schedule.js settleRoutines): each stat's way to its next point, and what the
// last time skip's routines kept and moved.
const RoutinesSummary = ({ schedule, person }) => {
  const building = schedule.entries.filter((entry) => entry.active && entry.builds && buildsOf(entry.builds).length);
  if (!building.length && !schedule.gains.length) return null;
  // Each stat once, with what all its routines build together a month, named as his sheet names it.
  const net = new Map();
  for (const build of building.flatMap((entry) => buildsOf(entry.builds))) {
    const key = progressKey({ person }, build.stat);
    net.set(key, { stat: personStatRow(person, build.stat)?.label || build.stat, change: (net.get(key)?.change || 0) + build.change });
  }
  const stats = [...net.entries()];
  return (
    <>
      {heading("What your routines are building")}
      <div style={{ ...card, display: "grid", gap: "0.45rem" }}>
        {stats.map(([key, build]) => {
          const toward = schedule.progress[key] || 0;
          const share = Math.round(Math.abs(toward) * 100);
          const rising = toward ? toward > 0 : build.change > 0;
          return (
            <div key={key}>
              <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem", justifyContent: "space-between" }}>
                <span data-no-translate style={{ fontSize: "0.8rem", fontWeight: 700 }}>{build.stat}</span>
                <span data-no-translate style={soft}>{share}% {toward < 0 ? "toward the next point down" : "toward the next point"}</span>
              </div>
              <div aria-hidden="true" style={{ background: "rgba(255,255,255,0.08)", borderRadius: "4px", height: "6px", marginTop: "0.2rem", overflow: "hidden" }}>
                <div style={{ background: rising ? "#4ade80" : "#f87171", height: "6px", width: `${share}%` }} />
              </div>
            </div>
          );
        })}
        {schedule.kept.length > 0 && <div data-no-translate style={soft}><span>Last time skip:</span> {schedule.kept.map((row) => `${row.what} ${row.sessions} of ${row.of}`).join(" · ")}</div>}
        {schedule.gains.length > 0 && <div data-no-translate style={{ ...soft, color: "rgba(255,255,255,0.8)" }}><span>Moved:</span> {schedule.gains.map((gain) => `${gain.stat} ${gain.change > 0 ? "+" : ""}${gain.change}`).join(", ")}</div>}
      </div>
    </>
  );
};

export const ScheduleTab = ({ game, locked }) => {
  const stored = useRuntimeState("world", selectSchedule);
  const household = useRuntimeState("world", selectHousehold);
  const person = useRuntimeState("world", selectPerson);
  const schedule = useMemo(() => normalizeSchedule(stored), [stored]);
  const date = String(game?.gameDate || "");
  const week = useMemo(() => weekPlan({ schedule: stored, household }, date), [stored, household, date]);
  const [editing, setEditing] = useState(null);
  const [sure, setSure] = useState("");
  const [home, setHome] = useState(schedule.settings.home);
  // The Advisor or a time skip may set his home while the tab is open: the field follows it.
  useEffect(() => { setHome(schedule.settings.home); }, [schedule.settings.home]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [diaryAll, setDiaryAll] = useState(false);

  const write = async (change) => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning();
      await mutateWorldState((world) => withRecordChange(world, { ...world, schedule: change(normalizeSchedule(world?.schedule)) }, { source: "You (Schedule)", date, round: Number(game?.round) || 0, player: game?.country || "" }));
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const save = (kind) => async (values) => {
    const done = await write((s) => (kind === "away" ? withAwayDay(s, values) : withScheduleEntry(s, { ...values, kind })));
    if (done) setEditing(null);
  };
  const removeButtons = (id, onRemove, onEdit) => (locked ? null : sure === id ? (
    <><span style={soft}>Remove it?</span><button type="button" style={action("danger")} onClick={() => { setSure(""); onRemove(); }}>Remove</button><button type="button" style={action()} onClick={() => setSure("")}>Keep it</button></>
  ) : (
    <>{onEdit}<button type="button" style={action("danger")} onClick={() => setSure(id)}>Remove</button></>
  ));
  const diary = schedule.diary.slice().reverse().slice(0, diaryAll ? 400 : 21);

  return (
    <>
      <NativeReminders />
      {error && <div role="alert" style={{ color: "#fca5a5", fontSize: "0.75rem", marginBottom: "0.5rem" }}>{error}</div>}
      <div style={{ ...soft, marginBottom: "0.4rem" }}>The game runs your days: the Advisor and every time skip are told where you are, and each skip records the days it covers. Your nights are the household's arrangements (Household panel).</div>

      {heading("This week")}
      {week.length === 0 && <div style={soft}>No date yet.</div>}
      {week.map((day) => (
        <div key={day.date} style={{ ...card, padding: "0.4rem 0.7rem" }}>
          <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem" }}>
            <span style={{ fontSize: "0.8rem", fontWeight: 700, minWidth: "8.5rem" }}>{weekdayOf(day.date)} {day.date}</span>
            <span data-no-translate style={{ fontSize: "0.8rem" }}>{day.away ? `Away${day.where && day.where !== "away" ? `: ${day.where}` : ""}` : day.where || "No place set"}</span>
          </div>
          {[...day.items.map((item) => `${KIND_WORD[item.kind] || "Work"}: ${item.what}${item.where ? ` (${item.where})` : ""}${item.with ? ` with ${item.with}` : ""}`),
            ...(day.nights.length ? [`Night: ${day.nights.join(", ")}`] : []),
            ...(day.away?.why ? [day.away.why] : [])].map((line) => <div key={line} data-no-translate style={soft}>{line}</div>)}
        </div>
      ))}

      <StandingOrders game={game} locked={locked} />

      {schedule.clashes.length > 0 && (<>
        {heading("Last time skip, off the schedule")}
        {schedule.clashes.map((clash) => (
          <div key={`${clash.date}${clash.event}`} data-no-translate style={{ ...card, ...soft }}>{clash.date}: "{clash.event}" put you in {clash.at}; you were to be at {clash.planned}. The next skip is told.</div>
        ))}
      </>)}

      <RoutinesSummary schedule={schedule} person={person} />

      {heading("Home")}
      <form onSubmit={(event) => { event.preventDefault(); write((s) => withScheduleHome(s, home)); }} style={{ display: "flex", gap: "0.5rem", marginBottom: "0.3rem" }}>
        <input disabled={locked} value={home} onChange={(event) => setHome(event.target.value)} placeholder="Where you are on a day with nothing planned" style={field} />
        {!locked && <button type="submit" disabled={busy || home === schedule.settings.home} style={{ ...pill(home !== schedule.settings.home), opacity: home !== schedule.settings.home ? 1 : 0.5 }}>Save</button>}
      </form>

      <label style={{ ...soft, alignItems: "center", display: "flex", gap: "0.45rem", margin: "0.5rem 0 0.3rem" }}>
        <input type="checkbox" disabled={locked || busy} checked={schedule.settings.fade !== "off"} onChange={(event) => write((s) => withScheduleFade(s, event.target.checked ? "on" : "off"))} />
        What a routine built fades slowly once no routine keeps it up
      </label>

      {KINDS.map(([kind, label, help]) => {
        const rows = schedule.entries.filter((entry) => entry.kind === kind);
        return (
          <React.Fragment key={kind}>
            {heading(label)}
            <div style={{ ...soft, marginBottom: "0.35rem" }}>{help}</div>
            {editing?.kind === kind ? (
              <Form key={editing.id || "new"} kind={kind} initial={editing} busy={busy} onSave={save(kind)} onCancel={() => setEditing(null)} />
            ) : !locked ? (
              <button type="button" onClick={() => setEditing({ kind })} style={{ ...pill(false), marginBottom: "0.5rem" }}>Add</button>
            ) : null}
            {rows.map((entry) => (
              <div key={entry.id} style={{ ...card, opacity: entry.active ? 1 : 0.6 }}>
                <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem" }}>
                  <span data-no-translate style={{ flex: 1, fontSize: "0.85rem", fontWeight: 700 }}>{entry.what}</span>
                  {removeButtons(entry.id, () => write((s) => withoutScheduleEntry(s, entry.id)), (<>
                    <button type="button" style={action()} onClick={() => write((s) => withScheduleEntry(s, { ...entry, active: !entry.active }))}>{entry.active ? "Pause" : "Resume"}</button>
                    <button type="button" style={action()} onClick={() => setEditing(entry)}>Edit</button>
                  </>))}
                </div>
                <div data-no-translate style={{ ...soft, marginTop: "0.2rem" }}>{entryLine(entry)}</div>
                {entry.notes ? <div data-no-translate style={{ ...soft, marginTop: "0.15rem" }}>{entry.notes}</div> : null}
              </div>
            ))}
          </React.Fragment>
        );
      })}

      {heading("Days away")}
      <div style={{ ...soft, marginBottom: "0.35rem" }}>A day away replaces the day's plan, your nights included. The Advisor and the time skips add them when your orders or events take you elsewhere.</div>
      {editing?.kind === "away" ? (
        <Form key={editing.id || "new"} kind="away" initial={editing} busy={busy} onSave={save("away")} onCancel={() => setEditing(null)} />
      ) : !locked ? (
        <button type="button" onClick={() => setEditing({ kind: "away", date })} style={{ ...pill(false), marginBottom: "0.5rem" }}>Add</button>
      ) : null}
      {schedule.away.slice().reverse().slice(0, 40).map((away) => (
        <div key={away.id} style={card}>
          <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem" }}>
            <span data-no-translate style={{ flex: 1, fontSize: "0.85rem", fontWeight: 700 }}>{away.date}{away.until ? ` to ${away.until}` : ""}{away.where ? `: ${away.where}` : ""}</span>
            {removeButtons(away.id, () => write((s) => withoutAwayDay(s, away.id)), <button type="button" style={action()} onClick={() => setEditing({ ...away, kind: "away" })}>Edit</button>)}
          </div>
          <div data-no-translate style={{ ...soft, marginTop: "0.2rem" }}>{[away.why, `by ${away.source}`].filter(Boolean).join(" · ")}</div>
        </div>
      ))}

      {heading("Diary")}
      {diary.length === 0 && <div style={soft}>The days a time skip covers are recorded here.</div>}
      {diary.map((day) => (
        <div key={day.date} data-no-translate style={{ ...soft, borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "0.25rem 0" }}>
          <span style={{ color: day.status === "clash" ? "#fca5a5" : day.status === "away" ? "#fcd34d" : "rgba(255,255,255,0.8)", fontWeight: 600 }}>{day.month ? monthSaid(day.month) : day.date}</span>
          {" "}{day.where || "no place set"}
          {day.items.length ? ` · ${day.items.join("; ")}` : ""}
          {day.nights.length ? ` · night: ${day.nights.join(", ")}` : ""}
          {day.note ? ` · ${day.note}` : ""}
        </div>
      ))}
      {schedule.diary.length > 21 && <button type="button" style={{ ...action(), marginTop: "0.3rem" }} onClick={() => setDiaryAll(!diaryAll)}>{diaryAll ? "Show fewer" : `Show all ${schedule.diary.length}`}</button>}

      {heading("Changes")}
      <RecordChangesList sections={["schedule"]} />
    </>
  );
};
