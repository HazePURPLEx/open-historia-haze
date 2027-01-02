/*! Open Historia — time that runs by itself on Earth: running it, writing it down, pausing it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "alright lets develop it and do it" (HazePURPLEx, 28 December 2026): the Earth runs live, with a pause and speeds, beside the skips. The days are worked
// out by the game alone, a stretch ahead, in a worker (runtime/live/liveChain.js); here the date goes through them, what happens is told on its own day
// (Game/Live/liveClock.js), and they are written into the save. It makes no request to the AI.
//
// WHAT IS WRITTEN WHEN. The save holds the game as it was at the end of the last stretch written, a week behind at most in Play. Pause writes the rest, to
// the day on the screen. Whatever else he does while time runs is saved as always: the days since are then worked out again on top of it, to the same day.
//
// UNDO. A restore point is kept of the day he presses play, once a day has gone by since, then every month in Play and every half year in Fast. All the days
// from one to the next are one round. A flight to another world (Live/clock.js passTime) has one point, the day it began.
//
// While the Earth is stopped (space/age/stopped.js) only space moves: the same clock, the same writing, and the Earth's days are caught up as ever.
import { getPrimedScenarioRegionCatalog } from "../../runtime/assets.js";
import { statBoundsFrom } from "../../runtime/science.js";
import { flattenStatSheetRows, loadStatSheetDefinition } from "../../runtime/statsSheet.js";
import { addGameDays, diffGameDays } from "../../runtime/gameDates.js";
import { getActiveFeatures, isActiveFeatureEnabled, warsPlayOut } from "../../runtime/gameFeatures.js";
import { mutateCanonicalTurnState } from "../../runtime/gameState.js";
import { openChain } from "../../runtime/live/liveClient.js";
import { nativeEventsSwitchOn } from "../../runtime/nativeEvents/host/switch.js";
import { aiOff } from "../../runtime/aiSwitch.js";
import { hostingSharedGame } from "../../runtime/humanPolities.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";
import { subscribeRuntime } from "../../runtime/runtimeStore.js";
import { landSent } from "../../runtime/warLand.js";
import { DAY_MS, heldNow, partGone, runOver, stillAgain, takeWay, tellLive, tellNews, tellPart } from "../Live/liveClock.js";
import { activeCampaignId, calendarBeats, warLandOf } from "./gameplay.js";
import { lifeFocusOn } from "./lifeFocus.js";
import { isSimulationBusy } from "./simulationStatus.js";
import { keep, readyGame } from "./spaceSkip.js";

// In Fast the save is written at the end of a month, but no oftener than this.
const WRITE_MS = 4000;
const POINT_DAYS = { slow: 30, play: 30, fast: 182, trip: Infinity, way: 182 };
const MONTHLY = ["fast", "trip", "way"];
// How often a pause, another speed or something he did is looked for within a long day.
const LOOKS_MS = 100;
const sleep = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
let run = null;

const waiting = () => (isSimulationBusy() ? "Time waits for the answer." : document.hidden ? "Time waits while the window is hidden." : "");
// (Once he has paused, only an answer being written is waited for.)
const hold = async (me, says) => { tellLive({ waits: says }); while (isSimulationBusy() || (!me.off && document.hidden)) await sleep(250); tellLive({ waits: "" }); };

// The game as the save has it, given to the worker. `point`: a restore point is kept first, and a new round begins.
const begin = async (me, { point }) => {
  while (isSimulationBusy()) await hold(me, "Time waits for the answer.");
  me.stale = false;
  const bundle = await readyGame({ any: true }), { world, game } = bundle;
  // (Kept as the first of the days since is written: a walk that took no day leaves nothing to undo.)
  me.keeps = point ? bundle : null;
  if (point) { me.point = game.gameDate; me.wrote = false; }
  const given = me.given ? null : {
    beats: calendarBeats(), campaignId: me.campaignId, life: lifeFocusOn(world, game.country), social: isActiveFeatureEnabled("socialMedia"), groups: isActiveFeatureEnabled("groups"), native: nativeEventsSwitchOn(), cards: nativeEventsSwitchOn() && (aiOff() || !(hostingSharedGame() || inSharedGame())), ai: !aiOff(), playsOut: warsPlayOut(),
    bounds: statBoundsFrom(flattenStatSheetRows((await loadStatSheetDefinition().catch(() => null)) || {})), land: landSent(await warLandOf(world, game, { may: true })), regions: getPrimedScenarioRegionCatalog() || [],
  };
  me.given = true;
  // (The worker keeps its own: without them a number set for every game would count in a skip and not here.)
  // (What he sets off with is in the first of the days, so that one Undo takes back the flight and its order.)
  const sets = me.sets && !me.any ? me.sets(world, { date: game.gameDate, round: game.round || 1, player: game.country }) : null;
  if (sets?.problem) throw new Error(sets.problem);
  await me.chain.ask("begin", { world: sets ? sets.world : world, game, fresh: point, ...(sets ? { was: world } : {}), ...(given ? { given, features: getActiveFeatures() } : {}) });
  me.saved = game.gameDate;
};
// What was worked out up to `day`, into the save. False where he did something himself meanwhile: it has to be worked out again on top of that.
const write = async (me, day) => {
  await me.chain.ask("land", { to: day });
  if (day === me.saved || me.stale) return !me.stale;
  if (me.keeps) { await keep(me.campaignId, me.keeps); me.keeps = null; if (me.stale) return false; }
  const took = await me.chain.ask("take");
  let done = true;
  me.writing = took.game.gameDate;
  await mutateCanonicalTurnState((now) => {
    if (me.stale || now.game.gameDate !== me.saved) { done = false; return null; }
    return { game: { ...now.game, ...took.game }, world: { ...now.world, ...took.world }, events: [...now.events, ...took.events] };
  }, { expectedGameId: me.campaignId });
  me.writing = "";
  if (!done) { me.stale = true; return false; }
  me.saved = took.game.gameDate; me.wrote = true; me.wroteAt = Date.now(); me.any = true;
  return true;
};
// Written whatever he did meanwhile.
const settle = async (me, day) => {
  for (let tries = 0; tries < 5 && !(await write(me, day)); tries += 1) { me.again = true; await begin(me, { point: !me.wrote }); }
  if (me.saved !== day) throw new Error("The last days could not be written down. The game stands on the day before them.");
};
// The date going through a stretch, day by day; what happened is told on its day. False once he has paused.
const through = async (me, stretch) => {
  let last = performance.now(), part = partGone();
  tellPart(part);
  while (me.day < stretch.to && !me.off) {
    const says = waiting();
    if (says) { tellPart(part); await hold(me, says); last = performance.now(); tellPart(part); continue; }
    if (heldNow()) { part = partGone(); while (heldNow() && !me.off) await sleep(LOOKS_MS); last = performance.now(); tellPart(part); continue; }
    if (me.stale) { await settle(me, me.day); return "again"; }
    const ms = DAY_MS[me.speed];
    await sleep(me.speed === "way" ? 30 : Math.max(8, Math.min(LOOKS_MS, (1 - part) * ms)));
    if (me.off) break;
    const now = performance.now();
    part += (now - last) / ms + takeWay(); last = now;
    const passed = Math.min(diffGameDays(me.day, stretch.to), Math.floor(part));
    part = runOver(part, passed, me.speed);
    tellPart(part);
    if (!passed) continue;
    const from = me.day;
    me.day = addGameDays(from, passed);
    tellNews([...stretch.events, ...(stretch.cards || [])].filter((event) => event.date > from && event.date <= me.day));
    tellLive({ day: me.day });
  }
  return me.off ? "off" : "on";
};
const goOn = async (me) => {
  let next = null;
  const ahead = () => me.chain.ask("next", { month: MONTHLY.includes(me.speed), until: me.until });
  while (!me.off && !(me.until && me.day >= me.until)) {
    const stretch = await (next || ahead());
    next = null;
    if (me.off) break;
    if (stretch.to <= me.day) { me.why = stretch.stop?.name || ""; break; }
    // (Whoever flies or walks lives through the day itself: nothing of it is passed over.)
    const stop = me.speed === "slow" ? null : stretch.stop;
    // (The one after it, while this one goes by.)
    if (!stop && !(me.until && stretch.to >= me.until)) { next = ahead(); next.catch(() => {}); }
    const went = await through(me, stretch);
    if (went === "off") break;
    if (went === "again") { next = null; me.again = false; continue; }
    if (stretch.stop && me.speed !== "slow") { me.why = stretch.stop.name; break; }
    if (!MONTHLY.includes(me.speed) || Date.now() - me.wroteAt >= WRITE_MS) {
      await settle(me, me.day);
      if (diffGameDays(me.point, me.day) >= POINT_DAYS[me.speed]) { await begin(me, { point: true }); next = null; }
      else if (me.again) next = null;
      me.again = false;
    }
  }
};

// One of the speeds (liveClock.js DAY_MS); pressed while time runs, it changes speed. `until`: it ends on that day by itself. `sets(world, when)`:
// something of his that these days begin with, { world } or { problem }.
export const runLive = async (speed, { until = "", sets = null } = {}) => {
  if (run?.off) await run.done;
  // (Days up to one that is named are run by themselves: whatever else goes, or was just about to, stops first, or they would go by without an end.)
  while (run && until) { run.off = true; await run.done; }
  if (run) { tellPart(partGone()); run.speed = speed; tellLive({ speed }); return; }
  const me = run = { speed, until, sets, keeps: null, off: false, campaignId: activeCampaignId(), chain: null, day: "", saved: "", point: "", wrote: false, wroteAt: Date.now(), any: false, stale: false, writing: "", why: "" };
  tellLive({ speed, day: "", why: "", waits: "", news: [] });
  let stopHearing = () => {};
  me.done = (async () => {
    let why = "";
    try {
      me.chain = openChain();
      // (Whatever else writes to the world: he bought something, somebody answered him. Time's own writing is known by the day it writes.)
      let first = true;
      stopHearing = subscribeRuntime("world", (world) => {
        if (first) { first = false; return; }
        const [row] = world?.simulationHistory || [];
        if (!(["live", "space"].includes(row?.mode) && row.toDate === (me.writing || me.saved) && me.writing)) me.stale = true;
      });
      await begin(me, { point: true });
      me.day = me.saved;
      tellLive({ day: me.day });
      await goOn(me);
      why = me.why;
    } catch (error) { console.warn("[live time]", error); why = String(error?.message || error); }
    try {
      if (me.day && me.saved && me.day > me.saved && activeCampaignId() === me.campaignId) {
        if (isSimulationBusy()) await hold(me, "Time waits for the answer.");
        await settle(me, me.day);
      }
    } catch (error) { console.warn("[live time] the last days", error); why = String(error?.message || error); }
    stopHearing();
    me.chain?.close();
    if (me.any) window.dispatchEvent(new Event("oh:turn-complete"));
    run = null;
    stillAgain(why);
  })();
  await me.done;
};
// Answers once the days on the screen are written down.
export const pauseLive = async () => { if (!run) return; run.off = true; await run.done; };
// The day it goes up to, where it was told one.
export const liveGoesTill = () => run?.until || "";
