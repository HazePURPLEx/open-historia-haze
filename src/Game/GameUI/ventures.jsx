/*! Open Historia — his ventures, on the Character sheet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The player's ventures (runtime/ventures.js) as the Character sheet's Ventures tab: each channel, game, app, podcast,
// book or shop he has started, with its audience, what it brings in a month at that size, its releases out and still
// to come, and how its audience has gone over the last time skips. He can start one, change it, plan a release or
// close it here; the Advisor and the time skips do the same as the story goes. Every change is entered in the history
// of changes as the player's own, with its Undo. Nothing is written while a turn is being worked out, nor in a shared
// game.

import React, { useMemo, useState } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import {
  EARNING_STAGES, MOMENTUMS, VENTURE_KINDS, VENTURE_STAGES, businessTrade, monthlyIncome, ownerOf, shareOf, venturesOwners, normalizeVentures, rateOf, unitOf, withoutRelease, withoutVenture, withRelease, withVenture,
} from "../../runtime/ventures.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { DateInput } from "./dateInput.jsx";

const selectVentures = (world) => world?.ventures ?? null;
// Who can own a business (ventures.js venturesOwners): his companies and his identities, as one string so the panel
// draws again only when they change.
const selectOwnerNames = (world) => JSON.stringify(venturesOwners(world, ""));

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

// "Run it as a business": a game or app sold on the stores is bought once and the stores keep 30% (as in 2016); a
// channel or podcast sells to its audience; a shop or anything else takes orders.
const asBusinessDefaults = (venture) => (["game", "app"].includes(venture.kind)
  ? { kind: "business", orders: 0, cut: 70, sale: venture.sale || "" }
  : ["book", "music"].includes(venture.kind) ? { kind: "business", orders: 0, cut: 70 } : { kind: "business", orders: 1, cut: 100 });
// A business's figures: customers, its orders a week, what a month brings at this size, and the last time skip.
const OWNER_WORD = { identity: "Held under your identity", joint: "Yours together with them", other: "Theirs" };
const BusinessFigures = ({ venture, fmt, owners }) => {
  const week = businessTrade(venture, 7);
  const share = shareOf(venture, owners);
  const month = (monthlyIncome(venture) - venture.costs) * share;
  const last = venture.last;
  const owner = ownerOf(venture, owners);
  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1.1rem", marginTop: "0.35rem" }}>
        <div><div style={soft}>Customers</div><div style={{ fontWeight: 700 }}>{count(venture.audience)}{venture.market ? <span style={soft}> of {count(venture.market)}</span> : null}</div></div>
        {venture.sale > 0 && <div><div style={soft}>Price to buy</div><div style={{ fontWeight: 700 }}>{fmt(venture.sale, { pence: true })}<span style={soft}> · {fmt(venture.sale * venture.cut / 100 - venture.unitCost, { pence: true })} to {owner === "other" || owner === "joint" ? "it" : "you"} each</span></div></div>}
        {(venture.orders > 0 || !venture.sale) && <div><div style={soft}>Orders a week</div><div style={{ fontWeight: 700 }}>{count(week.orders)}{venture.capacity ? <span style={soft}> of {count(venture.capacity)} it can serve</span> : null}</div></div>}
        {(venture.orders > 0 || !venture.sale) && <div><div style={soft}>An order</div><div style={{ fontWeight: 700 }}>{fmt(venture.price, { pence: true })}<span style={soft}> · {owner === "other" || owner === "joint" ? `it keeps ${venture.cut}%` : `you keep ${venture.cut}%`}</span></div></div>}
        {(venture.orders > 0 || !venture.sale || venture.costs > 0) && <div><div style={soft}>{owner === "identity" ? `${venture.owner}'s account a month` : share < 1 ? "Your share a month" : venture.sale ? "A month without new sales" : "A month at this size"}</div><div style={{ color: month < 0 ? "#fca5a5" : "#86efac", fontWeight: 700 }}>{EARNING_STAGES.includes(venture.stage) ? fmt(month, { signed: true }) : "Not open yet"}</div></div>}
        {last && <div><div style={soft}>Last time skip</div><div style={{ color: venture.earned < 0 ? "#fca5a5" : "white", fontWeight: 700 }}>{fmt(venture.earned, { signed: true })}<span style={soft}> · {[last.sales ? `${count(last.sales)} sold` : "", last.orders || !last.sales ? `${count(last.orders)} orders` : ""].filter(Boolean).join(", ")}</span></div></div>}
      </div>
      {(venture.promo || venture.promoSpend > 0) && <div style={soft}>Running: <span data-no-translate>{venture.promo || "Marketing"}</span>{venture.promoSpend ? ` · ${fmt(venture.promoSpend)} a week` : ""}</div>}
      {venture.owner && <div style={soft}>{OWNER_WORD[owner] || "Owned by"}: <span data-no-translate>{venture.owner}</span>{share < 1 ? ` · your share ${Math.round(share * 100)}%` : ""}{owner === "identity" ? (venture.cash ? " · its money goes to that identity's pocket, in cash" : " · its money goes to that identity's account") : ""}</div>}
      {owner === "other" && last && share < 1 && <div style={soft}>{`Last time skip it made ${fmt(last.revenue - last.spent, { signed: true })} in all; theirs to keep but for your share.`}</div>}
      {venture.sale > 0 && <div style={soft}>{EARNING_STAGES.includes(venture.stage) ? "Every new customer the time skip brings is a sale." : "Nothing is sold until it launches: plan its launch as a release, or set it launched."}</div>}
      {week.lost > 0 && <div style={{ ...soft, color: "#fdba74" }}>{count(week.lost)} orders a week more than it can serve, and lost: take on more staff.</div>}
      {venture.cash && owner !== "identity" && <div style={soft}>Paid in cash, into the owner's pocket: its costs are paid from it too.</div>}
      {last?.short > 0 && <div style={{ ...soft, color: "#fca5a5" }}>{venture.cash ? "Last time skip the cash ran out" : "Last time skip your Fortune ran out"}: {fmt(last.short)} of its bills went unpaid.</div>}
      {venture.market > 0 && venture.audience >= venture.market && <div style={{ ...soft, color: "#86efac" }}>It has reached everyone it can where it is: take it somewhere new to grow.</div>}
    </>
  );
};

const EMPTY = { name: "", kind: "youtube", platform: "", stage: "idea", audience: 0, quality: 50, momentum: "steady", rate: "", costs: 0, team: "", notes: "", started: "",
  orders: 1, price: 0, sale: 0, unitCost: 0, cut: 100, capacity: 0, market: 0, promo: "", promoSpend: 0, owner: "", stake: "", cash: false };
// The form's numbers, as numbers (a field left empty is nought).
const TRADE_NUMBERS = ["orders", "price", "sale", "unitCost", "cut", "capacity", "market", "promoSpend"];

const VentureForm = ({ initial, fmt, busy, onSave, onCancel }) => {
  const [values, setValues] = useState({ ...EMPTY, ...initial, rate: initial?.rate ?? "" });
  const set = (key) => (event) => setValues((now) => ({ ...now, [key]: event?.target ? event.target.value : event }));
  const kind = VENTURE_KINDS[values.kind] || VENTURE_KINDS.other;
  const label = (text, input) => <label style={{ display: "grid", gap: "0.2rem" }}><span style={soft}>{text}</span>{input}</label>;
  return (
    <form style={{ ...card, display: "grid", gap: "0.45rem" }} onSubmit={(event) => { event.preventDefault(); if (values.name.trim()) onSave(values); }}>
      <div style={{ display: "grid", gap: "0.45rem", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))" }}>
        {label("Name", <input value={values.name} onChange={set("name")} placeholder="What it is called" style={field} autoFocus />)}
        {label("Kind", <select value={values.kind} onChange={set("kind")} style={field}>{Object.entries(VENTURE_KINDS).map(([key, entry]) => <option key={key} value={key}>{entry.label}</option>)}</select>)}
        {label("Where it lives", <input value={values.platform} onChange={set("platform")} placeholder="YouTube, the App Store, Spotify…" style={field} />)}
        {label("Stage", <select value={values.stage} onChange={set("stage")} style={field}>{VENTURE_STAGES.map((stage) => <option key={stage} value={stage}>{capital(stage)}</option>)}</select>)}
        {label(`Audience (${kind.unit})`, <input type="number" min="0" value={values.audience} onChange={set("audience")} style={field} />)}
        {label("Quality (0–100)", <input type="number" min="0" max="100" value={values.quality} onChange={set("quality")} style={field} />)}
        {label("Momentum", <select value={values.momentum} onChange={set("momentum")} style={field}>{MOMENTUMS.map((m) => <option key={m} value={m}>{capital(m)}</option>)}</select>)}
        {label("Costs a month", <input type="number" min="0" value={values.costs} onChange={set("costs")} style={field} />)}
        {values.kind === "business" ? (
          <>
            {label("Repeat orders a week, each customer", <input type="number" min="0" step="0.05" value={values.orders} onChange={set("orders")} style={field} />)}
            {label("Price to buy, once (0: none)", <input type="number" min="0" step="0.01" value={values.sale} onChange={set("sale")} placeholder="A game, a gadget, a book" style={field} />)}
            {label("Average order", <input type="number" min="0" step="0.01" value={values.price} onChange={set("price")} style={field} />)}
            {label("Cost to make each", <input type="number" min="0" step="0.01" value={values.unitCost} onChange={set("unitCost")} style={field} />)}
            {label("You keep of each (%)", <input type="number" min="0" max="100" value={values.cut} onChange={set("cut")} style={field} />)}
            {label("Can serve, orders a week (0: no limit)", <input type="number" min="0" value={values.capacity} onChange={set("capacity")} style={field} />)}
            {label("Customers it can reach (0: no limit)", <input type="number" min="0" value={values.market} onChange={set("market")} style={field} />)}
            {label("Promo or campaign", <input value={values.promo} onChange={set("promo")} placeholder="Free first order, flyers…" style={field} />)}
            {label("Spent on it a week", <input type="number" min="0" value={values.promoSpend} onChange={set("promoSpend")} style={field} />)}
            {label("Owned by", <input value={values.owner} onChange={set("owner")} placeholder="You, your company, an identity, or someone else" style={field} />)}
            {label("Your share (%)", <input type="number" min="0" max="100" value={values.stake ?? ""} onChange={set("stake")} placeholder="By who owns it" style={field} />)}
            <label style={{ alignItems: "center", display: "flex", gap: "0.4rem" }}><input type="checkbox" checked={Boolean(values.cash)} onChange={(event) => set("cash")(event.target.checked)} /><span style={soft}>Paid in cash</span></label>
          </>
        ) : label(`Ad and in-app money a month from each of its ${kind.unit} (usual: ${kind.rate})`, <input type="number" min="0" step="0.001" value={values.rate} onChange={set("rate")} placeholder={String(kind.rate)} style={field} />)}
        {label("Started", <DateInput value={values.started} onChange={set("started")} style={field} />)}
      </div>
      {label("Team", <input value={values.team} onChange={set("team")} placeholder="Who helps make it" style={field} />)}
      {label("Notes", <textarea value={values.notes} onChange={set("notes")} rows={2} style={{ ...field, resize: "vertical" }} />)}
      {values.kind === "business" ? (() => {
        const trial = { ...values, ...Object.fromEntries(TRADE_NUMBERS.map((key) => [key, Number(values[key]) || 0])), stage: "launched", audience: Number(values.audience) || 0 };
        const month = businessTrade(trial, 30);
        if (trial.sale > 0 && !trial.orders) return <div style={soft}>{`Each new customer buys it once and brings you ${fmt(trial.sale * trial.cut / 100 - trial.unitCost, { pence: true })}, less ${fmt(month.promo + (Number(values.costs) || 0))} a month on its promo and costs.`}</div>;
        return <div style={soft}>At {count(values.audience)} customers it serves about {count(month.orders)} orders a month{month.lost ? ` (${count(month.lost)} more are lost)` : ""}, bringing you {fmt(month.revenue)}, less {fmt(month.promo + (Number(values.costs) || 0))} on its promo and costs.</div>;
      })() : (
        <>
          <div style={soft}>At {count(values.audience)} {kind.unit} it would bring in about {fmt(Number(values.audience || 0) * (values.rate === "" ? kind.rate : Number(values.rate) || 0))} a month once launched.</div>
          {/* A figure far past the usual is most often a price to buy typed in the wrong place. */}
          {values.rate !== "" && Number(values.rate) > Math.max(0.5, kind.rate * 10) && <div role="alert" style={{ ...soft, color: "#fdba74" }}>{`That is ${fmt(Number(values.rate), { pence: true })} a month from every one of its ${kind.unit}, far past the usual ${kind.rate}. If it is what people pay to buy it, run it as a business and set its price to buy instead.`}</div>}
        </>
      )}
      <div style={{ display: "flex", gap: "0.4rem", justifyContent: "flex-end" }}>
        <button type="button" style={action()} onClick={onCancel}>Cancel</button>
        <button type="submit" disabled={busy || !values.name.trim()} style={pill(true)}>Save</button>
      </div>
    </form>
  );
};

const ReleaseForm = ({ busy, onSave, onCancel }) => {
  const [what, setWhat] = useState("");
  const [date, setDate] = useState("");
  return (
    <form style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.35rem" }} onSubmit={(event) => { event.preventDefault(); if (what.trim()) onSave({ what, date }); }}>
      <input value={what} onChange={(event) => setWhat(event.target.value)} placeholder="The video, episode, update, single…" style={{ ...field, flex: "2 1 200px", width: "auto" }} autoFocus />
      <DateInput value={date} onChange={(value) => setDate(value?.target ? value.target.value : value)} style={{ ...field, flex: "1 1 120px", width: "auto" }} />
      <button type="submit" disabled={busy || !what.trim()} style={pill(true)}>Plan it</button>
      <button type="button" style={action()} onClick={onCancel}>Cancel</button>
    </form>
  );
};

export const VenturesTab = ({ game, locked, fmt = (value) => count(value) }) => {
  const stored = useRuntimeState("world", selectVentures);
  const ownerNames = useRuntimeState("world", selectOwnerNames);
  const owners = useMemo(() => ({ ...JSON.parse(ownerNames || "{}"), him: [String(game?.country || ""), ...(JSON.parse(ownerNames || "{}").him || [])] }), [ownerNames, game?.country]);
  const ventures = useMemo(() => normalizeVentures(stored).ventures, [stored]);
  const date = String(game?.gameDate || "");
  const [editing, setEditing] = useState(null);
  const [releasing, setReleasing] = useState("");
  const [sure, setSure] = useState("");
  // "Run it as a business": the form opened on it as a Business, for its orders and money.
  const [asBusiness, setAsBusiness] = useState("");
  const [showClosed, setShowClosed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const write = async (change) => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning();
      await mutateWorldState((world) => withRecordChange(world, { ...world, ventures: change(normalizeVentures(world?.ventures)) }, { source: "You (Ventures)", date, round: Number(game?.round) || 0, player: game?.country || "" }));
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const save = async (values) => {
    // Two of one name cannot be kept: say so, rather than close the form on nothing saved.
    if (ventures.some((venture) => venture.id !== values.id && venture.name.trim().toLowerCase() === String(values.name).trim().replace(/\s+/g, " ").toLowerCase())) {
      setError("You already have a venture of that name.");
      return;
    }
    const done = await write((v) => withVenture(v, { ...values, ...Object.fromEntries(TRADE_NUMBERS.map((key) => [key, Number(values[key]) || 0])), stake: values.stake === "" || values.stake === null || values.stake === undefined ? null : Number(values.stake), audience: Number(values.audience) || 0, quality: Number(values.quality) || 0, costs: Number(values.costs) || 0, started: values.started || date }));
    if (done) setEditing(null);
  };

  const going = ventures.filter((venture) => venture.stage !== "closed");
  const closed = ventures.filter((venture) => venture.stage === "closed");
  // What comes into his own Fortune: his share of each, and none of what one of his identities holds (its account's).
  const monthly = going.reduce((sum, venture) => (venture.kind === "business" && ownerOf(venture, owners) === "identity" ? sum : sum + (monthlyIncome(venture) - venture.costs) * (venture.kind === "business" ? shareOf(venture, owners) : 1)), 0);
  const shown = showClosed ? ventures : going;

  return (
    <>
      {error && <div role="alert" style={{ color: "#fca5a5", fontSize: "0.75rem", marginBottom: "0.5rem" }}>{error}</div>}
      <div style={{ ...soft, marginBottom: "0.4rem" }}>Your channels, games, apps, podcasts, music, books and shops. Each time skip grows or shrinks their audience by the work you put in (plan it in the Week Planner) and pays what they earn into your Fortune. One left alone slowly fades.</div>
      {going.length > 0 && (
        <div style={{ ...card, display: "flex", flexWrap: "wrap", gap: "1.2rem" }}>
          <div><div style={soft}>Going</div><div style={{ fontSize: "1.1rem", fontWeight: 700 }}>{going.length}</div></div>
          <div><div style={soft}>Into your Fortune, a month at this size</div><div style={{ color: monthly < 0 ? "#fca5a5" : "#86efac", fontSize: "1.1rem", fontWeight: 700 }}>{fmt(monthly, { signed: true })}</div></div>
        </div>
      )}

      {!locked && editing === "new" && <VentureForm initial={{ started: date }} fmt={fmt} busy={busy} onSave={save} onCancel={() => setEditing(null)} />}
      {!locked && editing !== "new" && <button type="button" style={{ ...pill(true), marginBottom: "0.5rem" }} onClick={() => setEditing("new")}>+ Start a venture</button>}

      {ventures.length === 0 && <div style={soft}>Nothing started yet. Start one here, or tell the Advisor what you want to make.</div>}

      {shown.map((venture) => (editing === venture.id && !locked ? (
        <VentureForm key={venture.id} initial={asBusiness === venture.id ? { ...venture, ...asBusinessDefaults(venture) } : venture} fmt={fmt} busy={busy} onSave={(values) => save({ ...values, id: venture.id, releases: venture.releases, history: venture.history, earned: venture.earned, idle: venture.idle })} onCancel={() => { setEditing(null); setAsBusiness(""); }} />
      ) : (
        <div key={venture.id} style={card}>
          <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            <span data-no-translate style={{ fontSize: "0.92rem", fontWeight: 700 }}>{venture.name}</span>
            <span style={soft}>{VENTURE_KINDS[venture.kind].label}{venture.platform ? <> · <span data-no-translate>{venture.platform}</span></> : null}</span>
            <span style={chip(STAGE_TONE[venture.stage])}>{capital(venture.stage)}</span>
            <span style={{ flex: 1 }} />
            {!locked && (sure === venture.id ? (
              <><span style={soft}>Remove it for good?</span><button type="button" style={action("danger")} onClick={() => { setSure(""); write((v) => withoutVenture(v, venture.id)); }}>Remove</button><button type="button" style={action()} onClick={() => setSure("")}>Keep it</button></>
            ) : (
              <>
                <button type="button" style={action()} onClick={() => { setAsBusiness(""); setEditing(venture.id); }}>Edit</button>
                {venture.kind !== "business" && venture.stage !== "closed" && <button type="button" style={action()} title="Sells to customers order by order: count its orders and money" onClick={() => { setAsBusiness(venture.id); setEditing(venture.id); }}>Run it as a business</button>}
                {venture.stage !== "closed" && <button type="button" style={action()} onClick={() => write((v) => withVenture(v, { ...venture, stage: "closed" }))}>Close it</button>}
                <button type="button" style={action("danger")} onClick={() => setSure(venture.id)}>Remove</button>
              </>
            ))}
          </div>
          {venture.kind === "business" ? <BusinessFigures venture={venture} fmt={fmt} owners={owners} /> : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1.1rem", marginTop: "0.35rem" }}>
            <div><div style={soft}>{capital(unitOf(venture))}</div><div style={{ fontWeight: 700 }}>{count(venture.audience)}</div></div>
            <div><div style={soft}>Quality</div><div style={{ fontWeight: 700 }}>{venture.quality}/100</div></div>
            <div><div style={soft}>Momentum</div><div style={{ color: venture.momentum === "rising" ? "#86efac" : venture.momentum === "falling" ? "#fca5a5" : "white", fontWeight: 700 }}>{MOMENTUM_WORD[venture.momentum]}</div></div>
            <div><div style={soft}>A month at this size</div><div style={{ fontWeight: 700 }}>{EARNING_STAGES.includes(venture.stage) ? fmt(monthlyIncome(venture)) : "Not out yet"}{venture.costs ? <span style={soft}> − {fmt(venture.costs)} costs</span> : null}</div></div>
            {venture.history.length > 0 && <div><div style={soft}>Last time skip</div><div style={{ color: venture.earned < 0 ? "#fca5a5" : "white", fontWeight: 700 }}>{fmt(venture.earned, { signed: true })}</div></div>}
          </div>
          )}
          <Trend history={venture.history} />
          {venture.idle > 0 && venture.stage !== "closed" && <div style={{ ...soft, color: "#fdba74" }}>Nothing done on it for {venture.idle} time skip{venture.idle === 1 ? "" : "s"}: it is losing its audience.</div>}
          {venture.team && <div style={soft}>Team: <span data-no-translate>{venture.team}</span></div>}
          {venture.notes && <div data-no-translate style={soft}>{venture.notes}</div>}
          {venture.releases.length > 0 && (
            <div style={{ marginTop: "0.35rem" }}>
              {venture.releases.slice().reverse().slice(0, 8).map((rel) => (
                <div key={rel.id} style={{ alignItems: "baseline", display: "flex", gap: "0.4rem" }}>
                  <span style={{ ...soft, minWidth: "4.5rem" }}>{rel.status === "out" ? "Released" : "Planned"}</span>
                  <span data-no-translate style={{ fontSize: "0.78rem" }}>{rel.what}{rel.date ? ` · ${rel.date}` : ""}{rel.result ? ` · ${rel.result}` : ""}</span>
                  {!locked && <button type="button" style={action("danger")} onClick={() => write((v) => withoutRelease(v, venture.id, rel.id))} aria-label="Remove release">×</button>}
                </div>
              ))}
            </div>
          )}
          {!locked && venture.stage !== "closed" && (releasing === venture.id
            ? <ReleaseForm busy={busy} onSave={async (values) => { if (await write((v) => withRelease(v, venture.id, { ...values, status: "planned" }))) setReleasing(""); }} onCancel={() => setReleasing("")} />
            : <button type="button" style={{ ...action(), marginTop: "0.25rem" }} onClick={() => setReleasing(venture.id)}>+ Plan a release</button>)}
          {venture.kind !== "business" && rateOf(venture) === 0 && EARNING_STAGES.includes(venture.stage) && <div style={soft}>It earns nothing until you set what one of its audience is worth a month.</div>}
        </div>
      )))}
      {closed.length > 0 && <button type="button" style={action()} onClick={() => setShowClosed((now) => !now)}>{showClosed ? "Hide the closed ones" : `Show the closed ones (${closed.length})`}</button>}
      {heading("How it works")}
      <div style={soft}>Plan time for a venture in the Week Planner ("Work on …") and the time skip grows it by that work, its quality and your skills. Releases you plan come out on their day and the skip says how they did. The money is worked out by the game from the audience, never made up.</div>
      <div style={{ ...soft, marginTop: "0.4rem" }}>A business counts orders: its customers, how often each orders, the average order and your share of it pay you each time skip, less its promo and running costs. It runs without you: your work, a promo and its quality make it grow. Orders past what it can serve are lost, so take on staff; once it has reached everyone it can, take it to a new place.</div>
    </>
  );
};
