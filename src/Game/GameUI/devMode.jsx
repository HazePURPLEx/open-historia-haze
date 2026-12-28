/*! Open Historia — the Dev mode page, and its sign on the screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Under Cheats. One switch, and while it is on the presses that go with it. What it changes and why is runtime/devMode.js, what the presses do runtime/devTools.js; each
// is entered in the history of changes with its Undo, and refused while a turn is being worked out.
import React, { useMemo, useState } from "react";
import { fortuneOf } from "../../runtime/character.js";
import { devModeAllowed, devModeOn, withDevMode } from "../../runtime/devMode.js";
import { leftToFind, MONEY_MOST, withAllFound, withEverythingBuilt, withMoney } from "../../runtime/devTools.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { hisStars } from "../../runtime/space/age/starMap.js";
import { starSaid, weaponsFor, withWeapon } from "../../runtime/space/age/weapons.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { openSpace } from "../Space/openSpace.js";
import { moneySaid } from "../Space/spaceView.js";
import "./devMode.css";

const SOURCE = "You (Dev mode)", AMOUNTS = [1e9, 1e12, MONEY_MOST];
const readWorld = (world) => world, readGame = (game) => ({ date: game?.gameDate || game?.startDate || "", round: Number(game?.round) || 0, player: game?.country || "" });
const starName = (key) => (key === "sun" ? "The Sun" : starSaid(key));

function PutWeapon({ world, date, busy, write, closePanel }) {
  const stars = useMemo(() => ["sun", ...Object.keys(hisStars(world, date)).filter((key) => key !== "sun").sort((a, b) => starName(a).localeCompare(starName(b)))], [world, date]);
  const [star, setStar] = useState("sun"), kinds = weaponsFor(world, star, date), [picked, setPicked] = useState(""), kind = kinds.find(({ key }) => key === picked) || kinds[0];
  return <section>
    <h3>Superweapons</h3>
    <p>Each is ready at once. Go to its star to use it. You can also build them on the card of any star.</p>
    <div className="oh-dev-row">
      <label><span>Superweapon</span><select value={kind?.key || ""} disabled={busy} onChange={(event) => setPicked(event.target.value)}>{kinds.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}</select></label>
      <label><span>Star</span><select value={star} disabled={busy} onChange={(event) => setStar(event.target.value)}>{stars.map((key) => <option key={key} value={key}>{starName(key)}</option>)}</select></label>
    </div>
    <div className="oh-dev-row">
      <button type="button" disabled={busy || !kind} onClick={() => void write((now, when) => withWeapon(now, kind.key, star, when), () => `${kind.name} is ready, at ${starName(star)}.`)}>Put it there</button>
      <button type="button" disabled={busy} onClick={() => { closePanel(); openSpace({ star, level: 2 }); }}>Go to this star</button>
    </div>
    {kind && <p>{kind.brings}</p>}
  </section>;
}

function Money({ world, player, busy, write }) {
  const [own, setOwn] = useState(""), has = fortuneOf(world, player), amount = Number(own);
  const set = (much) => void write((now) => ({ world: withMoney(now, player, much) }), () => `You have ${moneySaid(much)}.`);
  return <section>
    <h3>Money</h3>
    {!Number.isFinite(has) || has === null ? <p>There is no money of your own in this game.</p> : <>
      <p>You have {moneySaid(has)}. Pick what you want to have.</p>
      <div className="oh-dev-row">{AMOUNTS.map((much) => <button key={much} type="button" disabled={busy} onClick={() => set(much)}>{moneySaid(much)}</button>)}</div>
      <form className="oh-dev-row" onSubmit={(event) => { event.preventDefault(); if (own !== "" && amount >= 0 && amount <= MONEY_MOST) set(amount); }}>
        <label><span>Another amount, up to {moneySaid(MONEY_MOST)}</span><input type="number" min="0" max={MONEY_MOST} step="any" value={own} disabled={busy} onChange={(event) => setOwn(event.target.value)} /></label>
        <button type="submit" disabled={busy || own === "" || !(amount >= 0 && amount <= MONEY_MOST)}>Set it</button>
      </form>
    </>}
  </section>;
}

export function DevModeView({ header, title, subtitle, navigateTool, closePanel }) {
  const world = useRuntimeState("world", readWorld), when = useRuntimeState("game", readGame), { date, player } = when, [busy, setBusy] = useState(false), [said, setSaid] = useState({ text: "", failed: false });
  const allowed = devModeAllowed(world), on = devModeOn(world), left = useMemo(() => (on ? leftToFind(world) : { science: 0, space: 0 }), [on, world]);
  const write = async (change, done) => {
    setBusy(true); setSaid({ text: "", failed: false });
    try {
      assertNoTurnRunning({ kind: "space" });
      let problem = "", same = false;
      await mutateWorldState((now) => {
        const next = change(now, when); problem = next.problem || ""; same = next.world === now;
        return same ? now : withRecordChange(now, next.world, { source: SOURCE, ...when });
      });
      setSaid(problem ? { text: problem, failed: true } : { text: same ? "There was nothing to change." : done(), failed: false });
    } catch (caught) { setSaid({ text: String(caught?.message || caught), failed: true }); } finally { setBusy(false); }
  };
  return <>
    {header(title, subtitle)}
    <div className="oh-dev">
      <button type="button" role="switch" aria-checked={on} className="oh-dev-switch" disabled={busy || !allowed} onClick={() => void write((now) => ({ world: withDevMode(now, !on, date) }), () => (on ? "Dev mode is off. What you made stays." : "Dev mode is on."))}>
        <i aria-hidden="true" /><span><b>Dev mode</b><small>{on ? "On in this game" : "Off"}</small></span>
      </button>
      {!allowed && <p>Its rule was deleted on the Rules &amp; AI page, so it can&apos;t be switched on in this game.</p>}
      <ul>
        <li>You can build any superweapon at any star, for nothing. It is ready at once, and does what you tell it at once.</li>
        <li>The great works cost nothing and need nothing first.</li>
        <li>What you build in Space is finished at once.</li>
        <li>You can set your money, and find all research.</li>
        <li>Each change you make here is in Record of changes in You, Settings, and can be undone there.</li>
      </ul>
      {on && <>
        <PutWeapon {...{ world, date, busy, write, closePanel }} />
        <Money {...{ world, player, busy, write }} />
        <section>
          <h3>Research</h3>
          <p>{left.science + left.space ? `Still to be found: ${left.science} on your Science page, ${left.space} in space.` : "Everything is found."}</p>
          <div className="oh-dev-row"><button type="button" disabled={busy || !(left.science + left.space)} onClick={() => void write((now) => ({ world: withAllFound(now, when) }), () => "Everything is found.")}>Find everything</button></div>
        </section>
        <section>
          <h3>Building</h3>
          <p>What you began before you switched it on, the units you designed, your workshop and your plots on the Atlas.</p>
          <div className="oh-dev-row"><button type="button" disabled={busy} onClick={() => void write((now) => ({ world: withEverythingBuilt(now, date) }), () => "Everything you were building is finished.")}>Finish everything now</button></div>
        </section>
        <section>
          <h3>Armies and land</h3>
          <p>These are tools of their own under Cheats, and work without Dev mode too.</p>
          <div className="oh-dev-row"><button type="button" disabled={busy} onClick={() => navigateTool("forces")}>Place any army or weapon</button><button type="button" disabled={busy} onClick={() => navigateTool("annex-regions")}>Take any region</button></div>
        </section>
      </>}
      {said.text && <p role={said.failed ? "alert" : "status"} className="oh-dev-said" data-failed={said.failed ? "" : undefined}>{said.text}</p>}
    </div>
  </>;
}

/** The sign on the screen while it is on; pressed, it opens the page. */
export function DevModeSign({ onOpen }) {
  const on = useRuntimeState("world", devModeOn);
  return on ? <button type="button" className="oh-dev-sign" onClick={onOpen}>Dev mode</button> : null;
}
