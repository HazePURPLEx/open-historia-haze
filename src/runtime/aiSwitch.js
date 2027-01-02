/*! Open Historia — playing without the AI: the one switch © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The AI is a choice: a whole life can be played with none at all. One switch for the
// device, in Settings, AI, and offered where a key is asked for. While it is on no request leaves the game: Game/AI/main.jsx callAI refuses every one of
// them with the words below, whatever asks, and what the game asks by itself (posts after a skip, a text, the idle pulse) doesn't ask. A time skip is
// then worked out by the game alone (Game/AI/gameplay.js simulateTimelineJump).
//
// Not in a shared game, whose rounds are written by the host's AI for everybody: there the switch does nothing.
import { inSharedGame } from "../multiplayer/client/sharedGameBridge.js";
import { hostingSharedGame } from "./humanPolities.js";
import { getMapSetting, MAP_SETTING_KEYS, setMapSetting, useMapSetting } from "./mapSettings.js";

export const AI_OFF_SAID = "You're playing without AI, so this can't answer. You can turn the AI on in Settings → AI.";

// Some days are worked out by the game alone whatever the switch says (Game/AI/carryOn.js runOnFor): nothing is asked of the AI while they are.
let alone = 0;
export const byTheGameAlone = async (run) => { alone += 1; try { return await run(); } finally { alone -= 1; } };

const shared = () => inSharedGame() || hostingSharedGame();
export const aiOff = () => { if (alone) return true; try { return getMapSetting(MAP_SETTING_KEYS.playWithoutAi) && !shared(); } catch { return false; } };
export const playWithoutAi = (on) => setMapSetting(MAP_SETTING_KEYS.playWithoutAi, Boolean(on));
export const useAiOff = () => useMapSetting(MAP_SETTING_KEYS.playWithoutAi) && !shared();

// What every request is met with while it is off. `aiOff`: for whoever would log it as a fault.
export const aiOffError = () => Object.assign(new Error(AI_OFF_SAID), { aiOff: true });
