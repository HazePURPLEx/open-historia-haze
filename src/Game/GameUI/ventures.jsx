/*! Open Historia — his ventures, on the Character sheet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The player's ventures (runtime/ventures.js) as the Character sheet's Ventures tab: each channel, game, app, podcast,
// book or shop he has started, with its audience, what it brings in a month at that size, its releases out and still
// to come, and how its audience has gone over the last time skips. He can start one, change it, plan a release or
// close it here; the Advisor and the time skips do the same as the story goes. Every change is entered in the history
// of changes as the player's own, with its Undo. Nothing is written while a turn is being worked out, nor in a shared
// game.

import React, { useMemo, useState } from "react";
import { BusinessPanel } from "./enterprise.jsx";
import { keepEditedCompanyDecisions } from "../../runtime/companyDesk.js";
import { companyCashDelta } from "../../runtime/businessAccounts.js";
import { CompanyDesk } from "./companyDesk.jsx";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import {
  withAiStaff, EARNING_STAGES, GROWING_STAGES, ABOUT_MOST, SITE_FULL, SITE_FUNDS, isClientWork, isPlace, askedPrice, fairPrice, priceOver, reachOf, usualOf, MARKETING_LEVELS, MOMENTUMS, VENTURE_KINDS, VENTURE_STAGES, boostOf, churnOf, marketingOf, staffNeeded, STAFF_SHORT_GROWTH, staffCover, businessTrade, capacityOf, expectedMonthly, monthlyIncome, ownerOf, payerOf, routinesOf, shareOf, venturesOwners, normalizeVentures, rateOf, unitOf, withoutRelease, withoutVenture, beforeLaunch, withLaunch, withPlannedRelease, withVenture, withKnown, withSupplier,
} from "../../runtime/ventures.js";
import { RELEASE_SIZES, SIZE_DAYS, TIERS_MOST, USUAL_TIERS, VERDICTS, buzzWord, sizeLabels, tierUsers } from "../../runtime/ventureTiers.js";
import { addGameDays, diffGameDays, formatGameDateReadable, isGameDate } from "../../runtime/gameDates.js";
import { nextBooks, venturePayers } from "../../runtime/businessDays.js";
import { firmSays } from "../../runtime/firmSays.js";
import { withThe } from "../../runtime/hisOffice.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { DateInput } from "./dateInput.jsx";
import { BasedAt, selectPremises } from "./companyAccount.jsx";
import { VentureAbroad } from "./ventureAbroad.jsx";
import { VentureChoices, VentureSentence } from "./ventureStanding.jsx";
import { FirmsForSale } from "./firmsForSale.jsx";
import { VentureRival } from "./ventureNext.jsx";
import { withFirmBought } from "../../runtime/firmsForSale.js";
import { polityDisplayName } from "../../runtime/polityNames.js";
import { withOpenIn, withoutOpenIn } from "../../runtime/ventureAbroad.js";

const selectVentures = (world) => world?.ventures ?? null;
// Who can own a business (ventures.js venturesOwners): his companies and his identities, as one string so the panel
// draws again only when they change.
const selectOwnerNames = (world) => JSON.stringify(venturesOwners(world, ""));
// His routines, for the work they put into each (ventures.js routinesOf), as one string for the same reason.
const selectRoutines = (world) => JSON.stringify(routinesOf(world));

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
  color: active ? "white" : "rgba(255,255,255,0.75)",
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "0.72rem",
  fontWeight: 600,
  padding: "0.3rem 0.75rem",
  whiteSpace: "nowrap",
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
const card = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", marginBottom: "0.55rem", padding: "0.6rem 0.75rem" };
const heading = (label) => <div style={{ ...soft, fontWeight: 700, letterSpacing: "0.06em", margin: "0.7rem 0 0.4rem", textTransform: "uppercase" }}>{label}</div>;
const chip = (tone) => ({
  border: `1px solid ${tone}`,
  borderRadius: "999px",
  color: tone,
  fontSize: "0.65rem",
  fontWeight: 700,
  letterSpacing: "0.05em",
  padding: "0.05rem 0.5rem",
  textTransform: "uppercase",
});
const STAGE_TONE = { idea: "#94a3b8", building: "#fbbf24", launched: "#38bdf8", growing: "#4ade80", big: "#f472b6", fading: "#fb923c", closed: "#64748b" };
const MOMENTUM_WORD = { rising: "▲ Rising", steady: "■ Steady", falling: "▼ Falling" };
const count = (value) => Number(value || 0).toLocaleString("en-GB");
const capital = (text) => String(text || "").charAt(0).toUpperCase() + String(text || "").slice(1);

// The audience over the last time skips, as a row of bars (no chart library: a handful of points).
const PeriodBreakdown = ({ venture, fmt }) => {
  const { last, history } = venture;
  const period = history.at(-1);
  const f = last?.flow;
  if (!f || !Number.isFinite(period?.operatingResult) || f.closing !== period.audience) return null;
  const adjustment = last.spent - last.fixed - last.wages - last.promotion - last.making - (last.rent || 0) - (last.opened || 0);
  return (
    <details style={{ ...soft, color: "#d1d5db", margin: "0.5rem 0" }}>
      <summary style={{ cursor: "pointer" }}>Operating result {fmt(period.operatingResult)} · {period.from} – {period.date}</summary>
      <div>Opening {count(f.opening)} · Organic +{count(f.organic)} · Campaign +{count(f.campaign)} · Launch +{count(f.launch)} · Releases +{count(f.release)}</div>
      <div>Press, referrals and other additions +{count(f.referrals)} · Departures −{count(f.departures)} · Closing {count(f.closing)} · Paying subscribers {count(f.paying)}</div>
      <div>Revenue {fmt(last.revenue)} · Payroll {fmt(last.wages)} · Promotion {fmt(last.promotion)} · Fixed costs {fmt(last.fixed)}</div>
      <div>Production {fmt(last.making)} · Rent {fmt(last.rent || 0)} · New sites {fmt(last.opened || 0)} · Cost adjustment {fmt(Math.round(adjustment * 100) / 100)}</div>
      <div>Total costs {fmt(last.spent)} · Daily result {fmt(period.operatingResult / period.days)}</div>
    </details>
  );
};

const Trend = ({ history }) => {
  const points = history.slice(-12);
  if (points.length < 2) return null;
  const most = Math.max(1, ...points.map((point) => point.audience));
  return (
    <div aria-label="Audience over the last time skips" style={{ alignItems: "flex-end", display: "flex", gap: "3px", height: "28px", margin: "0.35rem 0 0.1rem" }}>
      {points.map((point) => (
        <div key={point.date} title={`${point.date}: ${count(point.audience)}`} style={{ background: "rgba(56,189,248,0.55)", borderRadius: "2px 2px 0 0", flex: "1 1 0", height: `${Math.max(2, Math.round((point.audience / most) * 28))}px`, maxWidth: "18px" }} />
      ))}
    </div>
  );
};

const OWNER_WORD = { identity: "Held under your identity", joint: "Yours together with them", other: "Theirs" };
// Its figures: its audience, what it grows by a month on its own as it is, what a month brings at this size and where
// it goes, its staff, and the last time skip line by line.
const VentureFigures = ({ venture: saved, fmt, owners, manager, routines, held }) => {
  // As his AIs stand now, not at the last time skip.
  const venture = withAiStaff(saved, routines);
  const premisesSaid = useRuntimeState("world", selectPremises);
  // What its owning company's directors do for it (ventures.js companyBoost).
  const boost = boostOf(venture, owners);
  const week = businessTrade(venture, 7, venture.audience, { boost });
  const share = shareOf(venture, owners);
  const month = (monthlyIncome(venture, boost) - venture.costs * boost.costs) * share;
  const last = venture.last;
  const owner = ownerOf(venture, owners);
  const payer = payerOf(venture, owners);
  const grows = GROWING_STAGES.includes(venture.stage) || venture.stage === "fading" ? expectedMonthly(venture, { routines, boost }) : 0;
  const capacity = capacityOf(venture, boost);
  const place = isPlace(venture);
  const client = isClientWork(venture);
  const kind = VENTURE_KINDS[venture.kind];
  const full = (place || client) && venture.audience >= reachOf(venture) * 0.95;
  // Why it loses, or has stopped growing (firmSays.js), where no line below has said so already.
  const why = firmSays(venture, { owners, routines, held, money: fmt });
  // Where a month's money goes: cash goes into a pocket, never a bank or a company's account.
  const where = venture.cash ? (payer.identity ? `${payer.identity}'s pocket a month` : "Into your pocket a month, in cash") : payer.company ? `${payer.company}'s account a month` : payer.identity ? `${payer.identity}'s account a month` : share < 1 ? "Your share a month" : "A month at this size";
  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1.1rem", marginTop: "0.35rem" }}>
        <div><div style={soft}>{capital(unitOf(venture))}</div><div style={{ fontWeight: 700 }}>{count(venture.audience)}{venture.market || place || client ? <span style={soft}> of {count(reachOf(venture))}</span> : null}</div></div>
        {place && <div><div style={soft}>Locations</div><div style={{ fontWeight: 700 }}>{count(venture.sites)}{venture.opening ? <span style={{ color: "#86efac" }}> +{count(venture.opening)}</span> : null}</div></div>}
        <div><div style={soft}>Quality</div><div style={{ fontWeight: 700 }}>{venture.quality}/100</div></div>
        <div><div style={soft}>Momentum</div><div style={{ color: venture.momentum === "rising" ? "#86efac" : venture.momentum === "falling" ? "#fca5a5" : "white", fontWeight: 700 }}>{MOMENTUM_WORD[venture.momentum]}</div></div>
        {buzzWord(venture.buzz) && <div><div style={soft}>What people say</div><div style={{ color: venture.buzz < 0 ? "#fca5a5" : "#86efac", fontWeight: 700 }}>{buzzWord(venture.buzz)}</div></div>}
        {grows !== 0 && <div><div style={soft}>At this pace, a month</div><div style={{ color: grows < 0 ? "#fca5a5" : "#86efac", fontWeight: 700 }}>{grows > 0 ? "+" : "−"}{count(Math.abs(grows))}</div></div>}
        <div><div style={soft}>{where}</div><div style={{ color: month < 0 ? "#fca5a5" : "#86efac", fontWeight: 700 }}>{EARNING_STAGES.includes(venture.stage) ? fmt(month, { signed: true }) : "Not out yet"}</div></div>
        {venture.staff !== null && venture.staff !== undefined && <div><div style={soft}>Staff</div><div style={{ fontWeight: 700 }}>{count(venture.staff)}<span style={soft}> · {fmt(venture.wage)} a year each</span></div></div>}
        {venture.orders > 0 && <div><div style={soft}>{place ? "Visits a week" : "Orders a week"}</div><div style={{ fontWeight: 700 }}>{count(week.orders)}{capacity !== Infinity ? <span style={soft}> of {count(capacity)} it can serve</span> : null}</div></div>}
      </div>
      {last && (
        <div style={soft}>
          Last count: <span style={{ color: venture.earned < 0 ? "#fca5a5" : "#86efac", fontWeight: 700 }}>{fmt(venture.earned, { signed: true })}</span>
          {[
            last.gained ? `${last.gained > 0 ? "+" : "−"}${count(Math.abs(last.gained))} ${unitOf(venture)}` : "",
            last.ads ? `ads ${fmt(last.ads)}` : "",
            last.sold ? `sales ${fmt(last.sold)}${last.sales ? ` (${count(last.sales)})` : ""}` : "",
            last.subs ? `subscriptions ${fmt(last.subs)}` : "",
            last.ordered ? `orders ${fmt(last.ordered)} (${count(last.orders)})` : "",
            last.wages ? `wages −${fmt(last.wages)}` : "",
            last.rent ? `${place ? "rent and bills" : "offices"} −${fmt(last.rent)}` : "",
            last.opened ? `new locations −${fmt(last.opened)}` : "",
            last.spent - last.wages - (last.rent || 0) - (last.opened || 0) > 0.5 ? `costs −${fmt(last.spent - last.wages - (last.rent || 0) - (last.opened || 0))}` : "",
          ].filter(Boolean).map((part) => ` · ${part}`).join("")}
        </div>
      )}
      {why && !(full && why.key === "full") && <div data-no-translate style={{ color: why.losing ? "#fdba74" : "rgba(255,255,255,0.85)", fontSize: "0.8rem", lineHeight: 1.45, margin: "0.2rem 0" }}>{why.says}</div>}
      {venture.opening > 0 && <div style={{ ...soft, color: "#86efac" }}>{`Opening ${count(venture.opening)} more at the next count, for ${fmt(venture.opening * kind.siteCost)}, as far as the money goes.`}</div>}
      {/* Good times where it trades (goodTimes.js): so many more come to a place, so many more join the rest. */}
      {boost.times > 1 && (place || grows > 0) && <div style={{ ...soft, color: "#86efac" }}>{`Good times in ${withThe(venture.country || owners.home)}: ${Math.round((boost.times - 1) * 100)}% more ${place ? "customers" : "people join"}.`}</div>}
      {full && place && !venture.opening && <div style={{ ...soft, color: "#86efac" }}>{venture.auto ? `Full. Open another location to grow, or ${manager} does once what pays for it holds ${fmt(kind.siteCost / SITE_FUNDS)}.` : `Full. Open another location to grow: ${fmt(kind.siteCost)}.`}</div>}
      {full && client && <div style={{ ...soft, color: "#86efac" }}>{venture.auto ? `Its people are fully booked: ${manager} hires as it grows.` : `Its people are fully booked. Take on staff, or hand it to ${manager}, to win more clients.`}</div>}
      {(place || client) && priceOver(venture) > 1.05 && <div style={{ ...soft, color: "#fdba74" }}>It charges more than people think it is worth, so it wins fewer and loses more. Better quality lets it charge more.</div>}
      {(place || client) && venture.known !== "cheap" && EARNING_STAGES.includes(venture.stage) && fairPrice(venture) > askedPrice(venture) * 1.15 && <div style={soft}>{`At this quality it could charge up to ${fmt(fairPrice(venture), { pence: fairPrice(venture) < 100 })} without losing anyone (now ${fmt(askedPrice(venture), { pence: askedPrice(venture) < 100 })}).`}</div>}
      {last?.auto && <div style={{ ...soft, color: "#93c5fd" }} data-no-translate>{last.auto}</div>}
      {marketingOf(venture) !== "none" && <div style={soft}>{`Marketing: ${MARKETING_LEVELS[marketingOf(venture)].label}${!venture.marketing && venture.auto ? ` (${manager}'s choice)` : ""} · ${fmt(week.promo)} a week`}{venture.promo ? <> · <span data-no-translate>{venture.promo}</span></> : ""}</div>}
      {marketingOf(venture) === "none" && venture.promo && <div style={soft}>Running: <span data-no-translate>{venture.promo}</span> · no marketing behind it</div>}
      <BasedAt name={venture.name} premisesSaid={premisesSaid} style={soft} />
      {venture.owner && <div style={soft}>{payer.company ? "Owned by your company" : OWNER_WORD[owner] || "Owned by"}: <span data-no-translate>{venture.owner}</span>{share < 1 ? ` · your share ${Math.round(share * 100)}%` : ""}{payer.company && !venture.cash ? " · its money goes into and out of the company's business account" : owner === "identity" ? (venture.cash ? " · its money goes to that identity's pocket, in cash" : " · its money goes to that identity's account") : ""}</div>}
      {owner === "other" && last && share < 1 && <div style={soft}>{`At the last count it made ${fmt(last.revenue - last.spent, { signed: true })} in all; theirs to keep but for your share.`}</div>}
      {venture.sale > 0 && !EARNING_STAGES.includes(venture.stage) && <div style={soft}>Nothing is sold until it launches.</div>}
      {/* Bills its payer could not cover last time (ventures.js owed), and those who leave a month (churnOf). */}
      {venture.owed > 0 && <div style={{ ...soft, color: "#fca5a5" }}>{`Unpaid bills: ${fmt(venture.owed)}. Until they are paid its staff walk out and its quality and momentum fall. Put money in the account that pays for it.`}</div>}
      {churnOf(venture) > 0 && venture.audience > 0 && GROWING_STAGES.includes(venture.stage) && <div style={soft}>{`About ${(churnOf(venture) * 100).toFixed(1)}% of its ${VENTURE_KINDS[venture.kind]?.unit || "audience"} leave a month: better quality keeps more, a higher price loses more.`}</div>}
      {/* Its staffing need (staffNeeded): short of it, it grows slower and its quality slips. */}
      {staffNeeded(venture, boost) > 0 && (staffCover(venture, boost) < 1
        ? <div style={{ ...soft, color: "#fdba74" }}>{`Short-staffed: ${count(Number(venture.staff) || 0)} of the ${count(staffNeeded(venture, boost))} staff it needs at this size, so it grows at ${Math.round(Math.max(STAFF_SHORT_GROWTH, staffCover(venture, boost)) * 100)}% of its pace and its quality slips. `}{venture.auto ? `${manager} hires to the need as far as its money goes.` : `Take on staff, or hand it to ${manager}.`}</div>
        : <div style={soft}>{`Fully staffed: it needs ${count(staffNeeded(venture, boost))} at this size.`}</div>)}
      {week.lost > 0 && <div style={{ ...soft, color: "#fdba74" }}>{count(week.lost)} orders a week more than it can serve, and lost: take on more staff{venture.auto ? "" : `, or hand it to ${manager}`}.</div>}
      {venture.cash && owner !== "identity" && <div style={{ ...soft, color: payer.company ? "#fdba74" : undefined }}>{payer.company ? `Paid in cash: its takings go into your pocket, not ${payer.company}'s account. Untick Paid in cash for them to go there.` : "Paid in cash, into the owner's pocket: its costs are paid from it too."}</div>}
      {last?.short > 0 && <div style={{ ...soft, color: "#fca5a5" }}>{venture.cash ? "At the last count the cash ran out" : payer.company ? `At the last count ${payer.company}'s account ran out` : "At the last count your Fortune ran out"}: {fmt(last.short)} of its bills went unpaid.</div>}
      {venture.market > 0 && !place && !client && venture.audience >= reachOf(venture) && <div style={{ ...soft, color: "#86efac" }}>It has reached everyone it can where it is: take it somewhere new to grow.</div>}
      {EARNING_STAGES.includes(venture.stage) && !rateOf(venture) && !venture.sale && !(venture.subscription && venture.paying) && !(venture.orders && venture.price) && <div style={soft}>It makes no money yet: set how it makes money (ads, a price, a subscription or orders).</div>}
    </>
  );
};

// Its price tiers: how many are on each, how that moved last time skip, and what each brings a month.
const Tiers = ({ venture, fmt }) => {
  if (!venture.tiers?.length) return null;
  const last = venture.last;
  const change = (name) => last?.tiers?.find((row) => row.name === name)?.change || 0;
  return (
    <div style={{ margin: "0.4rem 0 0.2rem", maxWidth: "34rem" }}>
      {tierUsers(venture.tiers, venture.audience).map((tier) => (
        <div key={tier.name} style={{ alignItems: "center", display: "flex", flexWrap: "wrap", fontSize: "0.8rem", gap: "0.2rem 0.6rem", padding: "0.12rem 0" }}>
          <span style={{ flex: "1 1 7rem", fontWeight: 700 }}><span data-no-translate>{tier.name}</span> <span style={soft}>{tier.price ? `${fmt(tier.price, { pence: true })} a month` : tier.name.toLowerCase() === "free" ? "" : "Free"}</span></span>
          <span style={{ background: "rgba(255,255,255,0.08)", borderRadius: "4px", flex: "2 1 6rem", height: "6px", overflow: "hidden" }} aria-hidden="true"><span style={{ background: tier.price ? "#86efac" : "#38bdf8", display: "block", height: "100%", width: `${Math.max(tier.users ? 1 : 0, tier.share)}%` }} /></span>
          <span style={{ minWidth: "4rem", textAlign: "right" }}>{count(tier.users)}</span>
          <span style={{ ...soft, color: change(tier.name) < 0 ? "#fca5a5" : "#86efac", minWidth: "3.5rem", textAlign: "right" }}>{change(tier.name) ? `${change(tier.name) > 0 ? "+" : "−"}${count(Math.abs(change(tier.name)))}` : ""}</span>
          <span style={{ ...soft, minWidth: "4.5rem", textAlign: "right" }}>{tier.price ? fmt((tier.users * tier.price * venture.cut) / 100) : ""}</span>
        </div>
      ))}
      {(last?.up > 0 || last?.down > 0) && <div style={soft}>{[last.up > 0 ? `${count(last.up)} moved up a tier at the last count` : "", last.down > 0 ? `${count(last.down)} moved down` : ""].filter(Boolean).join(" · ")}</div>}
    </div>
  );
};
// The tiers as the form edits them: a name and a price each, and how many percent are on it (the cheapest has the rest).
const TierFields = ({ tiers, onChange }) => {
  const set = (index, key) => (event) => onChange(tiers.map((tier, at) => (at === index ? { ...tier, [key]: event.target.value } : tier)));
  return (
    <div style={{ display: "grid", gap: "0.35rem" }}>
      {tiers.map((tier, index) => (
        <div key={index} style={{ alignItems: "end", display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
          <label style={{ display: "grid", flex: "2 1 120px", gap: "0.2rem" }}><span style={soft}>Tier</span><input value={tier.name} onChange={set(index, "name")} placeholder="Free, Premium, Pro…" style={field} /></label>
          <label style={{ display: "grid", flex: "1 1 80px", gap: "0.2rem" }}><span style={soft}>Price a month</span><input type="number" min="0" step="0.01" value={tier.price} onChange={set(index, "price")} style={field} /></label>
          <label style={{ display: "grid", flex: "1 1 80px", gap: "0.2rem" }}><span style={soft}>On it now (%)</span><input type="number" min="0" max="100" step="0.1" value={index === 0 || tier.share === "" || tier.share === undefined ? "" : Number(tier.share) && Math.round(Number(tier.share) * 10) / 10 !== Number(tier.share) ? Number(tier.share).toFixed(1) : tier.share} onChange={set(index, "share")} disabled={index === 0} placeholder={index === 0 ? "The rest" : "The game decides"} style={field} /></label>
          <button type="button" style={action("danger")} onClick={() => onChange(tiers.filter((_, at) => at !== index))} aria-label="Remove tier">×</button>
        </div>
      ))}
      {tiers.length < TIERS_MOST && <button type="button" style={{ ...action(), justifySelf: "start" }} onClick={() => onChange(tiers.length ? [...tiers, { name: "", price: "", share: "" }] : USUAL_TIERS.map((tier) => ({ ...tier, share: "" })))}>{tiers.length ? "+ Add a tier" : "+ Add price tiers"}</button>}
    </div>
  );
};

const EMPTY = { name: "", kind: "youtube", platform: "", stage: "idea", audience: 0, quality: 50, momentum: "steady", rate: "", costs: 0, team: "", about: "", notes: "", started: "",
  orders: "", price: 0, sale: 0, unitCost: 0, cut: 100, capacity: 0, market: 0, promo: "", promoSpend: 0, marketing: "", owner: "", stake: "", cash: false,
  subscription: 0, paying: 0, staff: "", wage: "", auto: false, builtOn: "", sites: 1, siteRent: "" };
// The kinds by how they make money, as the form's list groups them.
const KIND_GROUPS = [["Online and media", (kind) => !kind.type && !["business", "other"].includes(kind.key)], ["Places", (kind) => kind.type === "place"], ["Client work", (kind) => kind.type === "client"], ["Anything else", (kind) => ["business", "other"].includes(kind.key)]]
  .map(([name, fits]) => [name, Object.entries(VENTURE_KINDS).filter(([key, kind]) => fits({ ...kind, key }))]);
// The form's numbers, as numbers (a field left empty is nought).
const TRADE_NUMBERS = ["price", "sale", "unitCost", "cut", "capacity", "market", "promoSpend", "subscription", "paying"];
// The form's values as a venture: its orders by its kind where none were given (a business one a week), its staff
// untracked and its wage its kind's where left empty.
const fromForm = (values) => ({
  ...values,
  ...Object.fromEntries(TRADE_NUMBERS.map((key) => [key, Number(values[key]) || 0])),
  orders: String(values.orders ?? "").trim() === "" ? (values.kind === "business" ? 1 : 0) : Number(values.orders) || 0,
  staff: String(values.staff ?? "").trim() === "" ? null : Math.max(0, Math.round(Number(values.staff) || 0)),
  wage: String(values.wage ?? "").trim() === "" ? "" : Number(values.wage) || 0,
  stake: values.stake === "" || values.stake === null || values.stake === undefined ? null : Number(values.stake),
  audience: Number(values.audience) || 0,
  quality: Number(values.quality) || 0,
  costs: Number(values.costs) || 0,
  auto: Boolean(values.auto),
  // (Its tiers say what it is paid a month; none left is no subscription.)
  ...(VENTURE_KINDS[values.kind]?.type ? {} : { tiers: (values.tiers || []).filter((tier) => String(tier.name).trim()), subscription: 0, paying: 0 }),
});

// Who can own it, as a choice: him, his companies, his identities, the companies they hold, or someone else (typed).
const OwnerField = ({ value, owners, onChange }) => {
  const companies = (owners.him || []).slice(1).concat(Object.keys(owners.held || {}));
  const known = ["", ...companies, ...(owners.identities || [])];
  const [other, setOther] = useState(!known.includes(value || ""));
  return (
    <div style={{ display: "grid", gap: "0.25rem" }}>
      <select value={other ? "__other" : value || ""} onChange={(event) => { const chosen = event.target.value; if (chosen === "__other") { setOther(true); onChange(""); } else { setOther(false); onChange(chosen); } }} style={field}>
        <option value="">You</option>
        {companies.length > 0 && <optgroup label="Your companies">{companies.map((name) => <option key={name} value={name}>{name}{(owners.accounts || []).includes(name) ? " (account)" : ""}</option>)}</optgroup>}
        {(owners.identities || []).length > 0 && <optgroup label="Your identities">{owners.identities.map((name) => <option key={name} value={name}>{name}</option>)}</optgroup>}
        <option value="__other">Someone else…</option>
      </select>
      {other && <input value={value} onChange={(event) => onChange(event.target.value)} placeholder="Who: your wife, a partner…" style={field} />}
    </div>
  );
};

const VentureForm = ({ initial, others = [], fmt, busy, owners, manager, onSave, onCancel }) => {
  const [values, setValues] = useState({ ...EMPTY, ...initial, rate: initial?.rate ?? "", staff: initial?.staff ?? "", wage: initial?.staff === null || initial?.staff === undefined ? "" : initial?.wage ?? "", orders: initial?.orders ?? "" });
  const set = (key) => (event) => setValues((now) => ({ ...now, [key]: event?.target ? event.target.value : event }));
  const kind = VENTURE_KINDS[values.kind] || VENTURE_KINDS.other;
  const place = kind.type === "place";
  const client = kind.type === "client";
  // A place or client firm picked: its usual prices, staff and rent filled in (ventures.js usualOf).
  const setKind = (event) => { const key = event.target.value; setValues((now) => ({ ...now, kind: key, ...(VENTURE_KINDS[now.kind]?.type && !VENTURE_KINDS[key]?.type ? { orders: "", price: 0, unitCost: 0, subscription: 0, paying: 0, cut: 100, staff: "", wage: "" } : {}), ...usualOf(key), ...(VENTURE_KINDS[key]?.type ? { rate: "", capacity: 0, market: 0, tiers: [] } : {}), ...(key === "app" && !now.tiers?.length ? { tiers: USUAL_TIERS.map((tier) => ({ ...tier, share: "" })) } : {}), sites: 1, siteRent: VENTURE_KINDS[key]?.siteRent ?? "" })); };
  const label = (text, input) => <label style={{ display: "grid", gap: "0.2rem" }}><span style={soft}>{text}</span>{input}</label>;
  const grid = { display: "grid", gap: "0.45rem", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))" };
  const trial = normalizeVentures({ ventures: [{ ...fromForm(values), name: values.name || "Trial", stage: "launched" }] }).ventures[0];
  const month = trial ? businessTrade(trial, 30) : null;
  const grows = trial ? expectedMonthly(trial) : 0;
  // Each marketing level as this one would run it: its growth, the most it can grow a month, and its cost a week at
  // what it takes now (ventures.js MARKETING_LEVELS, marketingWeekly).
  const takings = trial ? businessTrade({ ...trial, marketing: "none", promoSpend: 0 }, 7).revenue : 0;
  const levelText = (key) => {
    const level = MARKETING_LEVELS[key];
    if (!level.share) return level.label;
    return `${level.label}: growth x${level.boost}${level.cap > MARKETING_LEVELS.none.cap ? `, up to ${Math.round(level.cap * 100)}% a month` : ""}, about ${fmt(Math.max(level.floor, level.share * takings))} a week`;
  };
  const unset = values.auto ? `Let ${manager} choose` : values.promoSpend > 0 ? `As before (${fmt(Number(values.promoSpend) || 0)} a week)` : "None";
  return (
    <form style={{ ...card, display: "grid", gap: "0.45rem" }} onSubmit={(event) => { event.preventDefault(); if (values.name.trim()) onSave(values); }}>
      <div style={grid}>
        {label("Name", <input value={values.name} onChange={set("name")} placeholder="What it is called" style={field} autoFocus />)}
        {label("Kind", <select value={values.kind} onChange={setKind} style={field}>{KIND_GROUPS.map(([name, kinds]) => <optgroup key={name} label={name}>{kinds.map(([key, entry]) => <option key={key} value={key}>{entry.label}</option>)}</optgroup>)}</select>)}
        {label("Where it lives", <input value={values.platform} onChange={set("platform")} placeholder="YouTube, the App Store, a high street…" style={field} />)}
        {label("Stage", <select value={values.stage} onChange={set("stage")} style={field}>{VENTURE_STAGES.map((stage) => <option key={stage} value={stage}>{capital(stage)}</option>)}</select>)}
        {label(`Audience (${kind.unit})`, <input type="number" min="0" value={values.audience} onChange={set("audience")} style={field} />)}
        {label("Quality (0–100)", <input type="number" min="0" max="100" value={values.quality} onChange={set("quality")} style={field} />)}
        {label("Momentum", <select value={values.momentum} onChange={set("momentum")} style={field}>{MOMENTUMS.map((m) => <option key={m} value={m}>{capital(m)}</option>)}</select>)}
        {label("Started", <DateInput value={values.started} onChange={set("started")} style={field} />)}
        {others.length > 0 && label("Built on", <select value={values.builtOn || ""} onChange={set("builtOn")} style={field}><option value="">Nothing, it's new</option>{others.map((name) => <option key={name} value={name} data-no-translate>{name}</option>)}</select>)}
        {label("Owned by", <OwnerField value={values.owner} owners={owners} onChange={set("owner")} />)}
        {label("Your share (%)", <input type="number" min="0" max="100" value={values.stake ?? ""} onChange={set("stake")} placeholder="By who owns it" style={field} />)}
      </div>
      {label("What it is (the AI reads this and never changes it)", <textarea value={values.about} onChange={set("about")} rows={3} maxLength={ABOUT_MOST} placeholder="What it does, who it is for, and what it will never do" style={{ ...field, resize: "vertical" }} />)}
      {heading("How it makes money")}
      <div style={grid}>
        {client && label(`Fee a month from each client (usual: ${kind.usual.subscription})`, <input type="number" min="0" value={values.subscription} onChange={set("subscription")} style={field} />)}
        {place && kind.usual.subscription && label(`Membership a month (usual: ${kind.usual.subscription})`, <input type="number" min="0" step="0.01" value={values.subscription} onChange={set("subscription")} style={field} />)}
        {place && kind.usual.price && <>
          {label(`What each spends a visit (usual: ${kind.usual.price})`, <input type="number" min="0" step="0.01" value={values.price} onChange={set("price")} style={field} />)}
          {label(`Visits a week, each regular (usual: ${kind.usual.orders})`, <input type="number" min="0" step="0.05" value={values.orders} onChange={set("orders")} style={field} />)}
          {label(`Cost of what each visit uses (usual: ${kind.usual.unitCost})`, <input type="number" min="0" step="0.01" value={values.unitCost} onChange={set("unitCost")} style={field} />)}
        </>}
        {client && label("You keep after materials (%)", <input type="number" min="0" max="100" value={values.cut} onChange={set("cut")} style={field} />)}
        {!kind.type && <>
        {label(`Ads and in-app money a month, each (usual: ${kind.rate})`, <input type="number" min="0" step="0.001" value={values.rate} onChange={set("rate")} placeholder={String(kind.rate)} style={field} />)}
        {label("Price to buy, once (0: none)", <input type="number" min="0" step="0.01" value={values.sale} onChange={set("sale")} placeholder="A game, a book, a gadget" style={field} />)}
        {label("Orders a week, each customer", <input type="number" min="0" step="0.05" value={values.orders} onChange={set("orders")} placeholder={values.kind === "business" ? "1" : "0"} style={field} />)}
        {label("Average order", <input type="number" min="0" step="0.01" value={values.price} onChange={set("price")} style={field} />)}
        {label("You keep of sales, subscriptions and orders (%)", <input type="number" min="0" max="100" value={values.cut} onChange={set("cut")} style={field} />)}
        {label("Cost to make each sale or order", <input type="number" min="0" step="0.01" value={values.unitCost} onChange={set("unitCost")} style={field} />)}
        </>}
      </div>
      {!kind.type && <><div style={soft}>Price tiers. New people start on the cheapest, and better quality and good releases move more of them up.</div><TierFields tiers={values.tiers || []} onChange={set("tiers")} /></>}
      {heading("Running it")}
      <div style={grid}>
        {place && label("Locations", <input type="number" min="1" max={kind.most} value={values.sites} onChange={set("sites")} style={field} />)}
        {place && label(`Rent and bills a month, each (usual: ${kind.siteRent})`, <input type="number" min="0" value={values.siteRent} onChange={set("siteRent")} placeholder={String(kind.siteRent)} style={field} />)}
        {label(kind.type ? "Other costs a month" : "Running costs a month", <input type="number" min="0" value={values.costs} onChange={set("costs")} style={field} />)}
        {label(trial && staffNeeded(trial) > 0 ? `Staff (needs ${count(staffNeeded(trial))} at this size)` : "Staff (empty: none)", <input type="number" min="0" value={values.staff} onChange={set("staff")} style={field} />)}
        {label(`Wage a year, each (usual: ${kind.wage})`, <input type="number" min="0" value={values.wage} onChange={set("wage")} placeholder={String(kind.wage)} style={field} />)}
        {!kind.type && label("Can serve, orders a week (0: by its staff)", <input type="number" min="0" value={values.capacity} onChange={set("capacity")} style={field} />)}
        {!kind.type && label("Customers it can reach (0: no limit)", <input type="number" min="0" value={values.market} onChange={set("market")} style={field} />)}
        {label("Marketing", (
          <select value={values.marketing || ""} onChange={set("marketing")} style={field}>
            <option value="">{unset}</option>
            {Object.keys(MARKETING_LEVELS).filter((key) => key !== "none" || values.auto || values.promoSpend > 0).map((key) => <option key={key} value={key}>{levelText(key)}</option>)}
          </select>
        ))}
        {label("Offer or campaign it runs (the story's)", <input value={values.promo} onChange={set("promo")} placeholder="Free first order, flyers…" style={field} />)}
      </div>
      <label style={{ alignItems: "center", display: "flex", gap: "0.4rem" }}><input type="checkbox" checked={Boolean(values.auto)} onChange={(event) => set("auto")(event.target.checked)} /><span style={soft}>{`Run by ${manager}: updates, staff and marketing done for you every time skip`}</span></label>
      <label style={{ alignItems: "center", display: "flex", gap: "0.4rem" }}><input type="checkbox" checked={Boolean(values.cash)} onChange={(event) => set("cash")(event.target.checked)} /><span style={soft}>Paid in cash (crime, a cash-only trade): its takings go into a pocket, never a bank or a company's account</span></label>
      {label("Team", <input value={values.team} onChange={set("team")} placeholder="Who helps make it" style={field} />)}
      {label("Notes (one per line)", <textarea value={values.notes} onChange={set("notes")} rows={4} style={{ ...field, resize: "vertical" }} />)}
      {month && (
        <div style={soft}>
          {`At ${count(values.audience)} ${kind.unit}, a month brings ${fmt(month.revenue)}`}
          {[month.ads ? `ads ${fmt(month.ads)}` : "", month.subs ? `subscriptions ${fmt(month.subs)}` : "", month.ordered ? `orders ${fmt(month.ordered)}` : ""].filter(Boolean).map((part) => ` · ${part}`).join("")}
          {`, less ${fmt(month.promo + month.making + month.wages + month.rent + (Number(values.costs) || 0))} to run.`}
          {trial.sale > 0 ? ` Each new one pays ${fmt(trial.sale * trial.cut / 100 - trial.unitCost, { pence: true })} once.` : ""}
          {` Once out, it grows by about ${count(grows)} a month on its own.`}
          {trial && (place || client) ? ` It has room for ${count(reachOf(trial))} ${kind.unit}${client ? " with these staff" : ""}.` : ""}
        </div>
      )}
      {values.rate !== "" && Number(values.rate) > Math.max(0.5, kind.rate * 10) && <div role="alert" style={{ ...soft, color: "#fdba74" }}>{`That is ${fmt(Number(values.rate), { pence: true })} a month from every one of its ${kind.unit}, far past the usual ${kind.rate}. If it is what people pay to buy it, set its price to buy instead.`}</div>}
      <div style={{ display: "flex", gap: "0.4rem", justifyContent: "flex-end" }}>
        <button type="button" style={action()} onClick={onCancel}>Cancel</button>
        <button type="submit" disabled={busy || !values.name.trim()} style={pill(true)}>Save</button>
      </div>
    </form>
  );
};

const ReleaseForm = ({ busy, kind, today, onSave, onCancel }) => {
  const [what, setWhat] = useState("");
  const [date, setDate] = useState("");
  const [size, setSize] = useState("update");
  const [test, setTest] = useState(false);
  const names = sizeLabels(VENTURE_KINDS[kind]?.type);
  // (No day given: as long as one of its size takes to make.)
  const usual = isGameDate(today) ? addGameDays(today, SIZE_DAYS[size]) : "";
  return (
    <form style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.35rem" }} onSubmit={(event) => { event.preventDefault(); if (what.trim()) onSave({ what, date: date || usual, size, test }); }}>
      <input value={what} onChange={(event) => setWhat(event.target.value)} placeholder="The video, episode, update, single…" style={{ ...field, flex: "2 1 200px", width: "auto" }} autoFocus />
      <select value={size} onChange={(event) => setSize(event.target.value)} aria-label="How big it is" style={{ ...field, flex: "1 1 110px", width: "auto" }}>{RELEASE_SIZES.map((key) => <option key={key} value={key}>{names[key]}</option>)}</select>
      <DateInput value={date} onChange={(value) => setDate(value?.target ? value.target.value : value)} style={{ ...field, flex: "1 1 120px", width: "auto" }} />
      <label style={{ ...soft, alignItems: "center", display: "inline-flex", gap: "0.3rem" }} title="Only for you or whoever you send it to: it brings no users"><input type="checkbox" checked={test} onChange={(event) => setTest(event.target.checked)} /> Private test</label>
      <button type="submit" disabled={busy || !what.trim()} style={pill(true)}>{isGameDate(today) && date && diffGameDays(date, today) >= 0 ? "Ship it" : "Plan it"}</button>
      <button type="button" style={action()} onClick={onCancel}>Cancel</button>
    </form>
  );
};

// One not out yet: when it goes public, which only he says (runtime/ventures.js withLaunch).
const LaunchRow = ({ venture, today, busy, locked, onLaunch }) => {
  const [day, setDay] = useState("");
  const held = venture.launch === "hold";
  const says = held ? (venture.launchHold ? "Launch on hold until:" : "Launch on hold") : venture.launch ? `Launches on ${venture.launch}` : "No launch day. It stays private until you launch it.";
  return (
    <div style={{ alignItems: "center", background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.3)", borderRadius: "8px", display: "flex", flexWrap: "wrap", gap: "0.45rem", margin: "0.4rem 0", padding: "0.4rem 0.6rem" }}>
      <span style={{ color: "#fbbf24", flex: "1 1 11rem", fontSize: "0.78rem", fontWeight: 650 }}>{says}{held && venture.launchHold ? <> <span data-no-translate>{venture.launchHold}</span></> : null}</span>
      {!locked && (
        <>
          <button type="button" disabled={busy} style={pill(true)} onClick={() => onLaunch("now")}>Launch now</button>
          <DateInput value={day} onChange={(value) => setDay(value?.target ? value.target.value : value)} aria-label="Launch day" style={{ ...field, flex: "0 1 130px", width: "auto" }} />
          {isGameDate(day) && <button type="button" disabled={busy} style={action()} onClick={() => { onLaunch(day); setDay(""); }}>{diffGameDays(day, today) >= 0 ? "Launch now" : "Set the day"}</button>}
          {!held && <button type="button" disabled={busy} style={action()} onClick={() => onLaunch("hold")}>Put on hold</button>}
          {(held || venture.launch) && <button type="button" disabled={busy} style={action()} onClick={() => onLaunch("none")}>{held ? "Take off hold" : "Clear the day"}</button>}
        </>
      )}
    </div>
  );
};

export const VenturesTab = ({ game, locked, fmt = (value) => count(value) }) => {
  const stored = useRuntimeState("world", selectVentures);
  const ownerNames = useRuntimeState("world", selectOwnerNames);
  const owners = useMemo(() => ({ ...JSON.parse(ownerNames || "{}"), him: [String(game?.country || ""), ...(JSON.parse(ownerNames || "{}").him || [])] }), [ownerNames, game?.country]);
  const record = useMemo(() => normalizeVentures(stored), [stored]);
  const ventures = record.ventures, home = useRuntimeState("world", (world) => world?.person?.home || "");
  // Who runs one he hands over: the scenario's (JAX in Fate), else "Auto-manage".
  const manager = record.settings.manager || "Auto-manage";
  const routinesSaid = useRuntimeState("world", selectRoutines);
  const routines = useMemo(() => JSON.parse(routinesSaid || "[]"), [routinesSaid]);
  const date = String(game?.gameDate || "");
  // What the account paying for each holds now, for how long it can go on paying.
  const world = useRuntimeState("world", (now) => now ?? null), payers = useMemo(() => (world ? venturePayers(world, String(game?.country || "")) : null), [world, game?.country]);
  const heldFor = (venture) => { const holds = payers?.funds(venture); return Number.isFinite(holds) && holds !== null ? holds : null; };
  const [editing, setEditing] = useState(null);
  const [releasing, setReleasing] = useState("");
  const [sure, setSure] = useState("");
  const [showClosed, setShowClosed] = useState(false);
  const [abroad, setAbroad] = useState("");
  const [buying, setBuying] = useState(false), [said, setSaid] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const writeWorld = async (change) => {
    setBusy(true);
    setError("");
    setSaid("");
    try {
      assertNoTurnRunning();
      await mutateWorldState((world) => withRecordChange(world, keepEditedCompanyDecisions(world, change(world), game?.country || ""), { source: "You (Ventures)", date, round: Number(game?.round) || 0, player: game?.country || "" }));
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const write = (change) => writeWorld((world) => ({ ...world, ventures: change(normalizeVentures(world?.ventures)) }));
  // A firm he buys: the money and the company in one change, so that one Undo puts both back.
  const buy = async (order) => {
    let note = "";
    if (await writeWorld((world) => { const done = withFirmBought(world, game?.country || "", order, { date }); if (done.problem) throw new Error(done.problem); note = done.note; return done.world; })) setSaid(`${note}.`);
  };
  const save = async (values) => {
    // Two of one name cannot be kept: say so, rather than close the form on nothing saved.
    if (ventures.some((venture) => venture.id !== values.id && venture.name.trim().toLowerCase() === String(values.name).trim().replace(/\s+/g, " ").toLowerCase())) {
      setError("You already have a venture of that name.");
      return;
    }
    const done = await write((v) => withVenture(v, { ...fromForm(values), started: values.started || date }));
    if (done) setEditing(null);
  };

  const going = ventures.filter((venture) => venture.stage !== "closed");
  const closed = ventures.filter((venture) => venture.stage === "closed");
  // What comes into his own Fortune: his share of each, and none of what an identity or a company's own account holds.
  // (By the figure each card has: with what his other companies, his people and good times do for it.)
  const monthly = going.reduce((sum, saved) => {
    const venture = withAiStaff(saved, routines), payer = payerOf(venture, owners), boost = boostOf(venture, owners);
    return payer.company || payer.identity ? sum : sum + (monthlyIncome(venture, boost) - venture.costs * boost.costs) * shareOf(venture, owners);
  }, 0);
  // One of his companies abroad is a row on the card of the one it came from, and its own card under it when he opens it.
  const all = showClosed ? ventures : going, from = (venture) => (venture.branchOf ? going.find((one) => one.id === venture.branchOf) : null);
  const shown = all.filter((venture) => !from(venture)).flatMap((venture) => [venture, ...all.filter((one) => one.id === abroad && from(one) === venture)]);

  return (
    <>
      {error && <div role="alert" style={{ color: "#fca5a5", fontSize: "0.75rem", marginBottom: "0.5rem" }}>{error}</div>}
      <CompanyDesk cashDeltaOf={companyCashDelta} game={game} locked={locked} fmt={fmt} />
      <BusinessPanel game={game} locked={locked} fmt={fmt} />
      <div style={{ ...soft, marginBottom: "0.4rem" }}>Your channels, games, apps, podcasts, music, books, shops and businesses. Once out, each grows by itself, from its quality, momentum, offers and releases; your work, routines and staff make it grow faster, and it never fades for want of them. What it earns is paid to whoever owns it. Customers, staff and money are counted on the 1st, 8th, 15th and 22nd of each month, and on the day something comes out, however you skip.</div>
      {going.length > 0 && (
        <div style={{ ...card, display: "flex", flexWrap: "wrap", gap: "1.2rem" }}>
          <div><div style={soft}>Going</div><div style={{ fontSize: "1.1rem", fontWeight: 700 }}>{going.length}</div></div>
          <div><div style={soft}>Into your Fortune, a month at this size</div><div style={{ color: monthly < 0 ? "#fca5a5" : "#86efac", fontSize: "1.1rem", fontWeight: 700 }}>{fmt(monthly, { signed: true })}</div></div>
          <div><div style={soft}>Next count</div><div style={{ fontSize: "1.1rem", fontWeight: 700 }}>{formatGameDateReadable(nextBooks(date))}</div></div>
        </div>
      )}

      {!locked && editing === "new" && <VentureForm initial={{ started: date }} others={ventures.filter((one) => one.stage !== "closed").map((one) => one.name)} fmt={fmt} busy={busy} owners={owners} manager={manager} onSave={save} onCancel={() => setEditing(null)} />}
      {said && <div role="status" data-no-translate style={{ color: "#86efac", fontSize: "0.78rem", marginBottom: "0.5rem" }}>{said}</div>}
      {!locked && buying && home && <FirmsForSale game={game} fmt={fmt} busy={busy} onBuy={(order) => void buy(order)} onClose={() => setBuying(false)} />}
      {!locked && editing !== "new" && <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.5rem" }}><button type="button" style={pill(true)} onClick={() => setEditing("new")}>+ Start a venture</button>{home && !buying && <button type="button" style={pill(true)} onClick={() => setBuying(true)}>Buy a firm</button>}</div>}

      {ventures.length === 0 && <div style={soft}>Nothing started yet. Start one here, or tell the Advisor what you want to make.</div>}

      {shown.map((venture) => (editing === venture.id && !locked ? (
        <VentureForm key={venture.id} initial={venture} others={ventures.filter((one) => one.id !== venture.id && (one.stage !== "closed" || one.name === venture.builtOn)).map((one) => one.name)} fmt={fmt} busy={busy} owners={owners} manager={manager} onSave={(values) => save({ ...values, id: venture.id, releases: venture.releases, history: venture.history, earned: venture.earned, last: venture.last, updated: venture.updated, carry: venture.carry, buzz: venture.buzz, launch: venture.launch, launchHold: venture.launchHold, country: venture.country, place: venture.place, branchOf: venture.branchOf, openIn: venture.openIn, known: venture.known, suppliedBy: venture.suppliedBy, bought: venture.bought, staffOrder: venture.staffOrder })} onCancel={() => setEditing(null)} />
      ) : (
        <div key={venture.id} style={card}>
          <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            <span data-no-translate style={{ fontSize: "0.92rem", fontWeight: 700 }}>{venture.name}</span>
            <span style={soft}>{VENTURE_KINDS[venture.kind].label}{venture.platform ? <> · <span data-no-translate>{venture.platform}</span></> : null}</span>
            <span style={chip(STAGE_TONE[venture.stage])}>{capital(venture.stage)}</span>
            {venture.country && <span style={chip("#fcd34d")} data-no-translate>{polityDisplayName(venture.country)}</span>}
            {venture.auto && <span style={chip("#93c5fd")}>{`Run by ${manager}`}</span>}
            <span style={{ flex: 1 }} />
            {!locked && (sure === venture.id ? (
              <><span style={soft}>Remove it for good?</span><button type="button" style={action("danger")} onClick={() => { setSure(""); write((v) => withoutVenture(v, venture.id)); }}>Remove</button><button type="button" style={action()} onClick={() => setSure("")}>Keep it</button></>
            ) : (
              <>
                <button type="button" style={action()} onClick={() => setEditing(venture.id)}>Edit</button>
                {venture.stage !== "closed" && <button type="button" style={action()} title={venture.auto ? "Run it yourself again" : "Updates, staff and marketing done for you every time skip"} onClick={() => write((v) => withVenture(v, { ...venture, auto: !venture.auto }))}>{venture.auto ? "Take it back" : `Hand it to ${manager}`}</button>}
                {isPlace(venture) && GROWING_STAGES.includes(venture.stage) && (venture.opening
                  ? <button type="button" style={action()} onClick={() => write((v) => withVenture(v, { ...venture, opening: 0 }))}>Cancel the opening</button>
                  : <button type="button" style={action()} title="It opens at the next count, with its staff, and is paid for then" onClick={() => write((v) => withVenture(v, { ...venture, opening: 1 }))}>{`Open another (${fmt(VENTURE_KINDS[venture.kind].siteCost)})`}</button>)}
                {venture.stage !== "closed" && <button type="button" style={action()} onClick={() => write((v) => withVenture(v, { ...venture, stage: "closed" }))}>Close it</button>}
                <button type="button" style={action("danger")} onClick={() => setSure(venture.id)}>Remove</button>
              </>
            ))}
          </div>
          {beforeLaunch(venture) && <LaunchRow venture={venture} today={date} busy={busy} locked={locked} onLaunch={(said) => void write((v) => withLaunch(v, venture.id, said, { date }))} />}
          <VentureSentence record={record} venture={venture} home={home} />
          <VentureFigures venture={venture} fmt={fmt} owners={owners} manager={manager} routines={routines} held={heldFor(venture)} />
          <Tiers venture={venture} fmt={fmt} />
          <PeriodBreakdown venture={venture} fmt={fmt} />
          <Trend history={venture.history} />
          <VentureChoices record={record} venture={venture} owners={owners} fmt={fmt} locked={locked} busy={busy} onKnown={(known) => void write((v) => withKnown(v, venture.id, known))} onSupplier={(id, on) => void write((v) => withSupplier(v, venture.id, id, on))} />
          {ownerOf(venture, owners) !== "other" && GROWING_STAGES.includes(venture.stage) && <VentureRival world={world} game={game} venture={venture} stuck={firmSays(venture, { owners, routines })?.key === "full" || (isPlace(venture) && venture.audience >= reachOf(venture) * SITE_FULL)} fmt={fmt} locked={locked} busy={busy} onBuy={(order) => void buy(order)} />}
          <VentureAbroad record={record} venture={venture} home={home} owners={owners} fmt={fmt} locked={locked} busy={busy} open={abroad} onOpen={setAbroad} onAsk={(country) => void write((v) => withOpenIn(v, venture.id, country))} onCancel={(country) => void write((v) => withoutOpenIn(v, venture.id, country))} />
          {venture.about && <div style={{ ...soft, color: "rgba(255,255,255,0.8)", margin: "0.25rem 0" }}><span style={{ fontWeight: 700 }}>What it is:</span> <span data-no-translate>{venture.about}</span></div>}
          {venture.soldTo && <div style={{ ...soft, color: "#86efac" }}>{`Sold to ${venture.soldTo} for ${fmt(venture.soldFor)}.`}</div>}
          {venture.builtOn && <div style={soft}>Built on <span data-no-translate>{venture.builtOn}</span>{venture.cameOver > 0 ? `. ${count(venture.cameOver)} came over from it so far.` : beforeLaunch(venture) ? ". Some of its people will come over once this is out." : ""}</div>}
          {venture.team && <div style={soft}>Team: <span data-no-translate>{venture.team}</span></div>}
          {venture.notes && <div data-no-translate style={{ ...soft, whiteSpace: "pre-line" }}>{venture.notes}</div>}
          {venture.releases.length > 0 && (
            <div style={{ marginTop: "0.35rem" }}>
              {venture.releases.slice().reverse().slice(0, 8).map((rel) => (
                <div key={rel.id} style={{ alignItems: "baseline", display: "flex", gap: "0.4rem" }}>
                  <span style={{ ...soft, minWidth: "4.5rem" }}>{rel.status !== "out" ? "Planned" : rel.test ? "Tested" : beforeLaunch(venture) ? "Built in" : "Released"}</span>
                  <span data-no-translate style={{ fontSize: "0.78rem" }}>{rel.what}{rel.date ? ` · ${rel.date}` : ""}{rel.result ? ` · ${rel.result}` : ""}{rel.test ? <> · <span>private test</span></> : null}</span>
                  {rel.due && <span style={soft}>You see how it did after the next time skip.</span>}
                  {rel.did && <span style={{ ...soft, color: rel.did.verdict === "flop" ? "#fca5a5" : "#86efac" }}>{[capital(VERDICTS[rel.did.verdict]), rel.did.users ? `${rel.did.users > 0 ? "+" : "−"}${count(Math.abs(rel.did.users))} ${unitOf(venture)}` : "", rel.did.up ? `${count(rel.did.up)} moved up a tier` : ""].filter(Boolean).join(" · ")}</span>}
                  {!locked && <button type="button" style={action("danger")} onClick={() => write((v) => withoutRelease(v, venture.id, rel.id))} aria-label="Remove release">×</button>}
                </div>
              ))}
            </div>
          )}
          {!locked && venture.stage !== "closed" && (releasing === venture.id
            ? <ReleaseForm busy={busy} kind={venture.kind} today={date} onSave={async (values) => { if (await write((v) => withPlannedRelease(v, venture.id, values, { date }))) setReleasing(""); }} onCancel={() => setReleasing("")} />
            : <button type="button" style={{ ...action(), marginTop: "0.25rem" }} onClick={() => setReleasing(venture.id)}>+ Plan a release or update</button>)}
        </div>
      )))}
      {closed.length > 0 && <button type="button" style={action()} onClick={() => setShowClosed((now) => !now)}>{showClosed ? "Hide the closed ones" : `Show the closed ones (${closed.length})`}</button>}
      {heading("How it works")}
      <div style={soft}>Once out, a venture grows by itself: by the people its kind finds and a share of those it has, both bigger with its quality, rising momentum, its marketing and a release out, and slowing as it reaches everyone it can where it is. Each marketing level costs more of what it takes a week and grows it faster; Heavy and National campaign also lift the most it can grow in a month. Work on it (Week Planner plans, routines that name it, or its staff) makes it grow faster, up to twice as fast. Nothing fades because you were busy elsewhere; only a reason in the story makes one fade.</div>
      <div style={{ ...soft, marginTop: "0.4rem" }}>A place (a café, a club, a gym) holds only so many regulars at each location: full, it grows by opening another. Client work (an agency, a security firm) is paid by each client and takes on only as many as its people can handle: it grows by hiring.</div>
      <div style={{ ...soft, marginTop: "0.4rem" }}>It makes money any way you set: ads and in-app money from each of its audience, a price each new one pays once, price tiers they pay by the month, and orders. The store's cut comes off sales, subscriptions and orders. Whatever you ship is a release: a fix, an update or a big version. How it goes down depends on its size and how good the thing is. A good one brings people at once, moves some up a tier and gets good press that fades over a few weeks; a bad one loses people.</div>
      <div style={{ ...soft, marginTop: "0.4rem" }}>{`Staff are paid at every count. A business that takes orders serves what its staff can and loses what they can't. Anything else needs staff as it grows (an app one for every 5,000 users), and never more than half of what it takes would pay: short of them it grows slower and its quality slips, and staff beyond that make it grow faster. Hand one to ${manager} and it ships an update every two weeks, hires and lets go for what it needs (only what its owner's money can pay), and picks a marketing level its takings can pay for unless you choose one, or none where it would bring nobody more. Its prices stay yours.`}</div>
      <div style={{ ...soft, marginTop: "0.4rem" }}>One owned by a company with its own business account pays into and out of that account, never your Fortune; one held under an identity pays that identity.</div>
    </>
  );
};
