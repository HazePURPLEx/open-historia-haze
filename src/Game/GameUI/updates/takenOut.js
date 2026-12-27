/*! Open Historia — updates told of what has been taken out since © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The history of updates (UpdateHistory.jsx) leaves these out: the whole update, or "<id>#<n>" for its n-th banner
// only, as a release's refs are written. The notices themselves stay in notes.js, so an id that shipped is never
// used again.

// Playing with others ("our game is purel single player", HazePURPLEx, 2026-12-27).
export const TAKEN_OUT = Object.freeze([
  "2026-10-play-together#0",
  "2026-10-discord-invites",
  "2026-10-shared-secrets",
  "2026-11-shared-game-diplomacy",
  "2026-11-shared-game-replies",
  "2026-11-shared-games-fixes",
]);

export const withoutTakenOut = (updates, refs = TAKEN_OUT) => {
  const gone = new Set(refs);
  return updates.filter((update) => !gone.has(update.id)).flatMap((update) => {
    const banners = update.banners?.filter((_banner, at) => !gone.has(`${update.id}#${at}`));
    if (!banners || banners.length === update.banners.length) return [update];
    return banners.length ? [{ ...update, banners }] : [];
  });
};
