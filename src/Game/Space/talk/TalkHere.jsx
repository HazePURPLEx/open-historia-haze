/*! Open Historia — the talking screen over a walk in the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the walk shows while he talks: <TalkHere one colony hour onAnswer onClose />. `one`: one of the town's people (town.js). While it is open the page's body
// has `data-talking`, by which everything else that listens to keys or the mouse lets them be.
import React, { useEffect, useMemo, useState } from "react";
import { normalizeCharacter, purseOf } from "../../../runtime/character.js";
import { personStatRow } from "../../../runtime/person.js";
import { ruleHolds } from "../../../runtime/rules/numbers.js";
import { colonyBy } from "../../../runtime/space/age/standing.js";
import { wares } from "../../../runtime/talk/dealer.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { moneyWith } from "../../GameUI/characterScreen.jsx";
import { Evening } from "../../GameUI/evening/Evening.jsx";
import { spokenTo } from "../../../runtime/talk/about.js";
import { spotSaid } from "../../../runtime/space/age/him.js";
import { talkInGame } from "./inGame.js";
import { TalkPanel } from "./TalkPanel.jsx";

export function TalkHere({ one, colony, hour, onAnswer, onClose }) {
  const world = useRuntimeState("world", (value) => value), date = useRuntimeState("game", (value) => value?.gameDate || ""), player = useRuntimeState("game", (value) => value?.country || ""), acts = useMemo(() => talkInGame({ one, colony, hour }), [one, colony, hour]), character = world?.character, sheet = useMemo(() => normalizeCharacter(character), [character]);
  const row = personStatRow(world?.person, sheet.settings.fortuneStat), write = useMemo(() => moneyWith({ prefix: row?.prefix || "", suffix: row?.suffix || "" }), [row?.prefix, row?.suffix]), here = world && date ? colonyBy(world, colony) : null;
  useEffect(() => { document.body.dataset.talking = ""; return () => { delete document.body.dataset.talking; }; }, []);
  // (An evening with somebody he knows there. Home from it, or to his place with them, he stands before them as he did.)
  const [evening, setEvening] = useState(false), place = here ? spotSaid(world, colony, date) : "", its = useMemo(() => ({ colony, lives: one.lives }), [colony, one.lives]), meets = useMemo(() => (was, when) => { const town = colonyBy(was, colony); return town ? spokenTo(was, town, one, when.date) : { problem: "The colony isn't there any more." }; }, [colony, one]);
  if (!here) return null;
  if (evening) return <Evening name={one.name} role={one.who} drawn={one.drawn} at={["home", "park"].includes(one.spot?.at) ? one.spot.at : "bar"} place={place} there here={its} meets={meets} onHome={() => setEvening(false)} onClose={onClose} />;
  const inCash = ruleHolds(world, "n-cash"), purse = purseOf(world, player);
  return <TalkPanel key={one.name} name={one.name} who={one.who} said={one.says ? [{ from: "them", text: one.says }] : []} goods={one.kind === "dealer" ? wares(world, here, date) : null} cash={Number(inCash ? purse.cash : purse.bank) || 0} inCash={inCash} money={(value) => write(value, { pence: true })} speak={acts.speak} buy={acts.buy} onAnswer={onAnswer} onClose={onClose}>{["partner", "friend", "known"].includes(one.kind) && <div className="oh-talk-more"><button type="button" onClick={() => setEvening(true)}>Spend the evening</button></div>}</TalkPanel>;
}
