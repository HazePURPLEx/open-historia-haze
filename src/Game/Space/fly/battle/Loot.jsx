/*! Open Historia — what he picks up after a battle, and what he leaves when his hold is full © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Shown by BattleScreen.jsx. What is in a container and what taking it does: runtime/space/age/loot.js; how a weapon or an armor compares: gearBeside.js.
import React, { useState } from "react";
import { bestKept, couldLeave, lootSaid, lootWorth, roomForAll } from "../../../../runtime/space/age/loot.js";
import { goodName } from "../../../../runtime/space/age/jobs.js";
import { creditsSaid } from "../../../../runtime/space/age/credits.js";
import { tintOf } from "./crates.js";

const upper = (said) => said.charAt(0).toUpperCase() + said.slice(1);
const ARROWS = { 1: "Better", [-1]: "Worse", 0: "" };

/** A weapon or an armor he has found: what it does, beside what his ship carries. `beside`: gearBeside.js gearBeside; `thing`: what it is. */
export function GearFound({ beside, thing }) {
  const { name, what, against, empty, rows } = beside;
  return <div className="oh-loot-gear" style={{ "--grade": tintOf(thing) }}>
    <b>{name}</b><p>{what}</p>
    <table><thead><tr><th scope="col"><span className="oh-loot-hidden">What it does</span></th><th scope="col">This one</th>{against && <th scope="col">{against}</th>}</tr></thead>
      <tbody>{rows.map((row) => <tr key={row.says}><th scope="row">{row.says}</th><td data-better={row.better || undefined}>{row.now}{ARROWS[row.better] && <span className="oh-loot-hidden"> {ARROWS[row.better]}</span>}</td>{against && <td>{row.was || "None"}</td>}</tr>)}</tbody></table>
    <p>{empty ? "Its place on your ship was empty, so it is fitted." : "It is with your things. Your ship keeps what it has fitted."}</p>
  </div>;
}

/** Everything he picked up, on the card at the end. `picks`: [{ thing, beside }]. */
export function PickedUp({ picks }) {
  if (!picks.length) return null; const plain = picks.filter(({ thing }) => thing.kind !== "gear"), gear = picks.filter(({ thing }) => thing.kind === "gear"), money = plain.filter(({ thing }) => thing.kind === "money").reduce((sum, { thing }) => sum + thing.credits, 0), goods = {};
  for (const { thing } of plain) if (thing.kind === "goods") goods[thing.key] = (goods[thing.key] || 0) + thing.many;
  return <section className="oh-loot-all" aria-label="You picked up"><h3>You picked up</h3>
    <ul>{money > 0 && <li><span>Money in strongboxes</span><b>{creditsSaid(money)}</b></li>}{Object.entries(goods).map(([key, many]) => { const one = { kind: "goods", key, many }; return <li key={key}><span>{upper(lootSaid(one))}</span><b>{creditsSaid(lootWorth(one))}</b></li>; })}</ul>
    {gear.map(({ thing, beside }, n) => <GearFound key={`${beside.name}:${n}`} {...{ thing, beside }} />)}
  </section>;
}

/** His hold is full: how much of what he keeps. `world`: as it is now; `thing`: what lies there; `onKeep(kept)`, `onLeave()`. */
export function HoldChoice({ world, date, thing, onKeep, onLeave }) {
  const [kept, setKept] = useState(() => bestKept(world, thing)), rows = couldLeave(world, thing), most = roomForAll(world), used = rows.reduce((sum, one) => sum + (kept[one.id] || 0), 0), set = (one, many) => setKept((was) => ({ ...was, [one.id]: Math.max(0, Math.min(one.many, many)) }));
  const name = (one) => upper(goodName(world, one.key, date));
  return <div className="oh-battle-ask oh-loot-choice" role="dialog" aria-label="Your hold is full">
    <h2>Your hold is full</h2><p>{`The container has ${lootSaid(thing)}. Choose what you keep. What you leave is gone.`}</p>
    <ul>{rows.map((one) => <li key={one.id} data-new={one.new ? "" : undefined}>
      <span><b>{name(one)}</b><i>{one.new ? "In the container" : "In your hold"}{one.each === null ? "" : `, ${creditsSaid(one.each)} a load`}</i></span>
      <span role="group" aria-label={name(one)}><button type="button" aria-label={`One load less of ${name(one)}`} disabled={!kept[one.id]} onClick={() => set(one, (kept[one.id] || 0) - 1)}>−</button><output>{kept[one.id] || 0} of {one.many}</output><button type="button" aria-label={`One load more of ${name(one)}`} disabled={(kept[one.id] || 0) >= one.many} onClick={() => set(one, (kept[one.id] || 0) + 1)}>+</button></span>
    </li>)}</ul>
    <p role="status" data-over={used > most ? "" : undefined}>{used > most ? `That is ${used - most} too many: there is room for ${most} loads.` : `${used} of ${most} loads used.`}</p>
    <button type="button" autoFocus disabled={used > most} onClick={() => onKeep(kept)}>Keep these</button><button type="button" data-quiet="" onClick={onLeave}>Leave the container</button>
  </div>;
}
