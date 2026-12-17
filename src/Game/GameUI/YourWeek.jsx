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
import { openCharacterTab } from "./characterTabs.js";

const AMBER = "#f2c14e";
const GREEN = "#86efac";
const RED = "#fca5a5";
const SOFT = "rgba(255,255,255,0.62)";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// "2016-01-04" as "4 Jan".
const shortDate = (date) => {
  const [, month, day] = String(date || "").match(/-(\d{2})-(\d{2})$/) || [];
  return month ? `${Number(day)} ${MONTHS[Number(month) - 1] || ""}` : "";
};
const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

const selectSchedule = (world) => world?.schedule;
const selectPerson = (world) => world?.person;
const selectFortuneStat = (world) => normalizeCharacter(world?.character).settings.fortuneStat;

const Section = ({ title, children }) => (
  <div style={{ minWidth: 0 }}>
    <div style={{ color: AMBER, fontSize: "0.66rem", fontWeight: 800, letterSpacing: "0.08em", marginBottom: "0.3rem", textTransform: "uppercase" }}>{title}</div>
    {children}
  </div>
);
const Row = ({ children, colour = "rgba(255,255,255,0.86)" }) => <div style={{ color: colour, fontSize: "0.76rem", lineHeight: 1.45, marginBottom: "0.2rem" }}>{children}</div>;

const count = (value) => Math.abs(Number(value) || 0).toLocaleString("en-GB");
const Up = ({ value, children }) => <span data-no-translate style={{ color: value >= 0 ? GREEN : RED, fontWeight: 700 }}>{value >= 0 ? "+" : "−"}{children}</span>;
const ASKS = { buy: "wants to buy", invest: "wants a slice of", invite: "You're invited", interview: "wants to interview you", sign: "said yes. It's yours to sign", deal: "is waiting for your answer" };

// What waits for his answer, each a button to its page; then what the period did to his businesses and his name
// (runtime/recapBusiness.js): "a what happened screen after each skip" (HazePURPLEx, 2026-12-17).
const Waiting = ({ rows, fmt }) => (
  <div style={{ background: "rgba(242,193,78,0.09)", borderRadius: "9px", gridColumn: "1 / -1", padding: "0.55rem 0.65rem" }}>
    <Section title="Waiting for you">
      {rows.map((row) => (
        <button key={`${row.tab}-${row.who}-${row.what}`} type="button" className="oh-tap-row" onClick={() => openCharacterTab(row.tab)} style={{ background: "transparent", border: "none", color: "rgba(255,255,255,0.9)", cursor: "pointer", display: "block", font: "inherit", fontSize: "0.78rem", lineHeight: 1.45, padding: "0.2rem 0", textAlign: "left", width: "100%" }}>
          <b data-no-translate>{row.who}</b> <span>{ASKS[row.kind]}</span>{row.what ? <> <b data-no-translate>{row.what}</b></> : null}{row.money ? <span data-no-translate style={{ color: GREEN, fontWeight: 700 }}>{` ${fmt(row.money)}${row.percent && row.percent < 100 ? ` / ${row.percent}%` : ""}`}</span> : null}{row.until ? <span style={{ color: SOFT }}>{` · until ${shortDate(row.until)}`}</span> : null} <span aria-hidden="true" style={{ color: AMBER }}>›</span>
        </button>
      ))}
    </Section>
  </div>
);
const Business = ({ business, fmt }) => (<>
  {business.ventures.length > 0 && (
    <Section title="Your businesses">
      {business.ventures.map((row) => (
        <Row key={row.name}><b data-no-translate>{row.name}</b>{row.launched ? <span style={{ color: AMBER, fontWeight: 700 }}> launched</span> : null} {row.change !== 0 && <><Up value={row.change}>{count(row.change)}</Up> <span style={{ color: SOFT }}>{row.unit}</span></>}{row.earned !== 0 && <>{row.change !== 0 ? <span style={{ color: SOFT }}> · </span> : null}<span data-no-translate style={{ color: row.earned >= 0 ? GREEN : RED }}>{fmt(row.earned, { signed: true })}</span></>}</Row>
      ))}
    </Section>
  )}
  {business.companies.length > 0 && (
    <Section title="Your companies">
      {business.companies.map((row) => (
        <div key={row.name}>
          <Row><b data-no-translate>{row.name}</b>{row.bank !== null ? <> <span style={{ color: SOFT }}>has</span> <span data-no-translate>{fmt(row.bank)}</span>{row.bankChange !== 0 && <span data-no-translate style={{ color: row.bankChange > 0 ? GREEN : RED }}>{` (${fmt(row.bankChange, { signed: true })})`}</span>}</> : null}</Row>
          {row.worthChange !== 0 && <Row colour={SOFT}>Worth <span data-no-translate>{fmt(row.worth)}</span> <span data-no-translate style={{ color: row.worthChange > 0 ? GREEN : RED }}>{`(${fmt(row.worthChange, { signed: true })})`}</span></Row>}
          {row.price && <Row colour={SOFT}>Shares <span data-no-translate>{fmt(row.price, { pence: true })}</span> <span data-no-translate style={{ color: row.priceChange >= 0 ? GREEN : RED }}>{`${row.priceChange >= 0 ? "▲" : "▼"} ${Math.abs(row.priceChange)}%`}</span></Row>}
        </div>
      ))}
    </Section>
  )}
  {business.news.length > 0 && (
    <Section title="What came of it">
      {business.news.map((row, index) => (
        <Row key={`${row.what}-${index}`}>
          <b data-no-translate>{row.what}</b>{row.went ? <span style={{ color: row.good ? GREEN : RED }}>{` ${row.went}`}</span> : null}
          {(row.users !== 0 || row.fame > 0 || row.paid !== 0) && <span style={{ color: SOFT }}> · {row.users !== 0 && <span data-no-translate>{`${row.users > 0 ? "+" : "−"}${count(row.users)} ${row.venture}`}</span>}{row.fame > 0 && <span>{` +${row.fame} fame`}</span>}{row.paid !== 0 && <span data-no-translate>{` ${fmt(row.paid, { signed: true })}`}</span>}</span>}
          {row.headline && <div data-no-translate style={{ color: SOFT, fontSize: "0.72rem", fontStyle: "italic" }}>{`“${row.headline.replace(/^["“]|["”]$/g, "")}”`}</div>}
        </Row>
      ))}
    </Section>
  )}
</>);

// `from`, `to`: the period of the turn the Events panel shows. `open`: whether it starts unfolded.
export const YourWeek = ({ from, to, open: startOpen = true }) => {
  const schedule = useRuntimeState("world", selectSchedule);
  const person = useRuntimeState("world", selectPerson);
  const fortuneStat = useRuntimeState("world", selectFortuneStat);
  const recap = useMemo(() => recapFor(schedule, from, to), [schedule, from, to]);
  const [open, setOpen] = useState(startOpen);
  const row = personStatRow(person, fortuneStat);
  const fmt = useMemo(() => moneyWith({ prefix: row?.prefix || "", suffix: row?.suffix || "" }), [row?.prefix, row?.suffix]);
  if (!recap) return null;
  const title = recapTitle(recap.days);
  const done = recap.plans.filter((plan) => plan.status === "done").length;
  return (
    <section
      aria-label={title}
      data-oh-your-week=""
      style={{ background: "rgba(242,193,78,0.05)", border: "1px solid rgba(242,193,78,0.3)", borderRadius: "12px", marginBottom: "0.75rem", padding: open ? "0.75rem 0.85rem 0.6rem" : "0.55rem 0.85rem" }}
    >
      <button
        type="button"
        className="oh-tap-row"
        aria-expanded={open}
        onClick={() => setOpen((now) => !now)}
        style={{ alignItems: "baseline", background: "transparent", border: "none", color: "inherit", cursor: "pointer", display: "flex", gap: "0.5rem", padding: 0, textAlign: "left", width: "100%" }}
      >
        <span style={{ color: AMBER, fontSize: "0.95rem", fontWeight: 800 }}>{title}</span>
        <span style={{ color: SOFT, fontSize: "0.72rem" }}>{shortDate(recap.from)} – {shortDate(recap.to)}</span>
        {!open && (
          <span style={{ color: SOFT, fontSize: "0.72rem", marginLeft: "auto" }}>
            {[startOpen && recap.business?.waiting.length ? `${recap.business.waiting.length} waiting for you` : "", recap.plans.length ? `${done} of ${plural(recap.plans.length, "plan")} done` : "", recap.stats.length ? plural(recap.stats.length, "stat") + " moved" : ""].filter(Boolean).join(" · ")}
          </span>
        )}
        <span aria-hidden="true" style={{ color: SOFT, fontSize: "0.72rem", marginLeft: open ? "auto" : "0.4rem" }}>{open ? "▾" : "▸"}</span>
      </button>
      {open && (
        <div style={{ display: "grid", gap: "0.8rem 1.2rem", gridTemplateColumns: "repeat(auto-fit, minmax(13rem, 1fr))", marginTop: "0.65rem" }}>
          {startOpen && recap.business?.waiting.length > 0 && <Waiting rows={recap.business.waiting} fmt={fmt} />}
          {recap.business && <Business business={recap.business} fmt={fmt} />}
          {recap.places.length > 0 && (
            <Section title="Where you were">
              {recap.places.map((place) => (
                <Row key={`${place.away}-${place.where}`}>{place.where} <span style={{ color: SOFT }}>· {plural(place.days, "day")}{place.away ? " away" : ""}</span></Row>
              ))}
            </Section>
          )}
          {recap.plans.length > 0 && (
            <Section title="Your plans">
              {recap.plans.map((plan, index) => (
                <Row key={`${plan.date}-${index}`}>
                  <span style={{ color: plan.status === "done" ? GREEN : RED, fontWeight: 700 }}>{plan.status === "done" ? "✓" : "✗"}</span>{" "}
                  {plan.what} <span style={{ color: SOFT }}>· {shortDate(plan.date)}{plan.part ? `, ${plan.part}` : ""}</span>
                  {plan.outcome && <div style={{ color: SOFT, fontSize: "0.72rem" }}>{plan.outcome}</div>}
                </Row>
              ))}
            </Section>
          )}
          {recap.stats.length > 0 && (
            <Section title="You">
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem" }}>
                {/* One colour up or down: a stat does not say which way is good (less stress is). */}
                {recap.stats.map((stat) => (
                  <span key={stat.stat} title={stat.from === null ? "" : `${stat.from} → ${stat.to}`} style={{ border: "1px solid rgba(255,255,255,0.22)", borderRadius: "999px", color: "rgba(255,255,255,0.88)", fontSize: "0.72rem", fontWeight: 700, padding: "0.1rem 0.5rem" }}>
                    {stat.stat} <span aria-hidden="true" style={{ color: AMBER }}>{stat.change > 0 ? "▲" : "▼"}</span> {stat.change > 0 ? "+" : "−"}{Math.abs(stat.change)}
                  </span>
                ))}
              </div>
            </Section>
          )}
          {recap.routines.length > 0 && (
            <Section title="Your routines">
              {recap.routines.map((routine) => (
                <Row key={routine.what}>{routine.what} <span style={{ color: SOFT }}>· {routine.sessions} of {routine.of}</span></Row>
              ))}
            </Section>
          )}
          {recap.money && (
            <Section title="Money">
              <Row>
                {recap.money.in > 0 && <span style={{ color: GREEN }}>{fmt(recap.money.in, { signed: true })} in</span>}
                {recap.money.in > 0 && recap.money.out > 0 && <span style={{ color: SOFT }}> · </span>}
                {recap.money.out > 0 && <span style={{ color: RED }}>{fmt(-recap.money.out)} out</span>}
              </Row>
              {recap.money.lines.map((line, index) => (
                <Row key={`${line.text}-${index}`} colour={SOFT}>{line.text} <span style={{ color: line.amount > 0 ? GREEN : RED }}>{fmt(line.amount, { signed: true })}</span></Row>
              ))}
            </Section>
          )}
          {recap.people.length > 0 && (
            <Section title="People">
              <Row>{recap.people.join(", ")}</Row>
            </Section>
          )}
          {recap.nights.length > 0 && (
            <Section title="Nights">
              {recap.nights.map((night) => <Row key={night.name}>{night.name} <span style={{ color: SOFT }}>· {night.count}</span></Row>)}
            </Section>
          )}
        </div>
      )}
    </section>
  );
};

export default YourWeek;
