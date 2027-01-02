/*! Open Historia — the character screen's header, stats, overview and possessions © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Right the charachter screen" (HazePURPLEx, 2026-12-12): the character sheet (character.jsx) as a screen of its own,
// not a corner panel. This module draws the parts that are new: the header (who he is, his age, where he lives, his
// Fortune and how it moved this month), his stats as bars with what builds each (his Schedule's routines, his
// research), the Overview tab, and the Possessions tab as cards in a grid with totals, what he has on at the top (wornPanel.jsx), a search
// and a sort. It only reads the records and writes them through the panel's own `write`, as the rest of the sheet does:
// nothing about what the Advisor reads or files changes here.
//
// A dark dossier look, a warm accent: flat colours only (no gradient, nothing purple).

import React, { useMemo, useState } from "react";
import { HOME_KINDS, homeKindOf, nextHome } from "../../runtime/homeRise.js";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { shortDay } from "./shortDay.js";
import { ageNow, hasStopped } from "../../runtime/ages.js";
import { newestFirst, powerIsOff, monthsBehind, nextBirthday, normalizeCharacter, powerReadiness, withoutCharacterRecord, withCharacterRecord, withPropertyEdit } from "../../runtime/character.js";
import { workersOf } from "../../runtime/workers.js";
import { isProperty } from "../../runtime/property.js";
import { relicsOf } from "../../runtime/space/age/relics.js";
import { isPlaced } from "../../runtime/placeProperty.js";
import { canBeOnHim, isClothing, seenOn, withItemState } from "../../runtime/belongings.js";
import { takeWithHim } from "../../runtime/bodyScreen.js";
import { ACCENT, ACCENT_SOFT, FAINT, GREEN, INK, LINE, RED, SOFT } from "./characterColors.js";
import { SLOT_LABEL, WornPanel } from "./wornPanel.jsx";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { Link } from "./window/Link.jsx";
import { ShipsBehind, useTripsBehind } from "./window/ShipsBehind.jsx";
import { normalizePerson } from "../../runtime/person.js";
import { buildsOf, fadingStats, normalizeSchedule, upThere } from "../../runtime/schedule.js";
import { hasYourStats, isYourBar } from "../../runtime/yourStats.js";
import { monthMove } from "../../runtime/recap.js";
import { withThe } from "../../runtime/withThe.js";
import { FacePick, OwnFaceOr } from "./people/FacePhoto.jsx";
import { OnForm, YourBars } from "./YourBars.jsx";
import { FromResearch } from "../Space/WorthNow.jsx";
import { Belief } from "./people/Belief.jsx";


// The screen's own classes: its layout, and the narrow one for a phone.
const STYLE_ID = "oh-character-screen";
export const ensureScreenStyles = () => {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
  .ohc-screen { background: #0f1318; border: 1px solid rgba(244,241,234,0.1); border-radius: 16px; box-shadow: 0 24px 64px rgba(0,0,0,0.55); color: ${INK}; display: flex; flex-direction: column; left: calc(0.5rem + var(--moved-x, 0px) + min(3.6rem, max(var(--oh-right-drawer-safe-offset, 0px), (78.125rem - 100vw) * 99))); margin: 0 auto; max-width: 1120px; position: fixed; right: calc(0.5rem + var(--oh-right-drawer-safe-offset, 0px) - var(--moved-x, 0px)); top: calc(var(--window-top, 0.75rem) + var(--moved-y, 0px)); bottom: calc(4.75rem + var(--oh-bars-up, 0px) + env(safe-area-inset-bottom, 0px)); z-index: 9998; overflow: hidden; }
  .ohc-header { align-items: center; border-bottom: 1px solid ${LINE}; display: flex; gap: 1rem; padding: 1rem 1.25rem; }
  .ohc-body { display: grid; flex: 1; grid-template-columns: 12.5rem minmax(0, 1fr); min-height: 0; }
  .ohc-nav { border-right: 1px solid ${LINE}; display: flex; flex-direction: column; gap: 0.2rem; overflow-y: auto; padding: 0.8rem 0.6rem; }
  .ohc-nav button { background: transparent; border: none; border-radius: 8px; color: ${SOFT}; cursor: pointer; font: inherit; font-size: 0.82rem; font-weight: 600; padding: 0.5rem 0.7rem; text-align: left; white-space: nowrap; }
  .ohc-nav button:hover { background: rgba(244,241,234,0.05); color: ${INK}; }
  .ohc-nav button[aria-pressed="true"] { background: ${ACCENT_SOFT}; color: ${INK}; box-shadow: inset 2px 0 0 ${ACCENT}; }
  .ohc-pages { display: flex; flex-direction: column; gap: 0.15rem; margin: 0.1rem 0 0.5rem 0.7rem; }
  .ohc-nav .ohc-group-name { color: ${INK}; font-size: 0.88rem; font-weight: 800; width: 100%; }
  .ohc-nav .ohc-group-name[aria-expanded="true"] { color: ${ACCENT}; }
  .ohc-main { min-height: 0; overflow-y: auto; padding: 1rem 1.25rem 1.4rem; }
  .ohc-cards { display: grid; gap: 0.7rem; grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr)); }
  .ohc-card { background: rgba(244,241,234,0.035); border: 1px solid ${LINE}; border-radius: 12px; padding: 0.8rem 0.9rem; }
  .ohc-stats { display: grid; gap: 0.55rem 1rem; grid-template-columns: repeat(auto-fill, minmax(12.5rem, 1fr)); }
  .ohc-figure { text-align: right; }
  /* Clear of the menu button, which stands over the corner. */
  /* (At another Interface size the sum in left does it: a media query looks only at the window.) */
  @media (max-width: 1250px) { .ohc-screen { left: calc(4.1rem + var(--moved-x, 0px)); } }
  @media (max-width: 900px) {
    .ohc-screen { --window-top: 3.9rem; border-radius: 14px; left: calc(0.5rem + var(--moved-x, 0px)); }
    .ohc-header { flex-wrap: wrap; gap: 0.7rem; padding: 0.8rem 3.2rem 0.8rem 0.9rem; position: relative; }
    .ohc-figure { text-align: left; }
    .ohc-close { position: absolute; right: 0.8rem; top: 0.8rem; }
    .ohc-body { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
    .ohc-nav { border-bottom: 1px solid ${LINE}; border-right: none; display: grid; gap: 0.2rem; grid-template-columns: repeat(5, auto); justify-content: space-between; overflow: hidden; padding: 0.5rem; }
    .ohc-group { display: contents; }
    .ohc-nav .ohc-group-name { grid-row: 1; padding: 0.45rem 0.5rem; text-align: center; width: auto; }
    .ohc-nav .ohc-group-name[aria-expanded="true"] { box-shadow: inset 0 -2px 0 ${ACCENT}; border-radius: 0; }
    .ohc-pages { flex-direction: row; grid-column: 1 / -1; grid-row: 2; margin: 0; min-width: 0; overflow-x: auto; }
    .ohc-nav button[aria-pressed="true"] { box-shadow: inset 0 -2px 0 ${ACCENT}; }
    .ohc-main { padding: 0.8rem 0.9rem 1.2rem; }
  }
  `;
  document.head.appendChild(style);
};

const text = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => text(value).toLocaleLowerCase();
export const initialsOf = (name) => text(name).split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]?.toUpperCase() || "").join("") || "?";
// His money in the currency of his Fortune stat (£ in "Fate").
// `pence`: a price, with its pence where it has any (2.99).
export const moneyWith = (cur = {}) => (value, { signed = false, pence = false } = {}) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  const plain = Math.abs(number).toLocaleString("en-GB", { maximumFractionDigits: pence ? 2 : 0, minimumFractionDigits: pence && !Number.isInteger(number) ? 2 : 0 });
  const sign = number < 0 ? "−" : signed && number > 0 ? "+" : "";
  return `${sign}${cur.prefix || ""}${plain}${cur.suffix || ""}`;
};

// The same said short from a million up: £73bn, £2.96bn, £147m.
export const shortMoneyWith = (cur = {}) => { const whole = moneyWith(cur); return (value, { signed = false, ...rest } = {}) => {
  const number = Number(value), size = Math.abs(number), [by, word] = size >= 1e12 ? [1e12, "tn"] : size >= 1e9 ? [1e9, "bn"] : size >= 1e6 ? [1e6, "m"] : [1, ""];
  if (by === 1 || !Number.isFinite(number)) return whole(value, { signed, ...rest });
  const at = size / by, said = (at >= 100 ? Math.round(at) : at >= 10 ? Math.round(at * 10) / 10 : Math.round(at * 100) / 100).toLocaleString("en-GB");
  return `${number < 0 ? "−" : signed ? "+" : ""}${cur.prefix || ""}${said}${word}${cur.suffix || ""}`;
}; };

// --- Who he is ----------------------------------------------------------------------------------
// The top of his Overview, as the page of anybody he knows begins (people/PersonPage.jsx): till 2026-12-24 the head of the whole screen.
export const CharacterHeader = ({ name, sheet, person, home, date, fortune, fmt, onMoney = null, children = null }) => {
  const record = normalizePerson(person);
  const age = ageNow(sheet, date);
  const counts = record.stats.filter((stat) => stat.kind === "number" && !/fortune/i.test(stat.key));
  const skipSaid = useRuntimeState("world", (world) => { const last = world?.schedule?.recaps?.at?.(-1); return last ? `${last.from}|${last.to}` : ""; }), [from, to] = skipSaid.split("|");
  const { moved, since } = monthMove(sheet.ledger, date, { from, to });
  // (Up in space, that is where he is; and where he lives, once he has said so: Space/Him.jsx.)
  const up = useRuntimeState("world", (world) => { const there = upThere(world, date); return there?.lives ? `home: ${there.where}` : ""; }), now = useRuntimeState("world", (world) => { const there = upThere(world, date); return there && !there.lives ? `now: ${there.where}` : ""; });
  const who = [age !== null ? `${age}` : "", sheet.born ? `born ${formatGameDateReadable(sheet.born)}` : "", up || (home ? `lives in ${withThe(home)}` : ""), now].filter(Boolean).join(" · ");
  const money = <><em>Fortune</em><b data-no-translate>{fortune === undefined ? "—" : fmt(fortune)}</b>{moved !== 0 && <em data-no-translate data-down={moved < 0 ? "" : undefined}>{since ? `${fmt(moved, { signed: true })} since ${formatGameDateReadable(since)}` : `${fmt(moved, { signed: true })} this month`}</em>}{sheet.cash > 0 && <em data-no-translate>{fmt(sheet.cash)} in cash</em>}</>;
  return (
    <header className="ohc-card oh-person-hero oh-sheet-hero">
      {/* (Pressed, he puts a photo of himself there, as he does on anybody else's page.) */}
      <FacePick name={name}><span className="oh-face" data-big="" aria-hidden="true" data-no-translate><OwnFaceOr name={name}>{initialsOf(name)}</OwnFaceOr></span></FacePick>
      <div>
        <h3 data-no-translate>{name || "You"}</h3>
        <p data-no-translate={who ? "" : undefined}>{who || "What you own, are and can do, kept by the game."}</p>
        {counts.length > 0 && <div className="oh-sheet-counts">{counts.map((stat) => <span key={stat.key} data-no-translate>{stat.icon ? `${stat.icon} ` : ""}{stat.label} <b>{Number(record.values[stat.key] ?? 0).toLocaleString("en-GB")}</b></span>)}</div>}
        {children ? <div className="oh-person-press">{children}</div> : null}
      </div>
      <div className="oh-sheet-side">
        {hasYourStats({ person }) && <OnForm world={{ person, character: sheet }} date={date} />}
        {onMoney ? <button type="button" className="oh-sheet-money" onClick={onMoney}>{money}</button> : <div className="oh-sheet-money">{money}</div>}
      </div>
    </header>
  );
};

// --- His stats ----------------------------------------------------------------------------------
// Each 0–100 stat as a bar, with what moves it by itself: the routines on his Schedule that build it, the research field
// tied to it.
export const StatBars = ({ person, schedule, science }) => {
  const record = normalizePerson(person);
  const s = normalizeSchedule(schedule);
  const fields = Array.isArray(science?.settings?.fields) ? science.settings.fields : [];
  const bars = record.stats.filter((stat) => Number.isFinite(stat.maximum) && stat.maximum <= 100 && stat.kind !== "currency" && !(record.yours && isYourBar(stat.key)));
  if (!bars.length) return null;
  // What a routine built and none keeps up now (schedule.js fadingStats).
  const fading = new Set(fadingStats({ person, schedule }).map((row) => row.key));
  const fadesNow = (stat) => fading.has(fold(stat.key)) || fading.has(fold(stat.label));
  const buildersOf = (stat) => {
    const names = [fold(stat.key), fold(stat.label)];
    const routines = s.entries.filter((entry) => entry.active && buildsOf(entry.builds).some((build) => names.includes(fold(build.stat)))).map((entry) => entry.what);
    const research = fields.filter((field) => field?.stat && names.includes(fold(field.stat))).map((field) => `${text(field.name)} research`);
    return [...routines, ...research];
  };
  return (
    <section aria-label="Your stats" style={{ marginBottom: "1.1rem" }}>
      <div className="ohc-stats">
        {bars.map((stat) => {
          const value = Number(record.values[stat.key] ?? 0);
          const max = stat.maximum || 100;
          const min = Number.isFinite(stat.minimum) ? stat.minimum : 0;
          const share = Math.max(0, Math.min(1, (value - min) / Math.max(1, max - min)));
          const builders = buildersOf(stat);
          return (
            <div key={stat.key}>
              <div style={{ alignItems: "baseline", display: "flex", fontSize: "0.9rem", gap: "0.35rem" }}>
                <span aria-hidden="true" style={{ color: stat.color || ACCENT }}>{stat.icon}</span>
                <span data-no-translate style={{ color: INK, flex: 1, fontWeight: 600 }}>{stat.label}</span>
                <span data-no-translate style={{ color: SOFT, fontVariantNumeric: "tabular-nums" }}>{Math.round(value)}</span>
              </div>
              <div style={{ background: "rgba(244,241,234,0.08)", borderRadius: "999px", height: "6px", marginTop: "0.25rem", overflow: "hidden" }}>
                <div style={{ background: stat.color || ACCENT, borderRadius: "999px", height: "6px", width: `${Math.round(share * 100)}%` }} />
              </div>
              {builders.length > 0 && <div data-no-translate style={{ color: FAINT, fontSize: "0.8rem", marginTop: "0.2rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Built by {builders.slice(0, 3).join(", ")}</div>}
              {builders.length === 0 && fadesNow(stat) && <div style={{ color: "#d97706", fontSize: "0.8rem", marginTop: "0.2rem" }}>Fading: no routine keeps it up</div>}
            </div>
          );
        })}
      </div>
    </section>
  );
};

// --- Overview -----------------------------------------------------------------------------------
const Card = ({ title, children }) => (
  <div className="ohc-card">
    <div style={{ color: FAINT, fontSize: "0.8rem", fontWeight: 800, marginBottom: "0.45rem" }}>{title}</div>
    {children}
  </div>
);
// (`whole`: a name too long for the line goes onto the next, instead of being cut.)
const Line = ({ left, right, tone, whole }) => (
  <div style={{ display: "flex", fontSize: "0.92rem", gap: "0.5rem", padding: "0.12rem 0" }}>
    <span data-no-translate style={{ color: SOFT, flex: 1, minWidth: 0, ...(whole ? {} : { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }) }}>{left}</span>
    {right !== undefined && <span data-no-translate style={{ color: tone || INK, fontWeight: 700 }}>{right}</span>}
  </div>
);

// (Sixteen were on, eight were shown, and nothing said there were more: BUGS.md B-552.)
const POWERS_SHOWN = 8;
export const OverviewTab = ({ sheet, worth, fortune, fmt, date, person, schedule, science, year, posts = [], onPowers = null }) => {
  // His regular money too (a loan, an allowance, rent, bills): it comes and goes every skip like the rest.
  const { in: income, out: costs, tax } = year;
  const trips = useTripsBehind(sheet.ledger);
  const monthly = (income - costs) / 12;
  const lasts = fortune !== undefined && monthly < 0 ? fortune / -monthly : null;
  const worn = sheet.possessions.filter((item) => seenOn(item, sheet.possessions));
  const carried = sheet.possessions.filter((item) => item.carried);
  const next = hasStopped(sheet, date) ? null : nextBirthday(sheet.born, date);
  const studying = sheet.studies.filter((st) => st.status === "attending");
  const working = sheet.jobs.filter((job) => job.status === "working");
  const on = sheet.powers.filter((power) => !powerIsOff(power));
  return (
    <>
      {hasYourStats({ person }) && <YourBars world={{ person, character: sheet }} date={date} />}
      <StatBars person={person} schedule={schedule} science={science} />
      <div className="ohc-cards">
        <Card title="What you believe"><Belief his /></Card>
        <Card title="Worth">
          <div data-no-translate style={{ color: ACCENT, fontSize: "1.3rem", fontWeight: 800, marginBottom: "0.3rem" }}>{fmt(worth.total)}</div>
          <Line left="Fortune" right={fortune === undefined ? "—" : fmt(worth.fortune)} />
          {worth.cash > 0 && <Line left="Cash on you" right={fmt(worth.cash)} />}
          {worth.accounts > 0 && <Line whole left="Your companies' accounts" right={fmt(worth.accounts)} />}
          <Line whole left="Businesses (your share)" right={fmt(worth.businesses)} />
          {worth.centres > 0 && <Line left="Data centres" right={fmt(worth.centres)} />}
          {worth.shares > 0 && <Line left="Shares" right={fmt(worth.shares)} />}
          <Line left="Possessions" right={fmt(worth.possessions)} />
        </Card>
        <Card title="Each year">
          <Line left="Coming in" right={fmt(income)} tone={GREEN} />
          <Line left="Going out" right={fmt(-costs)} tone={RED} />
          {tax > 0 && <Line left="of which income tax" right={fmt(-tax)} tone={RED} />}
          <Line left="Each month, all told" right={fmt(Math.round(monthly), { signed: true })} tone={monthly < 0 ? RED : GREEN} />
          {lasts !== null && <div style={{ color: lasts < 3 ? RED : SOFT, fontSize: "0.86rem", marginTop: "0.3rem" }}>{lasts <= 0 ? "You have no money left to pay your bills." : lasts < 1 ? "At this rate your money runs out within a month." : `At this rate your money lasts about ${Math.floor(lasts).toLocaleString("en-GB")} month${Math.floor(lasts) === 1 ? "" : "s"}.`}</div>}
        </Card>
        <Card title="Education & Work">
          {!studying.length && !working.length && !posts.length && <Line left="Not studying or working." />}
          {studying.map((st) => <Line key={st.id} whole left={`${st.subject ? `${st.subject}, ` : ""}${st.name}`} right={st.year ? `Year ${st.year}` : undefined} />)}
          {working.map((job) => <Line key={job.id} whole left={`${job.role ? `${job.role}, ` : ""}${job.name}`} right={job.pay ? `${fmt(job.pay)} a year` : undefined} />)}
          {/* His offices, his seats and the companies that pay him (runtime/posts.js). */}
          {posts.map((post) => <Line key={post.key} whole left={[post.title, post.at].filter(Boolean).join(", ")} right={post.pay ? `${fmt(post.pay)} a year` : undefined} />)}
        </Card>
        <Card title="Wearing now">
          {!worn.length && <Line left="Nothing marked as worn." />}
          {worn.map((item) => <Line key={item.id} whole left={item.name} />)}
          {carried.length > 0 && <div style={{ color: SOFT, fontSize: "0.86rem", marginTop: "0.35rem" }}>On you: <span data-no-translate>{carried.map((item) => item.name).join(", ")}</span></div>}
        </Card>
        <Card title="Powers">
          {!sheet.powers.length && <Line left="No powers recorded." />}
          {on.slice(0, POWERS_SHOWN).map((power) => {
            const readiness = powerReadiness(power, date);
            return <Line key={power.id} whole left={power.name} right={readiness ? (readiness.ready ? "Ready" : "Not ready") : undefined} tone={readiness && !readiness.ready ? RED : GREEN} />;
          })}
          {on.length > POWERS_SHOWN && onPowers && <div style={{ marginTop: "0.35rem" }}><button type="button" onClick={onPowers} style={{ background: "none", border: 0, color: ACCENT, cursor: "pointer", font: "inherit", fontSize: "0.86rem", padding: 0 }}>{`Show all ${on.length}`}</button></div>}
          {sheet.powers.some(powerIsOff) && <div style={{ color: SOFT, fontSize: "0.86rem", marginTop: "0.35rem" }}>Off: <span data-no-translate>{sheet.powers.filter(powerIsOff).map((power) => power.name).join(", ")}</span></div>}
        </Card>
        <Card title="Health">
          <Line whole left={sheet.health.condition || "Well"} />
          {sheet.health.injuries.map((injury) => <Line key={injury.id} whole left={injury.what} right={injury.heals ? `heals ${shortDay(injury.heals)}` : undefined} />)}
          {next && <div style={{ color: SOFT, fontSize: "0.86rem", marginTop: "0.35rem" }}>{`${next.turns} on ${formatGameDateReadable(next.date)}.`}</div>}
        </Card>
        <Card title="Money in and out">
          {!sheet.ledger.length && <Line left="Nothing yet." />}
          {/* A cash line moves his pocket, not his bank: its amount is its cash. */}
          {newestFirst(sheet.ledger).slice(0, 6).map((line, index) => {
            const sum = line.amount || line.cash || 0;
            return <React.Fragment key={`${line.date}${index}`}><Line whole left={`${line.text}${!line.amount && line.cash ? " (cash)" : ""}`} right={fmt(sum, { signed: true })} tone={sum < 0 ? RED : GREEN} /><ShipsBehind trips={trips.get(line)} fmt={fmt} /></React.Fragment>;
          })}
        </Card>
      </div>
    </>
  );
};

// --- Possessions --------------------------------------------------------------------------------
const SORTS = [["category", "By category"], ["value", "Most valuable"], ["name", "Name"]];
const worthOf = (item) => (Number(item.value) || 0) * (Number(item.quantity) || 1);

// One of his things as a card: what it is worth and costs, a property's own (runtime/property.js), Edit and Remove.
// The Possessions tab's and the Properties tab's.
// `onPlace`: a property's, to put it on the map or move it there (`placed`: whether it is on it).
const PossessionCard = ({ item, withCategory, locked, fmt, write, onEdit, date = "", placed = true, onPlace = null, shows = "" }) => {
  const [sure, setSure] = useState("");
  const put = (state) => write((c) => normalizeCharacter(withItemState(normalizeCharacter(c), item.id, state, { date })));
  const take = () => write((c) => normalizeCharacter(takeWithHim(normalizeCharacter(c), item.id, { date })));
  // Its history (runtime/belongings.js): who gave it to him, when he got it, when he last had it on.
  const history = [
    item.from ? `From ${item.from}` : "",
    item.got ? `Got ${formatGameDateReadable(item.got)}` : "",
    item.lastWorn && !item.wearing ? `Last worn ${formatGameDateReadable(item.lastWorn)}` : "",
  ].filter(Boolean).join(" · ");
  return (
  <div className="ohc-card" data-thing={item.id} style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
    <div style={{ alignItems: "baseline", display: "flex", gap: "0.4rem" }}>
      <span data-no-translate style={{ flex: 1, fontSize: "1.02rem", fontWeight: 700, minWidth: 0 }}>{item.quantity > 1 ? `${item.quantity}× ` : ""}{item.name}</span>
      {item.wearing && <span style={{ background: ACCENT_SOFT, borderRadius: "999px", color: ACCENT, fontSize: "0.76rem", fontWeight: 800, padding: "0.08rem 0.45rem" }}>Wearing</span>}
      {item.carried && <span style={{ background: ACCENT_SOFT, borderRadius: "999px", color: ACCENT, fontSize: "0.76rem", fontWeight: 800, padding: "0.08rem 0.45rem" }}>On you</span>}
      {item.home && <span style={{ background: ACCENT_SOFT, borderRadius: "999px", color: ACCENT, fontSize: "0.76rem", fontWeight: 800, padding: "0.08rem 0.45rem" }}>Home</span>}
      {item.secret && <span style={{ background: "rgba(248,113,113,0.12)", borderRadius: "999px", color: RED, fontSize: "0.76rem", fontWeight: 800, padding: "0.08rem 0.45rem" }}>Secret</span>}
    </div>
    {withCategory && <span data-no-translate style={{ color: FAINT, fontSize: "0.82rem" }}>{item.category}</span>}
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.2rem 0.9rem", fontSize: "0.88rem" }}>
      {item.value > 0 && <span data-no-translate style={{ color: INK }}>{item.quantity > 1 ? `${fmt(item.value)} each, ${fmt(worthOf(item))}` : fmt(item.value)}</span>}
      {item.upkeep > 0 && <span data-no-translate style={{ color: RED }}>{`${fmt(item.upkeep)} a year`}</span>}
      {item.slot && <span style={{ color: SOFT }}>{SLOT_LABEL[item.slot]}</span>}
      {item.location && !item.wearing && !item.carried && <span data-no-translate style={{ color: SOFT }}>{item.location}</span>}
    </div>
    {history && <div data-no-translate style={{ color: FAINT, fontSize: "0.86rem" }}>{history}</div>}
    {!placed && <div style={{ color: ACCENT, fontSize: "0.86rem", fontWeight: 700 }}>Not on the map yet</div>}
    {shows && <div style={{ color: SOFT, fontSize: "0.86rem" }}>On show here: {shows}</div>}
    {/* A property's own (runtime/property.js): what it cost and is worth now, its mortgage, its tenant, who lives
        there and what work has added. */}
    {(item.heldBy || item.usedBy || item.residents || (item.boughtFor && item.boughtFor !== item.value) || item.owed > 0 || item.let > 0 || item.features?.length) ? (
      <div style={{ display: "flex", flexDirection: "column", gap: "0.15rem", fontSize: "0.86rem" }}>
        {item.heldBy && <span style={{ color: SOFT }}>In the name of <span data-no-translate>{item.heldBy}</span></span>}
        {item.usedBy && <span style={{ color: ACCENT }}>{`${item.use || "Premises"} of `}<Link to={{ kind: "company", name: item.usedBy }}>{item.usedBy}</Link>{item.paidBy ? <> · its costs paid by <span data-no-translate>{item.paidBy}</span></> : null}</span>}
        {item.residents && <span style={{ color: SOFT }}>Who lives there: <span data-no-translate>{item.residents}</span></span>}
        {item.boughtFor > 0 && item.boughtFor !== item.value && <span style={{ color: SOFT }}>Bought for <span data-no-translate>{fmt(item.boughtFor)}</span></span>}
        {item.owed > 0 && <span style={{ color: RED }}>Mortgage: <span data-no-translate>{`${fmt(item.owed)} owed · ${fmt(item.payment)} a month${item.arrears ? ` · ${monthsBehind(item)} month${monthsBehind(item) === 1 ? "" : "s"} behind` : ""}`}</span></span>}
        {item.let > 0 && <span style={{ color: ACCENT }}>Let{item.usedBy || item.tenant ? <> to <span data-no-translate>{item.usedBy || item.tenant}</span></> : null} for <span data-no-translate>{`${fmt(item.let)} a year`}</span></span>}
        {item.features?.length ? <span style={{ color: SOFT }}>Added: <span data-no-translate>{item.features.join(", ")}</span></span> : null}
      </div>
    ) : null}
    {item.notes && <div data-no-translate style={{ color: FAINT, fontSize: "0.86rem", lineHeight: 1.4 }}>{item.notes}</div>}
    {!locked && (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem", justifyContent: "flex-end", marginTop: "auto", paddingTop: "0.2rem" }}>
        {sure === item.id ? (
          <>
            <span style={{ color: SOFT, fontSize: "0.86rem", marginRight: "auto" }}>Remove it?</span>
            <button type="button" onClick={() => { setSure(""); write((c) => withoutCharacterRecord(c, "possessions", item.id)); }} style={smallButton(RED)}>Remove</button>
            <button type="button" onClick={() => setSure("")} style={smallButton(SOFT)}>Keep</button>
          </>
        ) : (
          <>
            {onPlace && <button type="button" onClick={onPlace} style={smallButton(placed ? SOFT : ACCENT)}>{placed ? "Move" : "Place it"}</button>}
            {canBeOnHim(item) && (isClothing(item) || item.wearing) && <button type="button" onClick={() => put(item.wearing ? "away" : "worn")} style={smallButton(ACCENT)}>{item.wearing ? "Take off" : "Wear"}</button>}
            {canBeOnHim(item) && !isClothing(item) && !item.wearing && <button type="button" onClick={() => (item.carried ? put("away") : take())} style={smallButton(ACCENT)}>{item.carried ? "Leave at home" : "Take with you"}</button>}
            <button type="button" onClick={onEdit} style={smallButton(SOFT)}>Edit</button>
            <button type="button" onClick={() => setSure(item.id)} style={smallButton(RED)}>Remove</button>
          </>
        )}
      </div>
    )}
  </div>
  );
};

export const PossessionsTab = ({ sheet, locked, busy, write, writeWorld, fmt, RecordForm, date = "", schedule = null, figure = "" }) => {
  const [find, setFind] = useState("");
  const [sort, setSort] = useState("category");
  const [editing, setEditing] = useState(null);
  const categories = sheet.settings.categories;
  const wanted = fold(find);
  const shown = useMemo(() => {
    // (His robots have a page of their own: robotsTab.jsx.)
    const robots = new Set(workersOf(sheet).map((build) => fold(build.name)));
    const kept = sheet.possessions.filter((item) => !robots.has(fold(item.name)) && (!wanted || [item.name, item.location, item.notes, item.category].some((part) => fold(part).includes(wanted))));
    if (sort === "value") return [...kept].sort((a, b) => worthOf(b) - worthOf(a));
    if (sort === "name") return [...kept].sort((a, b) => a.name.localeCompare(b.name));
    return kept;
  }, [sheet, wanted, sort]);
  const total = shown.reduce((sum, item) => sum + worthOf(item), 0);
  const upkeep = shown.reduce((sum, item) => sum + (Number(item.upkeep) || 0), 0);
  const save = async (values) => { if (await write((c) => withCharacterRecord(c, "possessions", values))) setEditing(null); };
  const form = (initial, key) => (
    <div key={key} style={{ gridColumn: "1 / -1" }}>
      <RecordForm collection="possessions" initial={initial} categories={categories} identities={sheet.identities} busy={busy} onCancel={() => setEditing(null)} onSave={save} />
    </div>
  );
  const cardOf = (item, withCategory) => (editing === item.id ? form(item, item.id)
    : <PossessionCard key={item.id} item={item} withCategory={withCategory} locked={locked} fmt={fmt} date={date} write={write} onEdit={() => setEditing(item.id)} />);
  return (
    <>
      <WornPanel sheet={sheet} schedule={schedule} date={date} locked={locked} busy={busy} write={write} writeWorld={writeWorld} figure={figure} />
      <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.6rem", marginBottom: "0.8rem" }}>
        <input value={find} onChange={(event) => setFind(event.target.value)} placeholder="Search your equipment" aria-label="Search your equipment"
          style={{ background: "rgba(0,0,0,0.3)", border: `1px solid ${LINE}`, borderRadius: "8px", color: INK, flex: "1 1 12rem", font: "inherit", fontSize: "0.95rem", minWidth: 0, padding: "0.45rem 0.65rem" }} />
        <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort"
          style={{ background: "rgba(0,0,0,0.3)", border: `1px solid ${LINE}`, borderRadius: "8px", color: INK, font: "inherit", fontSize: "0.95rem", padding: "0.42rem 0.5rem" }}>
          {SORTS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <span data-no-translate style={{ color: SOFT, fontSize: "0.9rem" }}>
          {`${shown.length} thing${shown.length === 1 ? "" : "s"} · worth ${fmt(total)}${upkeep ? ` · ${fmt(upkeep)} a year to keep` : ""}`}
        </span>
      </div>
      {sort === "category" ? categories.map((category) => {
        const here = shown.filter((item) => item.category === category);
        if (wanted && !here.length) return null;
        const worth = here.reduce((sum, item) => sum + worthOf(item), 0);
        const keep = here.reduce((sum, item) => sum + (Number(item.upkeep) || 0), 0);
        return (
          <section key={category} aria-label={category} style={{ marginBottom: "1.1rem" }}>
            <div style={{ alignItems: "baseline", borderBottom: `1px solid ${LINE}`, display: "flex", gap: "0.6rem", marginBottom: "0.55rem", paddingBottom: "0.3rem" }}>
              <span data-no-translate style={{ color: INK, fontSize: "0.96rem", fontWeight: 800 }}>{category}</span>
              <span data-no-translate style={{ color: FAINT, flex: 1, fontSize: "0.86rem" }}>{here.length ? `${here.length} · ${fmt(worth)}${keep ? ` · ${fmt(keep)} a year` : ""}` : ""}</span>
              {!locked && <button type="button" onClick={() => setEditing(`new:${category}`)} style={smallButton(ACCENT)}>Add</button>}
            </div>
            <div className="ohc-cards">
              {editing === `new:${category}` && form({ category }, `new:${category}`)}
              {here.map((item) => cardOf(item, false))}
            </div>
            {!here.length && editing !== `new:${category}` && <div style={{ color: FAINT, fontSize: "0.88rem" }}>Nothing here.</div>}
          </section>
        );
      }) : (
        <div className="ohc-cards">
          {!locked && editing !== "new:" && <button type="button" onClick={() => setEditing("new:")} className="ohc-card" style={{ color: ACCENT, cursor: "pointer", font: "inherit", fontSize: "0.96rem", fontWeight: 700, minHeight: "4rem" }}>Add something</button>}
          {editing === "new:" && form({ category: categories[0] }, "new:")}
          {shown.map((item) => cardOf(item, true))}
        </div>
      )}
      {wanted && !shown.length && <div style={{ color: FAINT, fontSize: "0.92rem" }}>Nothing matches.</div>}
    </>
  );
};
// --- Properties ----------------------------------------------------------------------------------
// His homes and other property on a tab of their own ("are houses tracked on their own tab", HazePURPLEx,
// 2026-12-15): what they are worth together, what is still owed on them, the rent coming in and the mortgages going out
// a year, then a card for each, his home first. Each card edits everything the game keeps for a property
// (runtime/property.js): the mortgage's monthly payment is worked out from what is owed, the rate and the years.
// His ventures' names, as one string so the tab draws again only when they change.
// The alien relics that stand on show in a home of his (runtime/space/age/relics.js): { <property>: "one; another" }.
const selectShown = (world) => { const at = {}; if (world?.hisSpace?.age?.relics) for (const { name, home } of relicsOf(world)) if (home) at[home] = at[home] ? `${at[home]}; ${name}` : name; return JSON.stringify(at); };
const selectVentureNames = (world) => JSON.stringify((Array.isArray(world?.ventures?.ventures) ? world.ventures.ventures : []).filter((venture) => venture?.stage !== "closed").map((venture) => String(venture?.name || "").trim()).filter(Boolean));
// The people in his life, for who lives at a property: everyone with a card but the dead and the retired.
const selectPeopleNames = (world) => JSON.stringify((Array.isArray(world?.circle?.people) ? world.circle.people : []).filter((person) => !["dead", "retired"].includes(person?.status)).map((person) => String(person?.name || "").trim()).filter(Boolean));
const PROPERTY_FIELDS = [
  ["name", "Name"], ["location", "Where it is"], ["value", "Worth now", "number"], ["upkeep", "Costs a year (bills, upkeep, rent you pay)", "number"],
  ["home", "You live here", "check"], ["homeKind", "What kind of place it is", "homeKind"], ["residents", "Who lives there", "residents"],
  ["owed", "Mortgage still owed", "number"], ["rate", "Mortgage rate (% a year)", "number"], ["years", "Years left on the mortgage", "number"],
  ["let", "Let out for (rent a year)", "number"], ["tenant", "Tenant"],
  ["usedBy", "A business of yours based here", "usedBy"], ["use", "Used as", "use"],
  ["growth", "Value grows a year (%, blank for the usual)", "signed"], ["features", "Work done on it (commas between)"],
  ["heldBy", "In whose name", "holder"], ["secret", "Secret", "check"], ["notes", "Notes"],
];

const Figure = ({ label, value, tone = INK }) => (
  <div className="ohc-card" style={{ display: "grid", gap: "0.15rem", minWidth: 0 }}>
    <span style={{ color: FAINT, fontSize: "0.8rem", fontWeight: 800 }}>{label}</span>
    <span data-no-translate style={{ color: tone, fontSize: "1.08rem", fontWeight: 800 }}>{value}</span>
  </div>
);

// Where he lives and what it lets him do, and the step up from it (runtime/homeRise.js): "a home that grows".
const DOES = { room: "Small parties, and anything up to a big machine in your workshop.", studio: "A place to yourself, and parties for 30.", flat: "A place to yourself, and parties for 40.", house: "10% more from all your staff, and parties for 80.", warehouse: "Room to build a Giant, 20% more from all your staff, and parties for 200.", tower: "Half as much again from all your staff, and parties for 600 that the whole country hears about.", island: "The only place to build a Colossus, and parties the whole world talks about." };
// The step up is a component of its own: with an island there is none, and its price read beside the check for it stopped
// the whole game (BUGS.md B-37).
const NextHome = ({ kind, category, busy, fmt, fortune, onPlace }) => {
  const [buying, setBuying] = useState(false);
  const [name, setName] = useState("");
  const next = HOME_KINDS[kind];
  const short = typeof fortune === "number" && fortune < next.cost;
  const buy = (home) => onPlace({ buy: { name: name.trim() || next.label.replace(/^(A|Your own) (.)/, (_, _article, letter) => letter.toUpperCase()), category, price: next.cost, upkeep: next.upkeep, homeKind: kind, home } });
  const input = { background: "rgba(0,0,0,0.35)", border: `1px solid ${LINE}`, borderRadius: "8px", boxSizing: "border-box", color: INK, flex: "1 1 140px", font: "inherit", fontSize: "0.92rem", minWidth: 0, padding: "0.35rem 0.5rem" };
  const buyStyle = { ...smallButton(ACCENT), opacity: short ? 0.5 : 1 };
  return (
    <div style={{ borderTop: `1px solid ${LINE}`, marginTop: "0.5rem", paddingTop: "0.5rem" }}>
      <div style={{ color: INK, fontSize: "0.96rem", fontWeight: 700 }}><span>Next:</span> <span>{next.label}</span>, <span data-no-translate>{fmt(next.cost)}</span></div>
      <div style={{ color: SOFT, fontSize: "0.9rem" }}>{DOES[kind]} <span>{`It costs ${fmt(next.upkeep)} a year to run.`}</span></div>
      {onPlace && (buying ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.45rem" }}>
          <input aria-label="What you call it" placeholder="What you call it" value={name} onChange={(event) => setName(event.target.value)} style={input} />
          <button type="button" disabled={busy || short} onClick={() => buy(true)} style={buyStyle}>Buy it and move in</button>
          <button type="button" disabled={busy || short} onClick={() => buy(false)} style={buyStyle}>Just buy it</button>
          <button type="button" onClick={() => setBuying(false)} style={smallButton(SOFT)}>Not now</button>
          <span style={{ color: short ? RED : FAINT, flexBasis: "100%", fontSize: "0.88rem" }}>{short ? "You can't afford it outright. Add it below with a mortgage, tick \"You live here\" and pick what kind of place it is." : "You pick the spot on the map next."}</span>
        </div>
      ) : <button type="button" onClick={() => setBuying(true)} style={{ ...smallButton(ACCENT), marginTop: "0.45rem" }}>Move up</button>)}
    </div>
  );
};
const HomeRise = ({ sheet, category, busy, fmt, fortune, onPlace }) => {
  const kind = homeKindOf(sheet);
  const next = nextHome(kind);
  return (
    <div className="ohc-card" data-oh-home-rise="" style={{ marginBottom: "0.8rem" }}>
      <div style={{ color: FAINT, fontSize: "0.8rem", fontWeight: 800 }}>Where you live</div>
      <div style={{ color: INK, fontSize: "1.08rem", fontWeight: 800 }}>{HOME_KINDS[kind].label}</div>
      <div style={{ color: SOFT, fontSize: "0.9rem" }}>{DOES[kind]}</div>
      {next && <NextHome key={next} kind={next} category={category} busy={busy} fmt={fmt} fortune={fortune} onPlace={onPlace} />}
    </div>
  );
};

// `near`: the homes to rent or buy where he lives (you/HomesNear.jsx).
// `onPlace`: closes the screen for him to click the map (Map/placingProperty.js): { buy } or { id }.
export const PropertiesTab = ({ sheet, locked, busy, write, fmt, RecordForm, fortune, onPlace, near = null }) => {
  const [editing, setEditing] = useState(null);
  // His companies and ventures, for a property one of them is based in ("add business properties or a head office",
  // HazePURPLEx, 2026-12-16).
  const ventureNames = useRuntimeState("world", selectVentureNames);
  const people = JSON.parse(useRuntimeState("world", selectPeopleNames) || "[]"), relics = JSON.parse(useRuntimeState("world", selectShown) || "{}");
  const businesses = useMemo(() => [...new Set([...sheet.businesses.filter((b) => !["closed", "sold"].includes(b.status)).map((b) => b.name), ...JSON.parse(ventureNames || "[]")])], [sheet.businesses, ventureNames]);
  const homes = useMemo(() => sheet.possessions.filter(isProperty)
    .sort((a, b) => (b.home ? 1 : 0) - (a.home ? 1 : 0) || worthOf(b) - worthOf(a)), [sheet.possessions]);
  const category = sheet.settings.categories.find((name) => isProperty({ category: name })) || "Properties";
  const sum = (pick) => homes.reduce((total, item) => total + (Number(pick(item)) || 0), 0);
  const worth = sum(worthOf);
  const owed = sum((item) => item.owed);
  const rentIn = sum((item) => item.let);
  const mortgages = sum((item) => (item.owed ? item.payment * 12 : 0));
  const behind = homes.filter((item) => item.arrears > 0);
  const save = (initial) => async (values) => { if (await write((c) => withPropertyEdit(c, values, initial))) setEditing(null); };
  const form = (initial, key) => (
    <div key={key} style={{ gridColumn: "1 / -1" }}>
      <RecordForm collection="possessions" fields={PROPERTY_FIELDS} initial={initial} categories={sheet.settings.categories} identities={sheet.identities} businesses={businesses} people={people} busy={busy} onCancel={() => setEditing(null)} onSave={save(initial)} />
    </div>
  );
  return (
    <>
      <HomeRise sheet={sheet} category={category} busy={busy} fmt={fmt} fortune={fortune} onPlace={locked ? null : onPlace} />
      {near}
      <div style={{ display: "grid", gap: "0.5rem", gridTemplateColumns: "repeat(auto-fill, minmax(8.5rem, 1fr))", marginBottom: "0.8rem" }}>
        <Figure label="Worth" value={fmt(worth)} />
        <Figure label="Still owed" value={fmt(owed)} tone={owed ? RED : INK} />
        <Figure label="Yours after mortgages" value={fmt(worth - owed)} tone={GREEN} />
        <Figure label="Rent in a year" value={fmt(rentIn)} tone={rentIn ? GREEN : INK} />
        <Figure label="Mortgages a year" value={fmt(mortgages)} tone={mortgages ? RED : INK} />
      </div>
      <FromResearch of={["rent"]} />
      {behind.map((item) => (
        <div key={item.id} style={{ color: RED, fontSize: "0.9rem", marginBottom: "0.5rem" }}>
          <span data-no-translate>{item.name}</span>: {`${monthsBehind(item)} month${monthsBehind(item) === 1 ? "" : "s"} behind on its mortgage`}
        </div>
      ))}
      <div style={{ alignItems: "baseline", borderBottom: `1px solid ${LINE}`, display: "flex", gap: "0.6rem", marginBottom: "0.55rem", paddingBottom: "0.3rem" }}>
        <span data-no-translate style={{ color: SOFT, flex: 1, fontSize: "0.88rem" }}>{`${homes.length} propert${homes.length === 1 ? "y" : "ies"}`}</span>
        {!locked && <button type="button" onClick={() => setEditing("new:")} style={smallButton(ACCENT)}>Add a property</button>}
      </div>
      <div className="ohc-cards">
        {editing === "new:" && form({ category }, "new:")}
        {homes.map((item) => (editing === item.id ? form(item, item.id)
          : <PossessionCard key={item.id} item={item} withCategory={false} locked={locked} fmt={fmt} write={write} onEdit={() => setEditing(item.id)}
            shows={relics[item.id] || ""} placed={isPlaced(sheet, item)} onPlace={() => onPlace({ id: item.id })} />))}
      </div>
      {!homes.length && editing !== "new:" && <div style={{ color: FAINT, fontSize: "0.9rem" }}>No property yet. A home you buy or rent, a flat you let out or land you own shows here.</div>}
    </>
  );
};

const smallButton = (tone) => ({ background: "transparent", border: `1px solid ${LINE}`, borderRadius: "999px", color: tone, cursor: "pointer", font: "inherit", fontSize: "0.88rem", fontWeight: 700, minHeight: "2rem", padding: "0.2rem 0.8rem" });
