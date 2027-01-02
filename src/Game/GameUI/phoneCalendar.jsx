/*! Open Historia — his phone's Calendar © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The fortnight ahead, only the days with something on, what comes round every day said once, and the birthdays of the
// people on his cards (runtime/phoneLife.js calendarOf). Plans are the Week Planner's own: added, moved and called off
// here too ("add, move or cancel plans from the phone", HazePURPLEx, 2026-12-16).
import React, { useMemo, useState } from "react";
import { diffGameDays, formatGameDateReadable } from "../../runtime/gameDates.js";
import { shortDay } from "./shortDay.js";
import { normalizeSchedule, timeLabel, timeOf, whenInDay, withPlan, withoutPlan } from "../../runtime/schedule.js";
import { CALENDAR_DAYS, calendarOf, dayWord, reachablePeople } from "../../runtime/phoneLife.js";
import { calendarWith, comingUp } from "../../runtime/comingUp.js";
import { Link } from "./window/Link.jsx";
import { Said } from "./plan/ComingUp.jsx";
import { normalizeCharacter } from "../../runtime/character.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { VOTE_TONE, useVoteDays } from "./useVoteDays.js";
import { DateInput, pickerDate } from "./dateInput.jsx";
import { Act, AppBar, Buttons, Empty, Form, INK, INK_FAINT, INPUT, LINE, Labelled, Problem, Scroll, Section, weekdayOf } from "./phoneKit.jsx";
import { usePhoneWrite } from "./phoneWrite.js";

const PARTS = [["", "Any time"], ["morning", "Morning"], ["afternoon", "Afternoon"], ["evening", "Evening"], ["night", "Night"]];
// (Only a day still to come: a plan put on one gone by was ticked off as done by the next skip.)
const PlanForm = ({ plan = null, today, people, outfits = [], busy, error, onSave, onCancel }) => {
  const [draft, setDraft] = useState(() => ({ what: "", with: "", where: "", date: today, time: "", part: "", ...(plan || {}) }));
  const gone = Boolean(draft.date) && diffGameDays(today, draft.date) < 0;
  const set = (key) => (event) => { const value = event.target.value; setDraft((was) => ({ ...was, [key]: value })); };
  return (
    <Form onSubmit={() => { if (draft.what.trim() && draft.date && !gone) onSave({ ...draft, time: timeOf(draft.time), part: timeOf(draft.time) ? "" : draft.part }); }}>
      <Labelled label="What"><input value={draft.what} maxLength={120} onChange={set("what")} style={INPUT} placeholder="Dinner, a meeting, the gym" /></Labelled>
      <Labelled label="With (optional)"><input value={draft.with} maxLength={160} list="oh-phone-people" onChange={set("with")} style={INPUT} /></Labelled>
      <datalist id="oh-phone-people">{people.map((person) => <option key={person.name} value={person.name} />)}</datalist>
      <Labelled label="Where (optional)"><input value={draft.where} maxLength={120} onChange={set("where")} style={INPUT} /></Labelled>
      <div style={{ display: "grid", gap: "0.5rem", gridTemplateColumns: "1fr 1fr" }}>
        <Labelled label="Day"><DateInput value={draft.date} min={pickerDate(today) || undefined} onChange={(date) => setDraft((was) => ({ ...was, date }))} style={INPUT} /></Labelled>
        <Labelled label="Time"><input type="time" value={draft.time || ""} onChange={set("time")} style={INPUT} /></Labelled>
      </div>
      {!draft.time && <Labelled label="Or just"><select value={draft.part} onChange={set("part")} style={INPUT}>{PARTS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></Labelled>}
      {outfits.length > 0 && <Labelled label="What to wear"><select value={draft.outfit || ""} onChange={set("outfit")} style={INPUT}><option value="">Decide on the day</option>{outfits.map((outfit) => <option key={outfit.id} value={outfit.name}>{outfit.name}</option>)}</select></Labelled>}
      <Problem>{gone ? "That day has gone by. Pick today or a later day." : error}</Problem>
      <Buttons><Act quiet onClick={onCancel}>Back</Act><Act type="submit" disabled={busy || !draft.what.trim() || !draft.date || gone}>Save</Act></Buttons>
    </Form>
  );
};

// (A line that opens nothing is no button: a name in it is.)
const Line = ({ tone = "transparent", when = "", title, sub = "", onClick = null }) => {
  const Row = onClick ? "button" : "div";
  return (
    <Row {...(onClick ? { type: "button", onClick, className: "oh-tap-row" } : {})}
      style={{ alignItems: "baseline", background: "none", border: "none", borderBottom: `1px solid ${LINE}`, borderLeft: `3px solid ${tone}`, boxSizing: "border-box", color: INK, cursor: onClick ? "pointer" : "default", display: "flex", fontFamily: "inherit", gap: "0.6rem", padding: "0.5rem 0.95rem 0.5rem 0.8rem", textAlign: "left", width: "100%" }}>
      <span data-no-translate style={{ color: INK_FAINT, flex: "0 0 3.4rem", fontSize: "0.75rem" }}>{when}</span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: "block", fontSize: "0.86rem", fontWeight: 600, lineHeight: 1.4 }}>{typeof title === "string" ? <span data-no-translate>{title}</span> : title}</span>
        {sub && <span data-no-translate style={{ color: INK_FAINT, display: "block", fontSize: "0.75rem" }}>{sub}</span>}
      </span>
    </Row>
  );
};

// A plan, which opens to be moved or called off while it is still to come. `at`: its time, where `when` says the day.
const whenOf = (plan) => (plan.time ? timeLabel(plan.time) : whenInDay(plan));
const PlanLine = ({ plan, when, at = "", onOpen }) => <Line tone={plan.kind === "date" ? "#f9a8d4" : "#60a5fa"} when={when} title={plan.what} sub={[at, plan.where, plan.with && `with ${plan.with}`, plan.status === "planned" ? "" : plan.status].filter(Boolean).join(" · ")} onClick={plan.status === "planned" ? () => onOpen(plan) : null} />;

const VoteLine = ({ vote, when = "" }) => <Line tone={VOTE_TONE} when={when} title={vote.country ? `${vote.name}, ${vote.country}` : vote.name} sub={vote.won ? `Counted today: ${vote.won}` : vote.stands ? "You're standing in it" : ""} />;

const LATER_FEW = 15;
const playerOf = (game) => String(game?.country ?? "");
export const CalendarApp = ({ world, today, onHome }) => {
  const votes = useVoteDays(today);
  const shown = useMemo(() => calendarOf(world, today, undefined, votes), [world, today, votes]);
  const people = useMemo(() => reachablePeople(world), [world]);
  // What else his records have a day for (comingUp.js, Plan's own list): on its day in the fortnight where the calendar hasn't it already, and all of it after.
  const whole = useRuntimeState("world", (value) => value), player = useRuntimeState("game", playerOf) || "";
  const ahead = useMemo(() => comingUp(whole, today, { votes, player }), [whole, today, votes, player]);
  const { days, later } = useMemo(() => calendarWith(shown, ahead, today, CALENDAR_DAYS), [shown, ahead, today]);
  // The plan open to be moved or called off, or "new".
  const [open, setOpen] = useState(null), [more, setMore] = useState(false);
  // (The plan a line stands for, to be moved or called off as one of the fortnight's is.)
  const plans = useMemo(() => new Map(normalizeSchedule(whole?.schedule).plans.map((plan) => [plan.id, plan])), [whole]), planOf = (row) => (row.kind === "plan" ? plans.get(row.id) : null) || null;
  const { busy, error, setError, write } = usePhoneWrite();
  const close = () => { setOpen(null); setError(""); };
  const save = async (draft) => { if (await write((now) => ({ ...now, schedule: withPlan(now.schedule, { source: "you", kind: draft.with ? "social" : "other", ...draft }) }))) close(); };
  const nothing = days.every((day) => !day.plans.length && !day.items.length && !day.birthdays.length && !day.votes.length && !day.family && !day.ahead.length);
  return (
    <>
      <AppBar title="Calendar" onHome={onHome} actions={open ? null : <Act quiet onClick={() => setOpen("new")}>Add</Act>} />
      <Scroll>
        {open && <PlanForm key={open === "new" ? "new" : open.id} plan={open === "new" ? null : open} today={today} people={people} outfits={normalizeCharacter(world?.character).outfits || []} busy={busy} error={error} onSave={save} onCancel={close} />}
        {open && open !== "new" && <div style={{ padding: "0 0.8rem" }}><Buttons><Act tone="#b91c1c" disabled={busy} onClick={async () => { if (await write((now) => ({ ...now, schedule: withoutPlan(now.schedule, open.id) }))) close(); }}>Cancel this plan</Act></Buttons></div>}
        {!open && <>
          {shown.every.length > 0 && <Section title="Every day"><Line title={shown.every.join(", ")} /></Section>}
          {nothing && <Empty>Nothing else in the next two weeks.</Empty>}
          {days.filter((day) => day.index > 0 || day.ahead.length || day.plans.length || day.items.length || day.birthdays.length || day.votes.length || day.family || day.where).map((day) => (
            <Section key={day.date} title={[dayWord(day.date, today), `${dayWord(day.date, today) && day.index > 1 ? "" : `${weekdayOf(day.date)} `}${shortDay(day.date)}`].filter(Boolean).join(" · ")}>
              {(day.where || day.away) && <Line title={day.away ? (day.where ? `Away: ${day.where}` : "Away") : `In ${day.where}`} />}
              {day.votes.map((vote) => <VoteLine key={vote.id} vote={vote} when={vote.won ? "" : "Vote"} />)}
              {day.birthdays.map((entry) => <Line key={entry.name} tone="#fbbf24" title={<><Link to={{ kind: "person", name: entry.name }}>{entry.name}</Link>{"'s birthday"}</>} sub={entry.turns === null ? "" : `Turns ${entry.turns}`} />)}
              {day.family?.map((entry) => <Line key={entry.title} tone="#f9a8d4" title={entry.title} sub={entry.sub} />)}
              {day.ahead.map((row, at) => planOf(row) ? <PlanLine key={row.id} plan={planOf(row)} when={whenOf(planOf(row))} onOpen={setOpen} /> : <Line key={`${row.kind}${row.what}${at}`} tone="#d6a54b" title={<Said row={row} />} />)}
              {day.items.map((item) => <Line key={item.id || item.what} title={item.what} sub={[item.where, item.with && `with ${item.with}`].filter(Boolean).join(" · ")} />)}
              {day.plans.map((plan) => <PlanLine key={plan.id} plan={plan} when={whenOf(plan)} onOpen={setOpen} />)}
            </Section>
          ))}
          {later.length > 0 && <Section title="After that">{later.slice(0, more ? later.length : LATER_FEW).map((row, at) => { const when = formatGameDateReadable(row.date, row.date.slice(0, -6) === today.slice(0, -6) ? "D MMM" : "D MMM YYYY"), plan = planOf(row); return plan ? <PlanLine key={plan.id} plan={plan} when={when} at={whenOf(plan)} onOpen={setOpen} /> : <Line key={`${row.kind}${row.date}${row.what}${at}`} tone={row.kind === "vote" ? VOTE_TONE : "transparent"} when={when} title={<Said row={row} />} />; })}
            {later.length > LATER_FEW && <div style={{ padding: "0.6rem 0.95rem" }}><Act quiet onClick={() => setMore(!more)}>{more ? "Show fewer" : `Show all ${later.length}`}</Act></div>}</Section>}
        </>}
      </Scroll>
    </>
  );
};
