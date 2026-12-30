/*! Open Historia — the weapons fitted beside a ship's own gun, as he flies: which there are, which he has chosen, and how ready each is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import { GRADES } from "../../../../runtime/space/age/gear.js";
import { WeaponSign } from "./signs.jsx";
import "./rack.css";

const NO = (event) => { event.preventDefault(); event.stopPropagation(); };
/** `arms`: as inBattle.js weaponsTold gives them; `onChoose(n)`. With a finger (`touch`) a weapon's own button fires it, for as long as it is held: `onFire(held)`. Nothing of it takes the pointer's focus from the flight. */
export function Rack({ arms, touch = false, onChoose, onFire }) {
  if (!arms?.rows.length) return null; const stop = touch ? (event) => { NO(event); onFire(false); } : undefined;
  return <div className="oh-rack" role="group" aria-label="Your weapons" onPointerDown={(event) => event.stopPropagation()} onContextMenu={NO}>
    {arms.rows.map((one, n) => <button type="button" key={`${one.key} ${n}`} tabIndex={-1} aria-pressed={n === arms.at} data-ready={one.ready >= 1 ? "" : undefined} style={{ "--ready": one.ready, "--grade": GRADES[one.grade].tint }} onPointerDown={(event) => { NO(event); onChoose(n); if (touch) { event.currentTarget.setPointerCapture?.(event.pointerId); onFire(true); } }} onPointerUp={stop} onPointerCancel={stop} onClick={(event) => { if (event.detail === 0) onChoose(n); }}><WeaponSign kind={one.key} /><span>{one.name}</span></button>)}
    {!touch && <p><kbd>F</kbd> or right button fires, <kbd>X</kbd> or wheel changes</p>}
  </div>;
}
