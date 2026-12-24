/*! Open Historia — the scene's bars, by their old names © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The two bars were worked out here from 18 to 24 December 2026. They are the night's now (sceneNight.js, docs/integration/
// the-night/README.md), with everything else on the scene screen; these are its functions under the names they had, for
// whoever still calls them with a household and a character in place of the world.
//
//   barsAhead(scene, household, character, { asked, how, turn })  nightAhead: what a beat reaches, and who finishes in it
//   barsText(ahead)                                                the line a beat is told
//   withBarsPushed(beat, ahead, { scene, household, character })   withNight: the answer's beat, held to it
//   withBarsHeld(beat, scene)                                      a beat without contact: every bar where it was
//   depthCap(household, name)                                      how far she is used to going tonight, 0 to 100
//
// What changed for a caller: his bar at 100 is the edge, not a finish (`ahead.edge`), until he lets go; and a number the
// answer gives for a bar is not read. Pure, and runs in bare node.
import { AFTER_FINISH_MOST, normalizeScene } from "./scene.js";
import { nightAhead, withNight } from "./sceneNight.js";
import { hasSize, profileOf, takesOf } from "./sizeImpact.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const AFTER_HER_MOST = 15;

export const depthCap = (household, name) => (hasSize(household) ? takesOf(profileOf(household, name)) : 100);
export const barsAhead = (scene, household, character, { asked = "", how = null, turn = null } = {}) => (list(scene?.beats).length ? nightAhead({ household, character }, scene, { asked, how, turn }) : null);
export const barsText = (ahead) => ahead?.line || "";
export const withBarsPushed = (beat, ahead, { scene, household, character, how = null } = {}) => (ahead && beat ? withNight(beat, ahead, { world: { household, character }, scene, how }) : beat);

// A beat with no sexual contact in it (they talk, rest or stop): every bar stays where the last beat left it, whatever
// the answer wrote, so a word with her doesn't start them both again from nothing.
const himNow = (last) => (list(last?.came).includes("Him") ? Math.min(last?.him ?? 0, AFTER_FINISH_MOST) : last?.him ?? 0);
const herNow = (last, name) => {
  const pct = list(last?.women).find((woman) => fold(woman.name) === fold(name))?.pct ?? 0;
  return list(last?.came).some((who) => fold(who) === fold(name)) ? Math.min(pct, AFTER_HER_MOST) : pct;
};
export const withBarsHeld = (beat, scene) => {
  const last = normalizeScene(scene)?.beats.at(-1);
  if (!last) return beat;
  return { ...beat, him: himNow(last), women: list(beat.women).map((woman) => ({ ...woman, pct: herNow(last, woman.name) })) };
};
