/*! Open Historia — the Dev mode page, and its sign on the screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Under Cheats. One switch, and while it is on the presses that go with it. What it changes and why is runtime/devMode.js, what the presses do runtime/devTools.js; each
// is entered in the history of changes with its Undo, and refused while a turn is being worked out.
import React, { useMemo, useState } from "react";
import { fortuneOf } from "../../runtime/character.js";
import { devModeAllowed, devModeOn, withDevMode } from "../../runtime/devMode.js";
import { COLONY_PEOPLE, dateBefore, leftToFind, MONEY_MOST, regionsLeft, withAllFound, withColonyOn, withDate, withEverythingBuilt, withMoney, withRegion, worldsFor } from "../../runtime/devTools.js";
import { mutateGameData, mutateWorldState } from "../../runtime/gameState.js";
import { HOME_KINDS, HOME_ORDER } from "../../runtime/homeRise.js";
import { isProperty } from "../../runtime/property.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { withPiratesAt } from "../../runtime/space/age/bands.js";
import { himOn, withHim, withHimHome } from "../../runtime/space/age/him.js";
import { ageOf } from "../../runtime/space/age/record.js";
import { hisStars } from "../../runtime/space/age/starMap.js";
import { STARS } from "../../runtime/space/age/stars.js";
import { starSaid, weaponsFor, withWeapon } from "../../runtime/space/age/weapons.js";
import { groundName, placeName } from "../../runtime/space/places.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { placeProperty } from "../Map/placingProperty.js";
import { openSpace } from "../Space/openSpace.js";
import { daySaid, moneySaid } from "../Space/spaceView.js";
import { openPeople } from "./personOpen.js";
import "./devMode.css";

const SOURCE = "You (Dev mode)", AMOUNTS = [1e9, 1e12, MONEY_MOST];
const readWorld = (world) => world, readGame = (game) => ({ date: game?.gameDate || game?.startDate || "", round: Number(game?.round) || 0, player: game?.country || "", before: dateBefore(game) });
const starName = (key) => (key === "sun" ? "The Sun" : starSaid(key));
const starsOf = (world, date) => ["sun", ...Object.keys(hisStars(world, date)).filter((key) => key !== "sun").sort((a, b) => starName(a).localeCompare(starName(b)))];
const StarPick = ({ stars, star, busy, onPick }) => <label><span>Star</span><select value={star} disabled={busy} onChange={(event) => onPick(event.target.value)}>{stars.map((key) => <option key={key} value={key}>{starName(key)}</option>)}</select></label>;

function PutWeapon({ world, date, busy, write, closePanel }) {
  const stars = useMemo(() => starsOf(world, date), [world, date]);
  const [star, setStar] = useState("sun"), kinds = weaponsFor(world, star, date), [picked, setPicked] = useState(""), kind = kinds.find(({ key }) => key === picked) || kinds[0];
  return <section>
    <h3>Superweapons</h3>
    <p>Each is ready at once. Go to its star to use it. You can also build them on the card of any star.</p>
    <div className="oh-dev-row">
      <label><span>Superweapon</span><select value={kind?.key || ""} disabled={busy} onChange={(event) => setPicked(event.target.value)}>{kinds.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}</select></label>
      <StarPick {...{ stars, star, busy }} onPick={setStar} />
    </div>
    <div className="oh-dev-row">
      <button type="button" disabled={busy || !kind} onClick={() => void write((now, when) => withWeapon(now, kind.key, star, when), () => `${kind.name} is ready, at ${starName(star)}.`)}>Put it there</button>
      <button type="button" disabled={busy} onClick={() => { closePanel(); openSpace({ star, level: 2 }); }}>Go to this star</button>
    </div>
    {kind && <p>{kind.brings}</p>}
  </section>;
}

// Worlds: a colony on one, or going there himself.
function Worlds({ world, date, busy, write, closePanel }) {
  const stars = useMemo(() => starsOf(world, date), [world, date]), [star, setStar] = useState("sun");
  const worlds = useMemo(() => worldsFor(world, star, date), [world, star, date]), [picked, setPicked] = useState("mars"), place = worlds.includes(picked) ? picked : worlds[0], now = himOn(world, date);
  return <section>
    <h3>Worlds</h3>
    <p>Every ship of yours, and you yourself, are there the day you go. No ship is needed to go yourself.</p>
    <div className="oh-dev-row">
      <StarPick {...{ stars, star, busy }} onPick={setStar} />
      <label><span>World</span><select value={place || ""} disabled={busy || !place} onChange={(event) => setPicked(event.target.value)}>{worlds.map((key) => <option key={key} value={key}>{placeName(key)}</option>)}</select></label>
    </div>
    <div className="oh-dev-row">
      <button type="button" disabled={busy || !place} onClick={() => void write((was) => withColonyOn(was, place, date), () => `You have a colony on ${groundName(place)}, with ${COLONY_PEOPLE.toLocaleString("en-GB")} people.`)}>Put a colony there</button>
      <button type="button" disabled={busy || !place || now?.at === place} onClick={() => void write((was, when) => withHim(was, { to: place, stay: "open" }, when), () => `You are on ${groundName(place)}.`)}>Go there yourself</button>
      {now && <button type="button" disabled={busy} onClick={() => void write((was, when) => withHimHome(was, when), () => "You are on the Earth.")}>Come home</button>}
      <button type="button" disabled={busy || !place} onClick={() => { closePanel(); openSpace({ place }); }}>Look at it</button>
    </div>
  </section>;
}

// Pirates to fight, without waiting years for them.
function Pirates({ date, busy, write, closePanel }) {
  const stars = useMemo(() => STARS.map(({ key }) => key).filter((key) => key !== "sun").sort((a, b) => starName(a).localeCompare(starName(b))), []), [star, setStar] = useState(stars[0]);
  return <section>
    <h3>Pirates</h3>
    <p>They live at the star you pick, and everybody knows it. Send warships there, or fly there in your own ship and fight them. Pirates you had at another star go.</p>
    <div className="oh-dev-row">
      <StarPick {...{ stars, star, busy }} onPick={setStar} />
      <button type="button" disabled={busy} onClick={() => void write((was) => withPiratesAt(was, star, date), () => `Pirates live at ${starName(star)}.`)}>Put pirates there</button>
      <button type="button" disabled={busy} onClick={() => { closePanel(); openSpace({ star, level: 2 }); }}>Go to this star</button>
    </div>
  </section>;
}

function Regions({ world, date, busy, write }) {
  const left = useMemo(() => regionsLeft(world, date), [world, date]), [picked, setPicked] = useState("0"), n = left.some((one) => String(one.n) === picked) ? picked : "0";
  return <section>
    <h3>The galaxy</h3>
    {left.length ? <div className="oh-dev-row">
      <label><span>Region</span><select value={n} disabled={busy} onChange={(event) => setPicked(event.target.value)}><option value="0">All that are left</option>{left.map((one) => <option key={one.n} value={one.n}>{one.name}</option>)}</select></label>
      <button type="button" disabled={busy} onClick={() => void write((was) => withRegion(was, Number(n), date), () => (Number(n) ? "The region is yours, and full of your people." : "Every region that no other people holds is yours, and full of your people."))}>Make it yours</button>
    </div> : <p>Every region that no other people holds is yours.</p>}
  </section>;
}

// A home or a tower of his on the Earth, where he clicks the map.
function Property({ world, busy, closePanel }) {
  const [kind, setKind] = useState("tower"), [name, setName] = useState(""), one = HOME_KINDS[kind], category = (world?.character?.settings?.categories || []).find((each) => isProperty({ category: each })) || "Properties";
  const buy = (home) => { closePanel(); placeProperty({ buy: { name: name.trim() || one.label.replace(/^(A|Your own) (.)/, (_, _article, letter) => letter.toUpperCase()), category, price: 0, value: one.cost, upkeep: 0, homeKind: kind, home } }); };
  return <section>
    <h3>Places on the Earth</h3>
    <p>They cost nothing. Click the map where you want it, anywhere on land or sea. Any plot on the Atlas is free too, and what you build on it is ready at once.</p>
    <div className="oh-dev-row">
      <label><span>Place</span><select value={kind} disabled={busy} onChange={(event) => setKind(event.target.value)}>{HOME_ORDER.map((key) => <option key={key} value={key}>{HOME_KINDS[key].label}</option>)}</select></label>
      <label><span>What you call it</span><input value={name} maxLength={90} disabled={busy} onChange={(event) => setName(event.target.value)} /></label>
    </div>
    <div className="oh-dev-row"><button type="button" disabled={busy} onClick={() => buy(true)}>Pick the spot, and move in</button><button type="button" disabled={busy} onClick={() => buy(false)}>Just pick the spot</button></div>
  </section>;
}

function GameDate({ date, before, busy, setDate }) {
  const [own, setOwn] = useState("");
  return <section>
    <h3>The date</h3>
    <p>{`It is ${daySaid(date)}. If you go to another date, the days between aren't played: nothing happens in them, and nobody is paid.`}</p>
    <form className="oh-dev-row" onSubmit={(event) => { event.preventDefault(); if (own) setDate(own); }}>
      <label><span>Another date</span><input type="date" min="0001-01-01" max="9999-12-31" value={own} disabled={busy} onChange={(event) => setOwn(event.target.value)} /></label>
      <button type="submit" disabled={busy || !own || own === date}>Go to it</button>
      {before && <button type="button" disabled={busy} onClick={() => setDate(before)}>{`Back to ${daySaid(before)}`}</button>}
    </form>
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
  const world = useRuntimeState("world", readWorld), when = useRuntimeState("game", readGame), { date, player, before } = when, [busy, setBusy] = useState(false), [said, setSaid] = useState({ text: "", failed: false });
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
  // (The date is the game's, not the world's: it has its own way back, on the page.)
  const setDate = async (to) => {
    setBusy(true); setSaid({ text: "", failed: false });
    try {
      assertNoTurnRunning({ kind: "space" });
      if (ageOf(world).stopped) throw new Error("The Earth stands still while you are in space. Let it go on first.");
      await mutateGameData((game) => withDate(game, to));
      setSaid({ text: `It is ${daySaid(to)}.`, failed: false });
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
        <li>Any ship can be built, for nothing. What you build in Space is finished at once.</li>
        <li>Ships and you yourself are anywhere the day you go.</li>
        <li>You can own any place, meet anybody, set your money and the date, and find all research.</li>
        <li>Each change you make here is in Record of changes in You, Settings, and can be undone there. The date is put back here.</li>
      </ul>
      {on && <>
        <PutWeapon {...{ world, date, busy, write, closePanel }} />
        <section>
          <h3>Ships</h3>
          <p>Any kind, as many as you like. They cost nothing to build or to keep.</p>
          <div className="oh-dev-row"><button type="button" disabled={busy} onClick={() => { closePanel(); openSpace({ place: "fleets", craft: "yard" }); }}>Build ships</button></div>
        </section>
        <Worlds {...{ world, date, busy, write, closePanel }} />
        <Regions {...{ world, date, busy, write }} />
        <Pirates {...{ date, busy, write, closePanel }} />
        <Property {...{ world, busy, closePanel }} />
        <section>
          <h3>People</h3>
          <p>Add anybody you want to know. You say who they are.</p>
          <div className="oh-dev-row"><button type="button" disabled={busy} onClick={() => { closePanel(); openPeople({ add: true }); }}>Add somebody</button></div>
        </section>
        <Money {...{ world, player, busy, write }} />
        <GameDate {...{ date, before, busy, setDate }} />
        <section>
          <h3>Research</h3>
          <p>{left.science + left.space ? `Still to be found: ${left.science} on your Science page, ${left.space} in space.` : "Everything is found."}</p>
          <div className="oh-dev-row"><button type="button" disabled={busy || !(left.science + left.space)} onClick={() => void write((now) => ({ world: withAllFound(now, when) }), () => "Everything is found.")}>Find everything</button></div>
        </section>
        <section>
          <h3>Building</h3>
          <p>What you began before you switched it on, the units you designed and your workshop.</p>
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
