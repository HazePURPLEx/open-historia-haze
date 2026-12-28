/*! Open Historia — his companies, each with a page of its own, and the market © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Business screen's own pages (docs/integration/one-look/plan.md). Till 2026-12-24 one long page each on the Character screen, Corporation and
// Ventures, with a company in three places on them. The list is here; what one company is, does, needs and leads to is on its page.
import React, { useMemo, useState } from "react";
import { nextBooks } from "../../../runtime/businessDays.js";
import { companyCashDelta } from "../../../runtime/businessAccounts.js";
import { companySummary } from "../../../runtime/companyDesk.js";
import { empireOf, shareholdersOf, withCompanyParent, withProductOwner } from "../../../runtime/corporation.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { giveShares, takeShares } from "../../../runtime/investors.js";
import { askAdvisor } from "../../../runtime/quickCommands.js";
import { mix } from "../../PoliticalMap/paint.js";
import { CompanyDecisions, CompanyPeriod, CompanyPolicy, MarketSearch, StartForm } from "../companyDesk.jsx";
import { EmpireCard, GiveShares, Product, Shareholders } from "../corporation.jsx";
import { FirmDesk, SharesPanel } from "../enterprise.jsx";
import { FirmsForSale } from "../firmsForSale.jsx";
import { Card, Face, Hero, LeadsTo, Row } from "../people/PersonPage.jsx";
import { Elsewhere } from "../window/Elsewhere.jsx";
import { HowVenturesWork, NewVenture, VentureEdit, VentureOrders, VenturePage } from "../ventures.jsx";
import { field } from "../window/kit.js";
import { FromResearch } from "../../Space/WorthNow.jsx";
import { STAGE_SAID, leadsFrom } from "./model.js";

const count = (value) => Math.round(Number(value) || 0).toLocaleString("en-GB");
const percent = (value) => `${Math.round(value * 100) / 100}%`;
const BOTTLENECK = { cash: "Cash", insolvency: "Can't pay what it owes", staff: "Staff", capacity: "Room", demand: "Demand", early: "Making a loss" };
const Money = ({ value, fmt, signed = true }) => <span style={signed && value !== 0 ? { color: value < 0 ? "#f28b82" : "#86efac" } : undefined}>{fmt(value, { signed })}</span>;

const madeSaid = (row, fmt) => (row.kind === "company" ? (row.year ? `${fmt(row.year, { signed: true })} a year` : "") : ["idea", "building"].includes(row.stage) ? "Not out yet" : row.month ? `${fmt(row.month, { signed: true })} a month` : "");
const Tile = ({ row, fmt, onOpen }) => <button type="button" className="ohc-card oh-person" data-oh-business={row.name} style={{ "--party": row.colour, "--light": mix(row.colour, "#ffffff", 0.45) }} onClick={() => onOpen(row.key)}>
  <span className="oh-person-top"><Face name={row.name} colour={row.colour} /><span><b data-no-translate>{row.name}</b><em data-no-translate>{[row.what, row.kind === "venture" ? STAGE_SAID[row.stage] : row.business && row.business.status !== "running" ? row.business.status : ""].filter(Boolean).join(" · ")}</em></span></span>
  {madeSaid(row, fmt) && <span className="oh-person-wants" data-no-translate style={{ color: (row.month ?? row.year) < 0 ? "#f28b82" : (row.month ?? row.year) > 0 ? "#86efac" : undefined }}>{madeSaid(row, fmt)}</span>}
  {row.under && <span className="oh-person-wants"><span>Owned by</span> <b data-no-translate>{row.under}</b></span>}
  {row.kind === "company" && !row.under && row.stake < 100 && <span className="oh-person-wants"><span>You own</span> <b data-no-translate>{percent(row.stake)}</b></span>}
  {row.needs.length > 0 && <span className="oh-person-wants oh-person-warn" data-no-translate>{row.needs[0]}{row.needs.length > 1 ? ` (+${row.needs.length - 1})` : ""}</span>}
</button>;
const Tiles = ({ name, rows, fmt, onOpen }) => (rows.length ? <section aria-label={name}><p className="oh-people-line oh-people-note"><b>{name}</b></p><div className="oh-people">{rows.map((row) => <Tile key={row.key} row={row} fmt={fmt} onOpen={onOpen} />)}</div></section> : null);

// `desk`: his ventures (ventures.jsx useVentures); `acts`: what else is done here (companyDesk.jsx useDesk). What either says, the screen shows.
// `brief`: money said short, for the list; `begin`: the form it opens with.
// `starting`: "", "business", "venture" or "record". `show`: which of them are listed.
export function CompaniesPage({ game, world, rows, desk, acts, fmt, brief = fmt, begin = "", locked, show, onShow, onOpen, onMarket, addRecord }) {
  const player = game.country, date = game.gameDate, [starting, setStarting] = useState(begin);
  const empire = useMemo(() => empireOf(world, player, { date }), [world, player, date]);
  const live = rows.filter((row) => !row.gone), companies = live.filter((row) => row.kind === "company"), sells = live.filter((row) => row.kind === "venture"), gone = rows.filter((row) => row.gone);
  const asking = companies.filter((row) => row.needs.length);
  const made = (name) => { setStarting(""); if (name) onOpen(name); };
  return <div className="oh-people-page">
    {live.length > 0 && <EmpireCard empire={empire} fmt={brief} />}
    <Elsewhere world={world} part="companies" date={date} player={player} />
    {asking.length > 0 && <article className="ohc-card" aria-label="Waiting for you"><small>Waiting for you</small>{asking.map((row) => <button type="button" className="oh-win-row" key={row.key} onClick={() => onOpen(row.key)}><span data-no-translate>{row.name}</span><em data-no-translate>{row.needs[0]}</em></button>)}</article>}
    {!locked && (starting === "business" ? <StartForm world={world} game={game} locked={locked} desk={acts} fmt={fmt} onDone={() => setStarting("")} />
      : starting === "venture" ? <NewVenture desk={desk} fmt={fmt} onDone={made} />
      : starting === "record" ? addRecord(made)
      : <div className="oh-person-press oh-business-starts"><button type="button" data-strong="" onClick={() => setStarting("business")}>Start a business</button><button type="button" onClick={() => setStarting("venture")}>Start a venture</button><button type="button" onClick={onMarket}>Buy a firm</button><button type="button" onClick={() => setStarting("record")}>Write one in by hand</button></div>)}
    <FromResearch of={["costs", "growth", "making"]} />
    {!rows.length && <p>Nothing started yet. Start one here, or tell the Advisor what you want to make.</p>}
    {show !== "ventures" && show !== "closed" && <Tiles name="Your companies" rows={companies} fmt={brief} onOpen={onOpen} />}
    {show !== "companies" && show !== "closed" && <Tiles name="What they sell, and what you sell yourself" rows={sells} fmt={brief} onOpen={onOpen} />}
    {show === "closed" && <Tiles name="Closed and sold" rows={gone} fmt={brief} onOpen={onOpen} />}
    {gone.length > 0 && <button type="button" className="oh-win-quiet" onClick={() => onShow(show === "closed" ? "" : "closed")}>{show === "closed" ? "Back to the ones going" : `Show the closed ones (${gone.length})`}</button>}
    {sells.length > 0 && <p>{`Customers, staff and money are next counted on ${formatGameDateReadable(nextBooks(date))}.`}{desk.monthly ? <>{" "}<span>What you own yourself brings you</span>{" "}<b data-no-translate>{fmt(desk.monthly, { signed: true })}</b>{" "}<span>a month at this size.</span></> : null}</p>}
    <details className="ohc-card oh-fold"><summary>How it works</summary><HowVenturesWork manager={desk.manager} /></details>
  </div>;
}

const look = (one) => ({ name: one.name, colour: one.colour });
const Needs = ({ children, none }) => <Card title="Needs from you" at={2}>{none ? <p>Nothing right now.</p> : children}</Card>;

// One company: `books` its account and directors, `edit` its record's form and `remove` what takes it off his sheet (character.jsx has them).
export function CompanyPage({ game, world, one, rows, desk: ventures, acts: desk, fmt, locked, busy, write, books, edit, said, onNamed, onGone }) {
  const player = game.country, date = game.gameDate, { business, row } = one, name = one.name;
  const [editing, setEditing] = useState(false), [sure, setSure] = useState(false);
  const summary = useMemo(() => (business?.account ? companySummary(world, player, name, { cashDeltaOf: companyCashDelta }) : null), [world, player, name, business?.account]);
  // (What its factory waits for him to say, enterprise.js firmAsks: its button is under Production.)
  const waits = one.asks;
  const holders = useMemo(() => shareholdersOf(world, name, player), [world, name, player]);
  const leads = useMemo(() => leadsFrom(world, one, rows, { player, manager: ventures.manager }), [world, one, rows, player, ventures.manager]);
  const names = rows.filter((each) => each.kind === "company" && !each.gone).map((each) => each.name);
  const under = (each) => [each.name, ...each.children.flatMap(under)], below = row ? under(row) : [name];
  const people = (world?.circle?.people || []).filter((each) => each?.name && each.status !== "dead").map((each) => each.name);
  const sold = rows.filter((each) => each.kind === "venture" && !each.gone && each.under && each.under.toLowerCase() === name.toLowerCase()), 
    // (What its own line says already, "Hire for Harbour Coffee", isn't said again under the café's name.)
    needsOf = (each) => each.needs.filter((need) => need !== summary?.reason && !(need === each.short && summary?.shortOf === each.venture.id)), needy = sold.filter((each) => needsOf(each).length);
  const move = (id, owner) => desk.write((w) => ({ ...w, ventures: withProductOwner(w?.ventures, id, owner) }), "Business");
  const off = locked || busy || desk.busy;
  const owned = one.under ? `${one.under} owns ${percent(one.stake)}` : one.stake >= 100 ? "Yours, all of it" : `You own ${percent(one.stake)}`;
  return <div className="oh-person-page">
    <Hero one={look(one)} line={[one.what, owned, one.gone || (business && business.status !== "running") ? business.status : ""].filter(Boolean).join(" · ")}>
      <div className="oh-person-press">
        {!locked && !one.gone && <button type="button" data-strong="" onClick={() => askAdvisor(`I tell ${name} to`)}>Give an order</button>}
        {business?.account && <button type="button" onClick={(event) => event.currentTarget.closest(".oh-person-page").querySelector("[data-oh-books]")?.scrollIntoView({ block: "start" })}>The books</button>}
        {!locked && business && (sure ? <><span>Remove it?</span><button type="button" data-danger="" disabled={busy} onClick={async () => { if (await edit.remove(business)) onGone(); }}>Remove</button><button type="button" onClick={() => setSure(false)}>Keep it</button></>
          : <><button type="button" disabled={busy} onClick={() => setEditing(!editing)}>Edit</button><button type="button" data-danger="" disabled={busy} onClick={() => setSure(true)}>Remove</button></>)}
      </div>
    </Hero>
    {editing && edit.form(business, (now) => { setEditing(false); if (now && now !== name) onNamed(now); })}
    <div className="oh-person-two">
      <div>
        <Card title="How it's doing" at={1}>
          {summary && <Row label="In the bank">{fmt(summary.cash)}</Row>}
          {summary && <Row label="Free to spend">{fmt(Math.max(0, summary.available))}</Row>}
          {one.year ? <Row label="Makes each month"><Money value={Math.round(one.year / 12)} fmt={fmt} /></Row> : null}
          {one.worth ? <Row label={summary ? "Worth, without the bank" : "Worth"}>{fmt(one.worth)}</Row> : null}
          {one.worth && one.stake < 100 && !one.under ? <Row label="Your part">{fmt((one.worth * one.stake) / 100)}</Row> : null}
          {one.staff ? <Row label="People">{count(one.staff)}</Row> : null}
          {sold.map((each) => (each.people ? <Row key={each.key} label={each.name}>{`${count(each.people)} ${each.unit}`}</Row> : null))}
          {summary && BOTTLENECK[summary.bottleneck] ? <Row label="Held back by">{BOTTLENECK[summary.bottleneck]}</Row> : null}
          {said ? <p data-no-translate>{said}</p> : null}
        </Card>
        {!one.gone && <LeadsTo rows={leads} />}
        <Card title="Who owns it" at={7}>
          <Shareholders holders={holders} value={one.worth || 0} fmt={fmt} locked={locked} busy={busy} takeBack={(who) => desk.write((w) => takeShares(w, name, who), "Business")} />
          {!locked && !one.gone && row && <GiveShares company={row} people={people} busy={busy} give={(who, part) => desk.write((w) => giveShares(w, name, who, part, { date }), "Business")} />}
          {!locked && !one.gone && names.length > 1 && <label className="pol-line"><span>Part of</span><select aria-label={`What ${name} is part of`} disabled={busy} value={one.under} onChange={(event) => { const parent = event.target.value; void write((c) => withCompanyParent(c, name, parent)); }} style={{ ...field, width: "auto", maxWidth: "60%" }}>
            <option value="">Nothing, it is at the top</option>
            {names.filter((each) => !below.includes(each)).map((each) => <option key={each} value={each}>{each}</option>)}
          </select></label>}
        </Card>
        {row && <Card title="What it sells" at={6}>
          {row.products.map((product) => <Product key={product.id} product={product} owner={name} homes={names} locked={locked} busy={busy} move={move} fmt={fmt} />)}
          {!row.products.length && <p>No products yet.</p>}
        </Card>}
      </div>
      <div>
        {!one.gone && <Needs none={!summary && !needy.length && !waits}>
          {waits && <div style={{ marginBottom: "0.5rem" }}><p className="oh-person-warn" data-no-translate>{waits}</p><button type="button" className="oh-link" onClick={(event) => event.currentTarget.closest(".oh-person-page").querySelector("[data-oh-production]")?.scrollIntoView({ block: "start" })}>Production</button></div>}
          {summary && !(waits && summary.bottleneck === "none" && !summary.decisions.length) && <CompanyDecisions summary={summary} off={off} desk={desk} player={player} date={date} name={name} />}
          {needy.map((each) => <div key={each.key} style={{ marginTop: "0.5rem" }}><b data-no-translate>{each.name}</b>{needsOf(each).map((need) => <p key={need} className="oh-person-warn" data-no-translate>{need}</p>)}</div>)}
        </Needs>}
        <FirmDesk id={business?.id} game={game} locked={locked} fmt={fmt} />
        {business && (business.account || business.bank > 0) && <div data-oh-books="" style={{ order: 5 }}><Card title="The books">{books(business)}</Card></div>}
        {summary && (summary.period.operatingResult !== null || summary.policy.review?.actions?.length > 0 || summary.summary?.text) && <Card title="Last period" at={8}><CompanyPeriod summary={summary} fmt={fmt} /></Card>}
        {summary && <details className="ohc-card oh-fold" style={{ order: 10 }}><summary>Who runs it, and on what terms</summary><CompanyPolicy world={world} summary={summary} name={name} player={player} locked={locked} desk={desk} fmt={fmt} /></details>}
      </div>
    </div>
  </div>;
}

export function VentureDetail({ world, game, one, rows, desk, fmt, locked, onGone }) {
  const { venture } = one, [editing, setEditing] = useState(false), leads = useMemo(() => leadsFrom(world, one, rows, { player: game.country, manager: desk.manager }), [world, one, rows, game.country, desk.manager]);
  return <div className="oh-person-page">
    <Hero one={look(one)} line={[one.what, STAGE_SAID[one.stage], venture.country, venture.auto ? `run by ${desk.manager}` : ""].filter(Boolean).join(" · ")}>
      {!locked && <div className="oh-person-press"><VentureOrders desk={desk} venture={venture} fmt={fmt} onEdit={() => setEditing(!editing)} onGone={onGone} /></div>}
    </Hero>
    {editing && !locked && <VentureEdit desk={desk} venture={venture} fmt={fmt} onDone={() => setEditing(false)} />}
    <div className="oh-person-two"><VenturePage desk={desk} venture={venture} fmt={fmt} locked={locked} needs={one.needs}
      first={!one.gone && <Needs none={!one.needs.length}>{one.needs.map((need) => <p key={need} className="oh-person-warn" data-no-translate>{need}</p>)}</Needs>}
      beside={<LeadsTo rows={leads} />} /></div>
  </div>;
}

// Firms he can buy whole, listed companies, and the shares he can trade by hand.
export function MarketPage({ game, world, desk, acts, fmt, locked }) {
  return <div className="oh-people-page">
    {!locked && desk.home && <FirmsForSale game={game} fmt={fmt} busy={desk.busy} onBuy={(order) => void desk.buy(order)} />}
    <MarketSearch world={world} game={game} locked={locked} desk={acts} fmt={fmt} />
    <SharesPanel game={game} locked={locked} fmt={fmt} />
  </div>;
}
