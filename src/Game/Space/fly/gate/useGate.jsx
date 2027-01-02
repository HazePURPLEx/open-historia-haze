/*! Open Historia — the great portals of the Liss for whoever flies up to one: where to, and through it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Flight.jsx tells it of every picture (`step`). As he comes near he picks where to from a short list, or leaves it at the first; the world there is made ready meanwhile, the portal opens for him, and he flies in and is there (gate.js).
// Who may, and what it costs: runtime/space/age/warpPortals.js. It is written down as his ship goes in; the day stays the same.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { getRuntimeValue } from "../../../../runtime/runtimeStore.js";
import { creditsWhole } from "../../../../runtime/space/coins.js";
import { fliesRound, withShipAt } from "../../../../runtime/space/age/pilot.js";
import { portalShut, portalsFrom, portalToll, withPortal } from "../../../../runtime/space/age/warpPortals.js";
import { lissThere } from "../../made/join/cities.js";
import { PORTALS } from "../../made/system/stands.js";
import { overWorld } from "../../seat/seat.js";

const NONE = Object.freeze([]), today = () => { const game = getRuntimeValue("game"); return { world: getRuntimeValue("world"), when: { date: String(game?.gameDate ?? "").slice(0, 10), round: Number(game?.round) || 0 }, player: String(game?.country ?? "") }; };
/** Over which point of its world the portal there stands: where his ship is written to be as he comes out. */
const spotOf = (place) => { const [x, y, z] = PORTALS[place].at, { lng, lat } = overWorld({ x, y, z }, 1); return { lng, lat }; };

/** `load(place, spot, now)`: makes a world ready to fly round, { made, ... }; `there(place, got)`: he is there now; `said`: useSpaceSaid; `talk(words)`. Gives { step(told, fly), press(n), near, view }. */
export const useGate = ({ said, load, there, talk }) => {
  const [near, setNear] = useState(null), pick = useRef(""), it = useRef({ busy: 0, got: null, writes: "" }), rows = useRef({}), latest = useRef({}); useEffect(() => { latest.current = { said, load, there, talk }; });
  const does = useMemo(() => {
    // (Asked for with every picture: read anew only as something of it has changed.)
    const read = () => { const now = today(), { world, when: { date }, player } = now, had = rows.current; if (had.world === world && had.date === date && had.player === player) return had; const place = lissThere() && world && date ? fliesRound(world, date) : "", to = place ? portalsFrom(world, place, date) : NONE; rows.current = { world, date, player, place, to, why: to.length ? portalShut(world, date, player) : "", toll: to.length ? portalToll(world) : 0 }; return rows.current; };
    const goalOf = ({ to }) => to.find(({ place }) => place === pick.current) || to[0], letGo = (fly) => { const its = it.current; its.busy += 1; its.got = null; its.goal = ""; void fly.gate.prepare(null); };
    const show = (next) => setNear((had) => (JSON.stringify(had) === JSON.stringify(next) ? had : next));
    const ready = async (fly, goal) => {
      const its = it.current, mine = (its.busy += 1); its.goal = goal; its.got = null;
      try { const got = await latest.current.load(goal, spotOf(goal), today()); if (its.busy !== mine) { got.under?.skies?.dispose(); return; } if (await fly.gate.prepare(got.made) && its.busy === mine) its.got = got; } catch (error) { console.warn("[portal]", error); if (its.busy === mine) its.goal = "-"; }
    };
    const write = (goal) => { const its = it.current; its.writes = "now"; let done = false; void latest.current.said.write((was) => { const { when, player } = today(), next = withPortal(was, player, goal, when); if (next.problem) its.why = next.problem; return next.problem ? next : { ...next, world: withShipAt(next.world, { place: goal, ...spotOf(goal) }, when) }; }, () => { done = true; }, { stay: true }).then(() => { its.writes = done ? "done" : "no"; }); };
    return {
      /** `told`: gate.js told(), or null where he can't go through just now (a job of his, on the ground). */
      step(told, fly) {
        const its = it.current; if (!told && !its.writes) { fly.gate.open = false; if (its.goal) letGo(fly); show(null); return; } if (!told) return;
        // (He is on his way in: that he is there is written down first, and then he is.)
        if (its.writes) { if (its.writes === "no") { its.writes = ""; fly.gate.back(); latest.current.talk(its.why || "The portal didn't let you through."); } else if (its.writes === "done" && told.over && its.got) { const { got, goal } = its; if (!fly.gate.through()) return; Object.assign(its, { writes: "", got: null, goal: "" }); its.busy += 1; pick.current = ""; show(null); latest.current.there(goal, got); } return; }
        const now = read(), goal = goalOf(now), may = Boolean(goal) && !now.why; fly.gate.open = may; if (!goal) { if (its.goal) letGo(fly); show(null); return; }
        if (its.goal && its.goal !== "-" && (!may || its.goal !== goal.place || told.far > 5200)) letGo(fly); if (may && told.soon && !its.goal) void ready(fly, goal.place);
        if (told.passed) { show(null); write(goal.place); if (!its.goal) void ready(fly, goal.place); return; }
        show(told.near ? { to: now.to, goal: goal.place, name: goal.name, why: now.why, toll: now.toll } : null);
      },
      /** The n-th of the list, by its number. */ press(n) { const { to, why } = rows.current; if (!to?.[n - 1] || why) return false; pick.current = to[n - 1].place; return true; },
    };
  }, []);
  return { ...does, near, view: near && <section className="oh-flight-ports oh-flight-gate" aria-label="The great portal"><h2>The great portal</h2>{near.why ? <p role="status">{near.why}</p> : <><ol>{near.to.map((one, n) => <li key={one.place}><button type="button" data-own={one.place === near.goal ? "" : undefined} aria-pressed={one.place === near.goal} onClick={() => does.press(n + 1)}><kbd>{n + 1}</kbd><b>{one.name}</b><span>{one.says}</span></button></li>)}</ol><p>{near.toll ? `Fly in, and you are there the same day. It costs ${creditsWhole(near.toll)}.` : "Fly in, and you are there the same day."}</p></>}</section> };
};
