/*! Open Historia — "Your week": his own period on one card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "add the your week recap" (HazePURPLEx, 2026-12-13): at the top of a time skip's events, what the period did to his
// own life, as the game worked it out (runtime/recap.js): where he was, his plans and how each went, what his routines
// kept up, how his stats moved, the money in and out, the people whose lives touched his, and his nights. Folds to one
// line; open for the newest skip, shut for an older one.
import React, { useMemo, useState } from "react";
import { normalizeCharacter } from "../../runtime/character.js";
import { personStatRow } from "../../runtime/person.js";
import { recapFor, recapTitle } from "../../runtime/recap.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { moneyWith } from "./characterScreen.jsx";
import { creditsSaid } from "../../runtime/space/age/credits.js";
import { barDoes, barExtra, hasYourStats } from "../../runtime/yourStats.js";
import { Moved, Why } from "./YourBars.jsx";
import { MoneyLasts } from "./moneyLasts.jsx";
import { Link } from "./window/Link.jsx";
import { spotOfTab } from "./characterTabs.js";
import { goTo } from "./window/trail.js";
import "./eventsWorkspace.css";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// "2016-01-04" as "4 Jan".
const yearOf = (date) => String(date || "").slice(0, -6);
const shortDate = (date) => {
  const [, month, day] = String(date || "").match(/-(\d{2})-(\d{2})$/) || [];
  return month ? `${Number(day)} ${MONTHS[Number(month) - 1] || ""}` : "";
};
const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

const selectSchedule = (world) => world?.schedule;
const selectPerson = (world) => world?.person;
const selectFortuneStat = (world) => normalizeCharacter(world?.character).settings.fortuneStat;

const Section = ({ title, children }) => <div><small>{title}</small>{children}</div>;
// What it was, and beside it what it came to. (`soft`: a line of less weight.)
const Row = ({ children, said = null, soft = false }) => <div className="oh-week-row" data-soft={soft || undefined}><span>{children}</span>{said !== null && said !== undefined && <b>{said}</b>}</div>;

const count = (value) => Math.abs(Number(value) || 0).toLocaleString("en-GB");
const Up = ({ value, children }) => <span data-no-translate data-up={value >= 0}>{value >= 0 ? "+" : "−"}{children}</span>;
const ASKS = { buy: "wants to buy", invest: "wants a slice of", invite: "You're invited", interview: "wants to interview you", sign: "said yes. It's yours to sign", deal: "is waiting for your answer" };

// What waits for his answer, each a button to its page; then what the period did to his businesses and his name
// (runtime/recapBusiness.js): "a what happened screen after each skip" (HazePURPLEx, 2026-12-17).
const Waiting = ({ rows, fmt }) => (
  <div className="oh-week-waiting">
    <Section title="Waiting for you">
      {rows.map((row) => (
        <button key={`${row.tab}-${row.who}-${row.what}`} type="button" className="oh-win-row oh-tap-row" onClick={() => goTo(spotOfTab(row.tab))}>
          <span><b data-no-translate>{row.who}</b> <span>{ASKS[row.kind]}</span>{row.what ? <> <b data-no-translate>{row.what}</b></> : null}{row.money ? <span data-no-translate data-up="true">{` ${fmt(row.money)}${row.percent && row.percent < 100 ? ` / ${row.percent}%` : ""}`}</span> : null}{row.until ? <span>{` · until ${shortDate(row.until)}`}</span> : null}</span>
          <span aria-hidden="true">›</span>
        </button>
      ))}
    </Section>
  </div>
);
const Company = ({ name }) => <Link to={{ kind: "company", name }}>{name}</Link>;
const Change = ({ value, children }) => <span data-no-translate data-up={value >= 0}>{children}</span>;
const Business = ({ business, fmt }) => (<>
  {business.ventures.length > 0 && (
    <Section title="Your businesses">
      {business.ventures.map((row) => (<React.Fragment key={row.name}>
        <Row said={row.earned !== 0 ? <Change value={row.earned}>{fmt(row.earned, { signed: true })}</Change> : null}>
          <Company name={row.name} />{row.launched ? <b> launched</b> : null}{row.change !== 0 && <> <Up value={row.change}>{count(row.change)}</Up> <span>{Math.abs(row.change) === 1 ? row.unit.replace(/s( a month)?$/, "$1") : row.unit}</span></>}
        </Row>
        {row.opened > 0 && <Row soft said={<Change value={-1}>{fmt(-row.opened, { signed: true })}</Change>}>Of it, on opening new locations</Row>}
      </React.Fragment>))}
    </Section>
  )}
  {business.companies.length > 0 && (
    <Section title="Your companies">
      {business.companies.map((row) => (
        <div key={row.name}>
          <Row said={row.bank !== null ? <><span data-no-translate>{fmt(row.bank)}</span>{row.bankChange !== 0 && <> <Change value={row.bankChange}>{`(${fmt(row.bankChange, { signed: true })})`}</Change></>}</> : null}><Company name={row.name} />{row.bank !== null ? <span> has</span> : null}</Row>
          {row.worthChange !== 0 && <Row soft said={<><span data-no-translate>{fmt(row.worth)}</span> <Change value={row.worthChange}>{`(${fmt(row.worthChange, { signed: true })})`}</Change></>}>Worth</Row>}
          {row.price && <Row soft said={<><span data-no-translate>{fmt(row.price, { pence: true })}</span> <Change value={row.priceChange}>{`${row.priceChange >= 0 ? "▲" : "▼"} ${Math.abs(row.priceChange)}%`}</Change></>}>Shares</Row>}
        </div>
      ))}
    </Section>
  )}
  {business.news.length > 0 && (
    <Section title="What came of it">
      {business.news.map((row, index) => (
        <Row key={`${row.what}-${index}`}>
          <b data-no-translate>{row.what}</b>{row.went ? <span data-up={Boolean(row.good)}>{` ${row.went}`}</span> : null}
          {(row.users !== 0 || row.fame > 0 || row.paid !== 0) && <span> · {row.users !== 0 && <span data-no-translate>{`${row.users > 0 ? "+" : "−"}${count(row.users)} ${row.venture}`}</span>}{row.fame > 0 && <span>{` +${row.fame} fame`}</span>}{row.paid !== 0 && <span data-no-translate>{` ${fmt(row.paid, { signed: true })}`}</span>}</span>}
          {row.headline && <em data-no-translate>{`“${row.headline.replace(/^["“]|["”]$/g, "")}”`}</em>}
        </Row>
      ))}
    </Section>
  )}
</>);

// `from`, `to`: the period of the turn the Events panel shows. `open`: whether it starts unfolded.
export const YourWeek = ({ from, to, open: startOpen = true }) => {
  const schedule = useRuntimeState("world", selectSchedule);
  const person = useRuntimeState("world", selectPerson);
  const fortuneStat = useRuntimeState("world", selectFortuneStat), player = useRuntimeState("game", (game) => String(game?.country ?? ""));
  const recap = useMemo(() => recapFor(schedule, from, to), [schedule, from, to]);
  const [open, setOpen] = useState(startOpen);
  const row = personStatRow(person, fortuneStat);
  const fmt = useMemo(() => moneyWith({ prefix: row?.prefix || "", suffix: row?.suffix || "" }), [row?.prefix, row?.suffix]);
  if (!recap) return null;
  const title = recapTitle(recap.days);
  const done = recap.plans.filter((plan) => plan.status === "done").length;
  // (What came in stands under In, what went out under Out.)
  // (A period between two paydays may have moved no money at all.)
  const moved = recap.money || { lines: [], more: 0 };
  const moneyLines = (which) => moved.lines.filter(which).map((line, index) => <Row key={`${line.text}-${index}`} soft said={<Change value={line.amount > 0 ? 1 : -1}>{fmt(line.amount, { signed: true })}</Change>}>{line.times > 1 ? `${line.text} ×${line.times}` : line.text}</Row>);
  // What the lines under a heading leave of its sum. (One sum for both stood last, so money that came in was read under Out.)
  const smaller = (sum, sign) => { const rest = moved.more ? Math.round((sum - moved.lines.reduce((all, line) => all + Math.max(0, sign * line.amount), 0)) * 100) / 100 : 0; return rest >= 0.5 && <Row soft said={<Change value={sign}>{fmt(sign * rest, { signed: true })}</Change>}>Smaller sums</Row>; };
  return (
    <section className="oh-week" aria-label={title} data-oh-your-week="">
      <button type="button" className="oh-events-fold oh-tap-row" aria-expanded={open} onClick={() => setOpen((now) => !now)}>
        <span><b>{title}</b> <span>{shortDate(recap.from)}{yearOf(recap.from) === yearOf(recap.to) ? "" : ` ${yearOf(recap.from)}`} – {shortDate(recap.to)}{yearOf(recap.from) === yearOf(recap.to) ? "" : ` ${yearOf(recap.to)}`}</span></span>
        {!open && <em>{[startOpen && recap.business?.waiting.length ? `${recap.business.waiting.length} waiting for you` : "", recap.plans.length ? `${done} of ${plural(recap.plans.length, "plan")} done` : "", recap.stats.length ? plural(recap.stats.length, "stat") + " moved" : ""].filter(Boolean).join(" · ")}</em>}
      </button>
      {open && (
        <div className="oh-week-parts">
          {startOpen && recap.business?.waiting.length > 0 && <Waiting rows={recap.business.waiting} fmt={fmt} />}
          {recap.business && <Business business={recap.business} fmt={fmt} />}
          {recap.streets && (
            <Section title="Your streets">
              {recap.streets.won.map((name) => <Row key={name} said={<Change value={1}>yours now</Change>}><span data-no-translate>{name}</span></Row>)}
              {recap.streets.lost.map((name) => <Row key={name} said={<Change value={-1}>lost</Change>}><span data-no-translate>{name}</span></Row>)}
              {recap.streets.left.map((name) => <Row key={name} said="has left the house"><span data-no-translate>{name}</span></Row>)}
            </Section>
          )}
          {recap.places.length > 0 && (
            <Section title="Where you were">
              {recap.places.map((place) => <Row key={`${place.away}-${place.where}`} said={`${plural(place.days, "day")}${place.away ? " away" : ""}`}>{place.where}</Row>)}
            </Section>
          )}
          {recap.plans.length > 0 && (
            <Section title="Your plans">
              {recap.plans.map((plan, index) => (
                <Row key={`${plan.date}-${index}`} said={`${shortDate(plan.date)}${plan.part ? `, ${plan.part}` : ""}`}>
                  <span data-up={plan.status === "done"}>{plan.status === "done" ? "✓" : "✗"}</span> <b>{plan.what}</b>
                  {plan.outcome && <em>{plan.outcome}</em>}
                </Row>
              ))}
            </Section>
          )}
          {(recap.stats.length > 0 || Boolean(recap.credits)) && (
            <Section title="You">
              {recap.stats.filter((stat) => stat.level).map((stat) => <div key={`level-${stat.bar}`} className="oh-week-level"><b><span>{stat.stat}</span><span>{`: level ${stat.level}`}</span></b><span data-no-translate>{barDoes(stat.bar, stat.to)}.</span>{stat.level === 5 && barExtra(stat.bar) ? <> <b>And an extra:</b> <span>{barExtra(stat.bar)}</span></> : null}</div>)}
              {recap.stats.filter((stat) => stat.bar).map((stat) => <Row key={stat.bar}><Moved by={stat.change} /> <b>{stat.stat}</b> {stat.why?.length ? <em><Why why={stat.why} /></em> : null}</Row>)}
              {/* One colour up or down: a stat does not say which way is good (less stress is). */}
              {recap.stats.filter((stat) => !stat.bar).map((stat) => { const money = stat.stat === row?.label; return <Row key={stat.stat} said={money ? fmt(stat.change, { signed: true }) : `${stat.change > 0 ? "+" : "−"}${Math.abs(stat.change).toLocaleString("en-GB", { maximumFractionDigits: 2 })}`}><span title={stat.from === null ? "" : money ? `${fmt(stat.from)} → ${fmt(stat.to)}` : `${stat.from} → ${stat.to}`}>{stat.stat}</span></Row>; })}
              {Boolean(recap.credits) && <Row said={`${recap.credits > 0 ? "+" : "−"}${creditsSaid(Math.abs(recap.credits))}`}>Credits</Row>}
            </Section>
          )}
          {recap.votes?.length > 0 && (
            <Section title="Votes">
              {recap.votes.map((vote) => (
                <Row key={vote.name} said={vote.his ? <Change value={vote.his === "won" ? 1 : -1}>{vote.stood ? (vote.his === "won" ? "You won" : "You lost") : vote.his === "won" ? "Your side won" : "Your side lost"}</Change> : null}>
                  <b data-no-translate>{vote.name}</b> <span data-no-translate>{[vote.won, vote.by].filter(Boolean).join(", ")}</span>
                </Row>
              ))}
            </Section>
          )}
          {recap.routines.length > 0 && (
            <Section title="Your routines">
              {recap.routines.map((routine) => <Row key={routine.what} said={`${routine.sessions} of ${routine.of}`}>{routine.what}</Row>)}
            </Section>
          )}
          {(recap.money || recap.theirs) && (
            <Section title="Money">
              {recap.money && <>
              {recap.money.in > 0 && <Row said={<Change value={1}>{fmt(recap.money.in, { signed: true })}</Change>}><b>In</b></Row>}
              {moneyLines((line) => line.amount > 0)}
              {smaller(recap.money.in, 1)}
              {recap.money.out > 0 && <Row said={<Change value={-1}>{fmt(-recap.money.out)}</Change>}><b>Out</b></Row>}
              {moneyLines((line) => !(line.amount > 0))}
              {smaller(recap.money.out, -1)}
              {recap.money.unpaid > 0 && <Row said={<Change value={-1}>{fmt(recap.money.unpaid)}</Change>}><b>Bills you couldn't pay</b></Row>}
              {recap.money.unpaid > 0 && (recap.money.research > 0 || hasYourStats({ person })) && <Row soft>{recap.money.research > 0 && <>Your research took <span data-no-translate>{fmt(recap.money.research)}</span> meanwhile. It is paid out of whatever you hold, and puts nothing by for your bills. </>}{hasYourStats({ person }) && "A month with a bill unpaid brings you no Trust."}</Row>}
              </>}
              {/* (Of today, so under the newest skip alone.) */}
              {startOpen && <MoneyLasts player={player} date={to} quiet className="oh-week-lasts" />}
              {/* One of his identities' own, in none of the sums above. */}
              {(recap.theirs || []).map((row) => <React.Fragment key={`theirs-${row.name}`}>
                {row.amount > 0 && <Row said={<Change value={1}>{fmt(row.amount, { signed: true })}</Change>}><b data-no-translate>{row.name}</b> <span>took in</span></Row>}
                {row.out > 0 && <Row said={<Change value={-1}>{fmt(-row.out, { signed: true })}</Change>}><b data-no-translate>{row.name}</b> <span>paid out</span></Row>}
              </React.Fragment>)}
              {recap.money?.earlier && <>
                <Row><b>Between this skip and the last</b></Row>
                {recap.money.earlier.lines.map((line, index) => <Row key={`earlier-${index}`} soft said={<Change value={line.amount > 0 ? 1 : -1}>{fmt(line.amount, { signed: true })}</Change>}>{line.times > 1 ? `${line.text} ×${line.times}` : line.text}</Row>)}
                {recap.money.earlier.more && <Row soft said={<Change value={recap.money.earlier.more.amount > 0 ? 1 : -1}>{fmt(recap.money.earlier.more.amount, { signed: true })}</Change>}>{`${recap.money.earlier.more.count} smaller`}</Row>}
              </>}
            </Section>
          )}
          {recap.people.length > 0 && (
            <Section title="People">
              <Row>{recap.people.map((name, index) => <React.Fragment key={name}>{index > 0 ? ", " : ""}<Link to={{ kind: "person", name }}>{name}</Link></React.Fragment>)}</Row>
            </Section>
          )}
          {recap.nights.length > 0 && (
            <Section title="Nights">
              {recap.nights.map((night) => <Row key={night.name} said={night.count}><Link to={{ kind: "person", name: night.name }}>{night.name}</Link></Row>)}
            </Section>
          )}
        </div>
      )}
    </section>
  );
};

export default YourWeek;
