/*! Open Historia — mining while he flies and on foot: what goes into the hold, and what stands on the screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For Flight.jsx. mine.js and walk/dig/dig.js do the mining; here the pieces go into the save, four to a load, a moment after he has them, and it is said what is before him and how full his hold is.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { mutateWorldState } from "../../../../runtime/gameState.js";
import { getRuntimeValue } from "../../../../runtime/runtimeStore.js";
import { ruleHolds, ruleNumber } from "../../../../runtime/rules/numbers.js";
import { goodBy } from "../../../../runtime/space/age/goods.js";
import { holdUsed } from "../../../../runtime/space/age/hold.js";
import { dugOf, loadIs, paceOf, rocksOf, roomFor, skims, withMined } from "../../../../runtime/space/age/ores.js";
import { farSaid } from "../../land/over.js";
import { METRES } from "../../../../runtime/space/shipSizes.js";
import { DIG } from "../../walk/dig/dig.js";
import { createMine, MINE } from "./mine.js";
import "./mine.css";

// How long what he has got waits before it is written down, in milliseconds; and how long what he was at still stands there.
const WRITES = 1500, STAYS = 2500, GOLD = "#dba94c", INK = "#f4f1ea";
const nameOf = (good) => goodBy(good)?.name || "";
const word = (pen, said, x, y, tint) => { pen.save(); pen.font = `600 ${Math.round((parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) * 0.9)}px Figtree, system-ui, sans-serif`; pen.textAlign = "center"; pen.lineJoin = "round"; pen.strokeStyle = "rgb(0 0 0 / 78%)"; pen.lineWidth = 4; pen.strokeText(said, x, y); pen.fillStyle = tint; pen.fillText(said, x, y); pen.restore(); };

/** `where()`: the place he is at (""  between the worlds); `shows`: he has the controls. */
export const useMining = ({ where, shows }) => {
  const [seen, setSeen] = useState(null), at = useRef(where), now = useRef(null), until = useRef(0); useEffect(() => { at.current = where; });
  const own = useMemo(() => {
    const got = {}; let clock = 0, writes = false, place = "", asked = 0;
    const world = () => getRuntimeValue("world"), write = async () => {
      window.clearTimeout(clock); clock = 0; if (writes || !Object.values(got).some((many) => many > 0)) return; writes = true; const taken = { ...got }, from = here();
      try { await mutateWorldState((was) => Object.entries(taken).reduce((next, [good, many]) => withMined(next, good, many, from).world, was)); for (const [good, many] of Object.entries(taken)) got[good] -= many; } catch (error) { console.warn("[mine] what he has mined isn't written down yet", error); } finally { writes = false; if (!clock && Object.values(got).some((many) => many > 0)) clock = window.setTimeout(write, WRITES); }
    };
    // (Asked for once a second: it is looked up in the whole record.) Out between the worlds the rocks are those of the belt.
    const here = () => { if (performance.now() - asked > 1000) { asked = performance.now(); place = at.current() || "ceres"; } return place; };
    return { here, write, room: (good) => roomFor(world(), good) - (got[good] || 0), took: (good) => { got[good] = (got[good] || 0) + 1; if (!clock) clock = window.setTimeout(write, WRITES); }, hold: () => { const is = world(), most = ruleHolds(is, "n-hold") ? ruleNumber(is, "n-hold") : 0; return { used: holdUsed(is), most }; }, pace: () => paceOf(world()), rocks: () => rocksOf(world()), more: (good) => { const per = loadIs(world()); return { per, more: (dugOf(world(), good) + (got[good] || 0)) % per }; } };
  }, []);
  useEffect(() => () => void own.write(), [own]);
  // (Ten times a second is enough for what is written there.)
  useEffect(() => { if (!shows) return undefined; const clock = window.setInterval(() => { const it = performance.now() < until.current ? now.current : null; setSeen((had) => (!had && !it ? had : it && { ...it })); }, 100); return () => { window.clearInterval(clock); setSeen(null); }; }, [shows]);
  const says = useCallback((it) => { now.current = { ...it, ...own.hold(), ...own.more(it.good) }; until.current = performance.now() + STAYS; }, [own]);
  return {
    /** His flight has begun. */ made: useCallback((fly) => { fly.mine = createMine({ place: own.here, skims: () => skims(own.here()), room: own.room, took: own.took, pace: own.pace }); }, [own]),
    /** For whoever goes about on foot there (afoot.js `mines`), or null where nothing is mined. */ onFoot: useCallback((place) => (place && place !== "earth" ? { room: own.room, took: own.took, pace: own.pace(), many: own.rocks() } : null), [own]),
    /** After each picture of the flight: `told`: scene.js frame's. */
    flown: useCallback((pen, { mined }, mine) => {
      if (mine.skim) { says({ good: "helium3", done: mine.skim.done, full: mine.full, works: true, clouds: true }); return; } if (!mined?.rock.ore) return; const { ore } = mined.rock, { good } = ore, near = mined.metres < MINE.reach * METRES;
      word(pen, nameOf(good), mined.x, mined.y + Math.max(9, mined.wide * 1.15) + 36, INK); if (mined.metres < MINE.reach * METRES * 3) says({ good, left: ore.left, all: ore.all, done: ore.done, full: mine.full, works: Boolean(mine.beam), does: near ? "ship" : "closer" });
    }, [says]),
    /** The same on foot: `afoot`: afoot.js's. */
    walked: useCallback((pen, { dig, walk }) => {
      if (!dig) return; const { on, out } = dig, next = on ? { good: on.rock.good, rock: on.rock, far: 0 } : dig.nearest(); if (!next) return; const { rock, good, far } = next;
      if (next.at) { const p = next.at.clone().project(walk.camera), front = p.z < 1, x = ((p.x + 1) / 2) * window.innerWidth, y = ((1 - p.y) / 2) * window.innerHeight; if (front && Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && far > 5) { word(pen, nameOf(good), x, y - 24, INK); word(pen, farSaid(far), x, y - 7, GOLD); } }
      if (on || far < 12) says({ good, left: rock.left, all: rock.all, done: rock.done, full: own.room(good) <= 0, works: dig.lit && Boolean(on), empty: rock.left <= 0, does: out ? (on ? "cut" : far < DIG.reach ? "point" : "nearer") : "take" });
    }, [own, says]),
    write: own.write, view: shows && seen ? <MinePanel {...seen} /> : null,
  };
};

const SAYS = { ship: <>Hold <kbd>G</kbd> to mine it</>, closer: "Fly closer to mine it", take: <>Press <kbd>G</kbd> for your cutter</>, nearer: "Walk up to the rock", point: "Point at the rock", cut: "Hold the left mouse button to cut" };
const MinePanel = ({ good, left, all, done, used, most, more, per, full, works, does, empty, clouds }) => <div className="oh-job-task oh-mine">
  <p>{nameOf(good)}</p>
  {!empty && <div><span>{clouds ? "Out of the clouds" : "Next piece"}</span><b>{clouds ? "" : `${left} of ${all} pieces left`}</b><i style={{ "--much": done, "--tint": "#dba94c" }} /></div>}
  <div><span>Your hold</span><b>{most ? `${used} of ${most} loads` : `${used} loads`}</b><i style={{ "--much": most ? Math.min(1, (used + more / per) / most) : 0, "--tint": full ? "#ff7a5c" : "#8fc1a9" }} /></div>
  <p className="oh-mine-says" role="status">{full ? "Your hold is full. Sell some of it at a station." : empty ? "Nothing is left in this rock" : works ? (more ? `${more} of ${per} pieces for the next load` : per > 1 ? `${per} pieces make a load` : "Each piece is a load") : SAYS[does]}</p>
</div>;
