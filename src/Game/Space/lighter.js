/*! Open Historia — a lighter picture of space for slower computers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The setting beside Reduce motion (GameUI/settings.jsx): the lighter picture always, never, or by itself where space runs slowly, which is measured
// here from the time between one picture and the next. What draws space asks lookNow() how to draw and tells a pace of its own every gap.
import { isConstrainedDevice } from "../../runtime/deviceProfile.js";
import { getMapSettingValue, MAP_SETTING_KEYS } from "../../runtime/mapSettings.js";

// The full picture first, each after it lighter. `sharp`: at most this many dots of the picture to one of the page's; `stars`: how much of the stars
// is drawn; `turns`: whether a world turns by itself (never under Reduce motion, whatever this says).
export const LOOKS = Object.freeze([{ sharp: 2, stars: 1, turns: true }, { sharp: 1, stars: 0.5, turns: false }, { sharp: 0.7, stars: 0.25, turns: false }].map(Object.freeze));
// Slow is under 25 pictures a second (ms between two): a screen that only shows 30 is not a slow computer. Judged on the middle gap of a stretch, so
// that one long wait is nothing, and only when two stretches running are slow. The first after a beginning or a change is not counted.
export const PACE = Object.freeze({ slow: 40, stretch: 2500, least: 5, running: 2, longest: 1000 });

const listeners = new Set();
let found = 0;
const tell = () => { for (const listener of [...listeners]) listener(lookNow()); };
export const choiceNow = () => { const kept = getMapSettingValue(MAP_SETTING_KEYS.spaceLighter, "auto"); return kept === "on" || kept === "off" ? kept : "auto"; };
// Which of LOOKS a choice gives, with what was found of this computer in this sitting. (A phone begins with the lighter one.)
export const lookFor = (choice, slowBy, small = false) => (choice === "off" ? 0 : Math.max(choice === "on" || small ? 1 : 0, Math.min(slowBy, LOOKS.length - 1)));
export const lookNow = () => LOOKS[lookFor(choiceNow(), found, isConstrainedDevice())];
// Whether it was made lighter by itself, for the settings to say.
export const foundSlow = () => choiceNow() === "auto" && found > 0;
// Told of every change, by the setting or by the pace: `take(look)`. Gives back how to stop.
export const onLook = (take) => {
  const changed = () => take(lookNow());
  listeners.add(take); globalThis.window?.addEventListener?.("mapSettings:updated", changed);
  return () => { listeners.delete(take); globalThis.window?.removeEventListener?.("mapSettings:updated", changed); };
};
export const forgetPace = () => { found = 0; tell(); };

// One for each time space is opened: called with every gap in ms, and `busy` while a world is being made or the ground fetched, which says nothing of
// how the picture itself runs. One step lighter each time it is found slow; never heavier again in the same sitting, or it would go to and fro.
export const createPace = () => {
  let gaps = [], sum = 0, slow = 0, settling = true;
  const afresh = () => { gaps = []; sum = 0; };
  return (gap, busy = false) => {
    if (busy || choiceNow() === "off") { afresh(); slow = 0; return; }
    gaps.push(gap); sum += Math.min(gap, PACE.longest);
    if (sum < PACE.stretch || gaps.length < PACE.least) return;
    const middle = [...gaps].sort((a, b) => a - b)[gaps.length >> 1]; afresh();
    if (settling) { settling = false; return; }
    slow = middle > PACE.slow ? slow + 1 : 0;
    const at = LOOKS.indexOf(lookNow());
    if (slow < PACE.running || at >= LOOKS.length - 1) return;
    found = at + 1; slow = 0; settling = true; tell();
  };
};
