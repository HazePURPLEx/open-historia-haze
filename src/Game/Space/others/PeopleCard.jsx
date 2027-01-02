/*! Open Historia — a people he has met among the stars, and what he can do with them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Space's page "Peoples", there from the day he first meets one. What they think of him with every reason, a trade, a present, a treaty and what they have told him: all of it is
// runtime/space/age/liss.js, and each press has its Undo. The talk (LissTalk.jsx) is switched off with TOLD.liss, dials.js.
import React, { useState } from "react";
import { highNow } from "../../../runtime/space/age/highOnes.js";
import { councilOn } from "../../../runtime/space/age/councilLiss.js";
import { TOLD } from "../../../runtime/space/age/dials.js";
import { homeOf, homeWorldOf } from "../../../runtime/space/age/homes.js";
import { cheapestTrade, goodsOfTrade, LISS, lissOn, lissPresent, lissRule, lissTold, regionsSaid, tradeOf, treatyTakes, withLissPresent, withLissTrade, withLissTreaty, withoutLissTreaty } from "../../../runtime/space/age/liss.js";
import { isRuled } from "../../../runtime/space/age/governments.js";
import { hasMet, othersOf, POWERS } from "../../../runtime/space/age/others.js";
import { starNamed } from "../../../runtime/space/age/stars.js";
import { HURN } from "../../../runtime/space/age/throneHurn.js";
import { youngMet } from "../../../runtime/space/age/young.js";
import { placeName } from "../../../runtime/space/places.js";
import { YoungRow } from "../life/LifePage.jsx";
import { creditSaid, daySaid } from "../spaceView.js";
import { Council } from "./Council.jsx";
import { GovernmentCard } from "./GovernmentCard.jsx";
import { HurnCard } from "./HurnCard.jsx";
import { LissTalk } from "./LissTalk.jsx";
import { FaceToFace } from "../races/FaceToFace.jsx";
import { moodWord, pointsSaid, WHY } from "./peopleSaid.js";
import { Aim } from "./Aim.jsx";
import { PowerLife } from "./PowerLife.jsx";
import { LissTable } from "../rivals/LissWant.jsx";
import "../factions.css";
import "./others.css";

const many = (value) => Math.round(value).toLocaleString("en-GB"), starSaid = (star) => (star === "sun" ? "the Sun" : starNamed(star)?.name || "");

function Trade({ world, player, when, said, now }) {
  const rule = (id) => lissRule(world, id);
  const { date } = when, goods = goodsOfTrade(world, date), [first] = useState(() => cheapestTrade(world, date)), [want, setWant] = useState(first.want), [give, setGive] = useState(first.give), trade = tradeOf(world, want, give, date), name = (key) => goods.find((one) => one.key === key).name.toLowerCase();
  // (What they bring and what he gives are never the same: picking the one moves the other on.)
  const pick = (set, other, setOther, was) => (event) => { const key = event.target.value; if (key === other) setOther(was); set(key); };
  return <article>
    <small>Trade</small>
    <label className="oh-space-line"><span>They bring you</span><select value={want} disabled={said.busy} onChange={pick(setWant, give, setGive, want)}>{goods.map((one) => <option key={one.key} value={one.key}>{one.name}</option>)}</select></label>
    <label className="oh-space-line"><span>You give them</span><select value={give} disabled={said.busy} onChange={pick(setGive, want, setWant, give)}>{goods.map((one) => <option key={one.key} value={one.key}>{one.name}</option>)}</select></label>
    <p>{`${many(trade.gets)} loads of ${name(want)}, brought to ${starSaid(trade.to)}, ${trade.gives ? `for ${many(trade.gives)} loads of ${name(give)}` : "for nothing"}.`} {!trade.gives ? "" : trade.has >= trade.gives ? "Yours come out of what you have in store." : trade.has >= 1 ? `${many(trade.has)} of yours come out of what you have in store, and the rest from the Earth for ${creditSaid(trade.price)}.` : `Yours come from the Earth, for ${creditSaid(trade.price)}.`}</p>
    <button type="button" className="oh-space-go" disabled={said.busy || Boolean(now.tradeFrom)} onClick={() => void said.write((was) => withLissTrade(was, player, { want, give }, when))}>Trade</button>
    <p className="oh-space-under">{now.shut ? `They have shut their door until ${daySaid(now.shut)}.` : now.tradeFrom ? `They come again from ${daySaid(now.tradeFrom)}.` : `They think better of you for ${rule("trade-years")} years: ${rule("trade-mood")} points. They come every ${rule(now.treaty ? "trade-treaty" : "trade")} months.`}</p>
  </article>;
}

function Treaty({ world, when, said, now }) {
  const { date } = when, takes = treatyTakes(world, date), council = councilOn(world, date), rule = (id) => lissRule(world, id), [ending, setEnding] = useState(false);
  if (now.treaty) return <article>
    <small>Your treaty</small>
    <p>Signed on <b data-no-translate="">{daySaid(now.treaty)}</b>. {`They trade every ${rule("trade-treaty")} months, and it is worth ${rule("treaty-mood")} points for as long as it stands. They never end it themselves.`}</p>
    {ending ? <><p>{`They think ${rule("ended")} points less of you for ${rule("ended-years")} years.`}</p><button type="button" className="oh-space-go" data-quiet="" disabled={said.busy} onClick={() => void said.write((was) => withoutLissTreaty(was, when))}>End it all the same</button><button type="button" className="oh-win-quiet" onClick={() => setEnding(false)}>Keep it</button></> : <button type="button" className="oh-win-quiet" onClick={() => setEnding(true)}>End the treaty</button>}
  </article>;
  return <article>
    <small>A treaty</small>
    <p>{`They would trade every ${rule("trade-treaty")} months instead of every ${rule("trade")}, and think ${rule("treaty-mood")} points better of you for as long as it stands.`}</p>
    <ul className="oh-faction-had">
      <li data-no={takes.regions ? undefined : ""}>{`You hold ${regionsSaid(rule("treaty-regions"))}`}</li>
      <li data-no={takes.votes ? undefined : ""}>{`${council.yes} of the seven Tidemothers would vote for it today. It takes ${council.takes}`}</li>
    </ul>
    <button type="button" className="oh-space-go" disabled={said.busy || !takes.regions || Boolean(now.shut || takes.asked || takes.again)} onClick={() => void said.write((was) => withLissTreaty(was, when))}>Ask them for it</button>
    <p className="oh-space-under">{now.shut ? `They have shut their door until ${daySaid(now.shut)}.` : takes.asked ? `You have asked. They answer on ${daySaid(takes.asked)}.` : takes.again ? `They said no. You can ask again from ${daySaid(takes.again)}.` : `They answer after ${rule("answer")} days, by how each of them stands then.`}</p>
  </article>;
}

// Whoever he has met has a page here; with several of them, he picks one above it.
export function PeopleCard({ at, ...shared }) {
  const { world, when, go } = shared, met = othersOf(world).filter(({ id }) => POWERS[id] && hasMet(world, id, when.date)).map(({ id }) => id), who = met.includes(at.pick) ? at.pick : met[0]; if (!who) return null;
  return <>
    {met.length > 1 && <div className="oh-people-pick">{met.map((id) => <button type="button" key={id} aria-pressed={id === who} onClick={() => go({ page: "peoples", pick: id })}>{POWERS[id].name}</button>)}</div>}
    {who === HURN ? <HurnCard key={who} {...shared} /> : isRuled(who) ? <GovernmentCard key={who} id={who} {...shared} /> : <LissCard key={who} {...shared} />}
  </>;
}

function LissCard({ world, player, when, said, go, onLife }) {
  const { date } = when, now = lissOn(world, date); if (!now) return null;
  const { name, word } = POWERS[LISS], heard = lissTold(world), home = homeOf(LISS), young = youngMet(world, date), first = highNow(world, LISS, "ilvane", date);
  return <>
    <article>
      <FaceToFace id={LISS} now={first} />
      <div className="oh-faction-head"><h3 data-no-translate="">{name}</h3></div>
      <p className="oh-space-says">{word}. Seven women decide for them, and {first.nth ? first.name.replace(/^The /, "the ") : "Ilvane"} speaks. You have known them since <span className="oh-people-day" data-no-translate="">{daySaid(now.met)}</span>.</p>
      <Aim id={LISS} />
      <span className="oh-faction-mood" data-mood={now.mood >= 70 ? "high" : now.mood < 25 ? "low" : undefined}><b>{moodWord(now.mood)}</b><i><u style={{ width: `${now.mood}%` }} /></i><em data-no-translate="">{now.mood}</em></span>
      {homeWorldOf(world, home, date) && <button type="button" className="oh-win-row" onClick={() => go({ place: home, level: 1 })}><span>They live on <span data-no-translate="">{placeName(home)}</span></span><em>Go there</em></button>}
    </article>
    <article>
      <small>What they think of you</small>
      {now.reasons.map((row) => <div className="oh-space-line" key={row.kind}><span>{WHY[row.kind]}{row.till && <em className="oh-people-till">{`until ${daySaid(row.till)}`}</em>}</span><b data-no-translate="">{pointsSaid(row)}</b></div>)}
    </article>
    <LissTable {...{ world, player, when, said }} />
    {TOLD.liss && <LissTalk />}
    <Trade {...{ world, player, when, said, now }} />
    <article>
      <small>A present</small>
      <button type="button" className="oh-space-go" data-quiet="" disabled={said.busy || Boolean(now.giftFrom)} onClick={() => void said.write((was) => withLissPresent(was, player, when))}>Send them a present, {creditSaid(lissPresent(world))}</button>
      <p className="oh-space-under">{now.giftFrom ? `They can have another from ${daySaid(now.giftFrom)}.` : `They think better of you for ${lissRule(world, "gift-years")} years: ${lissRule(world, "gift-mood")} points. You can send one every ${lissRule(world, "gift-every")} months.`}</p>
    </article>
    {/* (In the middle of the three things to press, not under all they have told.) */}
    {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
    <Council {...{ world, player, when, said }} />
    <Treaty {...{ world, when, said, now }} />
    <PowerLife {...{ world, player, when, said, go }} id={LISS} self="the Liss" />
    {heard.length > 0 && <article>
      <small>What they told you</small>
      {heard.map(({ on, says }) => <p className="oh-space-news" key={on}><em data-no-translate="">{daySaid(on)}</em>{`${says.slice(0, 1).toUpperCase()}${says.slice(1)}.`}</p>)}
    </article>}
    {young.length > 0 && <article>
      <small>Peoples you have met</small>
      {young.map((each) => <YoungRow key={each.id} one={each} onOpen={() => onLife(each.id)} />)}
    </article>}
  </>;
}
