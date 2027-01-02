/*! Open Historia — his phone's Bank, Gifts and Business © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His own account and his companies' (runtime/character.js), money sent to someone, gifts ordered and paid for, and how
// his ventures are doing (runtime/ventures.js, as the Ventures screen works it out). What each changes is
// runtime/phoneLife.js's; only a gift's answer asks the AI, one request, as a text does.
import { lastsFor, SHORT } from "./moneyLasts.jsx";
import { Left, paydayOn, usePayday } from "./payday.jsx";
import { newestFirst } from "../../runtime/character.js";
import React, { useMemo, useState } from "react";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { cardRoleOf } from "../../runtime/people.js";
import { normalizeCircle } from "../../runtime/circle.js";
import { GIFTS, businessesOf, companyAccounts, moneyAYear, payInCash, reachablePeople, sendGift, sendMoney, takeOutCash } from "../../runtime/phoneLife.js";
import { Act, AppBar, Buttons, Empty, Form, INK, INK_FAINT, INK_SOFT, INPUT, LINE, Labelled, PickPerson, Problem, Row, Scroll, Section, Tabs } from "./phoneKit.jsx";
import { toYou } from "./household.jsx";
import { usePhoneWrite } from "./phoneWrite.js";
import { STAGE_SAID } from "./business/model.js";
import { Link } from "./window/Link.jsx";
import { ShipsBehind, useTripsBehind } from "./window/ShipsBehind.jsx";

const roleOf = (world, name) => cardRoleOf(normalizeCircle(world?.circle).people.find((person) => person.name === name));
const GOOD = "#4ade80";
const BAD = "#f87171";

// --- Bank ----------------------------------------------------------------------------------------------

const SendMoney = ({ world, currency, start = "", from = "", onDone }) => {
  const people = useMemo(() => reachablePeople(world), [world]);
  const [draft, setDraft] = useState({ to: start, amount: "", note: "" });
  const { busy, error, write } = usePhoneWrite();
  const send = async () => {
    if (await write((now, at) => { const done = sendMoney(now, at.player, { ...draft, amount: Number(draft.amount), ...at, ...currency, role: roleOf(now, draft.to) }); return done.problem ? done : done.world; })) onDone(draft.to);
  };
  return (
    <Form onSubmit={() => void send()}>
      <PickPerson people={people} value={draft.to} onChange={(to) => setDraft((was) => ({ ...was, to }))} label="Send to" />
      <Labelled label="How much"><input type="number" min="0" step="0.01" inputMode="decimal" value={draft.amount} onChange={(event) => { const amount = event.target.value; setDraft((was) => ({ ...was, amount })); }} style={INPUT} /></Labelled>
      <Labelled label="What for (optional)"><input value={draft.note} maxLength={120} onChange={(event) => { const note = event.target.value; setDraft((was) => ({ ...was, note })); }} style={INPUT} /></Labelled>
      {from && <div style={{ color: INK_FAINT, fontSize: "0.75rem" }}>{from}</div>}
      <Problem>{error}</Problem>
      <Buttons><Act quiet onClick={() => onDone("")}>Back</Act><Act type="submit" tone="#0f766e" disabled={busy || !draft.to || !(Number(draft.amount) > 0)}>Send</Act></Buttons>
    </Form>
  );
};
const Balance = ({ label, value, children = null }) => (
  <div style={{ padding: "0.8rem 0.95rem 0.5rem" }}>
    <div style={{ color: INK_FAINT, fontSize: "0.75rem" }}>{label}</div>
    <div data-no-translate style={{ color: INK, fontSize: "1.9rem", fontWeight: 800, letterSpacing: "-0.01em" }}>{value}</div>
    {children}
  </div>
);
const Statement = ({ lines, fmt, trips = null }) => lines.slice(0, 40).map((line, index) => (
  <React.Fragment key={`${line.date}${index}`}><Row left={toYou(line.text)} sub={formatGameDateReadable(line.date, "D MMM YYYY") || line.date} right={fmt(line.amount, { signed: true })} tone={line.amount < 0 ? BAD : GOOD} /><ShipsBehind trips={trips?.get(line)} fmt={fmt} /></React.Fragment>
));
// Cash out of the bank into his pocket, on the Bank's page and on the black market's (phoneShop.jsx); and `back`, into the bank again. `purse`: whose
// (character.js purseOf).
export const TakeCash = ({ purse, fmt, onDone, back = false }) => {
  const [amount, setAmount] = useState("");
  const { busy, error, write } = usePhoneWrite();
  const take = async () => { if (await write((now, at) => { const out = (back ? payInCash : takeOutCash)(now, at.player, { amount: Number(amount), date: at.date }); return out.problem ? out : out.world; })) onDone(Number(amount)); };
  return (
    <Form onSubmit={() => void take()}>
      <Labelled label="How much cash"><input type="number" min="0" step="0.01" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} style={INPUT} /></Labelled>
      <div style={{ color: INK_FAINT, fontSize: "0.75rem" }}><span data-no-translate>{purse.name || "You"}</span>{purse.name ? " has " : " have "}<span data-no-translate>{fmt(back ? purse.cash : purse.bank)}</span>{back ? " in cash." : " in the bank."}{back && <> <button type="button" className="oh-tap-row" onClick={() => setAmount(String(purse.cash))} style={{ background: "none", border: "none", color: INK, cursor: "pointer", font: "inherit", padding: 0, textDecoration: "underline" }}>All of it</button></>}</div>
      <Problem>{error}</Problem>
      <Buttons><Act quiet onClick={() => onDone(0)}>Back</Act><Act type="submit" tone="#0f766e" disabled={busy || !(Number(amount) > 0)}>{back ? "Pay it in" : "Take it out"}</Act></Buttons>
    </Form>
  );
};
// What moved his own bank: not cash, nor what one of his other identities paid, which stood there as £0 (BUGS.md B-400).
export const onHisBank = (line) => !line.cash && Boolean(line.amount);
export const BankApp = ({ purse = null, world, fortune, sheet, fmt, currency, onHome, onSent, player = "", date = "" }) => {
  const companies = useMemo(() => companyAccounts(world), [world]);
  const [at, setAt] = useState("me");
  const [sending, setSending] = useState(false);
  const [taking, setTaking] = useState(false);
  const firm = companies.find((entry) => entry.name === at) || null;
  // All of it, as the Character screen counts it (phoneLife.js moneyAYear): rent and bills, salaries, the businesses he owns himself, his army.
  const yearKept = useRuntimeState("world", (kept) => JSON.stringify(moneyAYear(kept, player, { date })), `${player}|${date}`);
  const { in: income, out: costs, tax } = useMemo(() => JSON.parse(yearKept), [yearKept]);
  const monthly = (income - costs) / 12;
  const { months: lasts, said: runway } = lastsFor(fortune, sheet.cash, { in: income, out: costs });
  const statement = newestFirst(sheet.ledger.filter(onHisBank)), payday = usePayday(player, date), trips = useTripsBehind(sheet.ledger);
  return (
    <>
      <AppBar title="Bank" onHome={onHome} />
      {/* (More accounts than a phone's width has room for are picked from a list.) */}
      {companies.length > 2 && <div style={{ padding: "0.55rem 0.8rem 0.2rem" }}><select value={firm ? at : "me"} aria-label="Whose account" onChange={(event) => { setAt(event.target.value); setSending(false); setTaking(false); }} style={INPUT}><option value="me">You</option>{companies.map((entry) => <option key={entry.name} value={entry.name} data-no-translate>{entry.name}</option>)}</select></div>}
      {companies.length > 0 && companies.length < 3 && <Tabs at={firm ? at : "me"} onPick={(key) => { setAt(key); setSending(false); setTaking(false); }} tabs={[["me", "You"], ...companies.map((entry) => [entry.name, entry.name])]} />}
      <Scroll>
        {firm ? <>
          <Balance label={<><Link to={{ kind: "company", of: "company", name: firm.name }}>{firm.name}</Link>{"'s account"}</>} value={fmt(firm.bank)} />
          <Section title="Money in and out">{!firm.books.length && <Empty>Nothing yet.</Empty>}<Statement lines={firm.books} fmt={fmt} /></Section>
        </> : <>
          <Balance label="Balance" value={fortune === null ? "—" : fmt(fortune)}>
            {runway && <div style={{ color: lasts !== null && lasts < SHORT ? BAD : INK_SOFT, fontSize: "0.75rem", marginTop: "0.25rem" }}>{runway}</div>}
            {/* The cash on him, apart from the bank (runtime/character.js cash). */}
            <div style={{ color: INK_SOFT, fontSize: "0.78rem", marginTop: "0.35rem" }}>On you: <span data-no-translate style={{ color: INK, fontWeight: 700 }}>{fmt(sheet.cash || 0)}</span> in cash</div>
            {purse?.name && <div style={{ color: INK_SOFT, fontSize: "0.78rem" }}><span data-no-translate>{purse.name}</span> has <span data-no-translate style={{ color: INK, fontWeight: 700 }}>{fmt(purse.bank || 0)}</span> in the bank and <span data-no-translate style={{ color: INK, fontWeight: 700 }}>{fmt(purse.cash || 0)}</span> in cash. You are him now, so what you send and buy is paid by him.</div>}
            {fortune !== null && !sending && !taking && <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.6rem" }}><Act tone="#0f766e" onClick={() => setSending(true)}>Send money</Act>{purse?.bank > 0 && <Act tone="#0f766e" onClick={() => setTaking("out")}>Take out cash</Act>}{purse?.cash > 0 && <Act tone="#0f766e" onClick={() => setTaking("in")}>Pay in cash</Act>}</div>}
          </Balance>
          {taking && <TakeCash key={taking} back={taking === "in"} purse={purse} fmt={fmt} onDone={() => setTaking(false)} />}
          {sending && <SendMoney world={world} currency={currency} from={purse?.name ? `${purse.name} sends it, and has ${fmt(purse.bank)}.` : ""} onDone={(to) => { setSending(false); if (to) onSent(to); }} />}
          {payday && (payday.comes.length > 0 || payday.due.length > 0) && <Section title={`Your next payday: ${paydayOn(payday)}`}>
            {payday.comes.map((row, index) => <Row key={`in${index}`} left={toYou(row.what)} right={fmt(row.amount, { signed: true })} tone={GOOD} />)}
            {payday.due.map((row, index) => <Row key={`due${index}`} left={toYou(row.what)} right={fmt(-row.amount, { signed: true })} tone={BAD} />)}
            <div style={{ color: payday.owed > 0 ? BAD : INK_SOFT, fontSize: "0.78rem", padding: "0.45rem 0.95rem" }}><Left ahead={payday} fmt={fmt} /></div>
          </Section>}
          <Section title="Each year">
            <Row left="Coming in (jobs, businesses)" right={fmt(income)} tone={GOOD} />
            <Row left="Going out (living costs, upkeep, tax)" right={fmt(-costs)} tone={BAD} />
            {tax > 0 && <Row left="of which income tax" right={fmt(-tax)} tone={BAD} />}
            <Row left="Each month, all told" right={fmt(Math.round(monthly), { signed: true })} tone={monthly < 0 ? BAD : GOOD} />
          </Section>
          {/* The bank's own statement: cash in and out of his wallet is not on it. */}
          <Section title="Money in and out">{!statement.length && <Empty>Nothing yet.</Empty>}<Statement lines={statement} fmt={fmt} trips={trips} /></Section>
        </>}
      </Scroll>
    </>
  );
};

// --- Gifts ---------------------------------------------------------------------------------------------

// `item`: a gift picked in the Shop.
export const GiftsApp = ({ world, fmt, fortune, as = "", start = "", item = "", onHome, onGiven }) => {
  const people = useMemo(() => reachablePeople(world), [world]);
  const [draft, setDraft] = useState(() => ({ to: start, item: "", price: "", ...(GIFTS.find((gift) => gift.item === item) || {}), note: "", own: false }));
  const { busy, error, write } = usePhoneWrite();
  const send = async () => {
    const gift = { ...draft, price: Number(draft.price) };
    if (await write((now, at) => { const done = sendGift(now, at.player, { ...gift, ...at, role: roleOf(now, draft.to) }); return done.problem ? done : done.world; })) onGiven({ name: draft.to, item: draft.item.trim(), note: draft.note.trim() });
  };
  const ready = draft.to && draft.item.trim() && Number(draft.price) > 0;
  return (
    <>
      <AppBar title="Gifts" onHome={onHome} />
      <Scroll>
        <Form onSubmit={() => { if (ready) void send(); }}>
          <PickPerson people={people} value={draft.to} onChange={(to) => setDraft((was) => ({ ...was, to }))} label="Who it's for" />
          <div role="radiogroup" aria-label="What to send" style={{ display: "grid", gap: "0.35rem", gridTemplateColumns: "1fr 1fr" }}>
            {[...GIFTS, { item: "", price: "", own: true }].map((gift) => {
              const chosen = gift.own ? draft.own : !draft.own && draft.item === gift.item;
              return (
                <button key={gift.item || "own"} type="button" role="radio" aria-checked={chosen} className="oh-tap-row" onClick={() => setDraft((was) => ({ ...was, item: gift.item, price: gift.price, own: gift.own === true }))}
                  style={{ background: chosen ? "rgba(236,72,153,0.18)" : "rgba(255,255,255,0.04)", border: `1px solid ${chosen ? "rgba(244,114,182,0.6)" : LINE}`, borderRadius: "0.7rem", color: INK, cursor: "pointer", fontFamily: "inherit", padding: "0.5rem 0.6rem", textAlign: "left" }}>
                  <span style={{ display: "block", fontSize: "0.76rem", fontWeight: 700 }}>{gift.own ? "Something else" : gift.item}</span>
                  <span data-no-translate={gift.own ? undefined : true} style={{ color: INK_FAINT, fontSize: "0.75rem" }}>{gift.own ? "Name it yourself" : fmt(gift.price)}</span>
                </button>
              );
            })}
          </div>
          {draft.own && <div style={{ display: "grid", gap: "0.5rem", gridTemplateColumns: "2fr 1fr" }}>
            <Labelled label="What it is"><input value={draft.item} maxLength={120} onChange={(event) => { const item = event.target.value; setDraft((was) => ({ ...was, item })); }} style={INPUT} /></Labelled>
            <Labelled label="Price"><input type="number" min="0" value={draft.price} onChange={(event) => { const price = event.target.value; setDraft((was) => ({ ...was, price })); }} style={INPUT} /></Labelled>
          </div>}
          <Labelled label="Note with it (optional)"><textarea rows={2} maxLength={300} value={draft.note} onChange={(event) => { const note = event.target.value; setDraft((was) => ({ ...was, note })); }} style={{ ...INPUT, resize: "none" }} /></Labelled>
          <Problem>{error}</Problem>
          <div style={{ color: INK_FAINT, fontSize: "0.75rem" }}>{as ? <><span data-no-translate>{as}</span> pays, and has </> : "You have "}<span data-no-translate>{fortune === null ? "—" : fmt(fortune)}</span>. They text you about it, which is one request to your AI.</div>
          <Buttons><Act type="submit" tone="#db2777" disabled={busy || !ready}>{busy ? "Sending…" : "Send it"}</Act></Buttons>
        </Form>
      </Scroll>
    </>
  );
};

// --- Business ------------------------------------------------------------------------------------------

const count = (value) => Math.round(Number(value) || 0).toLocaleString("en-GB");
const capital = (text) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
// `onOpen`: opens the whole Business screen. Each name leads to its own page there.
export const BusinessApp = ({ world, player, fmt, onHome, onOpen }) => {
  const rows = useMemo(() => businessesOf(world, player), [world, player]);
  const accounts = useMemo(() => companyAccounts(world), [world]);
  const month = rows.reduce((sum, row) => sum + row.month, 0);
  return (
    <>
      <AppBar title="Business" onHome={onHome} />
      <Scroll>
        <button type="button" className="oh-tap" onClick={onOpen} style={{ background: "rgba(255,255,255,0.08)", border: `1px solid ${LINE}`, borderRadius: "0.9rem", color: INK, cursor: "pointer", display: "block", font: "inherit", fontSize: "0.9rem", fontWeight: 700, margin: "0.6rem 0.8rem", minHeight: "2.75rem", width: "calc(100% - 1.6rem)" }}>All your businesses</button>
        {!rows.length && !accounts.length && <Empty>No businesses yet. Start one on the Business screen, or tell the Advisor.</Empty>}
        {rows.length > 0 && <Balance label="A month, all told" value={<span style={{ color: month < 0 ? BAD : GOOD }}>{fmt(Math.round(month), { signed: true })}</span>} />}
        {rows.map((row) => (
          <section key={row.venture.id} style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${LINE}`, borderRadius: "0.9rem", margin: "0.4rem 0.8rem 0.7rem", padding: "0.7rem 0.8rem" }}>
            <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem" }}>
              <span style={{ color: INK, flex: 1, fontSize: "0.92rem", fontWeight: 800 }}><Link to={{ kind: "company", id: row.venture.id, name: row.venture.name }}>{row.venture.name}</Link></span>
              <span style={{ color: row.stage === "shrinking" ? BAD : INK_FAINT, fontSize: "0.75rem" }}>{STAGE_SAID[row.stage] || ""}</span>
            </div>
            <div style={{ display: "grid", gap: "0.5rem", gridTemplateColumns: "1fr 1fr", marginTop: "0.5rem" }}>
              <div><div data-no-translate style={{ color: INK_FAINT, fontSize: "0.75rem" }}>{capital(row.unit)}</div><div data-no-translate style={{ color: INK, fontSize: "1rem", fontWeight: 700 }}>{count(row.people)}{row.gained ? <span style={{ color: row.gained < 0 ? BAD : GOOD, fontSize: "0.75rem" }}> {row.gained > 0 ? "+" : "−"}{count(Math.abs(row.gained))}</span> : null}</div></div>
              <div><div style={{ color: INK_FAINT, fontSize: "0.75rem" }}>{row.share < 1 ? "Your share a month" : "A month"}</div><div data-no-translate style={{ color: row.month < 0 ? BAD : GOOD, fontSize: "1rem", fontWeight: 700 }}>{fmt(Math.round(row.month), { signed: true })}</div></div>
              <div><div style={{ color: INK_FAINT, fontSize: "0.75rem" }}>Quality</div><div data-no-translate style={{ color: INK, fontSize: "0.86rem" }}>{Math.round(row.venture.quality)}/100</div></div>
              <div><div style={{ color: INK_FAINT, fontSize: "0.75rem" }}>Expected next month</div><div data-no-translate style={{ color: row.grows < 0 ? BAD : INK, fontSize: "0.86rem" }}>{row.grows >= 0 ? "+" : "−"}{count(Math.abs(row.grows))}</div></div>
            </div>
            {row.account && <div style={{ color: INK_SOFT, fontSize: "0.75rem", marginTop: "0.5rem" }}><Link to={{ kind: "company", of: "company", name: row.account.name }}>{row.account.name}</Link>: <span data-no-translate style={{ color: INK, fontWeight: 700 }}>{fmt(row.account.bank)}</span></div>}
            <div style={{ display: "grid", gap: "0.25rem", marginTop: "0.5rem" }}>
              {row.alerts.length
                ? row.alerts.map((alert) => <div key={alert} style={{ background: "rgba(245,158,11,0.12)", borderRadius: "0.5rem", color: "#fcd34d", fontSize: "0.75rem", padding: "0.35rem 0.5rem" }}>{alert}</div>)
                : <div style={{ color: GOOD, fontSize: "0.75rem" }}>Nothing needs your attention.</div>}
            </div>
          </section>
        ))}
      </Scroll>
    </>
  );
};
