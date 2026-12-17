/*! Open Historia — her spot: the one position where he fits her best © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One more of the sex features he asked for, none of them negative (HazePURPLEx, 2026-12-17). Every woman has one
// position, among the Bedroom's own, where the shape and size of him land exactly right. Neither of them knows which: it
// is found by trying, the night it is found is a moment, and from then on it is hers. Worked out from her name, so it is
// the same whenever it is asked. Pure.
const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLocaleLowerCase();
const seedOf = (text) => [...String(text ?? "")].reduce((sum, letter) => (Math.imul(sum, 31) + letter.codePointAt(0)) >>> 0, 11);

// The positions it may be: the Bedroom's practices for two, never a finish; those under the same label as its first one
// where it labels them ("Sex", not "Oral (him)").
export const spotPositions = (bedroom) => {
  const two = list(bedroom?.practices).filter((practice) => !practice.finish && !(practice.women > 1));
  const label = two.find((practice) => practice.label)?.label;
  return (label ? two.filter((practice) => practice.label === label) : two).map((practice) => practice.name);
};
export const secretSpotOf = (bedroom, name) => { const all = spotPositions(bedroom); return all.length > 1 && clean(name) ? all[seedOf(fold(name)) % all.length] : ""; };
export const spotKnown = (profile) => clean(profile?.spot);
// { found, tried, of }: what the scene screen shows of it.
export const spotState = (bedroom, profile) => {
  const all = spotPositions(bedroom);
  return { found: spotKnown(profile), tried: list(profile?.tried).filter((name) => all.some((other) => fold(other) === fold(name))).length, of: all.length };
};
const actsOf = (scene) => [...new Set(list(scene?.beats).flatMap((beat) => list(beat.acts)).map(clean).filter(Boolean))];
// What a beat is told: a move into her position for the first time is the finding of it; into it again, it is hers.
// `asked`: his move. i18n-ignore: the model's instructions, never shown.
export const spotText = (scene, household, asked) => {
  const move = fold(asked);
  return list(scene?.with).map((name) => {
    const profile = list(household?.profiles).find((entry) => fold(entry?.name) === fold(name));
    const spot = spotKnown(profile) || secretSpotOf(household?.bedroom, name);
    if (!spot || !move.startsWith(fold(spot))) return "";
    const already = spotKnown(profile) || actsOf(scene).some((act) => fold(act) === fold(spot));
    return already ? `${spot} is ${name}'s: the angle of him lands exactly right in her there, and she gets there faster than any other way.`
      : `Nobody knew it until now: ${spot} is ${name}'s. The size and the angle of him land exactly where she needs them, and it takes her completely by surprise. Let this beat be the finding of it.`;
  }).filter(Boolean).join(" ");
};
// Her profile after the night: the positions tried, and her spot once it was one of them.
export const withSpots = (profile, bedroom, scene, name) => {
  const all = spotPositions(bedroom);
  const now = actsOf(scene).map((act) => all.find((position) => fold(position) === fold(act))).filter(Boolean);
  if (!now.length) return profile;
  const spot = secretSpotOf(bedroom, name);
  return { ...profile, tried: [...new Set([...list(profile?.tried), ...now])], ...(!spotKnown(profile) && now.includes(spot) ? { spot } : {}) };
};
