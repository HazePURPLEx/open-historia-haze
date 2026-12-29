/*! Open Historia — what those at home know of his web, on its page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His wife, a girlfriend, a Mirror (runtime/onBoard.js): whether she knows, and the part she takes once she is on board. He tells her himself, in a talk or
// a scene; how she takes it is hers to say, so nothing here says it for her.
import React from "react";
import { atHome, notYet, toTell, withPart } from "../../../runtime/onBoard.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { usesPhoneForChats } from "../hudDock.js";
import { openTextsWith } from "../personOpen.js";
import { askForEvening } from "../evening/eveningOpen.js";
import { Link } from "../window/Link.jsx";

const STATE_SAID = { "": "Doesn't know", knows: "Knows", fine: "Is fine with it", board: "Is on board" };
const HOW_SAID = { wife: "Your wife", girlfriend: "Your girlfriend", mirror: "Your Mirror" };
const PART_SAID = { cover: ["Covers for you", "No husband begins to wonder by himself."], introduce: ["Brings her friends", "She knows somebody for you twice a month."], together: ["Comes along", "On the page of a woman who is yours, you can ask both."] };

function One({ her, web }) {
  const { busy, locked, write } = web, off = busy || locked, texting = useRuntimeState("world", usesPhoneForChats), who = { name: her.name, role: her.card.role || her.card.title || "" };
  const tell = async (open) => { if (await write((world, when) => toTell(world, her.id, when))) open(); };
  return <div className="oh-web-home-one" data-knows={her.knows || undefined}>
    <p><Link to={{ kind: "person", id: her.id, name: her.name }}>{her.name}</Link> <span>{HOW_SAID[her.how]}</span> <em>{STATE_SAID[her.knows]}</em></p>
    {her.telling ? <p>{"You mean to tell her. How she takes it is in her next answer to you."} <button type="button" className="oh-win-quiet" disabled={off} onClick={() => write((world) => ({ world: notYet(world, her.id) }))}>Not yet</button></p>
      : her.knows !== "board" && !locked && <div className="oh-web-chips"><span>{her.knows ? "Ask her again:" : "Tell her:"}</span>{texting && <button type="button" className="oh-web-chip" disabled={off} onClick={() => tell(() => openTextsWith(who))}>by text</button>}<button type="button" className="oh-web-chip" disabled={off} onClick={() => tell(() => askForEvening({ with: her.name, at: "home", drawn: "her" }))}>face to face</button></div>}
    {her.knows === "board" && <><div className="oh-web-chips">{Object.entries(PART_SAID).map(([part, [said]]) => <button type="button" key={part} className="oh-web-chip" aria-pressed={Boolean(her.parts[part])} disabled={off} onClick={() => write((world, when) => withPart(world, her.id, part, !her.parts[part], when))}>{said}</button>)}</div>
      {Object.keys(PART_SAID).some((part) => her.parts[part]) && <ul>{Object.entries(PART_SAID).filter(([part]) => her.parts[part]).map(([part, [, does]]) => <li key={part}>{does}</li>)}</ul>}</>}
  </div>;
}
export function AtHome({ web }) {
  const all = atHome(web.world);
  return all.length ? <section className="oh-web-home" aria-label="At home"><h4>At home</h4>{all.map((her) => <One key={her.id} her={her} web={web} />)}</section> : null;
}
