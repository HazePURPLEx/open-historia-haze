/*! Open Historia — the game's country, day and round, for Plan © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";

const selectGame = (game) => ({ country: String(game?.country ?? ""), gameDate: String(game?.gameDate ?? ""), round: Number(game?.round) || 0 });
export const usePlanDate = () => useRuntimeState("game", selectGame);
