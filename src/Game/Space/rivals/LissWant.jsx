/*! Open Historia — what the Liss want of him, and his seat at their table © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What he answers to runtime/space/owners/wants.js: among the things for him to decide (Choices.jsx) and on the page of the Liss (others/PeopleCard.jsx), where it also says how the seven would vote and what
// came of it so far. Each press has its Undo.
import React from "react";
import { peopleNamed } from "../../../runtime/space/age/peoples.js";
import { ruleNumber } from "../../../runtime/rules/numbers.js";
import { lissBeside } from "../../../runtime/space/owners/seat.js";
import { askSaid, askWhy, tableOn, wishOpen, withWishAnswer } from "../../../runtime/space/owners/wants.js";
import { daySaid } from "../spaceView.js";
import { Answer } from "./RivalCard.jsx";

const points = (world, id) => ruleNumber(world, id), voted = ({ yes, stand, of }) => `Today ${yes} of ${of} Tidemothers would vote to give you a seat at their Long Table, and ${stand} stand by you`;
export function LissAsk({ world, player, when, said }) {
  const one = wishOpen(world), now = tableOn(world, when.date); if (!one || !now) return null;
  const say = (answer) => void said.write((was) => withWishAnswer(was, player, one.id, answer, when)), young = one.what === "young";
  return <>
    <h3>{askSaid(world, one, when.date)}</h3>
    <p>{askWhy(one)}.</p>
    <Answer off={said.busy} onClick={() => say("yes")} says="Say yes" more={young ? `Your trade with them or your help for them ends today. The Liss think ${points(world, "w-yes")} points better of you` : `You still pay them yourself. Then the Liss give you ${points(world, "w-peace")} of every 100 back, and think ${points(world, "w-yes")} points better of you`} />
    <Answer off={said.busy} onClick={() => say("no")} says="Say no" more={`They think ${points(world, "w-no")} points worse of you`} />
    <p className="oh-space-under">{`${voted(now)}. It takes ${now.takes}. No answer by ${daySaid(one.due)} counts as a no.`}</p>
  </>;
}
/** On their page: what they ask, what he has promised, and how he stands at their table. Nothing before they have asked for the first time. */
export function LissTable({ world, player, when, said }) {
  const now = tableOn(world, when.date); if (!now) return null; const { word } = now;
  return <article>
    <small>Their Long Table</small>
    {now.shut ? <p>{`They have shut their door until ${daySaid(now.shut)}. Until then they don't trade with you and sign no treaty.`}</p> : now.seat ? <p>{`You have had a seat since ${daySaid(now.seat)}. ${lissBeside(world, when.date)} of their warships stand beside yours when somebody comes for you.`}</p> : <p>{`${voted(now)}. It takes ${now.takes}.`}</p>}
    {word && <p>{word.what === "young" ? `You gave your word to leave the ${peopleNamed(word.about)?.name} alone until ${daySaid(word.till)}.` : "You gave your word to pay, and not to fight."}</p>}
    <LissAsk {...{ world, player, when, said }} />
  </article>;
}
