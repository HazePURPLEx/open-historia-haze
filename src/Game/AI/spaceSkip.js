/*! Open Historia — stopping the Earth, a skip of space only, and coming home © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The rules are runtime/space/age/stopped.js's; this reads the game and writes what they say. A skip of space only is a turn of its own: a restore point,
// the date and the round, "What changed", and the one write every turn has. It makes no request, and nothing of the Earth's goes by it. Coming home is the
// ordinary skip's (gameplay.js simulateTimelineJump, `home`), which makes one.
import { JSON_URLS, readJson } from "../../runtime/assets.js";
import { assertCampaignUnchanged } from "../../runtime/campaignGuard.js";
import { mutateCanonicalTurnState, mutateWorldState, readGameStateBundle, readInterceptsState } from "../../runtime/gameState.js";
import { playerIsPerson } from "../../runtime/groups.js";
import { himOn } from "../../runtime/space/age/him.js";
import { withOwnTrip } from "../../runtime/space/age/pilot.js";
import { ageOf } from "../../runtime/space/age/record.js";
import { cantStop, goingHome, settleSpaceSlowly, stepsAhead, stoppedOf, withEarthGoing, withEarthStopped } from "../../runtime/space/age/stopped.js";
import { withSpaceChanged } from "../../runtime/whatChanged.js";
import { beginYears, endYears, yearsAt } from "../Space/yearsGoing.js";
import { activeCampaignId, captureRollbackSnapshot, hasSceneInProgress, rollBackToSnapshot, simulateTimelineJump } from "./gameplay.js";
import { HELD_TURN, beginSimulation, endSimulation, getHeldTurn, getParkedTurn, isSimulationBusy } from "./simulationStatus.js";

const list = (value) => (Array.isArray(value) ? value : []);
const breathe = () => new Promise((resolve) => { setTimeout(resolve, 0); });

// The game as it stands, where this can be done to it now; else it says why not.
export const readyGame = async () => {
  if (isSimulationBusy()) throw new Error("A turn is being made. Wait for it to finish.");
  if (Object.values(HELD_TURN).some((kind) => getHeldTurn(kind)) || getParkedTurn()) throw new Error("A skip is waiting for you on the Timeline. Finish it or throw it away first.");
  const bundle = await readGameStateBundle({ force: true });
  if (!playerIsPerson(bundle.world, bundle.game?.country)) throw new Error("This is only for a game about one person.");
  if (hasSceneInProgress(bundle.world)) throw new Error("A scene is open. End it or set it aside first.");
  return bundle;
};
export const keep = async (campaignId, bundle, { to = "", left = false } = {}) => {
  const colors = await readJson(JSON_URLS.colors, { defaultValue: {}, force: true }), { game } = bundle;
  return { colors, saved: await captureRollbackSnapshot({ campaignId, round: game.round || 1, fromDate: game.gameDate, toDate: to, game, world: bundle.world, events: bundle.events, actions: bundle.actions, chat: bundle.chats, colors, intercepts: await readInterceptsState({ force: true }).catch(() => null), left }) };
};
const busy = async (run) => { beginSimulation(); try { return await run(); } finally { endSimulation(); } };

// "Stop the Earth": from here on only space moves. The day itself is kept, to go back to whatever comes of it.
export const stopTheEarth = async () => {
  const campaignId = activeCampaignId(), bundle = await readyGame(), { game } = bundle, problem = cantStop(bundle.world, game.gameDate);
  if (problem) throw new Error(problem);
  return busy(async () => {
    if (!(await keep(campaignId, bundle, { left: true })).saved) throw new Error("This day could not be kept to come back to, so the Earth was not stopped.");
    assertCampaignUnchanged(campaignId, activeCampaignId());
    await mutateWorldState((world) => withEarthStopped(world, { date: game.gameDate, round: game.round || 1, player: game.country }).world);
    return readGameStateBundle({ force: true });
  });
};

// The page of the turns made while it is stopped: one for all of them, however many there are.
const turnOf = (world, { from, to, round }) => {
  const [last, ...before] = list(world.simulationHistory), mine = last?.mode === "space";
  return [{ date: to, eventIds: [], fallbackReason: "", fromDate: mine ? last.fromDate : from, mode: "space", plannedActions: [], rawResponse: "", round, summary: "", source: "game", storylineIds: [], toDate: to }, ...(mine ? before : list(world.simulationHistory))].slice(0, 12);
};
const skipTo = async (...of) => { try { return await spaceOnly(...of); } finally { endYears(); } };
const spaceOnly = async (bundle, to, { onProgress, signal, campaignId, start = bundle.world }) => {
  const { game } = bundle, from = game.gameDate, round = (game.round || 1) + 1, stops = () => { if (signal?.aborted) throw signal.reason ?? new DOMException("Cancelled.", "AbortError"); };
  beginYears({ from, to });
  const done = await settleSpaceSlowly(start, game.country, from, to, { round }, { rest: async (day, now) => { yearsAt(day, now); onProgress?.({ phase: "space", label: "Working in space", detail: String(day).slice(0, 4) }); await breathe(); stops(); } });
  // (Those of whoever is with him: of the others he hears when he is back.)
  const { births } = done;
  const nextGame = { ...game, gameDate: done.to, round }, changed = withSpaceChanged(bundle.world, done.world, { from, to: done.to, round, births, ofAge: done.ofAge });
  const lived = { ...changed, simulationHistory: turnOf(done.world, { from, to: done.to, round }) };
  const { colors, saved } = await keep(campaignId, bundle, { to: done.to });
  stops();
  assertCampaignUnchanged(campaignId, activeCampaignId());
  // (Only what these days changed is written, onto the game as it stands by now: anything else saved while they were worked out is left as it is.)
  const ours = Object.fromEntries(Object.entries(lived).filter(([key, value]) => value !== bundle.world[key]));
  let world = lived;
  await mutateCanonicalTurnState((now) => {
    if (now.game.gameDate !== from || (now.game.round || 1) !== (game.round || 1)) throw new Error("The game moved on while this was worked out. Nothing was written.");
    world = { ...now.world, ...ours };
    return { game: { ...now.game, gameDate: done.to, round }, world };
  }, { expectedGameId: campaignId });
  if (typeof window !== "undefined") window.dispatchEvent(new Event("oh:turn-complete"));
  // (Sooner than he asked: something needs him, up there.)
  return { ...bundle, colors, game: nextGame, world, generation: { source: "game", fallbackReason: "" }, restorePointSaved: saved, stoppedShort: done.to < to };
};
// A skip of space only, by one of the steps the date bar offers (stopped.js stepsAhead).
export const skipInSpace = async ({ step = 0, onProgress, signal } = {}) => {
  const campaignId = activeCampaignId(), bundle = await readyGame(), way = stoppedOf(bundle.world) && stepsAhead(bundle.world, bundle.game.gameDate)[step];
  if (!way) throw new Error("The Earth isn't stopped.");
  return busy(() => skipTo(bundle, way.to, { onProgress, signal, campaignId }));
};

// He flies his own ship to another world (runtime/space/age/pilot.js): the days of the way go by in space only, and the Earth stops as he leaves it. With no `place` he goes on with the
// way he is on, where something needed him in the middle of it. It makes no request.
export const flyToWorld = async ({ place = "", to = "", onProgress, signal } = {}) => {
  const campaignId = activeCampaignId(), bundle = await readyGame(), { game } = bundle, date = game.gameDate, when = { date, round: game.round || 1, player: game.country };
  const { world, due, problem } = place ? withOwnTrip(bundle.world, place, when, to) : { world: bundle.world, due: ageOf(bundle.world).him?.due };
  if (problem) throw new Error(problem);
  if (!place && !(stoppedOf(world) && due > date)) throw new Error("You are not on your way anywhere.");
  return busy(async () => {
    // (The day he left the Earth itself is kept, to go back to whatever comes of it.)
    if (!stoppedOf(bundle.world) && !(await keep(campaignId, bundle, { left: true })).saved) throw new Error("This day could not be kept to come back to, so you stayed where you are.");
    if (due > date) return skipTo(bundle, due, { onProgress, signal, campaignId, start: world });
    assertCampaignUnchanged(campaignId, activeCampaignId());
    await mutateWorldState((now) => withOwnTrip(now, place, when, to).world);
    return readGameStateBundle({ force: true });
  });
};

// The Earth goes on: from up there, or once he is home (`fly`), a turn of space only of its own where the way takes time. Then all it missed, in one skip.
export const startTheEarth = async ({ fly = false, onProgress, onEvents, signal } = {}) => {
  const campaignId = activeCampaignId();
  let bundle = await readyGame();
  if (!stoppedOf(bundle.world)) throw new Error("The Earth isn't stopped.");
  if (fly && himOn(bundle.world, bundle.game.gameDate)) {
    const { world, due, problem } = goingHome(bundle.world, bundle.game.gameDate);
    if (problem) throw new Error(problem);
    if (due > bundle.game.gameDate) bundle = await busy(() => skipTo(bundle, due, { onProgress, signal, campaignId, start: world }));
    // (Something came up on the way: it is his to answer first.)
    if (bundle.stoppedShort) return bundle;
  }
  // No day has gone by: it was never stopped.
  if (stoppedOf(bundle.world).since >= bundle.game.gameDate) return busy(async () => { await mutateWorldState((world) => withEarthGoing(fly ? goingHome(world, bundle.game.gameDate).world : world)); return { ...(await readGameStateBundle({ force: true })), justGoing: true }; });
  return simulateTimelineJump({ home: fly ? "fly" : true, onProgress, onEvents, signal });
};

// The day he stopped the Earth, as it was: whatever he did since, coming home as well, is taken back.
export const backToTheDayYouLeft = () => rollBackToSnapshot(0, { left: true });
