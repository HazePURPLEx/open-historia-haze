/*! Open Historia — the House, drawn: his women in a parliament, and what they vote © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A country at a time (runtime/theHouse.js; docs/integration/the-architect/plan.md, 6b and 6c). The seats by party in a half circle, his women and
// their friends marked in it; what is voted on, which way each party goes, and how it stands today. Where nobody votes: the three rings.
import React, { useMemo, useState } from "react";
import { askAdvisor } from "../../../runtime/quickCommands.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { ASKS, CIRCLE_HIS, RINGS, RING_SAID, WAYS, countOf, holdOf, kindOf, mayFall, membersOf, nextOf, normalizeHouse, openHouseVotes, hisCountries, seatsNow, sizeOf, withAsk, withHouseVote, withPresident, withSeat, withSize, withWay, withoutHouseVote } from "../../../runtime/theHouse.js";
import { HIS, WORLD, classOf, womanOf, womenOf } from "../../../runtime/theWeb.js";
import { placeSaid } from "../../../runtime/webShape.js";
import { COMMISSION, EUROPE, PARLIAMENT, TABLE, inEurope, isEurope } from "../../../runtime/theUnion.js";
import { BringToEurope, TableSays, TheTable, UNION_SAID } from "./TheUnion.jsx";

const ASK_SAID = { for: "For", against: "Against", away: "Stay away" }, WAY_SAID = { for: "For", against: "Against", half: "Split" }, KIND_SAID = { ...UNION_SAID, law: "A law", government: "The government's fall", other: "Something else" };
const day = (date) => formatGameDateReadable(date, "D MMM YYYY");
const Pick = ({ of, said, value, disabled, onPick, label }) => <span className="oh-web-chips" role="group" aria-label={label}>{of.map((key) => <button type="button" key={key} className="oh-web-chip" aria-pressed={value === key} disabled={disabled} onClick={() => onPick(key)}>{said[key]}</button>)}</span>;
// (A party whose record has no colour: one of these, by its place among them.)
const PLAIN = ["#5fa8d3", "#e07a5f", "#81b29a", "#f2cc8f", "#c9d1d6", "#b5835a"];
const coloured = (houses) => houses.map((one) => ({ ...one, parties: one.parties.map((party, at) => ({ ...party, colour: party.colour || (party.id === "others" ? "#7d868d" : PLAIN[at % PLAIN.length]) })) }));
const countryOf = (her) => her.place.country || her.place.province.split("|")[0];

// Where she sits, or how near the top she stands: his to say. Shown for a woman of his whom he has classed as Politics.
export const mayTakeSeat = (world, her) => her.step >= HIS && classOf(world, her.class)?.helps === "politics";
export function SeatOf({ her, web }) {
  const { world, date, player, busy, locked, write } = web, country = countryOf(her), off = busy || locked;
  // (In a member of the Union she may sit in Brussels or Strasbourg just as well: theUnion.js.)
  const houses = useMemo(() => (country ? [...seatsNow(world, country, { date }), ...(inEurope(world, country) ? [...seatsNow(world, EUROPE, { date }), ...(her.level >= WORLD ? [{ house: COMMISSION, parties: [] }] : [])] : [])] : []), [world, country, date, her.level]), mine = country ? [...membersOf(world, country, { date }), ...membersOf(world, EUROPE, { date })].find((one) => one.her.id === her.id) : null;
  if (!country) return <p>Say where she is first.</p>;
  if (kindOf(world, country) === "circle") return <Pick label="How near the top" of={Object.keys(RINGS)} said={RING_SAID} value={mine?.ring} disabled={off} onPick={(ring) => write((now) => withSeat(now, her.id, { ring: mine?.ring === ring ? "" : ring }, { date, player }))} />;
  const set = (more) => write((now) => withSeat(now, her.id, more, { date, player })), at = houses.find((one) => one.house === mine?.house);
  return <span className="oh-house-seat">
    <select aria-label="Where she sits" disabled={off} value={mine?.house || ""} onChange={(event) => set({ house: event.target.value, party: mine?.party })}><option value="">No seat</option>{houses.map((one) => <option key={one.house} value={one.house} data-no-translate={one.house === PARLIAMENT || one.house === COMMISSION ? undefined : ""}>{one.house}</option>)}</select>
    {at?.parties.length > 0 && <select aria-label="Her party" disabled={off} value={mine.party} onChange={(event) => set({ house: mine.house, party: event.target.value })}>{at.parties.map((one) => <option key={one.id} value={one.id} data-no-translate>{one.name}</option>)}</select>}
  </span>;
}

// --- The half circle -------------------------------------------------------------------------------------------------------------------------------
// Every seat as a dot: rows from the inside out, each with as many as its length has room for, and the parties from left to right across all of them.
const dotsFor = (of) => {
  const rows = Math.max(3, Math.round(Math.sqrt(of) / 2.3)), radius = (row) => 0.42 + (0.58 * row) / (rows - 1), all = Array.from({ length: rows }, (_, row) => radius(row)), sum = all.reduce((a, b) => a + b, 0);
  let left = of;
  const dots = all.flatMap((r, row) => { const n = row === rows - 1 ? left : Math.min(left, Math.round((of * r) / sum)); left -= n; return Array.from({ length: n }, (_, at) => ({ r, turn: n > 1 ? at / (n - 1) : 0.5 })); });
  return { dots: dots.sort((a, b) => a.turn - b.turn || a.r - b.r), size: Math.min(2.6, 38 / rows / 2) };
};
function HalfCircle({ stands, mine }) {
  const { dots, size } = useMemo(() => dotsFor(stands.of), [stands.of]);
  const seats = stands.parties.flatMap((party) => { let his = Math.min(party.n, mine.filter((one) => one.party === party.id).reduce((sum, one) => sum + one.votes, 0)); return Array.from({ length: party.n }, () => ({ colour: party.colour, his: his-- > 0 })); });
  return <svg className="oh-house-half" viewBox="-104 -104 208 110" role="img" aria-label={stands.house}>{dots.map((dot, at) => { const one = seats[at], turn = Math.PI * (1 - dot.turn); return <circle key={at} cx={(Math.cos(turn) * dot.r * 100).toFixed(1)} cy={(-Math.sin(turn) * dot.r * 100).toFixed(1)} r={size} fill={one?.colour || "none"} data-his={one?.his ? "" : undefined} />; })}</svg>;
}
function Rings({ members }) {
  return <div className="oh-house-rings">{[["", "Heard from outside"], ...Object.entries(RING_SAID).reverse()].reverse().map(([ring, said]) => { const here = members.filter((one) => one.ring === ring); return ring || here.length ? <div key={ring || "heard"}><b>{said}</b><span>{here.length ? here.map((one) => <em key={one.her.id}><span data-no-translate>{one.her.name}</span> <i data-no-translate>{one.voices}</i></em>) : "Nobody of yours"}</span></div> : null; })}</div>;
}

// --- One vote ----------------------------------------------------------------------------------------------------------------------------------------
const Bar = ({ one }) => <div className="oh-house-bar" role="img" aria-label={`${one.for} : ${one.against}`} style={one.house === TABLE ? { "--need": `${(100 * one.need) / one.of}%` } : undefined}><i style={{ flexGrow: one.for }} data-for="" /><i style={{ flexGrow: one.away }} /><i style={{ flexGrow: one.against }} data-against="" /></div>;
function Vote({ vote, web }) {
  const { world, date, player, busy, locked, write } = web, off = busy || locked, count = countOf(world, vote, { date }), members = membersOf(world, vote.country, { date }), houses = coloured(seatsNow(world, vote.country, { date })), by = womanOf(world, vote.by), change = (made) => write((now) => ({ world: made(now) })), lands = isEurope(vote.country) ? hisCountries(world, { date, player }) : [], asked = [...members.filter((one) => one.house !== COMMISSION).map((one) => [one.her.id, one.her.name]), ...lands.map((one) => [one, one])];
  const parties = houses.flatMap((one) => one.parties).filter((one, at, all) => all.findIndex((each) => each.id === one.id) === at), [each, setEach] = useState(false);
  return <article className="oh-house-vote" data-passes={count.passes ? "" : undefined}>
    <header><h4 data-no-translate>{vote.title}</h4><p><b>{KIND_SAID[vote.kind]}</b>{" · "}<span data-no-translate>{day(vote.date)}</span>{(by || lands.includes(vote.by)) && <> · <span>brought by</span> <span data-no-translate>{by?.name || vote.by}</span></>}{vote.next && vote.kind === "government" && <> · <span>next comes</span> <span data-no-translate>{vote.next}</span></>}</p></header>
    {vote.text && <p data-no-translate>{vote.text}</p>}
    <div className="oh-house-ask"><b>{count.houses ? "They vote" : "They speak"}</b><Pick label={count.houses ? "They vote" : "They speak"} of={ASKS} said={ASK_SAID} value={Object.keys(vote.asks).length ? "" : vote.ask} disabled={off} onPick={(ask) => change((now) => withAsk(now, vote.id, ask))} />{asked.length > 1 && <button type="button" className="oh-win-quiet" aria-expanded={each} onClick={() => setEach(!each)}>One by one</button>}</div>
    {each && <div className="oh-house-each">{asked.map(([id, name]) => <div key={id}><span data-no-translate>{name}</span><Pick label={name} of={ASKS} said={ASK_SAID} value={vote.asks[id] || vote.ask} disabled={off} onPick={(ask) => change((now) => withAsk(now, vote.id, ask, id))} /></div>)}</div>}
    {count.houses?.map((one) => <div className="oh-house-count" key={one.house}>
      {count.houses.length > 1 && <b data-no-translate={isEurope(vote.country) ? undefined : ""}>{one.house}</b>}<Bar one={one} />
      <p><b data-no-translate>{one.for}</b> <span>for</span>{" · "}<b data-no-translate>{one.against}</b> <span>against</span>{one.away > 0 && <>{" · "}<b data-no-translate>{one.away}</b> <span>away</span></>}{!one.passes && (one.house !== TABLE || (!one.everybody && one.need > one.for)) && <>{" · "}<b data-no-translate>{one.house === TABLE ? Math.max(1, one.need - one.for) : Math.floor((one.against - one.for) / 2) + 1}</b> <span>more to win over</span></>}</p>
      <p className="oh-house-without">{one.house === TABLE ? <span>Without your countries:</span> : <span>Without your women:</span>} <span data-no-translate>{`${one.without.for} : ${one.without.against}`}</span></p>
    </div>)}
    {isEurope(vote.country) && <TableSays vote={vote} count={count} web={web} />}
    {!count.houses && <div className="oh-house-count"><div className="oh-house-bar"><i style={{ flexGrow: Math.min(count.voices, count.need) }} data-for="" /><i style={{ flexGrow: Math.max(0, count.need - count.voices) }} /></div><p><b data-no-translate>{count.voices}</b> <span>voices, and it takes</span> <b data-no-translate>{count.need}</b></p>{!vote.province && <Pick label="How big a thing it is" of={["small", "big"]} said={{ small: "A small thing", big: "A big one" }} value={sizeOf(vote)} disabled={off} onPick={(size) => change((now) => withSize(now, vote.id, size))} />}</div>}
    {count.again && <div className="oh-house-ask"><b>The president</b><Pick label="The president" of={["signs", "refuses"]} said={{ signs: "Signs it", refuses: "Refuses it" }} value={count.refused ? "refuses" : "signs"} disabled={off} onPick={(what) => change((now) => withPresident(now, vote.id, what))} /></div>}
    {count.refused && !count.over && <p>{"Refused, it takes two thirds of each:"} <span data-no-translate>{Object.values(count.again).join(", ")}</span></p>}
    {parties.length > 0 && <details open={!count.said || undefined}><summary>Which way each party goes</summary>
      {!count.said && <p>{"Until somebody says, a party counts as split down the middle."} <button type="button" className="oh-win-quiet" onClick={() => askAdvisor(`Which way will each party go on "${vote.title}"?`)}>Ask your Advisor</button></p>}
      <div className="oh-house-ways">{parties.map((one) => <div key={one.id}><span><i style={{ background: one.colour }} /><span data-no-translate>{one.name}</span></span><Pick label={one.name} of={WAYS} said={WAY_SAID} value={vote.way[one.id]} disabled={off} onPick={(way) => change((now) => withWay(now, vote.id, one.id, way))} /></div>)}</div></details>}
    <p className="oh-house-so"><b>{count.passes ? "As it stands, it passes." : "As it stands, it fails."}</b>{!locked && <button type="button" className="oh-win-quiet" disabled={busy} onClick={() => change((now) => withoutHouseVote(now, vote.id))}>Take it back</button>}</p>
  </article>;
}
function Bring({ country, members, web }) {
  const { world, date, player, busy, write } = web, politics = members.filter((one) => one.house || one.ring), kinds = ["law", "government", "other"].filter((kind) => kind !== "government" || mayFall(world, country)), nexts = nextOf(world, player, country), provinces = [...new Set(politics.map((one) => one.her.place.province).filter(Boolean))];
  const [kind, setKind] = useState("law"), [title, setTitle] = useState(""), [text, setText] = useState(""), [by, setBy] = useState(""), [next, setNext] = useState(""), [province, setProvince] = useState("");
  const bring = async (event) => { event.preventDefault(); if (await write((now, when) => withHouseVote(now, { country, kind, title: kind === "government" ? "" : title, text, by: by || politics[0]?.her.id, next: next || nexts[0], province }, { ...when, round: web.round }))) { setTitle(""); setText(""); } };
  return <form className="oh-house-bring" onSubmit={bring}>
    <h4>{kindOf(world, country) === "circle" ? "Put something to them" : "Bring something to a vote"}</h4>
    <Pick label="What" of={kinds} said={KIND_SAID} value={kind} disabled={busy} onPick={setKind} />
    {kind !== "government" && <label>{kind === "law" ? "What the law is called" : "What it is"}<input value={title} maxLength={120} onChange={(event) => setTitle(event.target.value)} /></label>}
    {kind === "law" && <label>What it says<textarea rows={2} value={text} maxLength={1500} onChange={(event) => setText(event.target.value)} /></label>}
    {kind === "government" && <label>Who comes next<select value={next || nexts[0]} onChange={(event) => setNext(event.target.value)}>{nexts.map((name) => <option key={name} value={name} data-no-translate>{name}</option>)}</select></label>}
    <label>Who brings it<select value={by || politics[0].her.id} onChange={(event) => setBy(event.target.value)}>{politics.map((one) => <option key={one.her.id} value={one.her.id} data-no-translate>{one.her.name}</option>)}</select></label>
    {kindOf(world, country) === "circle" && provinces.length > 0 && <label>For where<select value={province} onChange={(event) => setProvince(event.target.value)}><option value="">The whole country</option>{provinces.map((one) => <option key={one} value={one} data-no-translate>{placeSaid({ country, province: one, area: "", town: "" })}</option>)}</select></label>}
    <button type="submit" disabled={busy || (kind !== "government" && !title.trim())}>Bring it</button>
  </form>;
}

export function TheHouse({ web, lands, country, onLand, onPick }) {
  const { world, date, player, locked } = web, circle = kindOf(world, country) === "circle", houses = useMemo(() => coloured(seatsNow(world, country, { date })), [world, country, date]), members = membersOf(world, country, { date }), hold = holdOf(world, country, { date, player });
  const open = openHouseVotes(world, country), past = normalizeHouse(world?.house).votes.filter((vote) => vote.country === country && vote.result).reverse().slice(0, 12), without = womenOf(world).filter((her) => (isEurope(country) ? inEurope(world, countryOf(her)) && !normalizeHouse(world?.house).members.some((one) => one.id === her.id) : countryOf(her) === country) && mayTakeSeat(world, her) && !members.some((one) => one.her.id === her.id)), sits = members.some((one) => one.house || one.ring), theirs = isEurope(country) ? hisCountries(world, { date, player }) : [];
  const hers = <div className="oh-house-mine">{members.map((one) => <div key={one.her.id}><button type="button" className="oh-win-quiet" onClick={() => onPick(one.her.id)}><span data-no-translate>{one.her.name}</span></button>{one.house || one.ring ? <SeatOf her={one.her} web={web} /> : <span>Heard, though it isn't her work</span>}<span>{one.friends > 0 && <><span>brings</span> <b data-no-translate>{one.friends}</b></>}</span></div>)}</div>;
  return <div className="oh-house">
    <div className="oh-web-chips" role="group" aria-label="Country">{lands.map((one) => <button type="button" key={one} className="oh-web-chip" aria-pressed={one === country} onClick={() => onLand(one)}><span data-no-translate>{one}</span></button>)}</div>
    {isEurope(country) && <p>{"Two things have to say yes to anything here: the Parliament, and the countries' table."}</p>}
    {!circle && <div className="oh-house-halves">{houses.map((one) => { const mine = members.filter((each) => each.house === one.house), votes = mine.reduce((sum, each) => sum + each.votes, 0); return <figure key={one.house}>
      <HalfCircle stands={one} mine={mine} />
      <figcaption><b data-no-translate>{one.house}</b><span><b data-no-translate>{votes}</b> <span>yours, of</span> <span data-no-translate>{one.of}</span></span></figcaption>
      <ul>{one.parties.map((party) => <li key={party.id}><i style={{ background: party.colour }} /><span data-no-translate>{party.name}</span> <b data-no-translate>{party.n}</b></li>)}</ul>
      {hold.houses.includes(one.house) && <p className="oh-house-his">It's yours: nothing passes here unless you say.</p>}
    </figure>; })}</div>}
    {isEurope(country) && <TheTable web={web} his={theirs} held={hold.table} />}
    {circle && <><p>{"Nobody votes on it there. What counts is who is listened to."}</p><Rings members={members} /><p><b data-no-translate>{hold.voices}</b> <span>voices in all.</span> {hold.his ? <b>The circle is yours.</b> : <><span>It's yours at</span> <span data-no-translate>{CIRCLE_HIS}</span></>}</p></>}
    {open.map((vote) => <Vote key={vote.id} vote={vote} web={web} />)}
    {!locked && isEurope(country) && <BringToEurope web={web} />}
    {!locked && sits && !isEurope(country) && <Bring key={country} country={country} members={members} web={web} />}
    {hold.his && <p className="oh-house-his">{isEurope(country) ? "Europe is yours: Politics is open to you in every country." : "Politics is open to you all over the country."}</p>}
    {members.length <= 8 && <h4>{circle ? "Yours in it" : "Yours in the House"}</h4>}
    {members.length === 0 ? <><p>{circle ? "Nobody of yours is listened to there yet." : "Nobody of yours has a seat there yet."}</p>{without.length === 0 && <p>{"A woman of yours in politics votes as you ask, and brings friends. Say here that one of them is, and where, and she can have a seat."}</p>}</> : members.length <= 8 ? hers : <details className="oh-house-many"><summary>{circle ? "Yours in it" : "Yours in the House"} <span data-no-translate>{members.length}</span></summary>{hers}</details>}
    {without.length > 0 && <><h4>{circle ? "Yours in politics, and not said how near the top" : "Yours in politics, and no seat said"}</h4><div className="oh-house-mine">{without.map((her) => <div key={her.id}><button type="button" className="oh-win-quiet" onClick={() => onPick(her.id)}><span data-no-translate>{her.name}</span></button><SeatOf her={her} web={web} /></div>)}</div></>}
    {past.length > 0 && <><h4>What it came to</h4><ul className="oh-house-past">{past.map((vote) => <li key={vote.id} data-passed={vote.result.passed ? "" : undefined}><span data-no-translate>{day(vote.result.date)}</span> <b data-no-translate>{vote.title}</b> <span>{vote.result.passed ? "passed" : "failed"}</span> <span data-no-translate>{vote.result.houses ? vote.result.houses.map((one) => `${one.for} : ${one.against}`).join(", ") : vote.result.voices}</span></li>)}</ul></>}
  </div>;
}
// (The Union's too, for one who may sit there or who has a member of it in his hand.)
export const houseLands = (world, player = "") => [...new Set([...womenOf(world).filter((her) => mayTakeSeat(world, her)).map(countryOf).filter(Boolean), ...normalizeHouse(world?.house).votes.map((vote) => vote.country), ...(womenOf(world).some((her) => mayTakeSeat(world, her) && inEurope(world, countryOf(her))) || hisCountries(world, { player }).length ? [EUROPE] : [])])];
