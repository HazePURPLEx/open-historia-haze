/*! Open Historia — Plan's week © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Do the week planner" (HazePURPLEx, 2026-12-13): his coming week, a row to a day, where he plans what he does (his studies, shifts,
// routines, the people in his life, dates, his powers, or anything he types), beside what his Schedule already holds. The plans are the
// Schedule's (runtime/schedule.js): the Advisor sees them, the next time skip plays each one out and answers it, and what came of them shows
// under "Last time". Every change is entered in the history of changes as the player's own, with its Undo. Nothing is written while a turn is
// being worked out, nor in a shared game.
import React, { useEffect, useMemo, useState } from "react";
import { EarthWaits } from "../../Space/EarthWaits.jsx";
import { SeeJourney } from "../../Space/FromHere.jsx";
import { HeIsAway } from "../../Space/HeIsAway.jsx";
import { CHIEF_ADVISOR_THREAD, advisorMessagesFor } from "../../../runtime/advisorThreads.js";
import { normalizeCharacter } from "../../../runtime/character.js";
import { addGameDays, diffGameDays, formatGameDateReadable, isGameDate } from "../../../runtime/gameDates.js";
import { mutateWorldState, readPlayerAdvisorMessages } from "../../../runtime/gameState.js";
import { dayWord } from "../../../runtime/phoneLife.js";
import { withRecordChange } from "../../../runtime/recordChanges.js";
import { PLAN_PARTS, normalizeSchedule, pastPlans, plansOfWeek, routinesOfWeek, timeLabel, weekPlan, upThere, withLastWeekCopied, withPlan, withPlanAsRoutine, withPlanOn, withWeekCleared, withoutPlan, withoutScheduleEntry } from "../../../runtime/schedule.js";
import { storyAhead } from "../../../runtime/storyDate.js";
import { weeklyWork } from "../../../runtime/workAndStudy.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { planSuggestions } from "../../../runtime/weekPlanner.js";
import { assertNoTurnRunning } from "../../AI/simulationStatus.js";
import { CatchUpStrip } from "../catchUp.jsx";
import { askForEvening } from "../evening/eveningOpen.js";
import { useVoteDays } from "../useVoteDays.js";
import { Link } from "../window/Link.jsx";
import { Names, PlanName } from "./PlanName.jsx";
import { peopleOfPlan } from "./plan.js";

// What the suggestions and the week read: his records.
// (Its ventures too: without them the planner never offered "Work on" a channel, an app or a business, HazePURPLEx,
// 2026-12-14.)
const selectRecords = (world) => ({ schedule: world?.schedule ?? null, household: world?.household ?? null, character: world?.character ?? null, circle: world?.circle ?? null, ventures: world?.ventures ?? null });
const PART_LABEL = { morning: "Morning", afternoon: "Afternoon", evening: "Evening", night: "Night" };
const PART_SAID = { morning: "in the morning", afternoon: "in the afternoon", evening: "in the evening", night: "at night" };
const FIXED_WORD = { appearance: "Appearance", work: "Work", routine: "Routine" };
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const weekdayOf = (date) => WEEKDAYS[((diffGameDays("2001-01-01", date) % 7) + 7) % 7];
const shortDate = (date) => formatGameDateReadable(date, "D MMM");
const partOrder = (plan) => { const at = PLAN_PARTS.indexOf(plan.part); return at < 0 ? -1 : at; };

// The first few of each kind of thing he does, then all of them.
const FEW = 6;
function Ideas({ group, plans, busy, onAdd }) {
  const [all, setAll] = useState(false);
  return <div className="oh-plan-ideas"><small>{group}</small><div className="oh-win-top">
    {(all ? plans : plans.slice(0, FEW)).map((plan) => <button type="button" key={plan.what} disabled={busy} data-no-translate onClick={() => onAdd(plan)}>{plan.what}</button>)}
    {plans.length > FEW && <button type="button" className="oh-win-quiet" aria-expanded={all} onClick={() => setAll((was) => !was)}>{all ? "Show fewer" : `Show all ${plans.length}`}</button>}
  </div></div>;
}

// What he adds to a day: something the game knows he does, or anything he types. `asked`: a plan with somebody, asked for from their page,
// which wants only its time.
// `week`: the days of the week he looks at. The same thing can go on several of them at once, and on those days of every week.
function Picker({ date, week, asked, suggestions, busy, onAdd, onClose }) {
  const [also, setAlso] = useState([]), [weekly, setWeekly] = useState(false), rest = week.filter((one) => one !== date);
  const [part, setPart] = useState(asked ? "evening" : "morning"), [time, setTime] = useState(""), [form, setForm] = useState({ what: "", with: "", where: "" });
  const said = (key) => ({ value: form[key], onChange: (event) => setForm((had) => ({ ...had, [key]: event.target.value })) });
  const add = (plan) => onAdd({ ...plan, date, part, time }, { also, weekly });
  return <div className="oh-plan-picker" data-oh-week-picker="" role="group" aria-label="Add a plan">
    <div className="oh-plan-when">
      <div className="oh-win-top">{PLAN_PARTS.map((one) => <button type="button" key={one} aria-pressed={part === one} onClick={() => setPart(one)}>{PART_LABEL[one]}</button>)}</div>
      {/* A time of its own, kept with whichever plan he picks; one outside the part of the day moves it there. */}
      <label><span>At (optional)</span> <input type="time" value={time} onChange={(event) => setTime(event.target.value)} /></label>
      <button type="button" className="oh-win-quiet" onClick={onClose}>Close</button>
    </div>
    {!asked && <div className="oh-plan-when" role="group" aria-label="The same on other days"><span>Also on</span>
      <div className="oh-win-top">{rest.map((one) => <button type="button" key={one} aria-pressed={also.includes(one)} aria-label={`${weekdayOf(one)}, ${shortDate(one)}`} onClick={() => setAlso((had) => (had.includes(one) ? had.filter((other) => other !== one) : [...had, one]))}>{weekdayOf(one)}</button>)}
        {rest.length > 1 && <button type="button" className="oh-win-quiet" onClick={() => setAlso(also.length === rest.length ? [] : rest)}>{also.length === rest.length ? "None" : "All"}</button>}</div>
      <label><input type="checkbox" checked={weekly} onChange={(event) => setWeekly(event.target.checked)} /> <span>And every week from now</span></label>
    </div>}
    {asked ? <button type="button" className="oh-plan-do" disabled={busy} onClick={() => add(asked)}>Plan it</button> : <>
      <form onSubmit={(event) => { event.preventDefault(); if (form.what.trim()) add({ what: form.what.trim(), with: form.with.trim(), where: form.where.trim(), kind: "other" }); }}>
        <input {...said("what")} aria-label="Something else: what you'll do" placeholder="Something else: what you'll do" />
        <input {...said("with")} aria-label="With (optional)" placeholder="With (optional)" />
        <input {...said("where")} aria-label="Where (optional)" placeholder="Where (optional)" />
        <button type="submit" className="oh-plan-do" disabled={busy || !form.what.trim()}>Add</button>
      </form>
      {suggestions.map(({ group, plans }) => <Ideas key={group} group={group} plans={plans} busy={busy} onAdd={add} />)}
    </>}
  </div>;
}

// `offset`: how many weeks on; `asked`: a plan with somebody, waiting for its day.
export function WeekPage({ game, locked, offset, asked, onAsked }) {
  const records = useRuntimeState("world", selectRecords);
  const today = isGameDate(game.gameDate) ? game.gameDate : "", start = today ? addGameDays(today, offset * 7) : "";
  // The outfits he has saved, for what he wears to a plan (runtime/belongings.js).
  const outfits = useMemo(() => normalizeCharacter(records.character).outfits || [], [records.character]);
  const days = useMemo(() => (start ? weekPlan({ schedule: records.schedule, household: records.household }, start) : []), [records.schedule, records.household, start]);
  const plans = useMemo(() => plansOfWeek(records.schedule, start), [records.schedule, start]);
  // (Where he is on a day like any other is not said on every one of them.)
  const home = useMemo(() => normalizeSchedule(records.schedule).settings.home, [records.schedule]);
  const routines = useMemo(() => routinesOfWeek(records.schedule, start), [records.schedule, start]);
  const suggestions = useMemo(() => planSuggestions(records, { date: today }), [records, today]);
  // (His jobs and the course he is on: they are every week's, and stand over the days.)
  const always = useMemo(() => weeklyWork(records.character), [records.character]);
  const past = useMemo(() => pastPlans(records.schedule, today, 12), [records.schedule, today]);
  const votes = useVoteDays(today);
  const [open, setOpen] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState(""), [sure, setSure] = useState(""), [turning, setTurning] = useState("");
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
    setBusy(true); setError(""); setSure("");
    try {
      assertNoTurnRunning({ kind: "date" });
      await mutateWorldState((world) => withRecordChange(world, { ...world, schedule: change(normalizeSchedule(world?.schedule)) }, { source: "You (Week Planner)", date: today, round: game.round, player: game.country }));
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally { setBusy(false); }
  };
  const add = async (plan, { also = [], weekly = false } = {}) => { if (await write((s) => withPlanOn(s, { ...plan, source: "you" }, [plan.date, ...also], { weekly, from: start }))) { setOpen(""); if (asked) onAsked(null); } };

  if (!start) return <p>The game has no date yet.</p>;
  return <div className="oh-plan-week">
    {locked && <p>In a shared game the host keeps the plans.</p>}
    <EarthWaits kind="date" />
    {error && <p role="alert" className="oh-plan-wrong">{error}</p>}
    {!locked && <CatchUpStrip compact date={ahead} gameDate={today} />}
    {asked && !locked && <div className="ohc-card oh-plan-asked" data-oh-week-asked=""><p><b data-no-translate>{asked.what}</b> <span>Press + Plan on the day you want.</span></p><button type="button" className="oh-win-quiet" onClick={() => onAsked(null)}>Cancel</button></div>}
    {always.length > 0 && <div className="ohc-card oh-plan-always">{always.map((one) => <p key={one.id || one.name}><b data-no-translate>{one.role || one.subject || one.name}</b>{one.role || one.subject ? <span data-no-translate>, {one.name}</span> : null} <em data-no-translate>{one.hours}</em></p>)}</div>}
    <div className="ohc-card oh-plan-days" data-oh-week-panel="">{days.map((day, at) => {
      const own = plans.filter((plan) => plan.date === day.date).sort((a, b) => partOrder(a) - partOrder(b) || String(a.time || "").localeCompare(String(b.time || "")));
      const fixed = day.items.filter((item) => item.kind !== "plan"), said = votes.filter((vote) => vote.date === day.date);
      const place = day.away ? `Away${day.where && day.where !== "away" ? `: ${day.where}` : ""}` : day.where && day.where !== home ? day.where : "";
      return <div key={day.date} data-oh-week-day={day.date}>
        <time><b>{dayWord(day.date, today) === "Today" ? "Today" : weekdayOf(day.date)}</b><em data-no-translate>{shortDate(day.date)}</em></time>
        <div>
          {place && <em className="oh-plan-place" data-no-translate>{place}</em>}{/* (Once for each place, not on every day of it.) */}{day.where !== days[at - 1]?.where && upThere({ schedule: records.schedule }, day.date) && <SeeJourney date={today} />}
          {said.map((vote) => <div key={vote.id} className="oh-plan-line" data-oh-week-vote=""><p><span>{vote.won ? "Counted:" : "Vote:"}</span> <Link to={{ kind: "vote", id: vote.id, name: vote.name }}>{vote.name}</Link>{vote.country ? <span data-no-translate>, {vote.country}</span> : null}</p></div>)}
          {fixed.map((item) => <div key={item.id || item.what} className="oh-plan-line"><p><span>{`${FIXED_WORD[item.kind] || "Work"}:`}</span> <b data-no-translate>{item.what}</b></p>
            {!locked && item.kind === "routine" && (sure === `${day.date}|${item.id}`
              ? <span className="oh-plan-sure"><span>Stop it every week?</span> <button type="button" className="oh-win-quiet" data-danger="" disabled={busy} onClick={() => void write((s) => withoutScheduleEntry(s, item.id))}>Stop</button> <button type="button" className="oh-win-quiet" onClick={() => setSure("")}>Keep</button></span>
              : <button type="button" className="oh-win-quiet" aria-label="Stop this routine" disabled={busy} onClick={() => setSure(`${day.date}|${item.id}`)}>Stop</button>)}
          </div>)}
          {own.map((plan) => <div key={plan.id} className="oh-plan-line" data-status={plan.status}>
            <p><PlanName what={plan.what} who={plan.with} />{plan.where ? <span data-no-translate>, {plan.where}</span> : null}<span>, </span>{plan.time ? <span data-no-translate>{timeLabel(plan.time)}</span> : <span>{PART_SAID[plan.part] || "any time"}</span>}
              {plan.status === "planned" && plan.outfit && <em><span>Wearing</span> <span data-no-translate>{plan.outfit}</span></em>}
              {plan.status !== "planned" && <em data-no-translate>{plan.status === "done" ? "Done" : "Missed"}{plan.outcome ? `: ${plan.outcome}` : ""}</em>}</p>
            {!locked && plan.status === "planned" && plan.with && <HeIsAway date={today} on={plan.date} who={plan.with} round={game.round} player={game.country} button={{ className: "oh-win-quiet" }} />}
            {!locked && <span className="oh-plan-press">
              {/* Today's date with someone: an evening with them (evening/Evening.jsx). */}
              {plan.status === "planned" && plan.kind === "date" && plan.with && day.date === today && <button type="button" className="oh-win-quiet" onClick={() => askForEvening({ with: peopleOfPlan(plan)[0], along: peopleOfPlan(plan).slice(1), at: "bar", place: plan.where || "", plan: plan.id })}>Start the night</button>}
              {turning === plan.id ? <>
              {plan.status === "planned" && outfits.length > 0 && <select value={plan.outfit || ""} disabled={busy} aria-label={`What to wear to ${plan.what}`} onChange={(event) => { const outfit = event.target.value; void write((s) => withPlan(s, { ...plan, outfit })); }}>
                <option value="">What to wear</option>{outfits.map((outfit) => <option key={outfit.id} value={outfit.name}>{outfit.name}</option>)}
              </select>}
              {/* A routine of it, on each day of the week it is planned: the Schedule's, kept every week from now. */}
              {plan.status === "planned" && <button type="button" className="oh-win-quiet" title="Do this every week: it becomes a routine on these days, and you never plan it again" disabled={busy} onClick={() => void write((s) => withPlanAsRoutine(s, plan.id, start))}>Every week</button>}
              <button type="button" className="oh-win-quiet" data-danger="" aria-label={`Remove ${plan.what}`} disabled={busy} onClick={() => void write((s) => withoutPlan(s, plan.id))}>Remove</button>
                <button type="button" className="oh-win-quiet" onClick={() => setTurning("")}>Done</button>
              </> : <button type="button" className="oh-win-quiet" aria-label={`Change ${plan.what}`} onClick={() => setTurning(plan.id)}>Change</button>}
            </span>}
          </div>)}
          {day.nights.length > 0 && <div className="oh-plan-line"><p><span>Night:</span> <Names names={day.nights} /></p></div>}
          {!place && !said.length && !fixed.length && !own.length && !day.nights.length && <p className="oh-plan-free">Nothing yet.</p>}
          {open === day.date && !locked && <Picker date={day.date} week={days.map((one) => one.date)} asked={asked} suggestions={suggestions} busy={busy} onAdd={(plan, more) => void add(plan, more)} onClose={() => setOpen("")} />}
        </div>
        {!locked && open !== day.date && <button type="button" className="oh-win-quiet oh-plan-add" aria-label={`Plan something on ${weekdayOf(day.date)}`} disabled={busy} onClick={() => setOpen(day.date)}>+ Plan</button>}
      </div>;
    })}</div>
    {!locked && <div className="oh-win-top oh-plan-whole">
      {normalizeSchedule(records.schedule).plans.some((plan) => plan.date < start) && <button type="button" disabled={busy} title="Your last week with plans in it, however many weeks back, onto this one" onClick={() => void write((s) => withLastWeekCopied(s, start))}>Copy my last week</button>}
      {/* His plans alone, or the routines of the week too: those come round every week, so clearing them stops them. */}
      {plans.length + routines.length > 0 && (sure === "week" ? <>
        <span>Clear this week?</span>
        {plans.length > 0 && <button type="button" disabled={busy} data-danger="" onClick={() => void write((s) => withWeekCleared(s, start))}>Plans only</button>}
        {routines.length > 0 && <button type="button" disabled={busy} data-danger="" title="Routines stop for every week, not only this one" onClick={() => void write((s) => withWeekCleared(s, start, { routines: true }))}>{plans.length > 0 ? "Plans and routines" : "Stop these routines"}</button>}
        <button type="button" onClick={() => setSure("")}>Keep</button>
      </> : <button type="button" onClick={() => setSure("week")}>Clear week</button>)}
    </div>}
    <section aria-label="Last time"><small>Last time</small>
      <div className="ohc-card oh-plan-days">{past.length === 0 ? <p>Nothing played out yet. After your next time skip, what came of each plan shows here.</p> : past.map((plan) => <div key={plan.id} data-status={plan.status}>
        <time><b>{weekdayOf(plan.date)}</b><em data-no-translate>{shortDate(plan.date)}</em></time>
        <p><b data-no-translate>{plan.what}</b>{PART_SAID[plan.part] ? <><span>, </span><span>{PART_SAID[plan.part]}</span></> : null}{plan.outcome ? <span data-no-translate>: {plan.outcome}</span> : plan.status === "planned" ? <> <span>(waiting for the next time skip)</span></> : null}</p>
        <span className="oh-win-badge" data-yours={plan.status === "done" ? "" : undefined}>{plan.status === "missed" ? "Missed" : plan.status === "done" ? "Done" : "Waiting"}</span>
      </div>)}</div>
    </section>
  </div>;
}
