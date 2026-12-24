/*! Open Historia — what each of his three lives is for, at the top of its page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Warlord, the Architect and the Paragon each begin with the same card (docs/integration/three-lives/README.md): how far he is, by one
// plain count; the deeds that are that life's alone; what counted lately; and its Mirror. All of it is worked out (runtime/lives.js). A deed
// puts words in the Actions box on Plan, for him to change and add, or opens the page where it is done: none does anything by itself.
import React, { useMemo, useState } from "react";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { deedsOf, lifeOf } from "../../../runtime/lives.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { usesPhoneForChats } from "../hudDock.js";
import { inSharedGame } from "../../../multiplayer/client/sharedGameBridge.js";
import { draftAction } from "../plan/plan.js";
import { Link } from "../window/Link.jsx";
import { goTo } from "../window/trail.js";
import "./lives.css";

const selectGame = (game) => ({ date: String(game?.gameDate ?? ""), player: String(game?.country ?? "") });
export const LIFE = Object.freeze({
  warlord: { name: "The Warlord", only: "What only the Warlord does", aim: "Every nation yours, and no night alone.", one: "nation yours", many: "nations yours" },
  architect: { name: "The Architect", only: "What only the Architect does", aim: "Powerful friends, children in the right houses, and a group nobody knows is yours.", one: "kind of power in reach, of six", many: "kinds of power in reach, of six" },
  paragon: { name: "The Paragon", only: "What only the Paragon does", aim: "The man everybody loves, and what they never find out.", one: "country loves something of yours", many: "countries love something of yours" },
});
const ALSO = { nights: "Nights", women: "Women", month: "Nights in the last month", houses: "Houses you're in", children: "Your children there", placed: "Of them, on their way somewhere", gifts: "Gifts out in the world", movements: "Movements", hidden: "Hidden" };
const DEEDS = {
  nation: ["Take a nation", "Every nation is yours."],
  enemy: ["Break an enemy", "Nobody has crossed you. An enemy goes on the Blood Roll below."],
  night: ["Go to somebody", "Nobody you know yet is somebody you can go to."],
  door: ["Open a door", "It takes a woman you know to open one."],
  place: ["Place a child", "None of your children in those houses is waiting for a place."],
  seat: ["Help her up", "It takes an affair the Architect keeps: set one to his voice on the log in People."],
  give: ["Give something to the world", "Nothing is waiting to be given. What you make goes under Gifts below."],
  seen: ["Be seen doing good", "There is nowhere to be seen."],
  bury: ["Bury it", "There is nothing to hide."],
};
const KNOWS = { no: "Has no idea you're here.", suspects: "Has begun to suspect it's you.", yes: "Knows it's you." };
const Choice = ({ label, options, value, onChange }) => <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} data-no-translate>{options.map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select>;

function Deed({ deed }) {
  const [name, none] = DEEDS[deed.key], [one, setOne] = useState(""), [two, setTwo] = useState("");
  const has = (options, value) => (options.some(([key]) => key === value) ? value : options[0]?.[0] ?? "");
  if (!deed.pick.length || (deed.and && !deed.and.length)) return <div className="oh-deed"><b>{name}</b><p>{none}</p></div>;
  const first = has(deed.pick, one), second = deed.and ? has(deed.and, two) : "";
  return <div className="oh-deed"><b>{name}</b>
    <span><Choice label={name} options={deed.pick} value={first} onChange={setOne} />{deed.and && <Choice label={`${name}: where`} options={deed.and} value={second} onChange={setTwo} />}</span>
    <button type="button" className="oh-win-quiet" onClick={() => (deed.to ? goTo(deed.to(first)) : draftAction(deed.words(first, second)))}>{deed.to ? "See how" : "Write it"}</button>
  </div>;
}

export function LifeHead({ life, facts = [] }) {
  const world = useRuntimeState("world", (value) => value), { date, player } = useRuntimeState("game", selectGame) || {};
  const now = useMemo(() => lifeOf(world, life, { date, player }), [world, life, date, player]), all = useMemo(() => deedsOf(world, life, { date, player }), [world, life, date, player]);
  // (One done on Power is there where Power is: a game played as one person.)
  const powered = useRuntimeState("world", usesPhoneForChats), deeds = powered ? all : all.filter((deed) => !deed.to);
  const say = LIFE[life], { her } = now;
  return <div className="oh-life" data-life={life}>
    <section className="ohc-card oh-life-top" aria-label={say.name}>
      <div><small>{say.name}</small><h3>{now.word}</h3><p>{say.aim}</p></div>
      <p className="oh-life-count"><b data-no-translate>{now.count}</b><span>{now.count === 1 ? say.one : say.many}</span></p>
      <div className="oh-life-far" role="img" aria-label={now.next ? `${now.count} of ${now.next.at}` : "All the way"}><i style={{ width: `${now.share}%` }} /></div>
      {now.next && <em><span>{`Next, at ${now.next.at}:`}</span> <b>{now.next.word}</b></em>}
      <dl>{now.also.map(([key, value]) => <div key={key}><dt>{ALSO[key]}</dt><dd data-no-translate>{value}</dd></div>)}{facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd data-no-translate>{value}</dd></div>)}</dl>
    </section>
    <div className="oh-win-two">
      {!inSharedGame() && <section className="ohc-card oh-win-wide" aria-label={say.only}><small>{say.only}</small>{deeds.map((deed) => <Deed key={deed.key} deed={deed} />)}<em>These go in the box for your Actions, on Plan. Change them as you like: nothing happens till you add them.</em></section>}
      {her && <section className="ohc-card" aria-label="In it with you"><small>{her.back ? "In it with you" : "Not with you yet"}</small>
        <p className="oh-life-her"><Link to={{ kind: "person", name: her.name }}>{her.name}</Link>{her.job ? <em data-no-translate>{her.job}</em> : null}</p>
        <p>{her.back ? "She's yours again, and what you write above has her in it." : KNOWS[her.knows]}</p>
        {her.back && her.offers && <p data-no-translate>{her.offers}</p>}
      </section>}
      <section className="ohc-card" aria-label="Lately"><small>Lately</small>
        {now.lately.length === 0 ? <p>Nothing yet that counts.</p> : now.lately.map((row, at) => <p key={at} className="pol-line"><span data-no-translate>{formatGameDateReadable(row.date, "D MMM YYYY")}</span><b><Link to={row.to}>{row.what}</Link>{row.say ? <em data-no-translate>{row.say}</em> : null}</b></p>)}
      </section>
      {life === "paragon" && now.hidden.length > 0 && <section className="ohc-card oh-win-wide" aria-label="Behind it"><small>Behind it</small>{now.hidden.slice(0, 8).map((one, at) => <p key={at} className="pol-line"><span>{{ word: "What you told her", affair: "An affair", child: "A child of yours", cult: "A group", money: "Put away" }[one.kind]}</span><b><Link to={one.kind === "cult" ? { kind: "cult", name: one.name } : { kind: "person", name: one.name }}>{one.name}</Link>{one.what ? <em data-no-translate>{one.kind === "word" ? `"${one.what}"` : one.what}</em> : null}</b></p>)}</section>}
    </div>
  </div>;
}
