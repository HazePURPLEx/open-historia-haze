/*! Open Historia — what a find is worth to him today, on its card and in the news of a skip © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The words and where they lead are runtime/space/age/worthNow.js's. A press goes to the page where he does something with it.
import React from "react";
import { techNamed } from "../../runtime/space/age/techs.js";
import { gainsSaid, worthNow } from "../../runtime/space/age/worthNow.js";
import { foundIn } from "../../runtime/space/age/whatHappened.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { goTo } from "../GameUI/window/trail.js";
import "../GameUI/window/openSpot.js";
import { openSpace, shutSpace } from "./openSpace.js";
import "./worthNow.css";

const shutWindow = () => window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel: "map" } }));
// `shut`: from a window that stands over space, which goes first.
export const follow = ({ space, ...spot }, { shut = false } = {}) => { if (space) { if (shut) shutWindow(); openSpace(space); } else { shutSpace(); goTo(spot); } };
const homeOf = (world) => String(world?.person?.home ?? "").trim();
const withHome = (go, world) => (go.screen === "power" ? { ...go, place: homeOf(world) } : go);

// On the card of a find: what it comes to today and the way there. Before it is his, only that he has nothing yet that it could be at work on.
export function WorthNow({ world, name, date, found, shut = false }) {
  const use = worthNow(world, name, date);
  if (!found) return use.none ? <p className="oh-space-under">{use.says}</p> : null;
  return <>{use.says && <p>{use.says}</p>}{use.go && <button type="button" className="oh-space-go" data-quiet="" onClick={() => follow(withHome(use.go, world), { shut })}>{use.press}</button>}</>;
}

// What was found in some days, for the card after a skip: the furthest up the tree first, `most` of them, and how many more there were.
// (`lines`: the same in words, as they were written then. After years away what happened since may have pushed it out of the list it is read from.)
export function FoundNow({ from, to, most = 3, lines = [] }) {
  // (What he can do something with today comes before what has nothing of his to be at work on yet.)
  const world = useRuntimeState("world", (value) => value), rows = foundIn(world, { from, to }).map((row) => ({ ...row, use: worthNow(world, row.id, to) })).sort((a, b) => Boolean(a.use.none) - Boolean(b.use.none)), more = rows.slice(most);
  const pageOf = (id) => (techNamed(id).side === "earth" ? { screen: "science", tab: "earth", find: id } : { space: { tree: true, craft: id } });
  if (!rows.length) return lines.map((line) => <p key={line} data-no-translate="">{line}</p>);
  return <div className="oh-found-now">
    {rows.slice(0, most).map(({ id, says, use }) => <article key={id}>
      <button type="button" className="oh-win-quiet" onClick={() => follow(pageOf(id))}>{id}</button>
      <p>{says}{use.says && <> <span>{use.says}</span></>}</p>
      {use.go && <button type="button" className="oh-win-quiet oh-found-go" onClick={() => follow(withHome(use.go, world))}><span>{use.press}</span><span aria-hidden="true"> ›</span></button>}
    </article>)}
    {more.length > 0 && <p className="oh-found-more"><span>And</span> {more.map(({ id }) => <button type="button" className="oh-win-quiet" key={id} onClick={() => follow(pageOf(id))}>{id}</button>)}</p>}
  </div>;
}

// On a page that some finds move: what all he has found comes to there. Nothing where he has found none of it.
export function FromResearch({ of }) {
  const lines = JSON.parse(useRuntimeState("world", (world) => JSON.stringify(gainsSaid(world, of))) || "[]");
  return lines.length ? <p className="oh-from-research"><b>From your research</b> {lines.join(" ")}</p> : null;
}
