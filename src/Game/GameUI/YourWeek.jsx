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
            {[recap.plans.length ? `${done} of ${plural(recap.plans.length, "plan")} done` : "", recap.stats.length ? plural(recap.stats.length, "stat") + " moved" : ""].filter(Boolean).join(" · ")}
          </span>
        )}
        <span aria-hidden="true" style={{ color: SOFT, fontSize: "0.72rem", marginLeft: open ? "auto" : "0.4rem" }}>{open ? "▾" : "▸"}</span>
      </button>
      {open && (
        <div style={{ display: "grid", gap: "0.8rem 1.2rem", gridTemplateColumns: "repeat(auto-fit, minmax(13rem, 1fr))", marginTop: "0.65rem" }}>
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
