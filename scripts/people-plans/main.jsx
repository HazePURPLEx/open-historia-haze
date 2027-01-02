/*! Open Historia — a trial page: people with plans of their own © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game's own rules (src/runtime/schemes) and its own page (GameUI/people/PlansPage.jsx), with a small clock in place of the rest of the game.
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import NativeEventCards from "../../src/Game/GameUI/nativeEvents/NativeEventCards.jsx";
import { PlansPage } from "../../src/Game/GameUI/people/PlansPage.jsx";
import "../../src/Game/GameUI/window/window.css";
import "../../src/Game/GameUI/people/people.css";
import { fortuneOf } from "../../src/runtime/character.js";
import { normalizeCircle } from "../../src/runtime/circle.js";
import { addGameDays, formatGameDateReadable } from "../../src/runtime/gameDates.js";
import { chooseScheme, landSchemes, schemeCardsShown } from "../../src/runtime/schemes/deal.js";
import { feelOf, schemesOf, traitsSaid } from "../../src/runtime/schemes/minds.js";
import { thinks } from "../../src/runtime/space/age/crew.js";
import { hisCrew } from "../../src/runtime/space/age/crewed.js";
import { START, YOU, startLife } from "./start.js";
import "./trial.css";

const begin = (kind) => { const seed = String(Math.floor(Math.random() * 1e9)); return { kind, seed, date: START, world: startLife(kind, seed) }; };
const SAYS = { close: "Close to you", warm: "Likes you", neutral: "Neither here nor there", cold: "Cool towards you", hostile: "Can't stand you" };

function Trial() {
  const [life, setLife] = useState(null), [problem, setProblem] = useState("");
  if (!life) return <main className="trial oh-win"><header><h1>People with plans of their own</h1><p>Your friends want things. So do people who can&apos;t stand you, and two families who are about to move in round the corner. Pick a life, let the weeks pass, and answer what comes.</p></header>
    <div className="trial-pick"><button type="button" onClick={() => setLife(begin("plain"))}><b>An ordinary life</b><span>£6,000, four friends, and one old landlord who hates you.</span></button><button type="button" onClick={() => setLife(begin("ship"))}><b>The same life, with a ship</b><span>£400,000 and a ship of your own, with room for friends aboard.</span></button></div></main>;
  const { world, date } = life, state = schemesOf(world), waits = state.open.length, people = normalizeCircle(world.circle).people, crew = hisCrew(world), theirs = new Set(state.families.flatMap((one) => one.members.map((each) => each.card)));
  const write = async (change) => { const done = change(world); setProblem(done.problem || ""); if (done.problem) return false; setLife({ ...life, world: done.world }); return true; };
  // (Time stops as soon as something needs an answer, as the game's own clock does.)
  const pass = (weeks) => { let now = world, day = date; for (let n = 0; n < weeks; n += 1) { const to = addGameDays(day, 7); now = landSchemes(now, { player: YOU, from: day, to, seed: life.seed }); day = to; if (schemesOf(now).open.length) break; } setProblem(""); setLife({ ...life, world: now, date: day }); window.scrollTo({ top: 0 }); };
  const cards = <NativeEventCards cards={schemeCardsShown(world, { player: YOU, date })} onChoose={({ occurrenceId, optionId }) => write((now) => chooseScheme(now, { id: occurrenceId, option: optionId }, { player: YOU, date }))} />;
  return <main className="trial oh-win">
    <div className="trial-bar"><div><b>{formatGameDateReadable(date)}</b><span>{`£${Math.round(fortuneOf(world, YOU)).toLocaleString("en-GB")}`}</span></div><div><button type="button" onClick={() => pass(1)}>Next week</button><button type="button" data-strong="" onClick={() => pass(26)}>Until something happens</button></div></div>
    {waits > 0 && <p className="trial-note">{waits === 1 ? "Somebody is waiting for your answer. You can also let time pass without one." : `${waits} things wait for your answer. You can also let time pass without one.`}</p>}
    {problem && <p role="alert" className="trial-note">{problem}</p>}
    <div className="trial-two"><PlansPage world={world} date={date} player={YOU} write={write} onOpen={() => {}} cards={cards} />
      <aside><article className="ohc-card"><small>Your people</small>{people.filter((one) => !theirs.has(one.id)).map((one) => <div className="trial-one" key={one.id}><b>{one.name}</b><span>{one.title}</span><span>{traitsSaid(world, one.name).join(", ")}</span><em>{`${SAYS[one.standing] || ""}, ${feelOf(world, one.id, date)}`}</em>{one.owes && <em>{`Owes you: ${one.owes}`}</em>}</div>)}</article>
        {crew.length > 0 && <article className="ohc-card"><small>Aboard your ship</small>{crew.map((one) => <div className="trial-one" key={one.id}><b>{one.name}</b><span>{`${one.job[0].toUpperCase()}${one.job.slice(1)}, skill ${Math.round(one.skill)}`}</span><em>{`${thinks(one)}, ${Math.round(one.loyal)}`}</em></div>)}</article>}
        <button type="button" className="oh-win-quiet" onClick={() => setLife(null)}>Start another life</button></aside></div>
  </main>;
}
createRoot(document.getElementById("root")).render(<Trial />);
