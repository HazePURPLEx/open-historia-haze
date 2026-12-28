/*! Open Historia — his ten bars, his form, his three lives and his powers, on the You screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As it was drawn for him (docs/integration/your-stats/plan.md, how-it-looks.webp): each bar says what it does for him now, and what moved it in the
// last month; pressed, what each level gives, what moved it lately and what builds it. He never sets one here: it is all from what he does
// (runtime/yourStats.js, growing.js). Only in a game with the new bars; any other keeps the bars it had (characterScreen.jsx StatBars).
import React, { useState } from "react";
import { BARS, barDoes, barDoesNow, barExtra, barValue, formOf, formWords, herDoes, lastMonth, lately, LEVELS, levelOf, LIVES, POWER_CONTROL, statsAtWork, toNextLevel, waysTo } from "../../runtime/yourStats.js";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { Elsewhere } from "./window/Elsewhere.jsx";
import "./yourBars.css";

const GROUPS = [["body", "Body and mind"], ["people", "People"], ["power", "Power"], ["lives", "Your three lives"]];
const figure = (value) => Math.abs(value).toLocaleString("en-GB", { maximumFractionDigits: 1 });
export const Moved = ({ by }) => <b data-no-translate data-up={by > 0}>{`${by > 0 ? "+" : "−"}${figure(by)}`}</b>;
export const Why = ({ why }) => <span data-no-translate>{why.map((one) => `${one.why}${one.times > 1 ? ` ×${one.times}` : ""}`).join(", ")}</span>;
const Dots = ({ level }) => <span className="oh-stat-dots" role="img" aria-label={`Level ${level} of ${LEVELS.length}`}>{LEVELS.map((each, at) => <i key={each.from} data-on={at < level || undefined} />)}</span>;

// One of them, opened: its levels with his own among them, what is left to the next, what moved it, and what builds it.
const OneBar = ({ world, bar, id, date }) => {
  const value = barValue(world, bar.key), level = levelOf(value), left = Math.ceil(toNextLevel(value)), rows = lately(world, bar.key).slice(0, 8), ways = waysTo(bar.key, world), extra = barExtra(bar.key);
  return <section id={id} className="oh-stat-open" aria-label={bar.label}>
    <h4>What each level gives</h4>
    <ol>{LEVELS.map(({ from }, at) => <li key={from} data-you={at + 1 === level || undefined}>
      <span>{at + 1 === level ? `Level ${at + 1}, you` : `Level ${at + 1}, from ${from}`}</span>
      <span><span data-no-translate>{barDoes(bar.key, at + 1 === level ? value : from)}.</span>{at + 1 === LEVELS.length && extra ? <> <b>And an extra:</b> <span>{extra}</span></> : null}</span>
    </li>)}</ol>
    {left > 0 && <p>{`${left} to the next level.`}</p>}
    {bar.key === "publicProfile" && <Elsewhere bare world={world} part="fame" date={date} />}
    <div className="oh-stat-two">
      <div><h4>Lately</h4>{rows.length === 0 ? <p>Nothing has moved it yet.</p> : <ul>{rows.map((row) => <li key={`${row.why}-${row.on}-${row.by}`}><Moved by={row.by} /><span><Why why={[row]} /></span><em data-no-translate>{formatGameDateReadable(row.on, "D MMM")}</em></li>)}</ul>}</div>
      <div><h4>What builds it</h4><ul>{bar.key === "publicProfile" && <li><span>Press, parties, posts that go round, and what you find out.</span></li>}{ways.map((way) => <li key={way.say}><b data-no-translate>{way.by}</b><span>{way.say}</span></li>)}</ul></div>
    </div>
  </section>;
};

const selectHousehold = (world) => world?.household;
export function YourBars({ world: his, date }) {
  const household = useRuntimeState("world", selectHousehold), world = { ...his, household };
  const [open, setOpen] = useState(""), has = new Set((world?.person?.stats || []).map((stat) => stat?.key));
  const all = [...BARS, ...LIVES.map((one) => ({ ...one, group: "lives" })), ...(world?.character?.powers?.length ? [{ ...POWER_CONTROL, group: "lives" }] : [])].filter((one) => has.has(one.key));
  return <section className="oh-stats" aria-label="Your stats">
    {GROUPS.map(([group, name]) => {
      const bars = all.filter((one) => one.group === group), opened = bars.find((one) => one.key === open);
      return bars.length === 0 ? null : <div key={group}>
        <h3>{name}</h3>
        <div className="oh-stats-row" data-many={bars.length}>{bars.map((bar) => {
          const value = barValue(world, bar.key), moved = lastMonth(world, bar.key, date), hers = herDoes(world, bar.key);
          return <button key={bar.key} type="button" className="oh-stat" aria-expanded={open === bar.key} aria-controls={open === bar.key ? `bar-${bar.key}` : undefined} onClick={() => setOpen((now) => (now === bar.key ? "" : bar.key))}>
            <span className="oh-stat-top"><b>{bar.label}</b><Dots level={levelOf(value)} /><em data-no-translate>{Math.floor(value)}</em></span>
            <span className="oh-stat-line" aria-hidden="true"><i style={{ background: bar.color, width: `${Math.max(1, value)}%` }} /></span>
            <span className="oh-stat-does" data-no-translate>{barDoesNow(world, bar.key)}{hers ? `. ${hers}` : ""}</span>
            {moved && moved.by !== 0 && <span className="oh-stat-moved"><Moved by={moved.by} /> <span>this month:</span> <Why why={moved.why} /></span>}
          </button>;
        })}</div>
        {opened && <OneBar key={opened.key} date={date} world={world} bar={opened} id={`bar-${opened.key}`} />}
      </div>;
    })}
  </section>;
}

// How good a form he is in, beside his name.
export function OnForm({ world, date }) {
  const value = formOf(world, date), { building } = statsAtWork(world, { date }), faster = Math.round((building - 1) * 100);
  return <div className="oh-on-form" data-form={formWords(value)}><b>{value >= 67 ? "On form: great" : value >= 34 ? "On form: good" : "Form: ordinary"}</b><em>{faster > 0 ? `Everything you do builds you ${faster}% faster` : "Rest, family and paid bills put you on form"}</em></div>;
}
