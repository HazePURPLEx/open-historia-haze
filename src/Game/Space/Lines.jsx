/*! Open Historia — what a place makes, of what it needs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The four small bars of the map in words, for any card: a colony's id, a place, a star ("sun" is ours) or a region's number goes in as `at`, as for barsAt
// (lines.js). Nothing is drawn where nothing of his is. A line added to LINES has its row here by itself.
import React from "react";
import { coverAt, flowsAt, fromEarth, lineStage, routesOf, starAt, storeAt } from "../../runtime/space/age/economy.js";
import { starSaid } from "../../runtime/space/age/pirates.js";
import { barsAt, goodAt, LINES } from "../../runtime/space/age/lines.js";
import { starNamed } from "../../runtime/space/age/stars.js";

const loads = (many) => Math.round(many).toLocaleString("en-GB");
// Both to the tenth where either is small, so that "1 of 1" is never short of something.
const ofNeed = (made, need) => (Math.min(made || need, need) < 10 && Math.max(made, need) < 100 ? [made, need].map((many) => many.toLocaleString("en-GB", { maximumFractionDigits: 1 })) : [loads(made), loads(need)]).join(" of ");
// `place`: where the store is that the place lives on.
export function Lines({ world, date, at, place = at }) {
  const rows = barsAt(world, at, date); if (!rows) return null;
  const star = place === "sun" || starNamed(place) ? place : starAt(place), store = storeAt(world, star, date), lineOf = (key) => LINES.find((one) => one.key === key), goodOf = (key) => { const line = lineOf(key); return goodAt(line, lineStage(world, line, date)); };
  // (What a route brings is used up as it comes, and never lies in store.)
  const comes = new Map(routesOf(world).filter(({ to, on }) => to === star && on <= date).map(({ line, from }) => [line, from])), lacks = rows.filter(({ key, made, need }) => made < need && !lineOf(key).stays), covered = (key) => coverAt(world, star, key, date) >= 1, brought = lacks.filter(({ key, made, need }) => comes.has(key) && covered(key) && store[key] < need - made);
  // (Round the Sun his worlds share what they make, and the Earth sells the rest for as long as it has enough.)
  const buys = star === "sun" ? fromEarth(world, date) : {}, sent = lacks.filter(({ key }) => buys[key] && covered(key)), round = at === star ? {} : flowsAt(world, star, date) || {}, spared = lacks.filter((one) => !sent.includes(one) && !brought.includes(one) && covered(one.key) && round[one.key]?.made >= round[one.key]?.need),
    met = new Set([...brought, ...sent, ...spared]), short = lacks.filter((one) => !met.has(one) && (!covered(one.key) || store[one.key] < one.need - one.made)), stored = lacks.filter((one) => !met.has(one)), names = (all) => all.map(({ key }) => goodOf(key).toLowerCase()).join(", ");
  return <article className="oh-lines">
    <small>What it makes, of what it needs in a month</small>
    {rows.map(({ key, name, made, need }) => <div key={key} data-short={made < need ? "" : undefined}><b>{name}</b><span>{goodOf(key)}</span><em>{ofNeed(made, need)}</em><i><i style={{ width: `${need ? Math.min(100, (made / need) * 100) : 100}%` }} /></i></div>)}
    {sent.length > 0 && <p>{sent.length === lacks.length ? "The Earth sends what is missing, and you pay for it." : `The Earth sends ${names(sent)}, and you pay for it.`}</p>}
    {spared.length > 0 && <p>{`Your other worlds send ${names(spared)}.`}</p>}
    {short.length > 0 ? <p data-no="">{`There isn't enough: ${names(short)}.${short.some(({ key }) => key === "people") ? " Without food, people leave." : ""}`}</p>
      : stored.length > 0 && <p>{`The store covers the rest: ${stored.map(({ key }) => `${loads(store[key])} ${goodOf(key).toLowerCase()}`).join(", ")}.`}</p>}
    {star !== "sun" && brought.map(({ key }) => <p key={key}>{`${goodOf(key)} comes from ${starSaid(comes.get(key))} every month.`}</p>)}
  </article>;
}
