/*! Open Historia — how much each of them wants him, and the log © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The People screen's "Lust" (docs/integration/lust/plan.md on plan/lust), where The log was: his numbers, the week his nights have given him, and each of them by how much she wants him,
// her own numbers a press away with the scene they lead to. The log itself, the nights agreed, his lovers and his black card are whole at the bottom. It is all worked out
// by runtime/lust.js from what is kept already; nothing here is sent to the AI by being read.
import React, { useMemo, useState } from "react";
import { THROAT, keepsBedroom } from "../../../runtime/bedroom.js";
import { HER_OWN, actTotals, blackCardHolders, nightsCount, womenHad } from "../../../runtime/household.js";
import { bonusesNow, bothFree, inOrder, lastForm, lustPage } from "../../../runtime/lust.js";
import { underAges } from "../../../runtime/sceneGate.js";
import { dayPlan, normalizeSchedule } from "../../../runtime/schedule.js";
import { LIVES, hasYourStats } from "../../../runtime/yourStats.js";
import { AffairsTab } from "../affairsTab.jsx";
import { BlackCards, GiveCard, LogTable, RecordList } from "../household.jsx";
import { askForScene } from "../sceneOpen.js";
import { fold } from "./model.js";

const FIRST = 40, percent = (by) => `+${Math.round(by * 100)}%`, LATE = new Set(["evening", "night"]);
const Fold = ({ title, children }) => <details className="ohc-card oh-fold"><summary>{title}</summary>{children}</details>;
const Sum = ({ value, children }) => <span><b data-no-translate>{value.toLocaleString("en-GB")}</b> {children}</span>;
const counted = (her, column) => her.counts.find((one) => one.column === column)?.count || 0;
const since = (days) => (days === 0 ? <span><b>Today</b></span> : <Sum value={days}>{days === 1 ? "day ago" : "days ago"}</Sum>);
// Somewhere else tonight, or with something of his own planned.
const taken = (world, date) => { const day = dayPlan(world, date); return Boolean(day.away) || day.nights.length > 0 || normalizeSchedule(world?.schedule).plans.some((plan) => plan.date === date && plan.status === "planned" && LATE.has(plan.part)); };

function Her({ her, open, onPress, onOpen, form, scenes, lives }) {
  return <li className="oh-lust-her" data-step={her.step}>
    <button type="button" className="oh-lust-name" aria-expanded={open} onClick={onPress}><strong data-no-translate>{her.name}</strong><em>{her.word}</em><span>{her.mind}</span></button>
    {open && <div className="oh-lust-more">
      <p className="oh-lust-sums"><Sum value={her.nights}>{her.nights === 1 ? "night" : "nights"}</Sum><Sum value={counted(her, HER_OWN)}>{counted(her, HER_OWN) === 1 ? "orgasm" : "orgasms"}</Sum>{counted(her, THROAT) === 0 && <Sum value={0}><span data-no-translate>{THROAT}</span></Sum>}{her.counts.filter((one) => one.column !== HER_OWN).map(({ column, count }) => <Sum key={column} value={count}><span data-no-translate>{column}</span></Sum>)}{her.since !== null && since(her.since)}</p>
      <div className="oh-lust-tonight">
        {scenes && (lives ? <><span>Tonight, as the</span>{LIVES.map((life) => <button type="button" key={life.key} data-form={life.key} data-last={form === life.key ? "" : undefined} onClick={() => askForScene({ with: [her.name], start: true, form: life.key })}>{life.label}</button>)}<span data-no-translate>{percent(her.bonus)}</span> <span>for a week</span></>
          : <button type="button" onClick={() => askForScene({ with: [her.name] })}>Start a scene</button>)}
        <button type="button" className="oh-win-quiet" onClick={() => onOpen(her.name)}>Her page</button>
      </div>
    </div>}
  </li>;
}

// `order`: one of runtime/lust.js ORDERS; `near`: the names of those near him today (lifeOnMap.js).
export function LustTab({ world, people, date, open, order, near }) {
  const { circle, household, locked, busy, home: write } = people, [who, setWho] = useState(""), [all, setAll] = useState(false);
  const page = useMemo(() => lustPage(world, date), [world, date]), { needsAge } = page, women = inOrder(page.women, order), lives = hasYourStats(world), scenes = !locked && keepsBedroom(household.bedroom), under = useMemo(() => underAges(world, date), [world, date]);
  const totals = actTotals(household), bonuses = lives ? bonusesNow(world, date) : [], pair = scenes ? bothFree(world, page.women, { near, away: taken(world, date), date }) : null;
  // (A Bride or a girlfriend who is on the lovers' list too: whoever is neither has her card just above.)
  const his = new Set([...household.brides, ...household.girlfriends].map((one) => fold(one.name))), also = household.lovers.filter((lover) => lover.bride || his.has(fold(lover.name)));
  const list = { locked, busy, write, household, onOpen: open }, nights = nightsCount(household), had = womenHad(household).length, first = (name) => name.split(" ")[0];
  return <>
    <section className="oh-lust" aria-label="Lust">
      <p className="oh-lust-sums"><Sum value={had}>{had === 1 ? "woman" : "women"}</Sum><Sum value={nights}>{nights === 1 ? "night" : "nights"}</Sum>{household.log.columns.filter((column) => fold(column) !== HER_OWN && totals[column] > 0).map((column) => <Sum key={column} value={totals[column]}><span data-no-translate>{column}</span></Sum>)}{totals[HER_OWN] > 0 && <Sum value={totals[HER_OWN]}>orgasms, theirs</Sum>}</p>
      {bonuses.length > 0 && <p className="oh-lust-week">{bonuses.map(({ form, by, days, does }) => <span key={form} data-form={form}><b data-no-translate>{percent(by)}</b> <span>{does}</span>, <span>{days === 1 ? "1 day left" : `${days} days left`}</span></span>)}</p>}
      {pair && <div className="oh-lust-pair"><p><b data-no-translate>{pair.map(first).join(" and ")}</b> <span>are both free tonight.</span></p><div>{pair.map((name) => <button type="button" key={name} data-no-translate onClick={() => askForScene({ with: [name] })}>{first(name)}</button>)}<button type="button" onClick={() => askForScene({ with: pair })}>Ask them both</button></div></div>}
      {women.length > 0 ? <ul>{(all ? women : women.slice(0, FIRST)).map((her) => <Her key={her.name} her={her} open={who === her.name} onPress={() => setWho(who === her.name ? "" : her.name)} onOpen={open} form={lastForm(world)} scenes={scenes} lives={lives} />)}</ul> : <p>Nobody yet. Whoever you spend a night with is here after it.</p>}
      {women.length > FIRST && <button type="button" className="oh-win-quiet" onClick={() => setAll(!all)}>{all ? "Show fewer" : <><span>Show all</span> <span data-no-translate>{women.length}</span></>}</button>}
      {needsAge.length > 0 && <p className="oh-people-note"><span>Nobody has written down how old they are, so they aren't on the list yet:</span> {needsAge.map((name) => <button type="button" className="oh-win-quiet" key={name} onClick={() => open(name)} data-no-translate>{name}</button>)}</p>}
    </section>
    <Fold title="The full table"><LogTable household={household} locked={locked || busy} write={write} today={date} onOpen={open} /></Fold>
    <Fold title="Agreed nights"><p className="oh-people-note">Each time skip logs the nights these cover, once for each of them a day.</p><RecordList collection="arrangements" records={household.arrangements} empty="None yet. Add one here, or tell your Advisor." {...list} onOpen={null} /></Fold>
    <Fold title="Lovers, and your black card">
      <AffairsTab household={household} date={date} locked={locked} busy={busy} write={write} onOpen={open} />
      {also.length > 0 && <><small>Lovers who are yours now</small><RecordList collection="lovers" records={also} empty="" {...list} adding={false} /></>}
      <small>Your black card</small><p className="oh-people-note">Everyone holding one. Give one here, on their page, or by telling your Advisor.</p>
      {!locked && <GiveCard household={household} circle={circle} under={under} busy={busy} write={write} />}
      {blackCardHolders(household).length > 0 && <BlackCards household={household} locked={locked || busy} write={write} onOpen={open} />}
    </Fold>
  </>;
}
