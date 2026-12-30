/*! Open Historia — Start a business, and each company's front page and standing policy © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One Start a business flow for every kind there is (runtime/companyDesk.js startBusiness), above the portfolio; and for
// each company with an account its front page: cash, last period's result and its change, its bottleneck and one
// recommendation with the reason, the decisions waiting for him, and its policy (conserve, grow or delegate; cash
// protected; the most a manager commits without asking). Every change goes into the history of changes with its Undo.
import React, { useMemo, useState } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { STRATEGIES, attachVenture, authoriseProject, companySummary, keepCompanyDecision, startBusiness, startKinds, startsOn, whatItTakes, withPolicy, withPolicyRevoked } from "../../runtime/companyDesk.js";
import { LAUNCH_COST, boardRoleOf, businessCommand, enterpriseOf, ensureMarket, mandateReturn, manufacturingTech, quoteOf, stakeOf } from "../../runtime/enterprise.js";
import { SECTORS, picksOf, searchIssuers, sectorOutlook } from "../../runtime/marketRegistry.js";
import { futureKnowledgeOf } from "../../runtime/foresight.js";
import { aisOf } from "../../runtime/ais.js";
import { fortuneOf, wornIdentity } from "../../runtime/character.js";
import { howLong } from "../../runtime/firmSays.js";
import { normalizeVentures, payerOf, venturesOwners } from "../../runtime/ventures.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { card, dayOf, field as kitField, pill as kitPill, soft } from "./window/kit.js";

const selectWorld = (world) => world ?? null;
const field = { ...kitField, width: "auto", minWidth: 0 };
const button = kitPill();
const row = { alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.45rem" };
const STRATEGY_LABEL = { conserve: "Conserve cash", grow: "Grow", delegate: "Delegate" };
const ROLE_LABEL = { seat: "a seat on its board", influence: "a seat and a say in its dividend", control: "control" };

// `begin`: what is told when he does something, so that what the screen said last goes.
export const useDesk = (game, { begin = null } = {}) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const clear = () => { setError(""); setMessage(""); };
  const write = async (change, what = "Business desk") => {
    begin?.();
    setBusy(true);
    clear();
    try {
      assertNoTurnRunning();
      let text = "";
      await mutateWorldState((world) => {
        const result = change(world);
        text = result.text || "";
        return withRecordChange(world, result.world || result, { source: `You (${what})`, date: String(game?.gameDate || ""), round: Number(game?.round) || 0, player: String(game?.country || "") });
      });
      setMessage(text || "Saved.");
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, message, write, clear };
};

// To two figures: nobody plans to the last pound.
const roughly = (value) => Number(Number(value || 0).toPrecision(2));
export const StartForm = ({ world, game, locked, desk, fmt, onDone }) => {
  const kinds = useMemo(() => startKinds(), []);
  const companies = (world?.character?.businesses || []).filter((business) => business?.account && !["closed", "sold"].includes(business.status));
  const ais = aisOf(world?.character);
  const [values, setValues] = useState(() => ({ kind: startsOn(world, String(game?.country || ""), String(game?.gameDate || "")), name: "", ownership: "personal", company: "", newCompany: "", startingCash: "", operator: "you", ai: "", strategy: "conserve", tech: "", by: "" }));
  // While he is one of his identities, that man starts it: his money, and his business; "him": himself all the same.
  const worn = useMemo(() => wornIdentity(world?.character), [world?.character]), by = values.by || (worn ? worn.name : "him"), asHim = Boolean(worn) && by === worn.name, own = fortuneOf(world, String(game?.country || ""));
  const set = (key) => (event) => { const value = event.target.value; setValues((now) => ({ ...now, [key]: value })); };
  const robotics = values.kind === "robotics";
  const tech = manufacturingTech(world || {});
  // What one like this takes to get going, and what it makes once it has (companyDesk.js whatItTakes).
  const { kind, operator, ai, ownership, company, startingCash } = values;
  const takes = useMemo(() => (world ? whatItTakes(world, String(game?.country || ""), String(game?.gameDate || ""), { kind, operator, ai, ownership, company, startingCash, by }) : null), [world, game?.country, game?.gameDate, kind, operator, ai, ownership, company, startingCash, by]);
  if (locked) return null;
  const submit = async (event) => {
    event.preventDefault();
    const done = await desk.write((current) => startBusiness(current, String(game?.country || ""), String(game?.gameDate || ""), { ...values, by, startingCash: Number(values.startingCash) || 0, id: `start-${globalThis.crypto?.randomUUID?.() || Date.now().toString(36)}` }), "Start a business");
    if (done) onDone();
  };
  return (
    <form onSubmit={submit} style={{ ...card, display: "grid", gap: "0.45rem" }} aria-label="Start a business">
      <strong style={{ fontSize: "1.05rem" }}>Start a business</strong>
      <div style={row}>
        <label style={{ ...soft, ...row }}>What kind
          <select aria-label="What kind" value={values.kind} onChange={set("kind")} style={field}>{kinds.map((kind) => <option key={kind.key} value={kind.key}>{kind.label}</option>)}</select>
        </label>
        <input aria-label="Business name" required placeholder="Its name" value={values.name} onChange={set("name")} style={{ ...field, flex: "1 1 160px" }} maxLength={80} />
      </div>
      {robotics ? (
        <div style={row}>
          <label style={{ ...soft, ...row }}>{worn ? "Starting capital, from your own account" : "Starting capital, from your account"}
            <input aria-label="Starting capital" type="number" min="1" step="1" required value={values.startingCash} onChange={set("startingCash")} style={{ ...field, width: 140 }} />
          </label>
          {tech ? <span style={soft}>{`Manufacturing requires ${tech}.`}</span> : (world?.science?.tree || []).length ? (
            <label style={{ ...soft, ...row }}>Research prerequisite
              <select aria-label="Research prerequisite" value={values.tech} onChange={set("tech")} style={field}><option value="">Local pilot only</option>{world.science.tree.map((one) => <option key={one.name} value={one.name}>{one.name}</option>)}</select>
            </label>
          ) : null}
        </div>
      ) : (<>
        {worn && <div style={row}>
          <label style={{ ...soft, ...row }}>Who starts it
            <select aria-label="Who starts it" value={by} onChange={set("by")} style={field}><option value={worn.name}>{`${worn.name}, who you are now`}</option><option value="him">You, as yourself</option></select>
          </label>
          <span style={soft}>{asHim ? `He pays, and it's his. He has ${fmt(worn.fortune || 0)}.` : "You pay, and it's yours."}</span>
        </div>}
        <div style={row}>
          <label style={{ ...soft, ...row }}>Owned by
            <select aria-label="Owned by" value={values.ownership} onChange={set("ownership")} style={field}><option value="personal">{asHim ? `${worn.name}, in his own name` : "You, in your own name"}</option><option value="company">A company account</option></select>
          </label>
          {values.ownership === "company" ? (<>
            <select aria-label="Which company" value={values.company} onChange={set("company")} style={field}>
              <option value="">A new company…</option>
              {companies.map((business) => <option key={business.id || business.name} value={business.name}>{business.name}</option>)}
            </select>
            {!values.company ? <input aria-label="New company name" required placeholder="New company's name" value={values.newCompany} onChange={set("newCompany")} style={{ ...field, flex: "1 1 160px" }} /> : null}
            <label style={{ ...soft, ...row }}>Starting cash into it
              <input aria-label="Starting cash" type="number" min="0" step="1" value={values.startingCash} onChange={set("startingCash")} style={{ ...field, width: 120 }} />
            </label>
            <label style={{ ...soft, ...row }}>Strategy
              <select aria-label="Strategy" value={values.strategy} onChange={set("strategy")} style={field}>{STRATEGIES.map((key) => <option key={key} value={key}>{STRATEGY_LABEL[key]}</option>)}</select>
            </label>
          </>) : null}
        </div>
        <div style={row}>
          <label style={{ ...soft, ...row }}>Run by
            <select aria-label="Run by" value={values.operator} onChange={set("operator")} style={field}>
              <option value="you">You</option>
              <option value="advisor">Your chief, every time skip</option>
              {ais.length ? <option value="ai">One of your AIs</option> : null}
            </select>
          </label>
          {values.operator === "ai" ? (
            <select aria-label="Which AI" required value={values.ai} onChange={set("ai")} style={field}><option value="">Pick one</option>{ais.map((ai) => <option key={ai.id} value={ai.id}>{ai.name}</option>)}</select>
          ) : null}
        </div>
        <div style={soft}>{values.ownership === "company" ? asHim ? "Only the starting cash you enter moves from his account. The company pays its own costs from then on." : "Only the starting cash you enter moves from your account. The company pays its own costs from then on." : asHim ? "In his own name it pays into and out of his account. Nothing moves now." : "In your own name it pays into and out of your account. Nothing moves now."}</div>
        {takes && <div style={{ color: "#f4f1ea", fontSize: "0.96rem", lineHeight: 1.45 }}>
          <span>{takes.pays === null ? "Run like this it wouldn't pay its way within a year." : takes.out < 50 ? `Opened today, it pays its way from the start, and makes about ${fmt(roughly(takes.makes))} a month after a year.` : `Opened today, it costs about ${fmt(roughly(takes.out))} before it pays its way, in about ${howLong(takes.pays)}, and makes about ${fmt(roughly(takes.makes))} a month after a year.`}</span>
          {takes.held !== null && takes.held < takes.out && <> <span style={{ color: "#fdba74" }}>{ownership === "company" ? `${fmt(takes.held)} in the company isn't enough to get it there.` : asHim ? `The ${fmt(takes.held)} he has isn't enough to get it there.` : `The ${fmt(takes.held)} you have isn't enough to get it there.`}</span></>}
          {asHim && ownership !== "company" && takes.held !== null && takes.held < takes.out && !(own !== null && own < takes.out) && <> <button type="button" onClick={() => setValues((now) => ({ ...now, by: "him" }))} style={button}>Start it with your own money</button></>}
        </div>}
      </>)}
      {robotics && <div style={soft}>{`Once its pilot is passed its first production line costs ${fmt(LAUNCH_COST / 100)}, and what goes into each unit about ${fmt(4000)}.`}</div>}
      <div style={row}>
        <button type="submit" disabled={desk.busy} style={button}>{robotics ? "Found it" : "Start it"}</button>
        <button type="button" style={{ ...button, background: "transparent", borderColor: "rgba(244,241,234,0.2)" }} onClick={onDone}>Not now</button>
      </div>
    </form>
  );
};

// How it did in the last stretch of time, and what its managers settled in it.
export const CompanyPeriod = ({ summary, fmt }) => {
  const { period } = summary;
  const formatResult = value => value === null ? "Unavailable" : fmt(value, { signed: true });
  const tone = period.operatingResult === null ? "inherit" : period.operatingResult < 0 ? "#f28b82" : "#86efac";
  return (
    <>
      <div style={{ marginBottom: "0.55rem" }}>
        <div style={{ ...soft, marginBottom: "0.4rem" }}>{period.days !== null ? `${dayOf(period.from)} → ${dayOf(period.to)} · ${period.days} ${period.days === 1 ? "day" : "days"}` : "Dates unavailable"}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 8rem), 1fr))", gap: "0.55rem" }}>
          <div><div style={soft}>Operating result</div><strong style={{ color: tone }}>{formatResult(period.operatingResult)}</strong></div>
          <div><div style={soft}>Result per day</div><strong>{formatResult(period.days && period.operatingResult !== null ? period.operatingResult / period.days : null)}</strong></div>
          <div><div style={soft}>Change per day</div><strong>{formatResult(period.changePerDay)}</strong></div>
          <div><div style={soft}>Cash movement</div><strong>{formatResult(period.cashDelta)}</strong></div>
        </div>
      </div>
      {summary.policy.review?.actions?.length > 0 && (
        <details style={{ margin: "0.5rem 0", fontSize: "0.95rem" }}>
          <summary style={{ cursor: "pointer", color: "#bae6fd" }}>Management decisions · {dayOf(summary.policy.review.to)}</summary>
          <div style={{ ...soft, marginTop: "0.3rem" }}>Amounts are budget estimates. Posted payments appear in the accounts.</div>
          {summary.policy.review.actions.map(action => (
            <div key={action.id} style={{ borderTop: "1px solid rgba(244,241,234,0.1)", padding: "0.4rem 0", overflowWrap: "anywhere" }}>
              <strong data-no-translate>{action.who} · {action.what}</strong>
              <div style={soft}>{dayOf(action.date)} · {fmt(action.cost)} · {action.reason}</div>
            </div>
          ))}
        </details>
      )}
      {summary.summary?.text ? <div data-no-translate style={{ ...soft, marginTop: "0.3rem" }}>{`${dayOf(summary.summary.from)} to ${dayOf(summary.summary.to)}: ${summary.summary.text}`}</div> : null}
    </>
  );
};
// What waits for his word, and what the company would do.
export const CompanyDecisions = ({ summary, off, desk, player, date, name }) => (
  <>
      {summary.decisions.map((decision) => (
        <div key={decision.id} style={{ ...row, marginTop: "0.3rem" }}>
          <span data-no-translate style={{ fontSize: "0.92rem", flex: 1 }}>{decision.text}</span>
          {decision.status === "approval" && !off ? <button type="button" style={button} onClick={() => desk.write((current) => authoriseProject(current, player, name, decision.id, { date }), "Approve")}>Approve</button> : null}
        </div>
      ))}
      <div data-no-translate style={{ color: "#f4f1ea", fontSize: "1rem", fontWeight: 600, marginTop: summary.decisions.length ? "0.7rem" : 0 }}>{summary.recommendation}</div>
      <div data-no-translate style={soft}>{summary.reason}</div>
  </>
);
// Who runs it, on what terms.
export const CompanyPolicy = ({ world, summary, name, player, locked, desk, fmt }) => {
  const reserve = summary.reserve ?? 0;
  const ceiling = summary.policy.limitRoutine || summary.policy.ceiling ? summary.policy.ceiling : "";
  const saveAmount = (key, previous) => event => {
    const input = event.currentTarget;
    if (input.value === "" || !input.validity.valid) { input.value = String(previous); return; }
    const value = input.valueAsNumber;
    if (value !== previous) desk.write(current => withPolicy(current, player, name, { [key]: value }), "Company policy");
  };
  const owners = useMemo(() => venturesOwners(world, player), [world, player]);
  const portfolio = normalizeVentures(world?.ventures).ventures;
  const managed = portfolio.filter(v => v.stage !== "closed" && payerOf(v, owners).company === name);
  const own = portfolio.filter((venture) => venture.stage !== "closed" && !payerOf(venture, owners).company && !payerOf(venture, owners).identity);
  const [attach, setAttach] = useState("");
  const off = locked || desk.busy;
  return (
        <div style={{ display: "grid", gap: "0.4rem", marginTop: "0.4rem" }}>
          <div style={row}>
            <label style={{ ...soft, ...row }}>Strategy
              <select aria-label="Strategy" value={summary.policy.mode} disabled={off} style={field} onChange={(event) => { const mode = event.target.value; desk.write((current) => withPolicy(current, player, name, { mode }), "Company policy"); }}>
                {STRATEGIES.map((key) => <option key={key} value={key}>{STRATEGY_LABEL[key]}</option>)}
              </select>
            </label>
            <label style={{ ...soft, ...row }}>Protected cash
              <input aria-label="Protected cash" type="number" min="0" step="0.01" key={reserve} defaultValue={reserve} disabled={off} style={{ ...field, width: 120 }} onBlur={saveAmount("reserve", reserve)} />
            </label>
            <label style={{ ...soft, ...row }}>Limit per review
              <input aria-label="Spending ceiling" type="number" min="0" step="0.01" key={ceiling} defaultValue={ceiling} placeholder="Routine uncapped" disabled={off} style={{ ...field, width: 158 }} onBlur={saveAmount("ceiling", ceiling)} />
            </label>
            {!off ? <button type="button" style={button} onClick={() => desk.write((current) => withPolicyRevoked(current, player, name), "Company policy")}>Revoke authority</button> : null}
          </div>
          <div style={row}>
            <label style={{ ...soft, ...row }}>Manager
              <select aria-label="Company manager" style={field} disabled={off} value={summary.policy.manager.kind}
                onChange={event => {
                  const kind = event.target.value;
                  const manager = kind === "advisor" ? { kind, name: world.ventures?.settings?.manager || "Your chief", style: "balanced", rating: 5 }
                    : { kind: "none", name: "", style: "balanced", rating: 3 };
                  desk.write(current => withPolicy(current, player, name, { manager }), "Company policy");
                }}>
                <option value="none">Company directors</option>
                <option value="advisor">Your chief</option>
                {!["none", "advisor"].includes(summary.policy.manager.kind) &&
                  <option value={summary.policy.manager.kind}>{summary.manager.name || summary.manager.kind}</option>}
              </select>
            </label>
            <label style={{ ...soft, ...row }}>Delegate until
              <input aria-label="Delegate until" type="date" disabled={off} value={summary.policy.until || ""} style={field}
                onChange={event => {
                  const until = event.target.value;
                  desk.write(current => withPolicy(current, player, name, { until }), "Company policy");
                }} />
            </label>
          </div>
          <div style={row}>
            {Object.entries({ hire: "Hiring", market: "Marketing", expand: "New sites" }).map(([key, label]) => (
              <label key={key} style={{ ...soft, ...row }}>
                <input type="checkbox" disabled={off} checked={Boolean(summary.policy.scope[key])} onChange={event => {
                  const scope = { [key]: event.target.checked };
                  desk.write(current => withPolicy(current, player, name, { scope }), "Company policy");
                }} />{label}
              </label>
            ))}
          </div>
          {!off && summary.policy.mode !== "conserve" && managed.map(v => (
            <div key={v.id} style={row}>
              <span data-no-translate style={soft}>{v.name}</span>
              {["staff", "marketing"].map(key => (
                <button type="button" key={key} style={button} disabled={summary.policy.instructions?.[v.id]?.[key] !== undefined}
                  onClick={() => desk.write(current => keepCompanyDecision(current, player, name, v.id, key), "Company policy")}>
                  {key === "staff" ? "Keep staff next review" : "Keep marketing next review"}
                </button>
              ))}
            </div>
          ))}
          <div style={soft}>{`Committed already: ${fmt(summary.committed)}. Revoking stops future decisions. Signed commitments stay.`}</div>
          {own.length && !off ? (
            <div style={row}>
              <select aria-label="Business to move under this company" value={attach} style={field} onChange={(event) => setAttach(event.target.value)}>
                <option value="">Put one of your businesses under it…</option>
                {own.map((venture) => <option key={venture.id} value={venture.id}>{venture.name}</option>)}
              </select>
              <button type="button" disabled={!attach} style={button} onClick={() => desk.write((current) => attachVenture(current, attach, name), "Move a business")}>Move it</button>
            </div>
          ) : null}
        </div>
  );
};

// Trading mandates: the chief or one of his AIs trades a budget for him each time skip, within sectors and a cash
// floor; and, where he knows the future, what he remembers of the coming months.
const Mandates = ({ preview, world, game, locked, desk, fmt }) => {
  const player = String(game?.country || "");
  const date = String(game?.gameDate || "");
  const e = enterpriseOf(preview);
  const ais = aisOf(world?.character);
  const [form, setForm] = useState({ manager: "advisor", budget: "", floor: "", sector: "" });
  const set = (key) => (event) => { const value = event.target.value; setForm((now) => ({ ...now, [key]: value })); };
  const foresight = futureKnowledgeOf(preview).known;
  const outlook = foresight ? sectorOutlook(e, date).slice(0, 3) : [];
  const live = (e?.mandates || []).filter((row) => row.active);
  const start = () => void desk.write((current) => ({ world: businessCommand(ensureMarket(current, player, date), player, date, { id: `mandate-${globalThis.crypto?.randomUUID?.() || Date.now().toString(36)}`, type: "mandate", manager: form.manager === "advisor" ? { kind: "advisor", name: world?.ventures?.settings?.manager || "JAX" } : { kind: "ai", id: form.manager }, budget: Math.round(Number(form.budget) * 100), floor: Math.round((Number(form.floor) || 0) * 100), sectors: form.sector ? [form.sector] : [], top: 4 }), text: "Mandate set: it trades from the next time skip." }), "Investments");
  return (
    <div style={{ borderTop: "1px solid rgba(244,241,234,0.06)", marginTop: "0.5rem", paddingTop: "0.5rem" }}>
      <strong style={{ fontSize: "0.96rem" }}>Trading mandates</strong>
      {outlook.length ? <div data-no-translate style={soft}>{`What you remember of the next six months: ${outlook.map((row) => `${row.label} ${row.change > 0 ? "+" : ""}${row.change}%`).join(", ")}. Best to hold: ${picksOf(e, date, { foresight: true, top: 3 }).map((row) => row.issuer.name).join(", ")}.`}</div> : null}
      {live.map((mandate) => { const r = mandateReturn(e, mandate); return (
        <div key={mandate.id} style={{ ...row, marginTop: "0.3rem" }}>
          <span data-no-translate style={{ fontSize: "0.92rem", flex: 1 }}>{`${mandate.manager.name}: ${fmt(mandate.budget / 100)} budget${mandate.sectors.length ? ` in ${mandate.sectors.join(", ")}` : ""}, worth ${fmt(r.value / 100)}, ${r.gain >= 0 ? "up" : "down"} ${fmt(Math.abs(r.gain) / 100)}`}</span>
          {!locked ? <button type="button" disabled={desk.busy} style={button} onClick={() => desk.write((current) => ({ world: businessCommand(current, player, date, { id: `stop-${mandate.id}-${date}`, type: "mandateStop", mandate: mandate.id }), text: "Mandate stopped. Its holdings stay yours." }), "Investments")}>Stop</button> : null}
        </div>
      ); })}
      {!locked ? (
        <div style={{ ...row, marginTop: "0.35rem" }}>
          <select aria-label="Who trades" value={form.manager} onChange={set("manager")} style={{ ...field, flex: "0 1 auto", minWidth: "8rem", width: "auto" }}><option value="advisor">Your chief</option>{ais.map((ai) => <option key={ai.id} value={ai.id}>{ai.name}</option>)}</select>
          <input aria-label="Mandate budget" type="number" min="1" placeholder="Budget" value={form.budget} onChange={set("budget")} style={{ ...field, width: 100 }} />
          <input aria-label="Keep in your account" type="number" min="0" placeholder="Keep at least" value={form.floor} onChange={set("floor")} style={{ ...field, width: 130 }} />
          <select aria-label="Sector" value={form.sector} onChange={set("sector")} style={field}><option value="">Any sector</option>{SECTORS.map((sector) => <option key={sector.key} value={sector.key}>{sector.label}</option>)}</select>
          <button type="button" disabled={desk.busy || !(Number(form.budget) > 0)} style={button} onClick={start}>Give the mandate</button>
        </div>
      ) : null}
    </div>
  );
};

// Searching the listed companies (simulated prices, clearly labelled) and trading one: one quote and one trade path
// with the Advisor (enterprise.js quoteOf, businessCommand).
export const MarketSearch = ({ world, game, locked, desk, fmt }) => {
  const player = String(game?.country || "");
  const date = String(game?.gameDate || "");
  const [query, setQuery] = useState("");
  const [units, setUnits] = useState({});
  const [stakes, setStakes] = useState({});
  const invest = (command, text) => void desk.write((current) => ({ world: businessCommand(ensureMarket(current, player, date), player, date, { ...command, id: `desk-${globalThis.crypto?.randomUUID?.() || Date.now().toString(36)}` }), text }), "Investments");
  const preview = useMemo(() => {
    try { return world && player ? ensureMarket(world, player, date) : null; } catch { return null; }
  }, [world, player, date]);
  const found = useMemo(() => (preview && query.trim().length > 1 ? searchIssuers(enterpriseOf(preview), query, { date }).filter((row) => row.listedNow).slice(0, 8) : []), [preview, query, date]);
  if (!preview || !enterpriseOf(preview)) return null;
  const trade = (id, side) => {
    const count = Math.trunc(Number(units[id]) || 0);
    if (count < 1) return;
    void desk.write((current) => {
      const ready = ensureMarket(current, player, date);
      const quote = quoteOf(ready, id, date);
      if (!quote?.tradable) throw new Error("It cannot be traded today.");
      const next = businessCommand(ready, player, date, { type: "market", id: `desk-${globalThis.crypto?.randomUUID?.() || Date.now().toString(36)}`, issuer: quote.id, side, units: count, date, price: quote.price, limit: quote.price });
      return { world: next, text: `${side === "buy" ? "Bought" : "Sold"} ${count.toLocaleString("en-GB")} ${quote.name} at ${fmt(quote.price / 100, { pence: true })}.` };
    }, "Market");
  };
  return (
    <section className="ohc-card" aria-label="Listed companies"><small>Listed companies</small>
      <div style={{ ...soft, margin: "0.2rem 0 0.4rem" }}>{`Search by name, ticker, sector, city or country. Prices are the game's own, from each company's earnings, debt and sector. Sectors: ${SECTORS.map((row) => row.label).join(", ")}.`}</div>
      <input aria-label="Search listed companies" placeholder="Robotics, NSTR, Leeds, Japan…" value={query} onChange={(event) => setQuery(event.target.value)} style={{ ...field, width: "100%" }} />
      {found.map((row) => {
        const quote = quoteOf(preview, row.id, date);
        return (
          <div key={row.id} style={{ borderTop: "1px solid rgba(244,241,234,0.06)", marginTop: "0.4rem", paddingTop: "0.4rem" }}>
            <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
              <strong data-no-translate style={{ fontSize: "0.96rem" }}>{row.name}</strong>
              <span data-no-translate style={soft}>{`${row.ticker} · ${row.location || "UK"}`}</span>
              <span style={{ fontWeight: 700, fontSize: "0.96rem", marginLeft: "auto" }}>{fmt(quote.price / 100, { pence: true })}</span>
            </div>
            {quote.drivers.length ? <div data-no-translate style={soft}>{quote.drivers.map((driver) => `${driver.label} (${driver.effect > 0 ? "+" : ""}${driver.effect}%)`).join("; ")}</div> : null}
            {quote.held ? <div style={soft}>{`You hold ${quote.held.toLocaleString("en-GB")}: ${stakeOf(enterpriseOf(preview), row.id) < 0.001 ? "less than 0.1" : Math.round(stakeOf(enterpriseOf(preview), row.id) * 1000) / 10}% of it${boardRoleOf(stakeOf(enterpriseOf(preview), row.id)) ? `, with ${ROLE_LABEL[boardRoleOf(stakeOf(enterpriseOf(preview), row.id))]}` : ""}.`}</div> : null}
            {!locked && quote.tradable ? (
              <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.45rem", marginTop: "0.25rem" }}>
                <input aria-label={`Stake in ${row.name}, percent`} type="number" min="1" max="49" placeholder="%" value={stakes[row.id] || ""} onChange={(event) => { const value = event.target.value; setStakes((now) => ({ ...now, [row.id]: value })); }} style={{ ...field, width: 70 }} />
                <button type="button" disabled={desk.busy || !(Number(stakes[row.id]) > 0)} style={button} onClick={() => invest({ type: "stake", issuer: row.id, percent: Number(stakes[row.id]) }, `You now hold ${stakes[row.id]}% of ${row.name}.`)}>Take a stake</button>
                <button type="button" disabled={desk.busy} style={button} onClick={() => invest({ type: "takeover", issuer: row.id, premium: 0.3 }, `${row.name} accepted: it is your company now, with its own account.`)}>Offer to take it over (30% premium)</button>
                {boardRoleOf(stakeOf(enterpriseOf(preview), row.id)) === "influence" ? <button type="button" disabled={desk.busy} style={button} onClick={() => invest({ type: "board", issuer: row.id, payout: 0.7 }, `${row.name} will pay out 70% of its earnings.`)}>Ask for a 70% payout</button> : null}
              </div>
            ) : null}
            {!locked && quote.tradable ? (
              <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.45rem", marginTop: "0.25rem" }}>
                <input aria-label={`Shares of ${row.name}`} type="number" min="1" placeholder="Shares" value={units[row.id] || ""} onChange={(event) => { const value = event.target.value; setUnits((now) => ({ ...now, [row.id]: value })); }} style={{ ...field, width: 100 }} />
                <button type="button" disabled={desk.busy || !(Number(units[row.id]) >= 1)} style={button} onClick={() => trade(row.id, "buy")}>Buy</button>
                {quote.held ? <button type="button" disabled={desk.busy || !(Number(units[row.id]) >= 1)} style={button} onClick={() => trade(row.id, "sell")}>Sell</button> : null}
              </div>
            ) : null}
          </div>
        );
      })}
      <Mandates preview={preview} world={world} game={game} locked={locked} desk={desk} fmt={fmt} />
      {query.trim().length > 1 && !found.length ? <div style={{ ...soft, marginTop: "0.4rem" }}>Nothing listed matches. A company that is not listed can be researched or approached privately through your chief.</div> : null}
    </section>
  );
};
