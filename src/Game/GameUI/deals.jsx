/*! Open Historia — his deals and his decisions, on the Character sheet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Character sheet's Deals and Decisions tabs (runtime/deals.js): "DO 1-2" (HazePURPLEx, 2026-12-17). Each deal shows
// who it is with, every point as he wants it beside how they want it, the money both ways and what a month of it comes
// to, whose move it is and what is due next. He signs it, answers with his own terms or walks away here; nothing else
// does. His decisions are a short list in his own words, which every voice and event keeps to. Each change goes in the
// history of changes as his, with its Undo; none is written while a turn is being worked out, nor in a shared game.

import React, { useMemo, useState } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { resolveBusinessOffer } from "../../runtime/businessOffers.js";
import { acceptDeal, counterDeal, DEALS_MOST, DECISION_MOST, EVERY, joinsAMonth, monthlyOf, needsSchedule, normalizeDeals, PARTNER_SIZES, pickUp, walkAway, withDeal, withDealsChanged, withDecision, withoutDeal, withoutDecision } from "../../runtime/deals.js";
import { CONTRACT_SIZES, contractSaid, FOR } from "../../runtime/stateContracts.js";
import { beforeLaunch, normalizeVentures, payerOf, venturesOwners } from "../../runtime/ventures.js";
import { diffGameDays, isGameDate } from "../../runtime/gameDates.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { DateInput } from "./dateInput.jsx";
import { action, card, dayOf, field, pill, soft } from "./window/kit.js";
import { openCharacterTab } from "./characterTabs.js";
import { Link } from "./window/Link.jsx";

const selectDeals = (world) => world?.deals ?? null;
// The accounts a deal can be paid into and the ventures it can be about, as one string so the tab draws again only when
// they change.
const selectChoices = (world) => {
  const owners = venturesOwners(world, "");
  return JSON.stringify({ kept: normalizeVentures(world?.ventures).ventures.map(({ name, kind, quality, sale, subscription, paying, price }) => ({ name, kind, quality, sale, subscription, paying, price })), waiting: normalizeVentures(world?.ventures).ventures.filter(beforeLaunch).map((venture) => venture.name), into: [...new Set([...owners.him, ...owners.identities])], payers: Object.fromEntries(normalizeVentures(world?.ventures).ventures.map((venture) => { const { company, identity } = payerOf(venture, owners); return [venture.name.toLowerCase(), company || identity || ""]; })), ventures: normalizeVentures(world?.ventures).ventures.filter((venture) => venture.stage !== "closed").map((venture) => venture.name) });
};

const chip = (tone) => ({ border: `1px solid ${tone}`, borderRadius: "999px", color: tone, fontSize: "0.8rem", fontWeight: 700, padding: "0.05rem 0.5rem" });
const APART = "#fbbf24";
const standing = (deal) => ({
  accepted: ["Signed", "#4ade80"], declined: ["You walked away", "#94a3b8"], off: ["They pulled out", "#f28b82"], ended: ["Ended", "#94a3b8"], quiet: ["Went quiet", "#94a3b8"],
}[deal.status] || (deal.ready ? ["They said yes", "#4ade80"] : deal.turn === "him" ? ["Your move", APART] : ["Their move", "#38bdf8"]));
const different = (a, b) => Boolean(a && b && a.trim().toLowerCase() !== b.trim().toLowerCase());
const EVERY_WORD = { week: "a week", month: "a month", quarter: "a quarter", year: "a year" };
// (One paid every so many of them, "every 3 months", as it was agreed: deals.js scheduleOf.)
const everyWord = (offer) => (offer.count > 1 ? `Every ${offer.count} ${offer.every}s` : EVERY_WORD[offer.every]);
const everyValue = (offer) => (offer?.count > 1 ? `${offer.count} ${offer.every}s` : EVERY[offer?.every] ? offer.every : "month");
const count = (value) => Number(value || 0).toLocaleString("en-GB");

// One side's money, and what a month of it comes to where it is paid by use.
const Money = ({ offer, fmt }) => (offer ? (
  <div>
    {offer.once > 0 && <div><span data-no-translate>{fmt(offer.once)}</span> <span>on signing</span></div>}
    {offer.amount > 0 && <div><span data-no-translate>{fmt(offer.amount)}</span> <span>{everyWord(offer) || "(how often not yet said)"}</span></div>}
    {offer.rate > 0 && <div data-no-translate>{fmt(offer.rate)}{offer.per ? ` / ${offer.per}` : ""}</div>}
    {offer.rate > 0 && offer.volume > 0 && <div style={soft}>{`About ${fmt(monthlyOf(offer))} a month, at ${count(offer.volume)}`}</div>}
  </div>
) : <span style={soft}>Not said</span>);

const Row = ({ point, his, theirs, apart, agreed = false }) => (
  <div style={{ borderTop: "1px solid rgba(244,241,234,0.07)", display: "grid", fontSize: "0.92rem", gap: "0.2rem 0.6rem", gridTemplateColumns: agreed ? "minmax(70px, 0.6fr) minmax(0, 2fr)" : "minmax(64px, 0.6fr) minmax(0, 1fr) minmax(0, 1fr)", lineHeight: 1.4, overflowWrap: "anywhere", padding: "0.35rem 0" }}>
    <div style={{ ...soft, fontWeight: 700 }}>{point}{apart && <span aria-label="Not agreed" title="Not agreed" style={{ color: APART }}> ●</span>}</div>
    <div>{his || <span style={soft}>Not said</span>}</div>
    {!agreed && <div style={{ color: apart ? APART : "inherit" }}>{theirs || <span style={soft}>Not said</span>}</div>}
  </div>
);

const dueIn = (date, today) => {
  if (!isGameDate(date) || !isGameDate(today)) return "";
  const days = diffGameDays(today, date);
  return days === 0 ? "today" : days === 1 ? "tomorrow" : days > 1 ? `in ${count(days)} days` : days === -1 ? "yesterday" : `${count(-days)} days ago`;
};

const label = (text, control) => <label style={{ ...soft, display: "grid", flex: "1 1 130px", gap: "0.15rem", minWidth: 0 }}><span>{text}</span>{control}</label>;
const row = { display: "flex", flexWrap: "wrap", gap: "0.5rem" };
const blank = (offer) => ({ once: offer?.once || "", amount: offer?.amount || "", every: everyValue(offer), rate: offer?.rate || "", per: offer?.per || "", volume: offer?.volume || "", out: offer?.out === true });
const numberIn = (value) => Number(String(value ?? "").replace(/[^\d.]/g, "")) || 0;
const offerOf = (form) => ({ ...form, once: numberIn(form.once), amount: numberIn(form.amount), rate: numberIn(form.rate), volume: numberIn(form.volume) });

const MoneyFields = ({ title, value, onChange }) => {
  const set = (key) => (event) => onChange({ ...value, [key]: event.target.value });
  return (
    <div style={{ marginTop: "0.5rem" }}>
      <div style={{ ...soft, fontWeight: 700 }}>{title}</div>
      <div style={row}>
        {label("On signing", <input inputMode="decimal" value={value.once} onChange={set("once")} style={field} />)}
        {label("Regular amount", <input inputMode="decimal" value={value.amount} onChange={set("amount")} style={field} />)}
        {label("How often", <select value={value.every} onChange={set("every")} style={field}>{Object.keys(EVERY).map((key) => <option key={key} value={key}>{EVERY_WORD[key]}</option>)}{EVERY[value.every] ? null : <option value={value.every}>{`Every ${value.every}`}</option>}</select>)}
      </div>
      <div style={{ ...row, marginTop: "0.3rem" }}>
        {label("Or a price each", <input inputMode="decimal" value={value.rate} onChange={set("rate")} placeholder="0.25" style={field} />)}
        {label("For each what", <input value={value.per} onChange={set("per")} placeholder="trip, sale, download" style={field} />)}
        {label("About how many a month", <input inputMode="numeric" value={value.volume} onChange={set("volume")} style={field} />)}
      </div>
    </div>
  );
};

// His answer: his side of every point, and of the money.
const CounterForm = ({ deal, busy, onSend, onCancel }) => {
  const [terms, setTerms] = useState(deal.terms.map((term) => ({ ...term, his: term.his || term.theirs })));
  const [money, setMoney] = useState(blank(deal.offers.his || deal.offers.theirs));
  return (
    <form style={{ marginTop: "0.5rem" }} onSubmit={(event) => { event.preventDefault(); onSend({ terms, offer: offerOf(money) }); }}>
      <div style={soft}>Change your side of anything, then send it. Their answer comes as you talk to them, or with the next time skip.</div>
      {terms.map((term, index) => (
        <label key={term.point} style={{ ...soft, display: "grid", gap: "0.15rem", marginTop: "0.4rem" }}>
          <span><b data-no-translate>{term.point}</b>{term.theirs ? <> · <span>they want</span> <span data-no-translate>{term.theirs}</span></> : null}</span>
          <input value={term.his} onChange={(event) => setTerms(terms.map((one, at) => (at === index ? { ...one, his: event.target.value } : one)))} style={field} data-no-translate />
        </label>
      ))}
      <MoneyFields title="Your money" value={money} onChange={setMoney} />
      <div style={{ ...row, justifyContent: "flex-end", marginTop: "0.6rem" }}>
        <button type="button" style={pill()} onClick={onCancel}>Cancel</button>
        <button type="submit" disabled={busy} style={pill(true)}>Send your terms</button>
      </div>
    </form>
  );
};

const SIZE_SAID = { small: "Small", medium: "Medium", large: "Large", huge: "Huge" };
const DealForm = ({ initial = null, choices, busy, onSave, onCancel }) => {
  const [values, setValues] = useState({ with: initial?.with || "", about: initial?.about || "", venture: initial?.venture || "", into: initial?.into || "", shows: initial?.shows || "", next: initial?.next?.date || "", what: initial?.next?.what || "", starts: initial?.starts || "", ends: initial?.ends || "", notes: initial?.notes || "" });
  const [state, setState] = useState({ country: initial?.state?.country || "", does: initial?.state?.does || "", size: initial?.state?.size || "medium" });
  const signed = initial && !["talking", "quiet"].includes(initial.status);
  const [terms, setTerms] = useState(initial?.terms?.length ? initial.terms : [{ point: "", his: "", theirs: "" }]);
  const [his, setHis] = useState(blank(signed ? initial.pay : initial?.offers?.his));
  const [theirs, setTheirs] = useState(blank(initial?.offers?.theirs));
  const [out, setOut] = useState(Boolean((signed ? initial.pay : initial?.offers?.his || initial?.offers?.theirs)?.out));
  const set = (key) => (value) => setValues((now) => ({ ...now, [key]: value?.target ? value.target.value : value }));
  const term = (index, key) => (event) => setTerms(terms.map((one, at) => (at === index ? { ...one, [key]: event.target.value } : one)));
  const save = (event) => {
    event.preventDefault();
    if (!values.with.trim()) return;
    const { next, what, ...rest } = values;
    const mine = { ...offerOf(his), out };
    onSave({ ...(initial || { status: "talking", turn: "him" }), ...(initial?.status === "quiet" && { status: "talking" }), ...rest, state: contractSaid(state), next: next || what ? { date: next, what } : null, terms: terms.filter((one) => one.point.trim()).map((one) => (signed ? { ...one, theirs: one.his } : one)), ...(signed ? { pay: mine } : { offers: { his: mine, theirs: { ...offerOf(theirs), out } } }) });
  };
  return (
    <form style={card} onSubmit={save}>
      <div style={row}>
        {label("Who it's with", <input value={values.with} onChange={set("with")} style={field} data-no-translate />)}
        {label("What it's for", <input value={values.about} onChange={set("about")} style={field} data-no-translate />)}
      </div>
      <div style={{ ...row, marginTop: "0.4rem" }}>
        {label("Which venture", <select value={values.venture} onChange={set("venture")} style={field} data-no-translate><option value="">None</option>{[...new Set([values.venture, ...choices.ventures])].filter(Boolean).map((name) => <option key={name} value={name}>{name}</option>)}</select>)}
        {label("Whose account", <select value={values.into} onChange={set("into")} style={field} data-no-translate><option value="">{values.venture ? "The venture's" : "Yours"}</option>{values.venture && <option value="himself">Yours</option>}{[...new Set([values.into === "himself" ? "" : values.into, ...choices.into])].filter(Boolean).map((name) => <option key={name} value={name}>{name}</option>)}</select>)}
      </div>
      {values.venture && <div style={{ ...row, marginTop: "0.4rem" }}>{label("Do they put it in front of their own customers?", <select value={values.shows} onChange={set("shows")} style={field}><option value="">No</option>{Object.entries(PARTNER_SIZES).map(([key, entry]) => <option key={key} value={key}>{`Yes: ${entry.label}`}</option>)}</select>)}</div>}
      <div style={{ ...row, marginTop: "0.4rem" }}>
        {label("What a government needs you for", <select value={state.does} onChange={(event) => setState({ ...state, does: event.target.value })} style={field}><option value="">It isn't with a government</option>{Object.entries(FOR).map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select>)}
        {state.does && label("Which country", <input value={state.country} onChange={(event) => setState({ ...state, country: event.target.value })} style={field} data-no-translate />)}
        {state.does && label("How big", <select value={state.size} onChange={(event) => setState({ ...state, size: event.target.value })} style={field}>{Object.keys(CONTRACT_SIZES).map((key) => <option key={key} value={key}>{SIZE_SAID[key]}</option>)}</select>)}
      </div>
      <div style={{ ...soft, fontWeight: 700, marginTop: "0.6rem" }}>{signed ? "What was agreed" : "Terms: what you want, and what they want"}</div>
      {terms.map((one, index) => (
        <div key={index} style={{ ...row, borderTop: index ? "1px solid rgba(244,241,234,0.07)" : "none", flexWrap: "wrap", padding: "0.3rem 0" }}>
          <input aria-label="Point" placeholder="Length, market, exclusive" value={one.point} onChange={term(index, "point")} style={{ ...field, flex: "1 1 110px", width: "auto" }} data-no-translate />
          <input aria-label={signed ? "Agreed" : "You want"} placeholder={signed ? "Agreed" : "You want"} value={one.his} onChange={term(index, "his")} style={{ ...field, flex: "2 1 130px", width: "auto" }} data-no-translate />
          {!signed && <input aria-label="They want" placeholder="They want" value={one.theirs} onChange={term(index, "theirs")} style={{ ...field, flex: "2 1 130px", width: "auto" }} data-no-translate />}
          <button type="button" aria-label="Remove this point" style={action("danger")} onClick={() => setTerms(terms.filter((_, at) => at !== index))}>×</button>
        </div>
      ))}
      {terms.length < DEALS_MOST.terms && <button type="button" style={action()} onClick={() => setTerms([...terms, { point: "", his: "", theirs: "" }])}>+ Another point</button>}
      <MoneyFields title={signed ? "The money agreed" : "The money you want"} value={his} onChange={setHis} />
      {!signed && <MoneyFields title="The money they want" value={theirs} onChange={setTheirs} />}
      <label style={{ ...soft, alignItems: "center", display: "flex", gap: "0.4rem", marginTop: "0.4rem" }}><input type="checkbox" checked={out} onChange={(event) => setOut(event.target.checked)} /><span>You pay them</span></label>
      <div style={{ ...row, marginTop: "0.5rem" }}>
        {!signed && label("Next deadline", <DateInput value={values.next} onChange={set("next")} style={field} />)}
        {!signed && label("What's due then", <input value={values.what} onChange={set("what")} style={field} data-no-translate />)}
        {label("Starts", <DateInput value={values.starts} onChange={set("starts")} style={field} />)}
        {label("Ends", <DateInput value={values.ends} onChange={set("ends")} style={field} />)}
      </div>
      <div style={{ marginTop: "0.4rem" }}>{label("Notes", <input value={values.notes} onChange={set("notes")} style={field} data-no-translate />)}</div>
      <div style={{ ...row, justifyContent: "flex-end", marginTop: "0.6rem" }}>
        <button type="button" style={pill()} onClick={onCancel}>Cancel</button>
        <button type="submit" disabled={busy || !values.with.trim()} style={pill(true)}>Save</button>
      </div>
    </form>
  );
};

// `account`: whose it is paid into, where that is not his own: the one chosen, else its venture's.
const DealCard = ({ deal, account = "", waiting = false, brings = 0, today, fmt, busy, locked, write, onEdit }) => {
  const [asking, setAsking] = useState("");
  const [word, tone] = standing(deal);
  const open = deal.status === "talking", quiet = deal.status === "quiet", unsigned = open || quiet;
  const { his, theirs } = deal.offers;
  const taken = deal.ready ? his || theirs : theirs || his;
  const due = deal.next?.date ? dueIn(deal.next.date, today) : "";
  const done = async (change) => { if (await write(change)) setAsking(""); };
  return (
    <div style={card} data-oh-deal="">
      <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        <b style={{ fontSize: "1.05rem" }}><Link to={{ kind: "person", name: deal.with }}>{deal.with}</Link></b>
        <span style={chip(tone)}>{word}</span>
        <span style={{ flex: 1 }} />
        {!locked && <button type="button" style={action()} onClick={onEdit}>Edit</button>}
        {!locked && (asking === "remove"
          ? <><button type="button" style={action("danger")} onClick={() => void done((record) => withoutDeal(record, deal.id))}>Remove it for good</button><button type="button" style={action()} onClick={() => setAsking("")}>Keep it</button></>
          : <button type="button" style={action("danger")} onClick={() => setAsking("remove")}>Remove</button>)}
      </div>
      {(deal.about || deal.venture) && <div data-no-translate style={soft}>{deal.about}{deal.about && deal.venture ? " · " : ""}{deal.venture && <Link to={{ kind: "company", name: deal.venture }}>{deal.venture}</Link>}</div>}
      {deal.state && <div style={{ ...soft, color: "rgba(244,241,234,0.8)" }}><b>{deal.state.does === "loan" ? "A loan to a government" : "For a government"}</b>: <span data-no-translate>{deal.state.country}</span>. <span>{deal.state.does === "loan" ? "" : FOR[deal.state.does]}</span>{deal.state.does === "loan" ? "" : ". "}<span>{SIZE_SAID[deal.state.size]}</span>.{open || deal.status === "accepted" ? <> <span>{deal.state.does === "loan" ? "They're better off for it, and while they owe you, they listen." : "They're better off for it, and they need you, for as long as it runs."}</span></> : null}</div>}
      {deal.next && open && (
        <div style={{ fontSize: "0.92rem", margin: "0.35rem 0" }}><b>Next:</b> <span data-no-translate>{[dayOf(deal.next.date), deal.next.what].filter(Boolean).join(" · ")}</span>{due ? <span style={soft}>{` (${due})`}</span> : null}</div>
      )}
      <div style={{ marginTop: "0.4rem" }}>
        {unsigned && <div style={{ ...soft, display: "grid", gap: "0.6rem", gridTemplateColumns: "minmax(64px, 0.6fr) minmax(0, 1fr) minmax(0, 1fr)", paddingBottom: "0.2rem" }}><span /><b>You want</b><b>They want</b></div>}
        {deal.terms.map((term) => <Row key={term.point} agreed={!unsigned} point={<span data-no-translate>{term.point}</span>} his={term.his && <span data-no-translate>{term.his}</span>} theirs={term.theirs && <span data-no-translate>{term.theirs}</span>} apart={unsigned && different(term.his, term.theirs)} />)}
        {unsigned && (his || theirs) && <Row point={(his || theirs).out ? "You pay" : "You get"} his={<Money offer={his} fmt={fmt} />} theirs={<Money offer={theirs} fmt={fmt} />} apart={Boolean(his && theirs && ["once", "amount", "rate"].some((key) => his[key] !== theirs[key]))} />}
        {!unsigned && deal.pay && <Row agreed point={deal.pay.out ? "You pay" : "You get"} his={<Money offer={deal.pay} fmt={fmt} />} />}
      </div>
      {deal.status === "accepted" && <div style={soft}>{deal.pay ? (deal.pay.out ? "Paid by the game every time skip." : account ? <>Paid by the game every time skip, into <span data-no-translate>{account}</span>.</> : "Paid to you by the game every time skip.") : "Nobody pays anybody in it."}{deal.earned ? ` ${fmt(deal.earned, { signed: true })} so far.` : ""}{deal.ends ? ` Until ${dayOf(deal.ends)}.` : ""}</div>}
      {deal.shows && deal.venture && ["talking", "accepted"].includes(deal.status) && <div style={{ ...soft, color: "rgba(244,241,234,0.8)" }}>{open ? `They'd show ${deal.venture} to their customers: about ${count(brings)} more people a month, once it's signed and out.` : `They show ${deal.venture} to their customers: about ${count(brings)} more people a month.`}{deal.brought > 0 ? ` ${count(deal.brought)} so far.` : ""}</div>}
      {waiting && <div style={{ ...soft, color: APART }}>{`Each one counts once ${deal.venture} is out. It isn't launched yet.`}</div>}
      {deal.notes && <div data-no-translate style={soft}>{deal.notes}</div>}
      {deal.offerId && open && <div style={{ ...soft, color: "rgba(244,241,234,0.8)" }}>This is their offer on your Investors tab. Take it there; walking away here refuses it on both.</div>}
      {!deal.offerId && open && needsSchedule({ deals: [deal] }, deal.id) && <div style={{ ...soft, color: APART }}>How often this money is paid hasn't been said. Edit it, or ask, before you sign.</div>}
      {!locked && open && asking === "counter" && <CounterForm deal={deal} busy={busy} onCancel={() => setAsking("")} onSend={(said) => void done((record) => counterDeal(record, deal.id, { ...said, date: today }))} />}
      {!locked && open && asking === "sign" && (
        <div style={{ marginTop: "0.5rem" }}>
          <div style={{ fontSize: "0.95rem" }}>{deal.ready ? "Sign it on your terms? They have said yes to them." : "Sign it on their terms, as they stand above?"}</div>
          {taken && <div style={{ ...soft, marginTop: "0.2rem" }}>{taken.out ? "You pay:" : "You get:"} <Money offer={taken} fmt={fmt} /></div>}
          <div style={{ ...row, marginTop: "0.4rem" }}>
            <button type="button" disabled={busy} style={pill(true)} onClick={() => void done((record) => acceptDeal(record, deal.id, { date: today }))}>Sign it</button>
            <button type="button" style={pill()} onClick={() => setAsking("")}>Not yet</button>
          </div>
        </div>
      )}
      {!locked && (open ? ["", "walk"].includes(asking) : deal.status === "accepted" && ["", "walk"].includes(asking)) && (
        <div style={{ ...row, marginTop: "0.5rem" }}>
          {asking === "walk" ? (<>
            <span style={{ ...soft, alignSelf: "center" }}>{open ? "Walk away from it?" : !deal.state ? "End this deal today?" : deal.state.does === "loan" ? "Let them off the rest of it?" : "End it today? They go short of it, and their leader is blamed."}</span>
            <button type="button" disabled={busy} style={pill(true)} onClick={() => void done((record) => walkAway(record, deal.id, { date: today }))}>{open ? "Walk away" : "End it"}</button>
            <button type="button" style={pill()} onClick={() => setAsking("")}>No</button>
          </>) : open ? (<>
            {!deal.offerId && !needsSchedule({ deals: [deal] }, deal.id) && <button type="button" style={pill(true)} onClick={() => setAsking("sign")}>{deal.ready ? "Sign it" : "Accept their terms"}</button>}
            {!deal.offerId && <button type="button" style={pill()} onClick={() => setAsking("counter")}>Counter</button>}
            <button type="button" style={pill()} onClick={() => setAsking("walk")}>Walk away</button>
          </>) : <button type="button" style={pill()} onClick={() => setAsking("walk")}>End it</button>}
        </div>
      )}
      {quiet && <div style={{ ...soft, marginTop: "0.3rem" }}>Nobody said a word about it for a year.</div>}
      {quiet && !locked && <div style={{ ...row, marginTop: "0.5rem" }}><button type="button" disabled={busy} style={pill()} onClick={() => void done((record) => pickUp(record, deal.id, { date: today }))}>Take it up again</button></div>}
      {deal.history.length > 0 && (
        <details style={{ marginTop: "0.4rem" }}>
          <summary style={{ ...soft, cursor: "pointer" }}>What has happened so far</summary>
          {deal.history.map((entry, index) => <div key={index} data-no-translate style={soft}>{[entry.date, entry.text].filter(Boolean).join(" · ")}</div>)}
        </details>
      )}
    </div>
  );
};

const useDeals = (game, source) => {
  const stored = useRuntimeState("world", selectDeals);
  const record = useMemo(() => normalizeDeals(stored), [stored]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const date = String(game?.gameDate || "");
  const write = async (change) => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning();
      await mutateWorldState((world) => withRecordChange(world, withDealsChanged(world, change(normalizeDeals(world?.deals)), date), { source, date, round: Number(game?.round) || 0, player: game?.country || "" }));
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { record, busy, error, date, write };
};
const Problem = ({ error }) => (error ? <div role="alert" style={{ color: "#f28b82", fontSize: "0.88rem", marginBottom: "0.5rem" }}>{error}</div> : null);

export const DealsTab = ({ game, locked, fmt: whole = count }) => {
  // (With its pence: a price each is often under a pound.)
  const fmt = (value, said) => whole(value, { pence: true, ...said });
  const { record, busy, error, date, write } = useDeals(game, "You (Deals)");
  const said = useRuntimeState("world", selectChoices);
  const choices = useMemo(() => JSON.parse(said || "{\"into\":[],\"ventures\":[]}"), [said]);
  const [editing, setEditing] = useState("");
  const [showOver, setShowOver] = useState(false), [showQuiet, setShowQuiet] = useState(false);
  const save = async (values) => { if (await write((now) => withDeal(now, { ...values, ...(values.id && values.status === "talking" && { moved: date }) }, { date }))) setEditing(""); };
  const open = record.deals.filter((deal) => deal.status === "talking");
  const signed = record.deals.filter((deal) => deal.status === "accepted");
  const over = record.deals.filter((deal) => !["talking", "accepted", "quiet"].includes(deal.status)), quiet = record.deals.filter((deal) => deal.status === "quiet");
  const investments = (record.offers || []).filter(o => o.status === "offered" && !open.some(d => d.offerId === o.id));
  const shown = [...open, ...signed, ...(showQuiet ? quiet.slice().reverse() : []), ...(showOver ? over.slice().reverse() : [])];
  return (
    <>
      <Problem error={error} />
      <div style={{ ...soft, marginBottom: "0.5rem" }}>Every deal you're talking about or have signed. Your Advisor fills it in as you talk terms, and reads it from here. Only you sign, counter or walk away: here, or by telling your Advisor.</div>
      {!locked && editing === "new" && <DealForm choices={choices} busy={busy} onSave={save} onCancel={() => setEditing("")} />}
      {!locked && editing !== "new" && <button type="button" style={{ ...pill(true), marginBottom: "0.5rem" }} onClick={() => setEditing("new")}>+ Add a deal</button>}
      {investments.map(o => (
        <div key={o.id} style={{ ...soft, padding: "0.5rem 0", overflowWrap: "anywhere" }}>
          <strong data-no-translate>{o.who} · {fmt(o.money)} · {o.percent}% {o.what}</strong>
          <div>Say yes, or ask for more, on Investors. Refusing here closes the same offer.</div>
          <button type="button" style={action()} onClick={() => openCharacterTab("investors")}>See it on Investors</button>{" "}
          {!locked && <button type="button" style={action()} disabled={busy} onClick={() => write(now =>
            resolveBusinessOffer({ deals: now }, { offerId: o.id, decision: "refuse", date }).world.deals)}>Refuse the offer</button>}
        </div>
      ))}
      {!investments.length && record.deals.length === 0 && <div style={soft}>No deals yet.</div>}
      {shown.map((deal) => (editing === deal.id && !locked
        ? <DealForm key={deal.id} initial={deal} choices={choices} busy={busy} onSave={save} onCancel={() => setEditing("")} />
        : <DealCard key={deal.id} deal={deal} account={deal.into === "him" ? "" : deal.into || choices.payers?.[deal.venture.toLowerCase()] || ""} brings={Math.round(joinsAMonth(deal, (choices.kept || []).find((one) => one.name.toLowerCase() === deal.venture.toLowerCase())))} waiting={Boolean((deal.pay || deal.offers.his || deal.offers.theirs)?.rate && ["talking", "accepted"].includes(deal.status) && (choices.waiting || []).some((name) => name.toLowerCase() === deal.venture.toLowerCase()))} today={date} fmt={fmt} busy={busy} locked={locked} write={write} onEdit={() => setEditing(deal.id)} />))}
      {quiet.length > 0 && <button type="button" style={action()} onClick={() => setShowQuiet((now) => !now)}>{showQuiet ? "Hide those that went quiet" : `Show those that went quiet (${quiet.length})`}</button>}
      {over.length > 0 && <button type="button" style={action()} onClick={() => setShowOver((now) => !now)}>{showOver ? "Hide the finished ones" : `Show the finished ones (${over.length})`}</button>}
    </>
  );
};

const DecisionLine = ({ initial = "", busy, onSave, onCancel = null }) => {
  const [text, setText] = useState(initial);
  return (
    <form style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "0.5rem" }} onSubmit={async (event) => { event.preventDefault(); if (text.trim() && await onSave(text.trim())) setText(""); }}>
      <input aria-label="A decision of yours" placeholder="Z-Parley is never free" value={text} maxLength={DECISION_MOST} onChange={(event) => setText(event.target.value)} style={{ ...field, flex: "1 1 200px", width: "auto" }} data-no-translate />
      <button type="submit" disabled={busy || !text.trim()} style={pill(true)}>{initial ? "Save" : "Add"}</button>
      {onCancel && <button type="button" style={pill()} onClick={onCancel}>Cancel</button>}
    </form>
  );
};
export const DecisionsTab = ({ game, locked }) => {
  const { record, busy, error, date, write } = useDeals(game, "You (Decisions)");
  const [editing, setEditing] = useState("");
  const { decisions } = record;
  return (
    <>
      <Problem error={error} />
      <div style={{ ...soft, marginBottom: "0.5rem" }}>What you've settled for good. Your Advisor reads this list before every reply and the story keeps to it in every time skip. Tell your Advisor when something is settled and it goes on here, or add it yourself.</div>
      {!locked && decisions.length < DEALS_MOST.decisions && <DecisionLine busy={busy} onSave={(what) => write((now) => withDecision(now, what, { date }))} />}
      {decisions.length === 0 && <div style={soft}>Nothing settled yet.</div>}
      {decisions.map((entry, index) => (editing === entry.id && !locked
        ? <DecisionLine key={entry.id} initial={entry.what} busy={busy} onCancel={() => setEditing("")} onSave={async (what) => { const kept = await write((now) => withDecision(now, what, { id: entry.id, date })); if (kept) setEditing(""); return kept; }} />
        : (
          <div key={entry.id} style={{ ...card, alignItems: "baseline", display: "flex", gap: "0.5rem", padding: "0.45rem 0.65rem" }}>
            <span style={{ ...soft, minWidth: "1.2rem" }}>{index + 1}</span>
            <span data-no-translate style={{ flex: 1, fontSize: "0.96rem", minWidth: 0, overflowWrap: "anywhere" }}>{entry.what}</span>
            {!locked && <button type="button" style={action()} onClick={() => setEditing(entry.id)}>Edit</button>}
            {!locked && <button type="button" disabled={busy} aria-label="Remove this decision" style={action("danger")} onClick={() => void write((now) => withoutDecision(now, entry.id))}>×</button>}
          </div>
        )))}
    </>
  );
};
