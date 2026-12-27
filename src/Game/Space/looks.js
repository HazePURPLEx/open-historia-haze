/*! Open Historia — when he last looked at what his governors did © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Kept on this device, per game: so that a look is no change to the game, and an Undo has nothing of it to put back. What is kept of one: did.js lookOf.
import { getLibraryState } from "../../runtime/library.js";
import { sinceLook } from "../../runtime/space/age/did.js";

const KEY = "oh:governor-looks", GAMES = 12, POSTS = 60;
const read = () => { try { const raw = JSON.parse(localStorage.getItem(KEY) || "{}"); return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {}; } catch { return {}; } };
const gameNow = () => { try { return String(getLibraryState()?.activeGameId ?? "").trim() || "game"; } catch { return "game"; } };
/** The look to tell from, or null at his first. */
export const lastLook = (post, now) => sinceLook(read()[gameNow()]?.[post], now).from;
/** He has seen it. (The newest games and posts are kept.) */
export const looked = (post, now) => {
  const all = read(), game = gameNow(), { [game]: had = {}, ...games } = all, { [post]: old, ...posts } = had, { keep } = sinceLook(old, now);
  try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries([...Object.entries(games), [game, Object.fromEntries([...Object.entries(posts), [post, keep]].slice(-POSTS))]].slice(-GAMES)))); } catch { /* Nothing can be kept here: the card tells from the first day on. */ }
};
