/*! Open Historia — somebody of his family goes on in his place: the turn of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What goes on with the heir is runtime/heirs/succession.js's; this reads the game and writes it. It is a turn of its own, on the same day: a restore point
// first, so that Undo brings all of it back, and the one write every turn has. It makes no request.
import { JSON_URLS, readJson } from "../../runtime/assets.js";
import { assertCampaignUnchanged } from "../../runtime/campaignGuard.js";
import { mutateCanonicalTurnState } from "../../runtime/gameState.js";
import { carriedOn } from "../../runtime/heirs/succession.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";
import { activeCampaignId } from "./gameplay.js";
import { beginSimulation, endSimulation } from "./simulationStatus.js";
import { keep, readyGame } from "./spaceSkip.js";

/** `heir`: their key on the family tree. `how`: "handed", he lives on, or "died", on this day. */
export const carryOnAs = async ({ heir, how }) => {
  if (inSharedGame()) throw new Error("This can't be done in a shared game.");
  const campaignId = activeCampaignId(), bundle = await readyGame(), { game } = bundle;
  // (Said before anything is written.)
  carriedOn(bundle, { heir, how });
  beginSimulation();
  try {
    const { colors, saved } = await keep(campaignId, bundle, { to: game.gameDate });
    if (!saved) throw new Error("This day could not be kept to come back to, so nothing was changed.");
    assertCampaignUnchanged(campaignId, activeCampaignId());
    let name = "";
    await mutateCanonicalTurnState((now) => {
      if (now.game.gameDate !== game.gameDate || (now.game.round || 1) !== (game.round || 1) || now.game.country !== game.country) throw new Error("The game moved on while this was worked out. Nothing was written.");
      const done = carriedOn({ ...now, colors: now.colors || colors }, { heir, how }); ({ name } = done);
      return { game: { ...done.game, round: (now.game.round || 1) + 1 }, world: done.world, actions: done.actions, chats: done.chats, colors: done.colors };
    }, { expectedGameId: campaignId });
    if (typeof window !== "undefined") window.dispatchEvent(new Event("oh:turn-complete"));
    return { name };
  } finally { endSimulation(); }
};
