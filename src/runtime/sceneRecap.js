/*! Open Historia — non-graphic scene transitions and Advisor recaps; see LICENSE. */
// These presentation strings do not alter the scene's event counters or
// record schema. No separate generation is needed for the opening card or
// an unavailable recap.
const clean = value => String(value ?? "").replace(/\s+/g, " ").trim();
const participants = scene => {
  const names = (Array.isArray(scene?.with) ? scene.with : []).map(clean).filter(Boolean);
  if (!names.length) return "the participants";
  return names.length < 2 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
};
const setting = scene => {
  const place = clean(scene?.place);
  return place ? ` — ${place}` : "";
};

export const sceneOpeningText = scene =>
  `Meeting with ${participants(scene)}${setting(scene)}. Continue on the scene screen.`;

// The existing ending task still owns its record fields; direct its
// Advisor-facing narrative only. Keep the recap non-graphic and use
// evidence instead of inventing the characters' decisions or emotions.
export const SCENE_RECAP_REQUEST = [
  "The scene has ended. Write its summary and the night's records.",
  "For the Advisor-facing summary only, write a brief, non-graphic account of the actual meeting.",
  "Open with a concrete fact from the scene, such as its setting, an established decision, a revealing exchange or a change in the relationship. Choose whichever genuinely matters here rather than repeating a fixed introduction.",
  "Reflect the participants as individuals: distinguish their established perspectives or choices if those were shown. Do not invent reactions, dialogue, events, motives, or relationship changes merely to provide variety.",
  "End on the actual result, an evidenced unresolved question, or the simple fact that nothing further was established. Avoid boilerplate and repeated stock endings. Two to four sentences is enough.",
  "Keep explicit physical details out of the summary. The other structured fields retain their existing contracts; do not use the summary to introduce record changes."
].join(" ");

// A truthful presentation when no generated summary could be obtained.
// Never manufacture an outcome or have another model try to fill it in.
export const unavailableSceneRecap = scene => {
  const count = Array.isArray(scene?.beats) ? scene.beats.length : 0;
  const place = clean(scene?.place);
  return `The meeting with ${participants(scene)} ended after ${count} recorded ${count === 1 ? "exchange" : "exchanges"}.${place ? ` Setting: ${place}.` : ""} A written recap was unavailable.`;
};
