/*! Open Historia — investors, selling an app, and his shares, on the Character sheet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Character sheet's Investors tab (runtime/investors.js): "5 6 AND 2" (HazePURPLEx, 2026-12-17). Who wants a part of
// his company or all of an app, for how much; he takes it, asks for more once or refuses. Below, each company of his: how
// much of it is still his, looking for investors, floating it, and its shares. Each change goes in the history of changes
// as his, with its Undo; none is written while a turn is being worked out.

import React, { useMemo, useState } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { offerPreview, resolveBusinessOffer } from "../../runtime/businessOffers.js";
import { askMore, companiesOf, FLOAT_FROM, FLOAT_SOLD, floatCompany, normalizeInvestors, publicPart, seekOffers, SHARES, SLICE_FROM, tradeShares, WHOLE_FROM } from "../../runtime/investors.js";
import { holderFirmOf } from "../../runtime/character.js";
import { EARNING_STAGES, normalizeVentures, ventureWorth } from "../../runtime/ventures.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";

const selectKept = (world) => JSON.stringify({ offers: world?.deals?.offers || [], floats: world?.deals?.floats || [], seeking: world?.deals?.seeking || [], gifts: world?.deals?.gifts || [] });
const selectVentures = (world) => world?.ventures ?? null;
const soft = { color: "rgba(255,255,255,0.6)", fontSize: "0.75rem", lineHeight: 1.45 };
const field = { background: "rgba(0,0,0,0.35)", border: "1px solid rgba(255,255,255,0.14)", borderRadius: "8px", boxSizing: "border-box", color: "white", fontFamily: "inherit", fontSize: "0.8rem", minWidth: 0, padding: "0.4rem 0.55rem" };
const pill = (active = false) => ({ background: active ? "var(--oh-ui-glass-active, rgba(59,130,246,0.16))" : "var(--oh-ui-glass-chip, rgba(255,255,255,0.05))", border: "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.12))", borderRadius: "999px", color: active ? "white" : "rgba(255,255,255,0.8)", cursor: "pointer", fontFamily: "inherit", fontSize: "0.74rem", fontWeight: 600, padding: "0.38rem 0.85rem", whiteSpace: "nowrap" });
const card = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", marginBottom: "0.55rem", padding: "0.65rem 0.75rem" };
const row = { alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.5rem" };
const heading = { ...soft, fontWeight: 700, letterSpacing: "0.06em", margin: "0.9rem 0 0.45rem", textTransform: "uppercase" };
const numberIn = (value) => Number(String(value ?? "").replace(/[^\d.]/g, "")) || 0;
const ENDED = { accepted: "You took it", refused: "You said no", gone: "It ran out" };
// Why a yes or a no changed nothing (businessOffers.js resolveBusinessOffer's reasons).
const NOT_DONE = {
  noSuchOffer: "That offer is no longer there.", expired: "That offer has run out.", into: "Choose where the money goes first.",
  noAccount: "That company has no account of its own to take the money. Take it yourself instead.", noCompany: "That company is no longer yours to sell a part of.",
  noStake: "You hold none of it to sell.", noVenture: "That's no longer yours to sell.", payment: "The money could not be paid in, so nothing changed.", decision: "Nothing was decided.",
};
// What a yes does to who owns the company, worked out as the yes itself will be.
const OwnershipAfter = ({ preview, company, fmt }) => {
  if (!preview || preview.needs || !preview.him) return null;
  const others = (preview.holders || []).map((one) => `${one.who} ${one.after}%`);
  return (
    <div style={{ ...soft, flexBasis: "100%" }}>
      <span>{preview.operation === "issue" && preview.dilutes ? `New shares: everyone who owns ${company.name} now owns a little less of it.` : preview.operation === "issue" ? "An offer from before: it comes out of your part alone." : company.parent ? `${company.parent} sells part of its shares: nobody else's change.` : "You sell part of your own shares: nobody else's change."}</span>{" "}
      <span data-no-translate>{`${[`${company.parent || "You"} ${preview.him.before}% → ${preview.him.after}%`, ...others, `${preview.investor.who} ${preview.investor.percent}%`].join(" · ")}.`}</span>{" "}
      <span>{preview.recipient === "him" ? `${fmt(preview.money)} to you, taxed.` : `${fmt(preview.money)} into ${preview.recipient}'s account.`}</span>
    </div>
  );
};

// Whose pocket the money goes in: the company's, to spend on it, or his own, taxed.
const Into = ({ company, holder, value, onChange }) => (
  <label style={{ ...soft, display: "grid", gap: "0.15rem" }}><span>Where the money goes</span>
    <select value={value} onChange={(event) => onChange(event.target.value)} style={field}>{company?.account && <option value="company">{`${company.name}'s account`}</option>}<option value="him">{holder ? `${holder.name}'s account: it sells part of its share` : "Your own pocket, taxed"}</option></select>
  </label>
);

const OfferCard = ({ offer, company, companies, holder, gifts, offers, busy, locked, fmt, write, context }) => {
  const [doing, setDoing] = useState("");
  const [into, setInto] = useState(company?.account ? "company" : "him");
  const [more, setMore] = useState("");
  const whole = offer.kind === "whole";
  const done = async (change) => { if (await write(change)) setDoing(""); };
  // His yes or no, through the one decision both screens share: what it could not do is said, never done halfway.
  const decide = (decision) => done((world) => {
    const out = resolveBusinessOffer(world, { offerId: offer.id, decision, into: whole ? "" : into, ...context });
    if (!["accepted", "refused"].includes(out.status)) throw new Error(NOT_DONE[out.reason] || NOT_DONE.decision);
    return out.world;
  });
  const preview = !whole && company ? offerPreview({ character: { businesses: companies }, deals: { offers, gifts } }, offer.id, { into }) : null;
  return (
    <div style={card} data-oh-offer="">
      <div data-no-translate style={{ fontSize: "0.9rem", fontWeight: 700 }}>{offer.who}</div>
      <div style={{ fontSize: "0.84rem", margin: "0.15rem 0" }}><b data-no-translate style={{ color: "#86efac" }}>{fmt(offer.money)}</b> <span>{whole ? "to buy" : `for ${offer.percent}% of`}</span> <b data-no-translate>{offer.what}</b>{whole ? <span>, all of it</span> : null}</div>
      <div style={soft}>{!whole && company ? `At that price ${company.name} is worth ${fmt((offer.money / offer.percent) * 100)}. ` : whole ? "Its users and income go with it. " : ""}{offer.until ? `Open until ${offer.until}.` : ""}{offer.final ? " That's their last word." : ""}</div>
      {!locked && doing === "" && (
        <div style={{ ...row, marginTop: "0.5rem" }}>
          <button type="button" style={pill(true)} onClick={() => setDoing("take")}>{whole ? "Sell it" : "Take the money"}</button>
          {!offer.final && <button type="button" style={pill()} onClick={() => setDoing("more")}>Ask for more</button>}
          <button type="button" disabled={busy} style={pill()} onClick={() => void decide("refuse")}>Refuse</button>
        </div>
      )}
      {!locked && doing === "take" && (
        <div style={{ ...row, alignItems: "end", marginTop: "0.5rem" }}>
          {!whole && <Into company={company} holder={holder} value={into} onChange={setInto} />}
          {whole && <span style={soft}>Sell it for good?</span>}
          <button type="button" disabled={busy} style={pill(true)} onClick={() => void decide("accept")}>{`Yes, take ${fmt(offer.money)}`}</button>
          <button type="button" style={pill()} onClick={() => setDoing("")}>Not yet</button>
          {!whole && <OwnershipAfter preview={preview} company={company} fmt={fmt} />}
        </div>
      )}
      {!locked && doing === "more" && (
        <form style={{ ...row, marginTop: "0.5rem" }} onSubmit={(event) => { event.preventDefault(); void done((world) => askMore(world, offer.id, numberIn(more))); }}>
          <input aria-label="How much you want" placeholder="How much you want" inputMode="numeric" value={more} onChange={(event) => setMore(event.target.value)} style={field} autoFocus />
          <button type="submit" disabled={busy || !(numberIn(more) > offer.money)} style={pill(true)}>Ask</button>
          <button type="button" style={pill()} onClick={() => setDoing("")}>Cancel</button>
          <span style={{ ...soft, flexBasis: "100%" }}>You can ask once. They pay it, or stick at what they offered.</span>
        </form>
      )}
    </div>
  );
};

// The share price since it was floated, as a line.
const PriceLine = ({ history }) => {
  if (history.length < 2) return null;
  const prices = history.map((entry) => entry.price);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const points = prices.map((price, index) => `${((index / (prices.length - 1)) * 100).toFixed(1)},${(34 - ((price - low) / (high - low || 1)) * 30).toFixed(1)}`).join(" ");
  return <svg viewBox="0 0 100 38" preserveAspectRatio="none" aria-hidden="true" style={{ display: "block", height: "46px", margin: "0.35rem 0", width: "100%" }}><polyline points={points} fill="none" stroke={prices.at(-1) >= prices[0] ? "#4ade80" : "#fca5a5"} strokeWidth="1.5" vectorEffect="non-scaling-stroke" /></svg>;
};

const CompanyCard = ({ company, holder, free, float, seeking, busy, locked, fmt, fortune, write, context }) => {
  const [doing, setDoing] = useState("");
  const [part, setPart] = useState(20);
  const [shares, setShares] = useState("");
  const [into, setInto] = useState(company.account ? "company" : "him");
  const done = async (change) => { if (await write(change)) { setDoing(""); setShares(""); } };
  const wanted = numberIn(shares);
  // For his own pocket he sells out of his own part: never more than he has.
  const sizes = FLOAT_SOLD.filter((percent) => into !== "him" || percent <= company.stake);
  const sold = sizes.includes(part) ? part : sizes.at(-1);
  const cost = float ? (wanted / 100) * float.price * SHARES : 0;
  const before = float?.history.at(-2)?.price;
  const moved = before ? Math.round(((float.price - before) / before) * 1000) / 10 : 0;
  return (
    <div style={card} data-oh-owned="">
      <div style={row}>
        <span data-no-translate style={{ flex: 1, fontSize: "0.9rem", fontWeight: 700 }}>{company.name}</span>
        <span style={{ fontSize: "0.8rem" }}>{company.parent ? `${company.parent} owns ${company.stake}%` : `You own ${company.stake}%`}</span>
      </div>
      <div style={soft}>{company.parent ? `Worth ${fmt(company.value)}. ${company.parent}'s part: ${fmt((company.value * company.stake) / 100)}.` : `Worth ${fmt(company.value)}. Your part: ${fmt((company.value * company.stake) / 100)}.`}</div>
      {float && (<>
        <div style={{ fontSize: "0.95rem", fontWeight: 800, marginTop: "0.3rem" }}><span data-no-translate>{fmt(float.price, { pence: true })}</span> <span style={soft}>a share</span>{moved ? <span data-no-translate style={{ color: moved > 0 ? "#4ade80" : "#fca5a5", fontSize: "0.8rem" }}>{` ${moved > 0 ? "▲" : "▼"} ${Math.abs(moved)}%`}</span> : null}</div>
        <PriceLine history={float.history} />
        <div style={soft}>{`On the stock market since ${float.since}. The price moves every time skip, with its profits, its news and the mood of the market.`}</div>
      </>)}
      {!locked && doing === "" && (
        <div style={{ ...row, marginTop: "0.5rem" }}>
          {float ? (<>
            {company.stake > 0 && <button type="button" style={pill()} onClick={() => setDoing("sell")}>Sell shares</button>}
            {free > 0 && <button type="button" style={pill()} onClick={() => setDoing("buy")}>Buy shares</button>}
          </>) : (<>
            {company.value >= SLICE_FROM && <button type="button" disabled={busy} style={pill(seeking)} onClick={() => void write((world) => seekOffers(world, company.name, !seeking))}>{seeking ? "Looking for investors ✓" : "Look for investors"}</button>}
            {company.value >= FLOAT_FROM && <button type="button" style={pill(true)} onClick={() => setDoing("float")}>Float it on the stock market</button>}
          </>)}
        </div>
      )}
      {!float && company.value < FLOAT_FROM && <div style={{ ...soft, marginTop: "0.3rem" }}>{company.value < SLICE_FROM ? `Investors get interested at ${fmt(SLICE_FROM)}. ` : ""}{`It can go on the stock market at ${fmt(FLOAT_FROM)}.`}</div>}
      {!locked && doing === "float" && (
        <div style={{ ...row, alignItems: "end", marginTop: "0.5rem" }}>
          <label style={{ ...soft, display: "grid", gap: "0.15rem" }}><span>How much to sell</span><select value={sold} onChange={(event) => setPart(Number(event.target.value))} style={field}>{sizes.map((percent) => <option key={percent} value={percent}>{`${percent}%: ${fmt((company.value * percent) / 100)}`}</option>)}</select></label>
          <Into company={company} holder={holder} value={into} onChange={setInto} />
          <button type="button" disabled={busy || !sold} style={pill(true)} onClick={() => void done((world) => floatCompany(world, company.name, sold, { ...context, into }))}>Float it</button>
          <button type="button" style={pill()} onClick={() => setDoing("")}>Not yet</button>
          <span style={{ ...soft, flexBasis: "100%" }}>This can't be taken back. From then on anyone can buy its shares.</span>
        </div>
      )}
      {!locked && (doing === "sell" || doing === "buy") && (
        <form style={{ ...row, marginTop: "0.5rem" }} onSubmit={(event) => { event.preventDefault(); void done((world) => tradeShares(world, company.name, doing === "sell" ? -wanted : wanted, context)); }}>
          <input aria-label="Percent of the company" placeholder="% of the company" inputMode="decimal" value={shares} onChange={(event) => setShares(event.target.value)} style={field} autoFocus />
          <button type="submit" disabled={busy || !wanted || (doing === "sell" ? wanted > company.stake : wanted > free || (holder ? cost > holder.bank : typeof fortune === "number" && cost > fortune))} style={pill(true)}>{doing === "sell" ? `Sell for ${fmt(cost)}` : `Buy for ${fmt(cost)}`}</button>
          <button type="button" style={pill()} onClick={() => setDoing("")}>Cancel</button>
          <span style={{ ...soft, flexBasis: "100%" }}><span>{holder ? `${holder.name} trades them, through its own account.` : doing === "sell" ? "The money is yours, and taxed." : "You pay from your own money."}</span>{doing === "buy" && <> <span>{`The public has ${free}% to sell.`}</span></>}</span>
        </form>
      )}
    </div>
  );
};

export const InvestorsTab = ({ game, sheet, fortune, locked, fmt }) => {
  const said = useRuntimeState("world", selectKept);
  const { offers, floats, seeking, gifts } = useMemo(() => normalizeInvestors(JSON.parse(said || "{}")), [said]);
  const stored = useRuntimeState("world", selectVentures);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const date = String(game?.gameDate || "");
  const context = { date, player: String(game?.country || ""), leader: String(game?.country || "") };
  const write = async (change) => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning();
      await mutateWorldState((world) => withRecordChange(world, change(world), { source: "You (Investors)", date, round: Number(game?.round) || 0, player: game?.country || "" }));
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const companies = companiesOf({ character: sheet });
  const named = (list, name, key = "name") => list.find((one) => one[key].toLowerCase() === name.toLowerCase());
  const sought = (name) => seeking.some((one) => one.toLowerCase() === name.toLowerCase());
  const ventures = useMemo(() => normalizeVentures(stored).ventures.filter((venture) => EARNING_STAGES.includes(venture.stage)).map((venture) => ({ name: venture.name, worth: ventureWorth(venture, date) })).filter((venture) => venture.worth >= WHOLE_FROM), [stored, date]);
  const open = offers.filter((offer) => offer.status === "offered");
  const over = offers.filter((offer) => offer.status !== "offered").reverse().slice(0, 12);
  return (
    <>
      {error ? <div role="alert" style={{ color: "#fca5a5", fontSize: "0.75rem", marginBottom: "0.5rem" }}>{error}</div> : null}
      <div style={{ ...soft, marginBottom: "0.5rem" }}>When your company is worth enough, people offer money for a slice of it, or to buy one of your apps outright. Offers come with time skips, and only you can say yes.</div>
      <div style={heading}>Offers</div>
      {open.length === 0 && <div style={soft}>Nobody has made an offer yet.</div>}
      {open.map((offer) => <OfferCard key={`${offer.id}${offer.money}${offer.final}`} offer={offer} company={named(companies, offer.what)} companies={companies} holder={holderFirmOf(sheet, offer.what)} gifts={gifts} offers={offers} busy={busy} locked={locked} fmt={fmt} write={write} context={context} />)}
      <div style={heading}>Your companies</div>
      {companies.length === 0 && <div style={soft}>You have no company yet.</div>}
      {companies.map((company) => <CompanyCard key={company.id || company.name} company={company} holder={holderFirmOf(sheet, company.name)} free={publicPart({ gifts, offers }, company)} float={named(floats, company.name, "company")} seeking={sought(company.name)} busy={busy} locked={locked} fmt={fmt} fortune={fortune} write={write} context={context} />)}
      {ventures.length > 0 && <div style={heading}>Sell one of your apps or businesses</div>}
      {ventures.map((venture) => (
        <div key={venture.name} style={{ ...card, ...row }}>
          <span style={{ flex: 1, fontSize: "0.82rem" }}><b data-no-translate>{venture.name}</b> <span style={soft}>{`worth about ${fmt(venture.worth)}`}</span></span>
          {!locked && <button type="button" disabled={busy} style={pill(sought(venture.name))} onClick={() => void write((world) => seekOffers(world, venture.name, !sought(venture.name)))}>{sought(venture.name) ? "Up for sale ✓" : "Put it up for sale"}</button>}
        </div>
      ))}
      {over.length > 0 && (
        <details style={{ marginTop: "0.6rem" }}>
          <summary style={{ ...soft, cursor: "pointer" }}>Earlier offers</summary>
          {over.map((offer) => <div key={offer.id} style={soft}><span data-no-translate>{`${offer.date} · ${offer.who} · ${fmt(offer.money)} · ${offer.kind === "whole" ? offer.what : `${offer.percent}% ${offer.what}`}`}</span> · <span>{ENDED[offer.status]}</span></div>)}
        </details>
      )}
    </>
  );
};
