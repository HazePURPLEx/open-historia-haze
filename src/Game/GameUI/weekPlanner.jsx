/*! Open Historia — the Week Planner © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Do the week planner" (HazePURPLEx, 2026-12-13): the coming week as a grid of days and parts of the day, where he
// plans what he does (his studies, shifts, routines, the people in his life, dates, his powers, or anything he types),
// beside what his Schedule already holds. The plans are the Schedule's (runtime/schedule.js): the Advisor sees them,
// the next time skip plays each one out and answers it, and what came of them shows here under "Last time". Every
// change is entered in the history of changes as the player's own, with its Undo. Nothing is written while a turn is
// being worked out, nor in a shared game.

import React, { useEffect, useMemo, useState } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { addGameDays, diffGameDays, isGameDate } from "../../runtime/gameDates.js";
import { mutateWorldState, readPlayerAdvisorMessages } from "../../runtime/gameState.js";
import { CHIEF_ADVISOR_THREAD, advisorMessagesFor } from "../../runtime/advisorThreads.js";
import { storyAhead } from "../../runtime/storyDate.js";
import { CatchUpStrip } from "./catchUp.jsx";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { PLAN_PARTS, normalizeSchedule, pastPlans, plansOfWeek, routinesOfWeek, timeLabel, weekPlan, withLastWeekCopied, withPlan, withPlanAsRoutine, withWeekCleared, withoutPlan, withoutScheduleEntry } from "../../runtime/schedule.js";
import { normalizeCharacter } from "../../runtime/character.js";
import { askForScene } from "./sceneOpen.js";
import { planSuggestions } from "../../runtime/weekPlanner.js";
import { followPersonRequests } from "./personOpen.js";
import { VOTE_TONE, useVoteDays } from "./useVoteDays.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";

const selectGame = (game) => ({ country: String(game?.country ?? ""), gameDate: String(game?.gameDate ?? ""), round: Number(game?.round) || 0 });
// What the suggestions and the week read: his records.
// (Its ventures too: without them the planner never offered "Work on" a channel, an app or a business, HazePURPLEx,
// 2026-12-14.)
const selectRecords = (world) => ({ schedule: world?.schedule ?? null, household: world?.household ?? null, character: world?.character ?? null, circle: world?.circle ?? null, ventures: world?.ventures ?? null });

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
  color: active ? "white" : "rgba(255,255,255,0.8)",
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "0.72rem",
  fontWeight: 600,
  padding: "0.3rem 0.7rem",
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
// A plan's colour by what it is (never purple).
const KIND_TONE = { study: "#93c5fd", work: "#fcd34d", training: "#86efac", social: "#fdba74", date: "#f9a8d4", project: "#5eead4", rest: "rgba(255,255,255,0.6)", other: "rgba(255,255,255,0.75)" };
const PART_LABEL = { morning: "Morning", afternoon: "Afternoon", evening: "Evening", night: "Night" };
const FIXED_WORD = { appearance: "Appearance", work: "Work", routine: "Routine" };
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const weekdayOf = (date) => WEEKDAYS[((diffGameDays("2001-01-01", date) % 7) + 7) % 7];

// A calendar: the launcher's mark.
export const WeekDockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3.5" y="5" width="17" height="15.5" rx="2.2" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
    <path d="M7.5 14h3M13.5 14h3M7.5 17h3" />
  </svg>
);

const Picker = ({ slot, suggestions, busy, onAdd, onClose }) => {
  const [what, setWhat] = useState("");
  const [withWho, setWithWho] = useState("");
  const [where, setWhere] = useState("");
  // A time of its own, kept with whichever plan he picks; one outside the slot's part of the day moves it there.
  const [time, setTime] = useState("");
  return (
    <div data-oh-week-picker="" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", marginTop: "0.6rem", padding: "0.6rem 0.75rem" }}>
      <div style={{ alignItems: "center", display: "flex", marginBottom: "0.4rem" }}>
        <div style={{ flex: 1, fontSize: "0.85rem", fontWeight: 700 }}>
          Add to {weekdayOf(slot.date)} <span data-no-translate>{slot.date}</span>, {PART_LABEL[slot.part]}
        </div>
        <label style={{ ...soft, alignItems: "center", display: "flex", gap: "0.35rem", marginRight: "0.5rem" }}><span>At (optional)</span><input type="time" value={time} onChange={(event) => setTime(event.target.value)} style={{ ...field, width: "6.6rem" }} /></label>
        <button type="button" onClick={onClose} style={action()}>Close</button>
      </div>
      {suggestions.map(({ group, plans }) => (
        <div key={group} style={{ marginBottom: "0.35rem" }}>
          <div style={{ ...soft, fontWeight: 700, marginBottom: "0.2rem" }}>{group}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem" }}>
            {plans.map((plan) => (
              <button key={`${group}-${plan.what}`} type="button" disabled={busy} onClick={() => onAdd({ ...plan, time })} data-no-translate
                style={{ ...pill(), borderColor: KIND_TONE[plan.kind], color: KIND_TONE[plan.kind] }}>{plan.what}</button>
            ))}
          </div>
        </div>
      ))}
      <form onSubmit={(event) => { event.preventDefault(); if (what.trim()) onAdd({ what: what.trim(), with: withWho.trim(), where: where.trim(), time, kind: "other" }); }}
        style={{ display: "grid", gap: "0.35rem", gridTemplateColumns: "2fr 1fr 1fr auto", marginTop: "0.45rem" }}>
        <input value={what} onChange={(event) => setWhat(event.target.value)} placeholder="Something else: what you'll do" style={field} />
        <input value={withWho} onChange={(event) => setWithWho(event.target.value)} placeholder="With (optional)" style={field} />
        <input value={where} onChange={(event) => setWhere(event.target.value)} placeholder="Where (optional)" style={field} />
        <button type="submit" disabled={busy || !what.trim()} style={pill(true)}>Add</button>
      </form>
    </div>
  );
};

export const WeekPanel = ({ onClose }) => {
  const game = useRuntimeState("game", selectGame);
  const records = useRuntimeState("world", selectRecords);
  const schedule = useMemo(() => normalizeSchedule(records.schedule), [records.schedule]);
  const today = isGameDate(game.gameDate) ? game.gameDate : "";
  const [offset, setOffset] = useState(0);
  const start = today ? addGameDays(today, offset * 7) : "";
  // The outfits he has saved, for what he wears to a plan (runtime/belongings.js).
  const outfits = useMemo(() => normalizeCharacter(records.character).outfits || [], [records.character]);
  const days = useMemo(() => (start ? weekPlan({ schedule: records.schedule, household: records.household }, start) : []), [records.schedule, records.household, start]);
  const plans = useMemo(() => plansOfWeek(records.schedule, start), [records.schedule, start]);
  const routines = useMemo(() => routinesOfWeek(records.schedule, start), [records.schedule, start]);
  const suggestions = useMemo(() => planSuggestions(records), [records]);
  const votes = useVoteDays(today);
  const past = useMemo(() => pastPlans(records.schedule, today, 12), [records.schedule, today]);
  const [slot, setSlot] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sureClear, setSureClear] = useState(false);
  // The routine he is asked about before it stops: the day's line he pressed ("<date>|<entry id>").
  const [sureStop, setSureStop] = useState("");
  const locked = inSharedGame();
  // A plan with someone, asked for from their page in the Inner Circle: the next "+ Plan" he presses is when.
  const [asked, setAsked] = useState(null);
  useEffect(() => followPersonRequests("week", (request) => setAsked(request.plan || null)), []);
  // Where the Advisor's story has gone ahead of the clock (runtime/storyDate.js): its plans are in a week this one
  // does not show until the clock catches up.
  const [ahead, setAhead] = useState("");
  useEffect(() => {
    let live = true;
    if (!today || locked) return undefined;
    readPlayerAdvisorMessages().then((all) => { if (live) setAhead(storyAhead(advisorMessagesFor(all, CHIEF_ADVISOR_THREAD), today)); }).catch(() => {});
    return () => { live = false; };
  }, [today, locked]);

  const write = async (change) => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning();
      await mutateWorldState((world) => withRecordChange(world, { ...world, schedule: change(normalizeSchedule(world?.schedule)) }, { source: "You (Week Planner)", date: today, round: game.round, player: game.country }));
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const add = async (plan) => {
    if (!slot) return;
    if (await write((s) => withPlan(s, { ...plan, date: slot.date, part: slot.part, source: "you" }))) setSlot(null);
  };
  const planAsked = async (date, part) => { if (await write((s) => withPlan(s, { ...asked, date, part, source: "you" }))) setAsked(null); };
  const inSlot = (date, part) => plans.filter((plan) => plan.date === date && plan.part === part);
  const loose = (date) => plans.filter((plan) => plan.date === date && !plan.part);

  return (
    <div
      role="dialog"
      aria-label="Week Planner"
      data-oh-week-panel=""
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
        maxHeight: "min(84vh, 820px)",
        position: "fixed",
        width: "min(1180px, calc(100vw - 1rem))",
        zIndex: 9998,
      }}
    >
      <header style={{ alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", flexWrap: "wrap", gap: "0.6rem", padding: "0.85rem 1.1rem" }}>
        <WeekDockIcon />
        <div style={{ flex: 1, minWidth: "14rem" }}>
          <div style={{ fontSize: "1.05rem", fontWeight: 700 }}>Week Planner</div>
          <div style={soft}>Plan your days. The next time skip plays them out, and you'll see what came of each one.</div>
        </div>
        <button type="button" style={pill(offset === 0)} onClick={() => { setOffset(0); setSlot(null); }}>This week</button>
        <button type="button" style={pill(offset === 1)} onClick={() => { setOffset(1); setSlot(null); }}>Next week</button>
        {!locked && <button type="button" disabled={busy || !start} style={pill()} onClick={() => write((s) => withLastWeekCopied(s, start))} title="Your last week with plans in it, however many weeks back, onto this one">Copy my last week</button>}
        {/* His plans alone, or the routines of the week too: those come round every week, so clearing them stops them. */}
        {!locked && plans.length + routines.length > 0 && (sureClear
          ? <>
            <span style={soft}>Clear this week?</span>
            {plans.length > 0 && <button type="button" disabled={busy} style={action("danger")} onClick={() => { setSureClear(false); write((s) => withWeekCleared(s, start)); }}>Plans only</button>}
            {routines.length > 0 && <button type="button" disabled={busy} title="Routines stop for every week, not only this one" style={action("danger")} onClick={() => { setSureClear(false); write((s) => withWeekCleared(s, start, { routines: true })); }}>{plans.length > 0 ? "Plans and routines" : "Stop these routines"}</button>}
            <button type="button" style={action()} onClick={() => setSureClear(false)}>Keep</button>
          </>
          : <button type="button" style={action("danger")} onClick={() => setSureClear(true)}>Clear week</button>)}
        <button type="button" aria-label="Close" onClick={onClose} style={{ ...action(), fontSize: "1rem" }}>✕</button>
      </header>
      <div style={{ overflowY: "auto", padding: "0.7rem 1.1rem 1.1rem" }}>
        {locked ? <div style={{ ...soft, marginBottom: "0.5rem" }}>In a shared game the host keeps the plans.</div> : null}
        {error && <div role="alert" style={{ color: "#fca5a5", fontSize: "0.75rem", marginBottom: "0.5rem" }}>{error}</div>}
        {!locked && <CatchUpStrip compact date={ahead} gameDate={today} />}
        {asked && !locked && (
          <div data-oh-week-asked="" style={{ alignItems: "center", background: "rgba(59,130,246,0.12)", border: "1px solid rgba(96,165,250,0.4)", borderRadius: "10px", display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.6rem", padding: "0.45rem 0.75rem" }}>
            <span data-no-translate style={{ color: KIND_TONE[asked.kind], fontSize: "0.82rem", fontWeight: 700 }}>{asked.what}</span>
            <span style={{ ...soft, flex: 1 }}>Press + Plan on the day and time you want.</span>
            <button type="button" onClick={() => setAsked(null)} style={action()}>Cancel</button>
          </div>
        )}
        {!start ? <div style={soft}>The game has no date yet.</div> : (
          <div style={{ overflowX: "auto" }}>
            <div style={{ display: "grid", gap: "0.35rem", gridTemplateColumns: "5.2rem repeat(7, minmax(8.5rem, 1fr))", minWidth: "62rem" }}>
              <div />
              {days.map((day) => (
                <div key={day.date} style={{ background: "rgba(255,255,255,0.03)", borderRadius: "8px", padding: "0.35rem 0.45rem" }}>
                  <div style={{ fontSize: "0.8rem", fontWeight: 700 }}>{weekdayOf(day.date)} <span data-no-translate style={{ color: "rgba(255,255,255,0.5)", fontWeight: 500 }}>{day.date.slice(5)}</span></div>
                  <div data-no-translate style={{ ...soft, fontSize: "0.68rem" }}>{day.away ? `Away${day.where && day.where !== "away" ? `: ${day.where}` : ""}` : day.where || ""}</div>
                  {votes.filter((vote) => vote.date === day.date).map((vote) => <div key={vote.id} data-oh-week-vote="" style={{ color: VOTE_TONE, fontSize: "0.68rem", fontWeight: 700 }}><span>{vote.won ? "Counted" : "Vote"}</span>: <span data-no-translate>{vote.country ? `${vote.name}, ${vote.country}` : vote.name}</span></div>)}
                  {day.items.filter((item) => item.kind !== "plan").map((item) => (
                    <div key={item.id || item.what} style={{ ...soft, fontSize: "0.66rem" }}>
                      <div style={{ alignItems: "flex-start", display: "flex", gap: "0.2rem" }}>
                        <span data-no-translate style={{ flex: 1 }}>{FIXED_WORD[item.kind] || "Work"}: {item.what}</span>
                        {!locked && item.kind === "routine" && <button type="button" aria-label="Stop this routine" title="Stop this routine" disabled={busy} onClick={() => setSureStop(`${day.date}|${item.id}`)} style={{ ...action("danger"), padding: "0 0.2rem" }}>✕</button>}
                      </div>
                      {sureStop === `${day.date}|${item.id}` && (
                        <div>
                          <span>Stop it every week?</span>
                          <button type="button" disabled={busy} style={action("danger")} onClick={() => { setSureStop(""); write((s) => withoutScheduleEntry(s, item.id)); }}>Stop</button>
                          <button type="button" style={action()} onClick={() => setSureStop("")}>Keep</button>
                        </div>
                      )}
                    </div>
                  ))}
                  {day.nights.length > 0 && <div data-no-translate style={{ ...soft, fontSize: "0.66rem" }}>Night: {day.nights.join(", ")}</div>}
                  {loose(day.date).map((plan) => <div key={plan.id} data-no-translate style={{ color: KIND_TONE[plan.kind], fontSize: "0.68rem" }}>Any time: {plan.what}</div>)}
                </div>
              ))}
              {PLAN_PARTS.map((part) => (
                <React.Fragment key={part}>
                  <div style={{ ...soft, alignSelf: "center", fontWeight: 700 }}>{PART_LABEL[part]}</div>
                  {days.map((day) => {
                    const here = inSlot(day.date, part);
                    const picked = slot?.date === day.date && slot?.part === part;
                    return (
                      <div key={`${day.date}-${part}`} data-oh-week-slot={`${day.date}-${part}`}
                        style={{ background: picked ? "rgba(59,130,246,0.12)" : "rgba(255,255,255,0.02)", border: `1px ${here.length ? "solid" : "dashed"} ${picked ? "rgba(96,165,250,0.5)" : "rgba(255,255,255,0.1)"}`, borderRadius: "8px", minHeight: "3.1rem", padding: "0.3rem 0.35rem" }}>
                        {here.map((plan) => (
                          <div key={plan.id} style={{ alignItems: "flex-start", borderLeft: `3px solid ${KIND_TONE[plan.kind]}`, display: "flex", gap: "0.2rem", marginBottom: "0.2rem", paddingLeft: "0.35rem" }}>
                            <div style={{ flex: 1 }}>
                              <div data-no-translate style={{ fontSize: "0.74rem", fontWeight: 600, lineHeight: 1.3 }}>{plan.time ? <span style={{ color: KIND_TONE[plan.kind] }}>{timeLabel(plan.time)} </span> : null}{plan.what}</div>
                              {plan.with || plan.where ? <div data-no-translate style={{ ...soft, fontSize: "0.66rem" }}>{[plan.with && `with ${plan.with}`, plan.where].filter(Boolean).join(" · ")}</div> : null}
                              {/* Today's date with someone: the night itself on the scene screen (advisor.jsx listens). */}
                              {!locked && plan.status === "planned" && plan.kind === "date" && plan.with && day.date === today ? (
                                <button type="button" onClick={() => askForScene({ with: plan.with.split(/\s*(?:,|&|\band\b)\s*/i).filter(Boolean), place: plan.where || "", start: true, plan: plan.id })}
                                  style={{ ...action(), color: "#fda4af", fontSize: "0.68rem", fontWeight: 700, padding: "0.1rem 0" }}>Start the night</button>
                              ) : null}
                              {!locked && plan.status === "planned" && outfits.length > 0 ? (
                                <select value={plan.outfit || ""} disabled={busy} aria-label={`What to wear to ${plan.what}`} onChange={(event) => { const outfit = event.target.value; void write((s) => withPlan(s, { ...plan, outfit })); }}
                                  style={{ background: "transparent", border: "none", color: plan.outfit ? "#d6a54b" : "rgba(255,255,255,0.4)", cursor: "pointer", fontFamily: "inherit", fontSize: "0.66rem", maxWidth: "100%", padding: 0 }}>
                                  <option value="" style={{ color: "#111" }}>What to wear</option>
                                  {outfits.map((outfit) => <option key={outfit.id} value={outfit.name} style={{ color: "#111" }}>{outfit.name}</option>)}
                                </select>
                              ) : null}
                              {plan.status !== "planned" ? <div data-no-translate style={{ ...soft, fontSize: "0.66rem", fontStyle: "italic" }}>{plan.status === "done" ? "Done" : "Missed"}{plan.outcome ? `: ${plan.outcome}` : ""}</div> : null}
                            </div>
                            {/* A routine of it, on each day of the week it is planned: the Schedule's, kept every week from now. */}
                            {!locked && plan.status === "planned" && <button type="button" aria-label="Do this every week" title="Do this every week: it becomes a routine on these days, and you never plan it again" disabled={busy} onClick={() => write((s) => withPlanAsRoutine(s, plan.id, start))} style={{ ...action(), padding: "0 0.2rem" }}>↻</button>}
                            {!locked && <button type="button" aria-label="Remove" title="Remove" disabled={busy} onClick={() => write((s) => withoutPlan(s, plan.id))} style={{ ...action("danger"), padding: "0 0.2rem" }}>✕</button>}
                          </div>
                        ))}
                        {!locked && <button type="button" disabled={busy} onClick={() => { if (asked) planAsked(day.date, part); else setSlot(picked ? null : { date: day.date, part }); }} style={{ ...action(), color: "rgba(255,255,255,0.45)", padding: "0.05rem 0.1rem" }}>+ Plan</button>}
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
        {slot && !asked && !locked && <Picker key={`${slot.date}-${slot.part}`} slot={slot} suggestions={suggestions} busy={busy} onAdd={add} onClose={() => setSlot(null)} />}
        <div style={{ ...soft, fontWeight: 700, letterSpacing: "0.06em", margin: "0.9rem 0 0.35rem", textTransform: "uppercase" }}>Last time</div>
        {past.length === 0 ? <div style={soft}>Nothing played out yet. After your next time skip, what came of each plan shows here.</div> : past.map((plan) => (
          <div key={plan.id} style={{ display: "flex", gap: "0.6rem", marginBottom: "0.25rem" }}>
            <span style={{ color: plan.status === "missed" ? "#fca5a5" : "#86efac", fontSize: "0.75rem", minWidth: "1rem" }}>{plan.status === "missed" ? "✗" : "✓"}</span>
            <span data-no-translate style={{ ...soft, minWidth: "6.2rem" }}>{weekdayOf(plan.date)} {plan.date.slice(5)}{plan.part ? `, ${PART_LABEL[plan.part]}` : ""}</span>
            <span data-no-translate style={{ flex: 1, fontSize: "0.75rem" }}><b>{plan.what}</b>{plan.outcome ? `: ${plan.outcome}` : plan.status === "planned" ? " (waiting for the next time skip)" : ""}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// The dock's launcher, and the panel it opens.
export const WeekPlanner = ({ hovered, setHovered, isOpen, onToggle }) => (
  <>
    {isOpen && <WeekPanel onClose={onToggle} />}
    <button
      type="button"
      title="Week Planner"
      aria-label="Week Planner"
      aria-pressed={isOpen}
      data-oh-dock-launcher="week"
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
      <WeekDockIcon />
    </button>
  </>
);
