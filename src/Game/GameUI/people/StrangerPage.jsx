/*! Open Historia — the page of somebody he hasn't met © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "A page of somebody he hasn't met says only what he could know, and what he doesn't yet as a question mark; it fills in as he meets them"
// (docs/integration/one-look/plan.md). Whoever has a card of theirs already is people/PersonPage.jsx.
import React from "react";
import { shortDay } from "../shortDay.js";
import { withoutSomebody } from "../../../runtime/foundPeople.js";
import { askAdvisor } from "../../../runtime/quickCommands.js";
import { Card, FollowButton, Hero, LeadsTo, Row, WaysIn, lookWords, meetWords } from "./PersonPage.jsx";
import { Belief } from "./Belief.jsx";
import { Nature } from "./Nature.jsx";
import { useRace } from "../raceTag.jsx";

const MOST = 3;
export function StrangerPage({ one, world, date, player, people, onGone }) {
  const race = useRace(null);
  const posts = one.key.startsWith("post:") ? [...(world?.socialFeed || [])].filter((post) => post?.kind !== "player" && post?.author === one.name).slice(-MOST).reverse() : [];
  const rows = [
    ...(one.office?.id ? [{ label: "In power in", text: one.office.country, to: { kind: "office", id: one.office.id, name: one.name, country: one.office.country }, rest: one.office.province }] : one.country ? [{ label: "From", text: one.country, to: { kind: "place", country: one.country }, rest: "" }] : []),
    ...(one.where ? [{ label: "Lives in", text: one.where, to: one.at ? { kind: "place", name: one.where, ...one.at } : null, rest: "" }] : []),
  ];
  return <div className="oh-person-page">
    <Hero one={one} mark={one.mark} race={race} photo foot={<Nature key={one.name} world={world} who={one.name} date={date} player={player} />} line={[one.job, "You haven't met"].filter(Boolean).join(" · ")}>
      <div className="oh-person-press">
        <button type="button" data-strong="" onClick={() => askAdvisor(meetWords(one.name, one.job))}>Meet them</button>
        <button type="button" onClick={() => askAdvisor(lookWords(one.name, one.job))}>Look into them</button>
        {!people.locked && <FollowButton world={world} name={one.name} country={one.country} busy={people.busy} write={people.write} />}
        {one.id && !people.locked && <button type="button" data-danger="" disabled={people.busy} onClick={async () => { if (await people.write((read) => withoutSomebody(read, one.id))) onGone(); }}>Take them out</button>}
      </div>
    </Hero>
    <div className="oh-person-two"><div>
      <Card title="What you know" at={1}>
        <p className="oh-person-want" data-no-translate>{posts.length ? one.job || one.name : one.heard || one.said || one.job || "Only their name"}</p>
        {posts.map((post) => <div className="oh-person-lately" key={post.id} data-no-translate><time>{post.date ? shortDay(post.date) : ""}</time><span>{post.text || post.photo}</span></div>)}
      </Card>
      <WaysIn meet={one.meet} knows={one.knows} />
      </div><div>
      <Card title="What you don't know yet" at={2}>
        <Belief name={one.name} />
        <Row label="What they want">?</Row>
        <Row label="What they'd think of you">?</Row>
        <Row label="What they're really good at">?</Row>
      </Card>
      <LeadsTo rows={rows} />
    </div></div>
  </div>;
}
