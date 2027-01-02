/*! Open Historia — his ships on the Space screen: the yard, his fleets, and what he tells them to do © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A card beside the one map (SpaceMap.jsx), which goes to the fleet he opens. What is possible, what it costs and when it is there are the game's own sums (runtime/space/age/): an
// order is tried on a copy first, so the day it says is the day it will be. Nothing here is told to the AI, and each press has its Undo.
import React, { useEffect, useRef, useState } from "react";
import { devModeOn } from "../../runtime/devMode.js";
import COUNTRY_NAMES from "../../runtime/generated/countryNames.js";
import { PLACE_KEYS, placeName } from "../../runtime/space/places.js";
import { knows } from "../../runtime/space/program.js";
import { PEOPLE_DIALS } from "../../runtime/space/age/dials.js";
import { leaving } from "../../runtime/links/leaving.js";
import { designOf } from "../../runtime/space/age/design.js";
import { burnersOf, canBuild, fleetAt, FLEET_COLOURS, fleetsOf, fuelledOf, hasDock, howMany, keepOf, metalOfShips, ORDERS, priceOfShip, priceOfShips, settlersEach, SHIP_KEYS, SHIPS, shipsSaid, soldiersEach, tradePlaces, withFleet, withJoined, withOrder, withShips, yardDone, yardsOf } from "../../runtime/space/age/fleets.js";
import { againstHim } from "../../runtime/space/age/aloft.js";
import { spaceHolds } from "../../runtime/space/age/credits.js";
import { monthOfAge } from "../../runtime/space/age/money.js";
import { runnerSaid, whoCanRun } from "../../runtime/space/age/people.js";
import { jobOf, nameBy } from "../../runtime/space/age/named.js";
import { ageOf } from "../../runtime/space/age/record.js";
import { canGreen, isFinished } from "../../runtime/space/age/green.js";
import { hisWorlds } from "../../runtime/space/age/starMap.js";
import { placeOf, whereSaid } from "../../runtime/space/age/roads.js";
import { GoYourself, WhereYouAre } from "./Him.jsx";
import { BeginsWar, landsFor, OverCountry, TurnedOnHim } from "./OverCountry.jsx";
import { metalSaid } from "./colonySaid.js";
import { doesNow } from "./Governor.jsx";
import { creditSaid, daySaid, doingSaid, spanSaid } from "./spaceView.js";
import { SeeWay } from "./SeeWay.jsx";
import { flightOf, roadFrom, whereFleet } from "./theirWay.js";
import { PersonRow } from "./people/People.jsx";
import { Icon } from "../GameUI/menu/icons.jsx";
import { ShipPicture } from "./ships/ShipPicture.jsx";
import { FromResearch } from "./WorthNow.jsx";
import { LastBattles } from "./Battles.jsx";
import { ORDER_PICTURES } from "./orderPictures.js";
import { OnePerson } from "./OnePerson.jsx";
import { YourShip } from "./YourShip.jsx";
import { flownShip } from "../../runtime/space/age/pilot.js";
import { SendIt } from "./send/ShipsPanel.jsx";
import "./fleets.css";
import { canSteer, seatsOf, WhichShip } from "./near/TakeControl.jsx";
import { YouHave } from "./ChangeMoney.jsx";

const number = (value) => Math.round(value).toLocaleString("en-GB");
const capital = (text) => text.slice(0, 1).toUpperCase() + text.slice(1);
const PLANETS = PLACE_KEYS.filter((key) => key !== "orbit");
const LANDS = [...new Set(Object.values(COUNTRY_NAMES))].sort((a, b) => a.localeCompare(b, "en-GB"));
const Dot = ({ colour }) => <i className="oh-fleet-dot" data-colour={colour} aria-hidden="true" />;

// What a fleet is doing on a day, in a line.
export const fleetSaid = (world, fleet, date) => {
  const now = fleetAt(world, fleet.id, date), on = (key) => (key === "earth" ? "over the Earth" : `at ${whereSaid(world, key)}`);
  if (now.over) return doingSaid(world, fleet, date);
  if (now.state === "flying") return `On its way to ${whereSaid(world, now.to)}`;
  if (now.state === "loading") return `${capital(on(now.from))}, loading`;
  return capital(on(now.from));
};

// `at.stay`: he pressed several fleets at once on the map, and it stays where it is while he picks one of them.
// `at.pick`: the fleet he has opened, here or on the map; "design", where he designs his ships (Designer.jsx, over all of it); or "yard:cruiser", where he pressed to build one: the yard comes first then, with that picked.
export function FleetsCard({ world, player, when, said, at, go, map, onTree, onPeople }) {
  const { date } = when, fleets = fleetsOf(world), open = at.pick, wants = /^yard\b/.test(open || "") ? open.slice(5) : null, onOpen = (id) => go(id ? { ...(at.stay ? { stay: true } : whereFleet(world, id, date)), page: "fleets", pick: id } : { page: "fleets", pick: "" });
  // (Where the map shows its road already, or the world it is back at, it stays as it is: he sent it from there. One that is there the same day is seen to fly there all the same.)
  const onGone = (id, from) => { const now = fleetAt(world, id, date), to = now.state === "port" && from !== now.from ? roadFrom(from, now.from) : whereFleet(world, id, date), sees = (to.level > 1 ? at.level === to.level : at.level === 2) && (to.level > 2 || at.star === to.star); if (!sees) go({ ...(at.stay ? { stay: true } : to), page: "fleets", pick: id }); };
  const yard = <Yard key="yard" world={world} player={player} when={when} said={said} fleets={fleets} onTree={onTree} wants={wants || ""} />;
  return <>
    {wants !== null && yard}
    <button type="button" className="oh-fleet-design" onClick={() => go({ page: "fleets", pick: "design" })}><ShipPicture kind="cruiser" long={96} high={58} design={designOf(world)} /><b>Design your ships</b><span>Hull, guns, engines and colours</span></button>
    {fleets.length > 0 && <article>
      <small>Your fleets</small>
      {fleets.map((fleet) => { const now = fleetAt(world, fleet.id, date), on = open === fleet.id; return <div key={fleet.id} className="oh-fleet" data-open={on ? "" : undefined}>
        <button type="button" className="oh-space-trip" aria-expanded={on} onClick={() => onOpen(on ? "" : fleet.id)}><span><Dot colour={fleet.colour} /><span data-no-translate="">{fleet.name}</span></span><em>{shipsSaid(fleet.ships)}</em><em>{fleetSaid(world, fleet, date)}{now.state === "loading" && now.left > date ? <>, leaves on <span data-no-translate="">{daySaid(now.left)}</span></> : now.due ? <>, there on <span data-no-translate="">{daySaid(now.due)}</span></> : null}</em>{now.state === "flying" && <i aria-hidden="true"><b style={{ width: `${Math.round(now.part * 100)}%` }} /></i>}</button>
        {on && <Fleet key={fleet.id} fleet={fleet} world={world} player={player} when={when} said={said} fleets={fleets} map={map} onGone={(from) => onGone(fleet.id, from)} onPeople={onPeople} />}
      </div>; })}
      <FromResearch of={["trade", "shipKeep"]} />
    </article>}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
    <OnePerson {...{ world, player }}><YourShip {...{ world, player, when, said, go, map, onTree }} />{flownShip(world) && <SendIt {...{ world, player, when }} ship={flownShip(world).id} />}</OnePerson>
    <WhereYouAre world={world} when={when} said={said} only="flagship" />
    {fleets.some((one) => one.ships.flagship) && <OnePerson {...{ world, player }}><GoYourself to="flagship" world={world} when={when} said={said} /></OnePerson>}
    {wants === null && yard}
    <LastBattles world={world} />
  </>;
}
// Whether there is anything on it for him: ships, or the dock to build them at.
export const hasFleets = (world, date) => fleetsOf(world).length > 0 || ageOf(world).yards.length > 0 || hasDock(world, date);

// --- The yard --------------------------------------------------------------------------------------------------------------------------------------
function Yard({ world, player, when, said, fleets, onTree, wants }) {
  const { date } = when, design = designOf(world), yards = yardsOf(world, date), being = ageOf(world).yards, [what, setWhat] = useState(() => (SHIPS[wants] && hasDock(world, date) && canBuild(world, wants, date) ? wants : "")), [many, setMany] = useState("1"), [into, setInto] = useState(""), [where, setWhere] = useState("earth"), foot = useRef(null);
  // (What it takes and the button to build it are in sight as he picks one.)
  useEffect(() => { if (what) foot.current?.scrollIntoView({ block: "nearest" }); }, [what]);
  const dock = hasDock(world, date), one = SHIPS[what], count = what === "flagship" ? 1 : Math.max(1, Math.min(1000, Math.floor(Number(many)) || 1)), at = yards.some((yard) => yard.at === where) ? where : yards[0]?.at || "earth";
  const tried = what ? withShips(world, player, { what, many: count, at, fleet: into }, when) : null;
  return <article>
    <small>The yard</small>
    <h3>{dock ? "Build ships" : "Ships of your own"}</h3>
    {!dock && <p>They are built at a dock over the Earth, not carried up in pieces. You need the Orbital Dock first.{onTree && <button type="button" className="oh-win-quiet" onClick={() => onTree("Orbital Dock")}>See what that takes</button>}</p>}
    <div className="oh-space-jobs">{SHIP_KEYS.map((key) => { const ship = SHIPS[key], has = dock && canBuild(world, key, date); return <button type="button" key={key} data-locked={has ? undefined : ""} disabled={!has && !onTree} aria-pressed={what === key} onClick={() => { said.clear(); if (!has) onTree(dock ? ship.tech : "Orbital Dock"); else setWhat(what === key ? "" : key); }}><ShipPicture kind={key} design={design} /><b>{ship.label}</b><span>{key === "ark" ? `Takes ${number(settlersEach(world, date))} settlers at a time.` : key === "cruiser" ? `For war. One counts for ${number(soldiersEach(world, date))} soldiers.` : ship.does}</span><em>{devModeOn(world) ? "Free" : has || !dock ? creditSaid(priceOfShip(world, key, date)) : `Needs ${ship.tech}`}</em></button>; })}</div>
    {one && <>
      {what !== "flagship" && <label className="oh-space-line"><span>How many</span><input type="number" min="1" max="1000" value={many} onChange={(event) => setMany(event.target.value)} /></label>}
      {yards.length > 1 && <label className="oh-space-line"><span>Built at</span><select value={at} onChange={(event) => setWhere(event.target.value)}>{yards.map((yard) => <option key={yard.at} value={yard.at}>{yard.name}</option>)}</select></label>}
      {fleets.length > 0 && <label className="oh-space-line"><span>For</span><select value={into} onChange={(event) => setInto(event.target.value)}><option value="">A new fleet</option>{fleets.map((fleet) => <option key={fleet.id} value={fleet.id} data-no-translate="">{fleet.name}</option>)}</select></label>}
      {!devModeOn(world) && <div className="oh-space-line"><span>Costs to keep</span><b>{creditSaid(keepOf(world, { [what]: count }, date))} a month</b></div>}
      {!devModeOn(world) && <div className="oh-space-line"><span>Metal</span><b>{metalSaid(metalOfShips(world, what, count, at, date))}</b></div>}
      {tried?.yard && !devModeOn(world) && <div className="oh-space-line"><span>{count > 1 ? "The last is finished on" : "Finished on"}</span><b data-no-translate="">{daySaid(yardDone(tried.world, tried.yard.id, date))}</b></div>}
      {tried?.problem && <p className="oh-space-under">{tried.problem}</p>}
      <button type="button" className="oh-space-go" ref={foot} disabled={said.busy || Boolean(tried?.problem)} onClick={() => void said.write((was) => withShips(was, player, { what, many: count, at, fleet: into }, when), () => { setWhat(""); setMany("1"); })}>{`Build ${shipsSaid({ [what]: count })}${devModeOn(world) ? "" : `, ${creditSaid(priceOfShips(world, what, count, at, date))}`}`}</button>{!tried?.problem && !devModeOn(world) && <YouHave holds={spaceHolds(world, player)} />}
    </>}
    {being.map((row) => <p key={row.id} className="oh-space-under">Being built: {shipsSaid({ [row.what]: row.count })}{row.count > 1 ? ", the last on " : ", on "}<span data-no-translate="">{daySaid(yardDone(world, row.id, date))}</span></p>)}
  </article>;
}

// --- One fleet ------------------------------------------------------------------------------------------------------------------------------------
// Every order once, with a small picture; what these ships can't do is one quiet line under them. What he presses opens beside what the fleet is doing, or under it where there is no room.
// `begin`: an order he pressed already ("fight"), its form open. `first`: what stands before the orders ({ key, icon, label, on }), and `onFirst(key)`.
const lacksOf = (world, fleet, one, date) => (one.needs && !fleet.ships[one.needs] ? `No ${SHIPS[one.needs].label} in it` : one.tech && !devModeOn(world) && !knows(world, one.tech, date) ? `Needs ${one.tech}` : "");
function Orders({ fleet, world, date, busy, first, onFirst, picked, onPick }) {
  const all = Object.entries(ORDERS).map(([key, one]) => ({ key, label: one.label, lacks: lacksOf(world, fleet, one, date) })), cant = [...new Set(all.map((one) => one.lacks))].filter(Boolean), many = first.length + all.filter((one) => !one.lacks).length;
  return <>
    <div className="oh-fleet-dos" style={{ "--across": many > 6 ? Math.ceil(many / 2) : many }}>{first.map((one) => <button type="button" key={one.key} disabled={busy} aria-pressed={one.on} onClick={() => onFirst(one.key)}><Icon name={one.icon} /><b>{one.label}</b></button>)}{all.filter((one) => !one.lacks).map(({ key, label }) => <button type="button" key={key} disabled={busy} aria-pressed={picked === key} onClick={() => onPick(key)}><Icon name={ORDER_PICTURES[key]} /><b>{label}</b></button>)}</div>
    {cant.length > 0 && <div className="oh-fleet-cant">{cant.map((why) => <p key={why}><em>{why}:</em>{all.filter((one) => one.lacks === why).map((one) => <span key={one.key}>{one.label}</span>)}</p>)}</div>}
  </>;
}
export function Fleet({ fleet, world, player, when, said, fleets, map, onGone, onPeople, begin = "", near = false, first = [], onFirst = null }) {
  const { date } = when, now = fleetAt(world, fleet.id, date), [form, setForm] = useState(begin ? { do: begin, from: "earth", to: "" } : null), [more, setMore] = useState(false), [picks, setPicks] = useState(false);
  // (Told to go, the map goes with it: to the road it is on, or where it is already.)
  const its = `${now.state}:${now.from}:${now.to}`, was = useRef([its, now.from]); useEffect(() => { const [had, from] = was.current; if (had !== its) { was.current = [its, now.from]; onGone(from); } }, [its, now.from, onGone]);
  // (Sent by a press on the map, with the form for an order open: that is answered.)
  const order = JSON.stringify(fleet.order || ""), had = useRef(order); useEffect(() => { if (had.current !== order) { had.current = order; setForm(null); } }, [order]);
  const month = monthOfAge(world, date).filter((row) => row.fleet === fleet.id), made = month.filter((row) => row.amount > 0).reduce((sum, row) => sum + row.amount, 0), kept = month.filter((row) => row.amount < 0).reduce((sum, row) => sum - row.amount, 0), lead = runnerSaid(world, fleet.lead), named = nameBy(world, fleet.lead), fuel = burnersOf(world).find(({ id }) => id === fleet.id), has = fuel ? fuelledOf(world, fleet, date) : 1, joining = (fleet.joining || []).reduce((sum, one) => sum + howMany(one.ships), 0);
  const pick = (key) => { said.clear(); setMore(false); setForm(form?.do === key ? null : { do: key, from: "earth", to: "" }); };
  return <div className="oh-fleet-in" data-near={near ? "" : undefined}>
    <Orders {...{ fleet, world, date, first, onFirst }} busy={said.busy} picked={form?.do || ""} onPick={pick} />
    <div className="oh-fleet-panes" data-two={form || more ? "" : undefined}><div className="oh-fleet-facts">
    <div className="oh-space-line"><span>Its order</span><b>{doingSaid(world, fleet, date)}</b></div>
    {fleet.order?.do === "guard" && now.over && againstHim(world, now.over) && <TurnedOnHim country={now.over} />}
    {now.state === "loading" && now.left > date && <div className="oh-space-line"><span>Leaves on</span><b data-no-translate="">{daySaid(now.left)}</b></div>}
    {fleet.trips > 0 && <div className="oh-space-line"><span>There and back</span><b>{fleet.trips === 1 ? "Once" : `${number(fleet.trips)} times`}</b></div>}
    {fleet.aboard > 0 && <div className="oh-space-line"><span>Aboard</span><b>{number(fleet.aboard)} people</b></div>}
    {fleet.brought > 0 && <div className="oh-space-line"><span>Has brought</span><b>{number(fleet.brought)} people</b></div>}
    {joining > 0 && <div className="oh-space-line"><span>On the way to join it</span><b>{joining === 1 ? "1 ship" : `${number(joining)} ships`}</b></div>}
    {made > 0 && <div className="oh-space-line"><span>Brings</span><b>{creditSaid(made)} a month</b></div>}
    <div className="oh-space-line"><span>Costs to keep</span><b>{creditSaid(kept)} a month</b></div>
    {fuel && <div className="oh-space-line"><span>Fuel it burns</span><b>{fuel.takes.ships < 1.5 ? "about 1 load" : `${number(fuel.takes.ships)} loads`} a month{has < 0.995 ? `, and it gets ${Math.round(has * 100)}%` : ""}</b></div>}
    {fuel && has < 0.995 && fleet.order?.do === "trade" && <p className="oh-space-under">Without enough fuel it brings less. Water districts make it, best of all on worlds of gas and ice.</p>}
    {named ? <PersonRow one={named} world={world} date={date} onOpen={() => onPeople(named.id)} /> : lead && <div className="oh-space-line"><span>Led by</span><b data-no-translate="">{lead}</b></div>}
    {!fleet.lead && <button type="button" className="oh-win-row" onClick={() => onPeople()}><span>Nobody leads it</span><em>Choose somebody</em></button>}
    </div>
    {form && <Order key={form.do} fleet={fleet} world={world} player={player} when={when} said={said} form={form} setForm={setForm} map={map} />}
    {more && <About fleet={fleet} world={world} player={player} when={when} said={said} fleets={fleets} />}
    </div>
    {!near && !form && canSteer(world, fleet.id, date) && (picks ? <WhichShip fleet={fleet} onPick={(kind) => { setPicks(false); map.steer(fleet.id, kind); }} /> : <button type="button" className="oh-space-go" onClick={() => { const seats = seatsOf(fleet); if (map.steers === fleet.id || seats.length < 2) map.steer(fleet.id, seats[0]); else setPicks(true); }}>{map.steers === fleet.id ? "Back to your ship" : "Take control"}</button>)}
    <button type="button" className="oh-win-quiet" aria-expanded={more} onClick={() => { setForm(null); setMore(!more); }}>Its name, colour, leader and ships</button>
    <SendIt {...{ world, player, when }} ship={fleet.id} />
  </div>;
}
function Order({ fleet, world, player, when, said, form, setForm, map }) {
  const { date } = when, [sure, setSure] = useState(false), kind = ORDERS[form.do], trading = tradePlaces(world, date), colonies = ageOf(world).colonies, far = hisWorlds(world, date);
  const spots = form.do === "trade" ? trading : form.do === "carry" ? [...colonies.map(({ id }) => id), ...far.filter((key) => !colonies.some((one) => one.place === key))] : form.do === "green" ? [...PLANETS, ...far].filter((key) => canGreen(key, world) && !isFinished(world, key)) : ["earth", ...colonies.map(({ id }) => id), ...PLANETS, ...far], ends = form.do === "trade" ? trading : ["earth", ...colonies.map(({ id }) => id)];
  const name = (key) => (key === "earth" ? "The Earth" : colonies.some((one) => one.id === key) ? `${whereSaid(world, key)}, ${placeName(placeOf(world, key)) || "far away"}` : capital(whereSaid(world, key)));
  // (One that would begin a war is tried as if he had said so, for what to show him; it is given only by the press that says it.)
  const asked = kind && (form.to || !kind.to) ? withOrder(world, player, fleet.id, form, when) : null, begins = Boolean(asked?.begins), tried = begins ? withOrder(world, player, fleet.id, { ...form, war: true }, when) : asked, next = tried && !tried.problem ? fleetAt(tried.world, fleet.id, date) : null, trade = tried && !tried.problem && form.do === "trade" ? monthOfAge(tried.world, date).find((row) => row.fleet === fleet.id && row.amount > 0) : null;
  return <div className="oh-fleet-order">
    {kind?.round && <label className="oh-space-line"><span>From</span><select value={form.from} onChange={(event) => setForm({ ...form, from: event.target.value })}>{ends.map((key) => <option key={key} value={key}>{name(key)}</option>)}</select></label>}
    {kind?.to && <label className="oh-space-line"><span>{kind.to === "country" ? "Country" : "To"}</span><select value={form.to} onChange={(event) => { setSure(false); setForm({ ...form, to: event.target.value }); }}><option value="">Choose</option>{kind.to === "country" ? landsFor(world, LANDS).map(([key, label]) => <option key={key} value={key} data-no-translate="">{label}</option>) : spots.filter((key) => !kind.round || key !== form.from).map((key) => <option key={key} value={key}>{name(key)}</option>)}</select></label>}
    {form.do === "carry" && !spots.length && <p className="oh-space-under">You have no colony yet for anybody to go to.</p>}
    {form.do === "trade" && trading.length < 2 && <p className="oh-space-under">There is nobody of yours out there to trade with yet: a base on the Moon will do.</p>}
    {next?.state === "loading" && next.left > date && <div className="oh-space-line"><span>Leaves on</span><b data-no-translate="">{daySaid(next.left)}</b></div>}
    {next && <div className="oh-space-line"><span>{next.over ? "Over it" : `At ${whereSaid(world, next.next || next.to)}`}</span><b data-no-translate="">{next.due ? daySaid(next.due) : "Today"}</b></div>}
    <SeeWay map={map} plan={next ? flightOf(tried.world, fleet.id, date) : null} />
    {next && kind.to === "country" && <OverCountry tried={tried.world} fleet={fleet} order={form} date={date} player={player} begins={begins} />}
    {trade && <div className="oh-space-line"><span>There and back takes</span><b>{spanSaid(fleetsOf(tried.world).find((one) => one.id === fleet.id).round)}</b></div>}
    {form.do === "carry" && next && <div className="oh-space-line"><span>Takes each time</span><b>up to {number(fleet.ships.ark * settlersEach(world, date))} people</b></div>}
    {form.do === "carry" && next && <p className="oh-space-under">{form.from === "earth" ? `${number(PEOPLE_DIALS.earth * leaving(world).more)} people a month ask to go from the Earth.` : `They leave their homes there: no more than ${PEOPLE_DIALS.aboard} in a hundred go at a time.`}</p>}
    {trade && <div className="oh-space-line"><span>Brings</span><b>{creditSaid(trade.amount)} a month</b></div>}
    {tried?.problem && <p className="oh-space-under">{tried.problem}</p>}
    {begins && sure && next ? <BeginsWar country={form.to} due={next.due} date={date} busy={said.busy} onYes={() => void said.write((was) => withOrder(was, player, fleet.id, { ...form, war: true }, when), () => setForm(null))} onNo={() => setSure(false)} />
      : <button type="button" className="oh-space-go" disabled={said.busy || !next} onClick={() => { if (begins) setSure(true); else void said.write((was) => withOrder(was, player, fleet.id, form, when), () => setForm(null)); }}>Give the order</button>}
    <div className="oh-fleet-quiet">{fleet.order && <button type="button" className="oh-win-quiet" disabled={said.busy} onClick={() => void said.write((was) => withOrder(was, player, fleet.id, {}, when), () => setForm(null))}>No order: wait for me</button>}
    <button type="button" className="oh-win-quiet" onClick={() => setForm(null)}>Leave it as it is</button></div>
  </div>;
}
function About({ fleet, world, player, when, said, fleets }) {
  const [name, setName] = useState(fleet.name), [taken, setTaken] = useState({}), [into, setInto] = useState(""), people = whoCanRun(world, when.date), others = fleets.filter((one) => one.id !== fleet.id), picked = howMany(Object.fromEntries(Object.entries(taken).map(([key, value]) => [key, Math.max(0, Math.floor(Number(value)) || 0)])));
  // (One of his admirals does one thing at a time: what they would leave for it.)
  const elsewhere = (id) => { const job = nameBy(world, id) ? jobOf(world, id) : {}, now = job.post ? doesNow(world, { at: job.post }) : job.fleet && job.fleet !== fleet.id ? doesNow(world, { leads: job.fleet }) : ""; return now ? `. ${now}` : ""; };
  const set = (change, done) => void said.write((was) => withFleet(was, player, { id: fleet.id, ...change }, when), done);
  return <div className="oh-fleet-order">
    <label className="oh-space-line"><span>Called</span><input value={name} maxLength={40} onChange={(event) => setName(event.target.value)} onBlur={() => { if (name.trim() && name.trim() !== fleet.name) set({ name }); }} /></label>
    <div className="oh-space-line is-under"><span>Colour</span><div className="oh-fleet-colours">{FLEET_COLOURS.map((colour) => <button type="button" key={colour} aria-label={colour} aria-pressed={fleet.colour === colour} disabled={said.busy} onClick={() => set({ colour })}><Dot colour={colour} /></button>)}</div></div>
    <label className="oh-space-line"><span>Led by</span><select value={fleet.lead || ""} disabled={said.busy} onChange={(event) => set({ lead: event.target.value })}><option value="">Nobody</option><option value="robots">Your robots</option>{people.map((one) => <option key={one.id} value={one.id} data-no-translate="">{one.name}{elsewhere(one.id)}</option>)}</select></label>
    {howMany(fleet.ships) > 1 && <>
      <p className="oh-space-under">Make a fleet of its own out of some of them:</p>
      {SHIP_KEYS.filter((key) => fleet.ships[key]).map((key) => <label className="oh-space-line" key={key}><span>{SHIPS[key].many}, of {number(fleet.ships[key])}</span><input type="number" min="0" max={fleet.ships[key]} value={taken[key] ?? "0"} onChange={(event) => setTaken({ ...taken, [key]: event.target.value })} /></label>)}
      <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy || !picked} onClick={() => void said.write((was) => withFleet(was, player, { from: fleet.id, ships: taken }, when), () => setTaken({}))}>Make a new fleet</button>
    </>}
    {others.length > 0 && <>
      <label className="oh-space-line is-under"><span>Put it all into</span><select value={into} onChange={(event) => setInto(event.target.value)}><option value="">Choose a fleet</option>{others.map((one) => <option key={one.id} value={one.id} data-no-translate="">{one.name}</option>)}</select></label>
      {into && <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => void said.write((was) => withJoined(was, player, { id: fleet.id, into }, when))}>Join them</button>}
    </>}
  </div>;
}
// In "What you have": how many fleets, and what they are.
export function FleetsRow({ world, go }) {
  const fleets = fleetsOf(world);
  if (!fleets.length) return null;
  const all = fleets.reduce((sum, fleet) => sum + howMany(fleet.ships), 0);
  return <button type="button" className="oh-win-row" onClick={() => go({ page: "fleets" })}><span>{fleets.length === 1 ? "1 fleet" : `${fleets.length} fleets`}</span><em>{all === 1 ? "1 ship" : `${number(all)} ships`}</em></button>;
}
