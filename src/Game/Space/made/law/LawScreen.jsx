/*! Open Historia — his weapon and the law of a city on the screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For doings/CityWalk.jsx. The cross, the red edge, the scope and his health are drawn as they are wherever he walks (walk/walk.css); new are how badly they want him, the shield of a high person, and what it cost him.
import React, { useEffect, useRef } from "react";
import { ARMS, armLookOf } from "../../../../runtime/carriedArms.js";
import { creditsWhole } from "../../../../runtime/space/coins.js";
import { SCOPE } from "../../walk/scope.jsx";
import "./law.css";

const SAYS = { 1: "You fired a weapon", 2: "You hurt somebody", 3: "You killed somebody", 4: "Their best guards are after you", 5: "You attacked one of their high people" }, SEES = 65;
/** What law.js needs of a weapon of his. */
export const inHand = (item) => ({ id: item.id, arm: item.arm, look: armLookOf(item) });
/** What the screen says of the law just now, for React: only whole numbers, so that it changes seldom. */
export const lawNow = (law) => { const { watch } = law; if (!watch) return null; const her = watch.highs.find((one) => one.state === "backs"); return { step: watch.step, face: watch.face, warned: watch.warned === null ? null : Math.ceil(watch.warned), seen: watch.seen, left: Math.ceil(watch.left), hands: watch.hands, taken: watch.taken || Boolean(watch.over), high: her ? { name: her.name, part: Math.round((her.shield.left / her.shield.holds) * 50) / 50, beam: Math.max(0, Math.ceil(her.beams)), walks: Boolean(her.house) } : null }; };
/** Written straight on to the page with every picture: `on`: { cross, red, scope, health }, elements. */
export const drawLaw = (on, law, me, dt) => {
  if (!on.cross) return; const { gun } = law.gun, tall = window.innerHeight, wide = gun ? gun.arm.wide[0] + (gun.arm.wide[1] - gun.arm.wide[0]) * gun.aim : 0, scoped = Boolean(gun?.arm.scope && gun.aim > 0.86), gap = 5 + (Math.tan((wide * Math.PI) / 180) / Math.tan((SEES * Math.PI) / 360)) * (tall / 2) * (1 + Math.min(1, Math.hypot(me.vx || 0, me.vz || 0) / 4) * 0.6);
  on.cross.hidden = !gun; on.cross.style.opacity = gun && gun.aim < 0.4 ? "0.85" : "0"; on.cross.style.setProperty("--gap", `${Math.round(gap)}px`); if (law.gun.marked > 0) on.cross.dataset.hit = ""; else delete on.cross.dataset.hit; on.scope.hidden = !scoped; const red = Number(on.red.style.opacity || 0); if (red) on.red.style.opacity = String(Math.max(0, red - dt * 1.4));
  const health = law.watch?.health ?? 100, shown = health < 99.5; on.health.hidden = !shown; if (shown) { on.health.querySelector("div i").style.width = `${Math.round(health)}%`; if (health < 50) on.health.dataset.low = ""; else delete on.health.dataset.low; }
};

export function LawScreen({ on, now, arms, hand, plays }) {
  const set = (key) => (box) => { on.current[key] = box; };
  return <><i className="oh-walk-red" ref={set("red")} /><div className="oh-walk-scope" ref={set("scope")} hidden>{SCOPE}</div><div className="oh-walk-cross" ref={set("cross")} hidden><i /><i /><i /><i /></div>
    <div className="oh-walk-bar" data-of="health" ref={set("health")} hidden><span>Health</span><div><i /></div></div>
    <div className="oh-law-top">{now?.warned !== null && now?.warned !== undefined && now.step === 0 && <p className="oh-law-warn" role="alert"><b>Put your weapon away.</b><span>{`They come for you in ${now.warned} s`}</span></p>}
    {now?.step > 0 && <div className="oh-law" role="status"><div className="oh-law-steps" role="img" aria-label={`Wanted, step ${now.step} of 5`}>{[1, 2, 3, 4, 5].map((n) => <i key={n} data-on={n <= now.step || undefined} />)}</div><b>{now.face ? "They know your face" : SAYS[now.step]}</b><span>{now.taken ? "They have you." : now.hands ? "Your hands are up. They come to take you." : now.seen ? "They see you" : `They have lost you. ${now.left} s more and they stop looking.`}</span>{plays && !now.taken && <em><kbd>H</kbd> {now.hands ? "take your hands down" : "give yourself up"}</em>}</div>}
    {now?.high && <div className="oh-law-high"><b data-no-translate="">{now.high.name}</b><div><i style={{ width: `${now.high.part * 100}%` }} /></div><span>{now.high.part > 0 ? "Shield" : "The shield is broken"}</span><span>{now.high.walks ? `Walking to a safe house. A beam takes her in ${now.high.beam} s` : `A beam takes her to safety in ${now.high.beam} s`}</span></div>}</div>
    {arms.length > 0 && <ul className="oh-walk-arms oh-law-arms">{arms.slice(0, 9).map((one, n) => <li key={one.id} data-on={one.id === hand ? "" : undefined}><kbd>{n + 1}</kbd> <span data-no-translate={ARMS[one.arm].name === one.name ? undefined : ""}>{one.name}</span>{one.id === hand && <em>{`${n + 1} puts it away`}</em>}</li>)}</ul>}</>;
}

/** How it ended: crimes.js withCrime's. */
/** `plain`: something else that ended, told in the same way: { got: { says } }. */
export function LawEnd({ got, ended, plain = false, onClose }) {
  const box = useRef(null); useEffect(() => { box.current?.focus(); }, []); const [first, second, ...rest] = got.says;
  return <section className="oh-win oh-space oh-law-end" role="dialog" aria-modal="true" aria-label={second}><aside ref={box} tabIndex={-1}><h2>{second}</h2><p>{`${first}.`}</p><ul>{rest.map((line) => <li key={line}>{line}</li>)}</ul>
    {got.price > 0 && <p>{ended.step === 5 ? `Everybody who keeps a law looks for you, until ${creditsWhole(got.price)} are paid.` : `They look for you in space as well, until ${creditsWhole(got.price)} are paid. You can pay at any job board.`}</p>}{!plain && <p>They will remember it.</p>}<button type="button" className="oh-space-go" onClick={onClose}>Go on</button></aside></section>;
}
