/*! Open Historia — the Plan screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Plan: the week, Actions, what you've promised, what's coming" (docs/integration/one-look/plan.md; HazePURPLEx: "thats perfect",
// 2026-12-23). What stood in the Week Planner, the Actions panel and three pages of Character, in one window, on a phone too. Each keeps what
// it kept, where it kept it.
import React, { useEffect, useState } from "react";
import { usePlanDate } from "./usePlanDate.js";
import { ADVISOR_PROMPT_EVENT } from "../../../runtime/quickCommands.js";
import { inSharedGame } from "../../../multiplayer/client/sharedGameBridge.js";
import { followPersonRequests } from "../personOpen.js";
import { ActionsPanel } from "../actions.jsx";
import { DecisionsTab } from "../deals.jsx";
import { ScheduleTab } from "../schedule.jsx";
import { StandingOrders } from "../standingOrders.jsx";
import { StorylinesTab } from "../storylines.jsx";
import { OneWindow } from "../window/OneWindow.jsx";
import { afresh } from "../window/trail.js";
import { ActionsPage } from "./ActionsPage.jsx";
import { ComingUp } from "./ComingUp.jsx";
import { WeekPage } from "./WeekPage.jsx";
import { YourWord } from "./YourWord.jsx";
import { PLAN_TABS, onWantedPlan, takeWantedPlan } from "./plan.js";
import "./plan.css";

// Where he was last, while the page is open.
let kept = "week";

// (A game played as a country has an Actions button of its own, and calls this Plan.)
export function PlanScreen({ name = "Actions", onOpenAdvisor, onClose }) {
  const game = usePlanDate(), locked = inSharedGame();
  const [tab, setTab] = useState(() => takeWantedPlan() || kept), [asked, setAsked] = useState(null), [offset, setOffset] = useState(0);
  useEffect(() => onWantedPlan(() => { const wanted = takeWantedPlan(); if (wanted) setTab(wanted); }), []);
  // A plan with somebody, asked for on their page: he presses the day he wants it on.
  useEffect(() => followPersonRequests("plan", (request) => { setAsked(request.plan || null); setTab("week"); }), []);
  useEffect(() => { kept = tab; }, [tab]);
  // (What he asks his Advisor from here is in the Advisor's box: this makes way for it.)
  useEffect(() => { window.addEventListener(ADVISOR_PROMPT_EVENT, onClose); return () => window.removeEventListener(ADVISOR_PROMPT_EVENT, onClose); }, [onClose]);
  return <OneWindow name={name} className="oh-plan" tabs={PLAN_TABS} tab={tab} onTab={(key) => { afresh("plan"); setTab(key); }} page={tab} spot={{ screen: "plan", tab }} onClose={onClose}
    beside={tab === "week" && <div className="oh-win-top" role="group" aria-label="Week">{[["This week", 0], ["Next week", 1]].map(([name, weeks]) => <button type="button" key={name} aria-pressed={offset === weeks} onClick={() => setOffset(weeks)}>{name}</button>)}</div>}>
    {tab === "week" && <WeekPage key={offset} game={game} locked={locked} offset={offset} asked={asked} onAsked={setAsked} />}
    {tab === "actions" && <ActionsPanel isOpen onOpenAdvisor={onOpenAdvisor} onClose={onClose} Page={ActionsPage} />}
    {tab === "promised" && <div className="oh-plan-parts">
      <YourWord game={game} />
      <StandingOrders game={game} locked={locked} />
      <section aria-label="What you've settled"><small>What you've settled</small><DecisionsTab game={game} locked={locked} /></section>
      <section aria-label="Still open in your life"><small>Still open in your life</small><StorylinesTab game={game} locked={locked} /></section>
    </div>}
    {tab === "coming" && <ComingUp game={game} />}
    {tab === "days" && <ScheduleTab game={game} locked={locked} />}
  </OneWindow>;
}
