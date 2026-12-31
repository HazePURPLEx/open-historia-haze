/*! Open Historia — shows the page of one colony by itself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. Everything on it works, for as long as the page is open; a button lets thirty days go by, by the game's own sums. `#kind` in the address: another of the colonies in kinds.js.
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { addGameDays } from "../../../../../src/runtime/gameDates.js";
import { withDistrict } from "../../../../../src/runtime/space/age/colony.js";
import { spaceHolds } from "../../../../../src/runtime/space/age/credits.js";
import { settleSpace } from "../../../../../src/runtime/space/program.js";
import { creditSaid, daySaid } from "../../../../../src/Game/Space/spaceView.js";
import { begin } from "../trial/rules.js";
import { ColonyPage } from "./ColonyPage.jsx";
import { HIM, KINDS } from "./kinds.js";

const FIRST = "2094-03-01", start = () => { const kind = KINDS[decodeURIComponent(location.hash.slice(1))]; if (kind) return kind(); const { world, id } = begin(), was = addGameDays(FIRST, -26); return { id, date: FIRST, world: withDistrict(world, HIM, { colony: id, at: 5, what: "farm" }, { date: was }).world }; };
function Show() {
  const [now, setNow] = useState(start), [said, setSaid] = useState(""), write = (change, done) => { const got = change(now.world); setSaid(got.problem || ""); if (got.problem) return; setNow({ ...now, world: got.world }); done?.(); }, nowhere = (where) => () => setSaid(`In the game this ${where}.`);
  const pass = () => { const to = addGameDays(now.date, 30); setNow({ ...now, world: settleSpace(now.world, HIM, now.date, to).world, date: to }); setSaid(""); };
  useEffect(() => { window.shown = now; }, [now]);
  return <><ColonyPage world={now.world} id={now.id} date={now.date} player={HIM} picture="town.jpg" there={false} write={write} onFactions={nowhere("opens the page of its people")} onGo={nowhere("sets out for it")} onWalk={nowhere("lets you walk")} onMap={nowhere("opens the map at its world")} onClose={nowhere("closes the page")} />
    <footer className="oh-show"><span>{daySaid(now.date)}, {creditSaid(spaceHolds(now.world))}</span><span role="status">{said}</span><button type="button" onClick={() => setNow(start())}>Begin again</button><button type="button" onClick={pass}>Let 30 days go by</button></footer></>;
}
createRoot(document.getElementById("page")).render(<Show />);
