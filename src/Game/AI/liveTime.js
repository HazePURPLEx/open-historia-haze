/*! Open Historia — time that runs by itself on Earth: running it, writing it down, pausing it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "alright lets develop it and do it" (HazePURPLEx, 28 December 2026): the Earth runs live, with a pause and speeds, beside the skips. The days are worked
// out by the game alone, a stretch ahead, in a worker (runtime/live/liveChain.js); here the date goes through them, what happens is told on its own day
// (Game/Live/liveClock.js), and they are written into the save. It makes no request to the AI.
//
// WHAT IS WRITTEN WHEN. The save holds the game as it was at the end of the last stretch written, a week behind at most in Play. Pause writes the rest, to
// the day on the screen. Whatever else he does while time runs is saved as always: the days since are then worked out again on top of it, to the same day.
//
// UNDO. A restore point is kept as he presses play, then every month in Play and every half year in Fast. All the days from one to the next are one round.
import { getPrimedScenarioRegionCatalog } from "../../runtime/assets.js";
import { statBoundsFrom } from "../../runtime/science.js";
import { flattenStatSheetRows, loadStatSheetDefinition } from "../../runtime/statsSheet.js";
import { addGameDays, diffGameDays } from "../../runtime/gameDates.js";
import { getActiveFeatures, isActiveFeatureEnabled } from "../../runtime/gameFeatures.js";
import { mutateCanonicalTurnState } from "../../runtime/gameState.js";
import { openChain } from "../../runtime/live/liveClient.js";
import { nativeEventsSwitchOn } from "../../runtime/nativeEvents/host/switch.js";
import { subscribeRuntime } from "../../runtime/runtimeStore.js";
import { stoppedOf } from "../../runtime/space/age/stopped.js";
import { landSent } from "../../runtime/warLand.js";
import { stillAgain, tellLive, tellNews } from "../Live/liveClock.js";
import { activeCampaignId, calendarBeats, warLandOf } from "./gameplay.js";
import { lifeFocusOn } from "./lifeFocus.js";
import { isSimulationBusy } from "./simulationStatus.js";
import { keep, readyGame } from "./spaceSkip.js";

const DAY_MS = { play: 1000, fast: 1000 / 30 };
// In Fast the save is written at the end of a month, but no oftener than this.
const WRITE_MS = 4000;
const POINT_DAYS = { play: 30, fast: 182 };
const sleep = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
let run = null;

const waiting = () => (isSimulationBusy() ? "Time waits for the answer." : document.hidden ? "Time waits while the window is hidden." : "");
// (Once he has paused, only an answer being written is waited for.)
const hold = async (me, says) => { tellLive({ waits: says }); while (isSimulationBusy() || (!me.off && document.hidden)) await sleep(250); tellLive({ waits: "" }); };

// The game as the save has it, given to the worker. `point`: a restore point is kept first, and a new round begins.
const begin = async (me, { point }) => {
  while (isSimulationBusy()) await hold(me, "Time waits for the answer.");
  me.stale = false;
  const bundle = await readyGame(), { world, game } = bundle;
  if (stoppedOf(world)) throw new Error("The Earth is stopped. Start it again first.");
  if (point) { await keep(me.campaignId, bundle); me.point = game.gameDate; me.wrote = false; }
  const given = me.given ? null : {
    beats: calendarBeats(), campaignId: me.campaignId, life: lifeFocusOn(world, game.country), social: isActiveFeatureEnabled("socialMedia"), groups: isActiveFeatureEnabled("groups"), native: nativeEventsSwitchOn(),
    bounds: statBoundsFrom(flattenStatSheetRows((await loadStatSheetDefinition().catch(() => null)) || {})), land: landSent(await warLandOf(world, game, { may: true })), regions: getPrimedScenarioRegionCatalog() || [],
  };
  me.given = true;
  await me.chain.ask("begin", { world, game, fresh: point, ...(given ? { given, features: getActiveFeatures() } : {}) });
  me.saved = game.gameDate;
};
// What was worked out up to `day`, into the save. False where he did something himself meanwhile: it has to be worked out again on top of that.
const write = async (me, day) => {
  await me.chain.ask("land", { to: day });
  if (day === me.saved || me.stale) return !me.stale;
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
  let last = performance.now();
  while (me.day < stretch.to && !me.off) {
    const says = waiting();
    if (says) { await hold(me, says); last = performance.now(); continue; }
    if (me.stale) { await settle(me, me.day); return "again"; }
    await sleep(Math.max(8, DAY_MS[me.speed] - (performance.now() - last)));
    if (me.off) break;
    const passed = Math.min(diffGameDays(me.day, stretch.to), Math.max(0, Math.floor((performance.now() - last) / DAY_MS[me.speed])));
    if (!passed) continue;
    last += passed * DAY_MS[me.speed];
    const from = me.day;
    me.day = addGameDays(from, passed);
    tellNews(stretch.events.filter((event) => event.date > from && event.date <= me.day));
    tellLive({ day: me.day });
  }
  return me.off ? "off" : "on";
};
const goOn = async (me) => {
  let next = null;
  while (!me.off) {
    const stretch = await (next || me.chain.ask("next", { month: me.speed === "fast" }));
    next = null;
    if (me.off) break;
    if (stretch.to <= me.day) { me.why = stretch.stop?.name || ""; break; }
    // (The one after it, while this one goes by.)
    if (!stretch.stop) { next = me.chain.ask("next", { month: me.speed === "fast" }); next.catch(() => {}); }
    const went = await through(me, stretch);
    if (went === "off") break;
    if (went === "again") { next = null; me.again = false; continue; }
    if (stretch.stop) { me.why = stretch.stop.name; break; }
    if (me.speed === "play" || Date.now() - me.wroteAt >= WRITE_MS) {
      await settle(me, me.day);
      if (diffGameDays(me.point, me.day) >= POINT_DAYS[me.speed]) { await begin(me, { point: true }); next = null; }
      else if (me.again) next = null;
      me.again = false;
    }
  }
};

// Play or Fast; pressed while time runs, it changes speed.
export const runLive = async (speed) => {
  if (run) { if (!run.off) { run.speed = speed; tellLive({ speed }); } return; }
  const me = run = { speed, off: false, campaignId: activeCampaignId(), chain: null, day: "", saved: "", point: "", wrote: false, wroteAt: Date.now(), any: false, stale: false, writing: "", why: "" };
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
        if (!(row?.mode === "live" && row.toDate === (me.writing || me.saved) && me.writing)) me.stale = true;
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
