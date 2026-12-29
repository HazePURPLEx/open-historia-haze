/*! Open Historia — his companies on a small card beside the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "A: Clear view" (menu/Menu.jsx): Business opens small, with what it is all worth and one row for each company; one that is pressed has a card beside it with the three things most done.
// All the rest is the Business window as it is (character.jsx SheetScreen), one press away: `onOpen({ tab, one, at, starting })`, where `at` is the part of a company's page to begin at.
import React, { useMemo, useState } from "react";
import { empireOf } from "../../../runtime/corporation.js";
import { askAdvisor } from "../../../runtime/quickCommands.js";
import { beforeLaunch } from "../../../runtime/ventures.js";
import { Acts, Close, More } from "../../Space/near/NearCard.jsx";
import { useEscape } from "../useEscape.js";
import { useWayBack } from "../window/trail.js";
import "./businessNear.css";

const MOST = 8;
const made = (row) => row.year ?? (row.month ? row.month * 12 : 0) ?? 0;
const initials = (name) => String(name).split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join("");

function One({ row, fmt, locked, onOpen, onClose }) {
  const year = made(row), shut = row.kind === "venture" && beforeLaunch(row.venture), acts = [...(shut && !locked ? [{ key: "launch", icon: "spark", label: "Launch" }] : []), ...(locked ? [] : [{ key: "order", icon: "pen", label: "Give an order" }]), ...(row.kind === "company" ? [{ key: "books", icon: "business", label: "The books" }, ...(locked ? [] : [{ key: "money", icon: "coin", label: "Put money in" }])] : [])];
  return <section className="oh-near-box oh-firm-card" aria-label={row.name}>
    <Close onClose={onClose} />
    <h2 data-no-translate="">{row.name}</h2>
    <p>{[row.what, row.stake < 100 ? `You own ${Math.round(row.stake)}%` : ""].filter(Boolean).join(". ")}</p>
    {year !== 0 && <p data-money={year < 0 ? "down" : "up"}>{`${year < 0 ? "Loses" : "Makes"} ${fmt(Math.abs(year))} a year`}</p>}
    {/* (What he starts brings nothing till he launches it: said here, as its own page says it.) */}
    {shut && !row.venture.launch && <p className="oh-near-waits">No launch day. It stays private until you launch it.</p>}
    {row.needs[0] && <p className="oh-near-waits" data-no-translate="">{row.needs[0]}</p>}
    <Acts acts={acts} onAct={(key) => (key === "order" ? askAdvisor(`I tell ${row.name} to`) : onOpen({ tab: "corporation", one: row.key, at: key === "launch" ? "" : "books" }))} />
    <More open={false} onPress={() => onOpen({ tab: "corporation", one: row.key })} />
  </section>;
}

export function BusinessNear({ game, world, rows, fmt, locked, onOpen, onClose }) {
  const player = game.country, date = game.gameDate, [pick, setPick] = useState("");
  const live = rows.filter((row) => !row.gone && (row.kind === "company" || !row.under)), shown = live.slice(0, MOST), one = live.find(({ key }) => key === pick) || null;
  const empire = useMemo(() => empireOf(world, player, { date }), [world, player, date]), waits = rows.filter((row) => !row.gone && row.needs.length).length;
  useWayBack({ screen: "business", tab: "corporation", one: "", said: "Business" });
  useEscape(() => { if (one) setPick(""); else onClose(); });
  return <div className="oh-near-left">
    <section className="oh-near-box" aria-label="Business">
      <Close onClose={onClose} />
      <h2>Business</h2>
      {live.length ? <p>{`Worth ${fmt(empire.yours)}.`} {empire.year !== 0 && <span data-money={empire.year < 0 ? "down" : "up"}>{`${empire.year < 0 ? "Loses" : "Makes"} ${fmt(Math.abs(empire.year))} a year`}</span>}</p> : <p>Nothing started yet. Start one here, or tell the Advisor what you want to make.</p>}
      {shown.length > 0 && <div className="oh-near-list">{shown.map((row) => <button type="button" key={row.key} data-oh-business={row.name} aria-pressed={row.key === pick} onClick={() => setPick(row.key === pick ? "" : row.key)}><i aria-hidden="true" data-no-translate="">{initials(row.name)}</i><span data-no-translate="">{row.name}</span><b data-no-translate="" data-money={made(row) < 0 ? "down" : "up"}>{made(row) !== 0 && fmt(made(row))}</b></button>)}</div>}
      <Acts acts={[...(locked ? [] : [{ key: "start", icon: "business", label: "Start one" }]), { key: "market", icon: "goods", label: "Market" }, { key: "wealth", icon: "coin", label: "Money" }, { key: "deals", icon: "pen", label: "Deals" }]}
        onAct={(key) => onOpen(key === "start" ? { tab: "corporation", one: "", starting: "business" } : { tab: key, one: "" })} />
      <More open={false} waits={waits} onPress={() => onOpen({ tab: "corporation", one: "" })} />
    </section>
    {one && <One key={one.key} {...{ fmt, locked, onOpen }} row={one} onClose={() => setPick("")} />}
  </div>;
}
