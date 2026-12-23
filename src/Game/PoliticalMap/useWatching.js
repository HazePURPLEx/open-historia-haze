/*! Open Historia — what the flat Political map is playing © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A war, the days since the game began, or a vote being counted: which, how far, and what the map draws for it.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { voteNight } from "../../runtime/regions/index.js";
import { beganOn, timelineOf, warsIn, warsStanding } from "./timeline.js";

// Ten days a second, and faster where there are so many that it would take over half a minute; a short war slower, to be followed.
const DAY_MS = 100, SLOW_MS = 300, WAR_MS = 26000, LONGEST = 350, COUNT_MS = 1150, NIGHT_MS = 32000;
const useClock = ({ playing, at, last, vote, go }) => {
  const step = useRef(go);
  useEffect(() => { step.current = go; });
  useEffect(() => {
    if (!playing || at >= last) return undefined;
    const by = vote ? 1 : Math.max(1, Math.ceil(last / LONGEST)), timer = setTimeout(() => step.current(Math.min(last, at + by)), vote ? Math.min(COUNT_MS, NIGHT_MS / last) : Math.max(DAY_MS, Math.min(SLOW_MS, WAR_MS / last)));
    return () => clearTimeout(timer);
  }, [playing, at, last, vote]);
};
const NOBODY = new Map(), NONE = Object.freeze([]);
// Who has won by the regions that are in, `row` the last of them: once they are all in, or, by electors, once one side has more than half.
export const electorsAll = (night) => Object.values(night.at(-1)?.electors || {}).reduce((sum, n) => sum + n, 0);
export const wonBy = (row, night) => {
  if (row?.electors) return Object.entries(row.electors).find(([, n]) => n > electorsAll(night) / 2)?.[0] || (row === night.at(-1) ? Object.entries(row.electors).filter(([name]) => !row.soFar.find((side) => side.name === name)?.rest).sort((a, b) => b[1] - a[1])[0]?.[0] || "" : "");
  return row && row === night.at(-1) ? [...row.soFar].sort((a, b) => b.share - a.share)[0]?.name || "" : "";
};
// Fewer regions than this is no night to sit up for.
const NIGHT_LEAST = 4;

export const useWatching = ({ world, game, date, when, votes }) => {
  // { kind, id, at, playing } and the world it was begun in: a skip taken while it plays ends it.
  const [watch, setWatch] = useState(null);
  const now = watch && watch.world === world ? watch : null, began = beganOn(game), kind = now?.kind || "", id = now?.id || "", start = now?.from || "", end = now?.to || "";
  const line = useMemo(() => (start ? timelineOf(world, { from: start, to: end }) : null), [world, start, end]);
  const night = useMemo(() => (kind === "vote" ? voteNight(world, id, when) : NONE), [world, kind, id, when]);
  const last = line ? line.days.length - 1 : night.length, at = now ? Math.min(now.at, last) : 0;
  const go = useCallback((next) => setWatch((was) => was && { ...was, at: next }), []);
  useClock({ playing: Boolean(now?.playing), at, last, vote: kind === "vote", go });
  const standing = useMemo(() => (world ? warsStanding(world) : NONE), [world]);

  // What the last time skip has for him to watch: a war that was fought in it, and a vote that was counted.
  const { from = "", to = "" } = world?.whatChanged || {};
  const lately = useMemo(() => (from && to ? warsIn(world, from, to) : NONE), [world, from, to]);
  const counted = useMemo(() => votes.map((vote) => ({ ...vote, regions: voteNight(world, vote.id, when).length })).filter((vote) => vote.regions >= NIGHT_LEAST), [world, votes, when]);

  // (Watching one war, only its own news is told and only its own missiles fly.)
  const day = line?.days[at] || null, mine = useCallback((one) => (one?.wars || NONE).filter((war) => kind !== "war" || war.id === id), [kind, id]);
  return {
    watch: now && (line || night.length) ? { kind, id, at, last, playing: Boolean(now.playing) } : null,
    base: line?.base || world, day, taken: line ? line.heldAt(at) : NOBODY, wars: day ? day.wars : standing, night, standing, lately, counted,
    back: Boolean(world && date && began < date),
    // (Said for as long as it takes to read: a dozen days of it.)
    said: useMemo(() => { for (let n = at; line && n >= Math.max(0, at - 12); n -= 1) { const said = mine(line.days[n]).map((war) => war.said).filter(Boolean).join(". "); if (said) return said; } return ""; }, [line, at, mine]),
    strikes: useMemo(() => mine(day).flatMap((war) => war.strikes), [day, mine]),
    watchWar: useCallback((war) => setWatch({ world, kind: "war", id: war.id, from: war.from, to: war.to, at: 0, playing: true }), [world]),
    lookBack: useCallback(() => setWatch({ world, kind: "back", id: "", from: began, to: date, at: Infinity, playing: false }), [world, began, date]),
    watchVote: useCallback((vote) => setWatch({ world, kind: "vote", id: vote.id, at: 0, playing: true }), [world]),
    play: useCallback(() => setWatch((was) => was && { ...was, ...(at >= last ? { at: 0, playing: true } : { at, playing: !was.playing }) }), [at, last]),
    go: useCallback((next) => setWatch((was) => was && { ...was, at: next, playing: false }), []),
    stop: useCallback(() => setWatch(null), []),
  };
};
// Any war he is not told of by the button: from its first day.
export const wholeWar = (world, id) => { const war = (world?.wars || []).find((one) => one.id === id); return warsIn(world, war?.startedDate || "", war?.fight?.on || "").find((one) => one.id === id) || null; };
