/*! Open Historia — time that runs by itself: the stretches worked out ahead © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// While time runs, the days ahead are worked out a stretch at a time (liveDays.js), before the date on the screen gets there. This keeps them: where the
// date is, the stretches ahead of it, and what is still to be written into the save. It lives in a worker (liveWorker.js) and is asked by the page
// (liveClient.js):
//
//   begin   the game as the save has it; with `fresh`, a new round begins here. `was`: `world` has something of his in it that isn't saved yet (a flight he
//           sets off on), and this is the save's: it is written with the first of the days
//   next    the stretch after the last one worked out          → { from, to, stop, events, cards }; `until`: no further than that day; `cards`: those of a
//           life without the AI that came in it (lifeCards/deal.js), told under the date as an event is: { id, date, title }
//   land    the date has come to `to`: a stretch's end, or a day within one (he paused), which is then worked out to that day
//   take    everything since the save was last written          → { world: only what changed, game, events }
//
// Pure, but for what it keeps.
import { normalizeWorldState } from "../gameState.js";
import { himOn } from "../space/age/him.js";
import { choicesOf } from "../space/age/waits.js";
import { rivalsWaiting } from "../space/owners/waits.js";
import { stoppedOf } from "../space/age/stopped.js";
import { cardsCame } from "../lifeCards/deal.js";
import { schemesCame } from "../schemes/deal.js";
import { advancePoliticalBackgroundSimulation } from "../politicalBackground.js";
import { advancePoliticalBackgroundKernel } from "../politicalBackgroundKernel.js";
import { takeLimits } from "../rules/numbers.js";
import { landRead } from "../warLand.js";
import { cantRun, liveDays, nextStretch } from "./liveDays.js";

const list = (value) => (Array.isArray(value) ? value : []);
const openCards = (world) => [...list(world?.nativeEvents?.pending).map((card) => card?.occurrenceId), ...list(world?.lifeCards?.open).map((card) => card?.id), ...list(world?.schemes?.open).map((card) => card?.id), ...(world?.hisSpace?.age ? choicesOf(world).open.filter((one) => one.stops === true).map((one) => one.id) : []), ...rivalsWaiting(world).filter(({ stops }) => stops).map(({ id }) => id)];

export const makeChain = () => {
  let options = {}, start = null, written = null, at = null, ahead = [], unwritten = [];
  const lastOf = () => (ahead.length ? ahead[ahead.length - 1].bundle : at);
  // The days from `bundle` to `to`, with what the politics of every country make of them (politicalBackground.js), as a skip has it.
  const lived = async (bundle, to) => {
    const { regions = [], groups = true, ...given } = options, run = liveDays(bundle, { ...given, to, round: options.round, since: start });
    if (stoppedOf(bundle.world)) return { bundle: { world: run.world, game: run.game, births: run.births, ofAge: run.ofAge }, events: run.events };
    const politics = await advancePoliticalBackgroundSimulation({ world: run.world, previousWorld: bundle.world, events: run.events, regionCatalog: regions, fromDate: bundle.game.gameDate, toDate: to, round: options.round, groups, backgroundAdvance: async (asked) => advancePoliticalBackgroundKernel(asked) });
    // (It hands back a copy of the whole world: only what is its own is taken, so that what these days left alone is seen to be the same.)
    const { politicalActors, politicalSimulation } = politics.world;
    return { bundle: { world: politics.skipped && politicalSimulation === run.world.politicalSimulation ? run.world : { ...run.world, politicalActors, politicalSimulation }, game: run.game }, events: run.events };
  };
  const asks = {
    async begin({ world, game, given, fresh = false, was = null }) {
      // (The most of a thing this game allows, as normalizeWorldState has it on the page: without it a record longer than the usual most would be cut.)
      takeLimits(world);
      if (given) options = { ...given, land: landRead(given.land), rolls: {} };
      at = { world, game, ...(fresh ? {} : { births: at?.births, ofAge: at?.ofAge }) }; written = was ? { world: was, game } : at; ahead = []; unwritten = [];
      options.round = (Number(game.round) || 1) + (fresh ? 1 : 0);
      if (fresh || !start) start = { world: was || world, date: game.gameDate };
      return {};
    },
    async next({ month = false, until = "" }) {
      const from = lastOf(), { to, stops } = nextStretch(from.world, { from: from.game.gameDate, beats: options.beats, player: from.game.country, month, until, fired: from.game.scriptedEventState || {}, rolls: options.rolls, start: from.game.startDate || "" }), cant = cantRun(from, to, options);
      if (cant || to <= from.game.gameDate) return { from: from.game.gameDate, to: from.game.gameDate, stop: { name: cant || `Time stopped: ${stops.name}.` }, events: [] };
      const run = await lived(from, to), had = new Set(openCards(from.world)), card = openCards(run.bundle.world).find((one) => !had.has(one)), cards = [...cardsCame(run.bundle.world, had), ...schemesCame(run.bundle.world, had)];
      ahead.push(run);
      // (Space alone may end sooner: something up there needs him, or he is home.)
      const { gameDate } = run.bundle.game;
      if (gameDate < to) return { from: from.game.gameDate, to: gameDate, stop: { name: himOn(run.bundle.world, gameDate) ? "Time stopped: something up there needs you." : "Time stopped: you are home." }, events: [] };
      return { from: from.game.gameDate, to, stop: stops ? { name: stops.vote ? `Time stopped on the day of a vote: ${stops.name}.` : `Time stopped: ${stops.name}.` } : card ? { name: "Time stopped: something needs your answer." } : null, events: run.events, cards };
    },
    async land({ to }) {
      while (ahead.length && ahead[0].bundle.game.gameDate <= to) { const run = ahead.shift(); at = run.bundle; unwritten.push(...run.events); }
      ahead = at.game.gameDate < to ? [] : ahead;
      if (at.game.gameDate < to) { const run = await lived(at, to); at = run.bundle; unwritten.push(...run.events); }
      return { date: at.game.gameDate };
    },
    async take() {
      const same = (key) => at.world[key] === written.world[key] || JSON.stringify(at.world[key]) === JSON.stringify(written.world[key]);
      const changed = Object.keys(at.world).filter((key) => !same(key)), world = changed.length ? normalizeWorldState(at.world) : at.world, events = unwritten;
      const { gameDate, round, scriptedEventState } = at.game;
      written = at; unwritten = [];
      return { world: Object.fromEntries(changed.filter((key) => key in world).map((key) => [key, world[key]])), game: { gameDate, round, ...(scriptedEventState ? { scriptedEventState } : {}) }, events };
    },
  };
  // One thing at a time, in the order they were asked.
  let before = Promise.resolve();
  return (what, message = {}) => { const answer = before.then(() => asks[what](message)); before = answer.catch(() => {}); return answer; };
};
