/*! Open Historia — the weapons and the armor of the ship you fly: what is fitted, what else you have, and changing it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useState } from "react";
import { battleRules } from "../../runtime/space/age/battles.js";
import { armorNow, fittedOf, GEAR, gearOf, GRADES, isFitted, isWeapon, SLOTS, weaponNow, withGearFitted, withGearOff } from "../../runtime/space/age/gear.js";
import { WeaponSign } from "./fly/arsenal/signs.jsx";
import { useIntoView } from "./intoView.js";
import "./shipGear.css";

const more = (much) => `${Math.round((much - 1) * 100)}%`, less = (left) => `${Math.round((1 - left) * 100)}%`, secs = (much) => `${Math.round(much * 10) / 10} s`;
/** What one does, in numbers: a weapon's as they are in a battle, where his own shots do `strong` times the harm. */
export const gearNumbers = (one, strong = 1) => {
  if (isWeapon(one)) { const it = weaponNow(one), harm = Math.round(it.harm * strong); return `${it.pellets ? `${it.pellets} times ${Math.round(it.harm * strong * 10) / 10}` : it.key === "swarm" ? `${it.most} times ${harm}` : harm} damage${it.shields ? `, ${Math.round(it.shields * strong)} to shields` : ""}, loads in ${secs(it.every)}`; }
  const it = armorNow(one), { takes } = it, soft = Object.values(takes)[0]; return [it.hull > 1 && `Hull ${more(it.hull)} stronger`, it.shield > 1 && `Shield ${more(it.shield)} stronger`, soft && `${less(soft)} less from ${takes.beam ? "beams" : "missiles, heavy shells and blasts"}`, it.mends > 0 && `${Math.round(it.mends * 1000) / 10}% of the hull back a second`, it.turn < 1 && `turns ${less(it.turn)} slower`].filter(Boolean).join(", ");
};
const Named = ({ one }) => <><b>{GEAR[one.item].name}</b><i>{GRADES[one.grade].name}</i></>;

/** `said`: the card's, whose `write` keeps what a press does. */
export function ShipGear({ world, when, said }) {
  const all = gearOf(world), { weapons, armor } = fittedOf(world), [at, setAt] = useState(null), strong = battleRules(world).his, places = [...Array.from({ length: SLOTS }, (_, n) => ({ key: `${n}`, one: weapons[n] || null, of: "weapon" })), { key: "armor", one: armor, of: "armor" }];
  const place = places.find(({ key }) => key === at), here = place?.one, others = place ? all.filter((one) => !isFitted(world, one.id) && isWeapon(one) === (place.of === "weapon")) : [], shown = useIntoView(at);
  const press = (does) => void said.write(does, () => setAt(null));
  return <section className="oh-ship-gear" aria-label="Weapons and armor">
    <small>Weapons and armor</small>
    {!all.length ? <p className="oh-space-under">None yet. You find them where pirates were beaten, and space stations sell them.</p> : <>
      <div className="oh-gear-places">{places.map(({ key, one, of }) => <button type="button" key={key} aria-expanded={at === key} style={one ? { "--grade": GRADES[one.grade].tint } : undefined} onClick={() => setAt(at === key ? null : key)}>{one ? <><WeaponSign kind={one.item} /><span><Named one={one} /></span></> : <span>{of === "armor" ? "No armor" : "Room for a weapon"}</span>}</button>)}</div>
      {place && <div className="oh-gear-list" ref={shown}>
        {here && <div className="oh-gear-one" style={{ "--grade": GRADES[here.grade].tint }}><WeaponSign kind={here.item} /><div><Named one={here} /><p>{GEAR[here.item].what}</p><p>{gearNumbers(here, strong)}</p></div><button type="button" disabled={said.busy} onClick={() => press((was) => withGearOff(was, here.id, when))}>Take off</button></div>}
        {others.map((one) => <div className="oh-gear-one" key={one.id} style={{ "--grade": GRADES[one.grade].tint }}><WeaponSign kind={one.item} /><div><Named one={one} /><p>{GEAR[one.item].what}</p><p>{gearNumbers(one, strong)}</p></div><button type="button" disabled={said.busy} onClick={() => press((was) => withGearFitted(was, one.id, when, here?.id || ""))}>Fit</button></div>)}
        {!others.length && <p className="oh-space-under">{place.of === "armor" ? "You have no other armor." : "You have no other weapon."}</p>}
      </div>}
    </>}
  </section>;
}
