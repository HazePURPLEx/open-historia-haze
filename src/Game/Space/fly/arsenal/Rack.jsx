/*! Open Historia — the weapons fitted beside a ship's own gun, as he flies: which there are, which he has chosen, and how ready each is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import { GRADES } from "../../../../runtime/space/age/gear.js";
import { WeaponSign } from "./signs.jsx";
import "./rack.css";

const NO = (event) => { event.preventDefault(); event.stopPropagation(); };
/** `arms`: as inBattle.js weaponsTold gives them; `onChoose(n)`; `onFire(held)`: the button that fires, for whoever has no mouse and no keys. Nothing of it takes the pointer's focus from the flight. */
export function Rack({ arms, onChoose, onFire }) {
  if (!arms?.rows.length) return null; const now = arms.rows[arms.at], waits = now.ready < 1;
  return <div className="oh-rack" role="group" aria-label="Your weapons" onPointerDown={(event) => event.stopPropagation()} onContextMenu={NO}>
    {arms.rows.map((one, n) => <button type="button" key={`${one.key} ${n}`} tabIndex={-1} aria-pressed={n === arms.at} data-ready={one.ready >= 1 ? "" : undefined} style={{ "--ready": one.ready, "--grade": GRADES[one.grade].tint }} onPointerDown={(event) => { NO(event); onChoose(n); }} onClick={(event) => { if (event.detail === 0) onChoose(n); }}><WeaponSign kind={one.key} /><span>{one.name}</span></button>)}
    <button type="button" className="oh-rack-fire" tabIndex={-1} disabled={waits} onPointerDown={(event) => { NO(event); event.currentTarget.setPointerCapture?.(event.pointerId); onFire(true); }} onPointerUp={(event) => { NO(event); onFire(false); }} onPointerCancel={() => onFire(false)} onLostPointerCapture={() => onFire(false)}>{waits ? "Loading" : "Fire"}</button>
    <p><kbd>F</kbd> or right button fires, <kbd>X</kbd> or wheel changes</p>
  </div>;
}
