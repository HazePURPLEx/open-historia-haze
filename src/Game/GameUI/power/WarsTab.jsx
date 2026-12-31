/*! Open Historia — the wars going on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Wars that play out by themselves (docs/integration/THE-PLAN.md, piece 4; war-rework/plan.md, "What you see"): who is winning and
// why, in words, with no units to move. A tab of the Power screen to come, and until then a page of the Character screen's
// Politics. It takes the War Room's place in a one-person game. Only a war that has to do with where he lives, or that changed,
// is open; the rest fold into a line. It only draws what the game keeps (runtime/warsTold.js warCards).
import React, { useEffect, useMemo, useState } from "react";
import { isHisWar, warCards, warEnd } from "../../../runtime/warsTold.js";
import { addGameDays, formatGameDateReadable } from "../../../runtime/gameDates.js";
import { seenFromAbove, seenSaid } from "../../../runtime/space/seen.js";
import { lastSkipIn, warGlance } from "../../../runtime/warGlance.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { warLandOf } from "../../AI/gameplayLazy.js";
import { showOnFlat } from "../../PoliticalMap/store.js";
import { WarGlance } from "./WarGlance.jsx";
import "../politics/politics.css";
import "./country.css";
import "./war.css";

// The ground the wars are fought over, as a time skip has it: read once, and null until it is there.
const useWarLand = (world, needed) => {
  const game = useRuntimeState("game", (value) => value), [land, setLand] = useState(null);
  const scenario = game?.scenarioId || "", has = Boolean(world && game && needed);
  useEffect(() => {
    if (!has || land) return undefined;
    let gone = false;
    warLandOf(world, game, { may: true }).then((found) => { if (!gone) setLand(found); }).catch(() => {});
    return () => { gone = true; };
  }, [has, scenario, land]); // eslint-disable-line react-hooks/exhaustive-deps
  return land;
};

function War({ war, raw, world, land, when, names, open, onToggle, part, above, onMap }) {
  const [more, setMore] = useState(false);
  const glance = useMemo(() => (open && raw && !war.over && !war.told ? warGlance(world, land, raw, when) : null), [open, raw, war.over, war.told, world, land, when]);
  const last = useMemo(() => (open && raw && !war.told ? lastSkipIn(world, raw) : null), [open, raw, war.told, world]);
  const details = war.why.length + war.friends.length + war.armies.length + above.length + war.news.length > 0;
  return <article className="ohc-card" data-oh-war={war.id}>
    <button type="button" className="war-name" aria-expanded={open} onClick={onToggle}>
      <b data-no-translate>{war.said}</b><span data-no-translate>{formatGameDateReadable(war.since, "MMMM YYYY") || war.since}</span>
    </button>
    <p className="country-said" data-no-translate>{war.how}</p>
    {open && <>
      {war.over && raw && !war.told && warEnd(raw) && <p className="country-said" data-no-translate>{warEnd(raw)}</p>}
      <WarGlance war={war} glance={glance} last={last} names={names} />
      {part && !war.over && war.leads.length > 0 && part(war, glance)}
      <div className="oh-war-more">
        {!war.told && !war.over && onMap && <button type="button" className="oh-win-quiet" onClick={() => onMap(war)}>Show it on the map</button>}
        {details && <button type="button" className="oh-win-quiet" aria-expanded={more} onClick={() => setMore(!more)}>{more ? "Less about it" : "More about it"}</button>}
      </div>
      {more && <>
        {war.why.length > 0 && <div><small>What tips it</small>{war.why.map((line) => <p key={line} data-no-translate>{line}</p>)}</div>}
        {war.friends.length > 0 && <div><small>Who came in</small>{war.friends.map((line) => <p key={line} data-no-translate>{line}</p>)}</div>}
        {war.armies.length > 0 && <div><small>Their armies</small>{war.armies.map((army) => <p key={army.who}><b data-no-translate>{army.who}</b> <span data-no-translate>{army.text}</span></p>)}</div>}
        {above.length > 0 && <div><small>From your satellites</small>{above.map(({ who, said }) => <p key={who}><b data-no-translate>{who}</b> <span data-no-translate>{said}</span></p>)}</div>}
        {war.news.length > 0 && <div><small>What happened</small>{war.news.map((line) => <p key={line} data-no-translate>{line}</p>)}</div>}
      </>}
    </>}
  </article>;
}

// `part`: draws his own part in one (WarPart.jsx), on the Power screen; `own`: an army of his own (OwnArmy.jsx). Those he can do something
// about come first, then his army, then the rest of the world's.
export function WarsTab({ world, part = null, own = null, when = NOTHING, names = String, onClose = null }) {
  const cards = useMemo(() => warCards(world), [world]), land = useWarLand(world, cards.some((war) => !war.told && !war.over));
  const [turned, setTurned] = useState({});
  if (!cards.length) return <div className="oh-country">{own}<p>No war is being fought. When one is, you'll see here who is winning and why.</p></div>;
  // (One of his that is over stays with his own for a year, and open until he passes time again.)
  const rawOf = (war) => world?.wars?.find((one) => one.id === war.id), since = when.date ? addGameDays(when.date, -365) : "", ended = (war) => !war.open && war.over && !war.told && since && rawOf(war)?.endedDate >= since && isHisWar(world, rawOf(war), when.player);
  const first = cards.filter((war) => war.open), over = cards.filter(ended), rest = cards.filter((war) => !war.open && !over.includes(war)), last = world?.whatChanged?.from || "";
  const card = (war) => { const open = turned[war.id] ?? (war.open || (over.includes(war) && Boolean(last) && rawOf(war).endedDate >= last)); return <War key={war.id} {...{ war, world, land, when, names, open, part }} raw={rawOf(war)} above={war.armies.filter(({ who }) => world?.forces?.[who]).map(({ who }) => ({ who, said: seenSaid(seenFromAbove(world, who)) })).filter(({ said }) => said)} onToggle={() => setTurned((was) => ({ ...was, [war.id]: !open }))} onMap={onClose && ((one) => { showOnFlat({ country: one.leads.at(-1) }); onClose(); })} />; };
  return <div className="oh-country">
    {first.map(card)}
    {over.map(card)}
    {own}
    {rest.length > 0 && <h3 className="oh-war-rest">Other wars</h3>}
    {rest.map(card)}
    <p>Wars play out by themselves as time passes. To change one, give an order here, or write an Action: what you write is what happens, and the war goes on from there.</p>
  </div>;
}
const NOTHING = Object.freeze({});
