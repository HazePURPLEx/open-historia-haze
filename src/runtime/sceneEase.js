/*! Open Historia — how used to him she is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "How can we come up with a system that takes this into account over time, some enjoy, some really really enjoy, some
// find it tough first times" (HazePURPLEx, 2026-12-16). Three things on her profile (household.js normalizeProfile): how
// much experience she has, what she makes of his size, and how used to him she is (0 to 100), which each night with him
// moves by how he was with her. By her experience, never her age. What his size is stays in the Bedroom's His body, in
// his words; nothing is said here where that is empty. Pure.

const list = (value) => (Array.isArray(value) ? value : []);
export const EXPERIENCE = Object.freeze({ none: "None yet", some: "Some", plenty: "Plenty" });
export const SIZE_TASTE = Object.freeze({ loves: "Loves it", likes: "Likes it", unbothered: "Not bothered", lot: "Finds it a lot" });
const START = { none: 5, some: 30, plenty: 60 };
const bounded = (value) => Math.max(0, Math.min(100, Math.round(value)));

export const easeOf = (profile) => (Number.isFinite(profile?.ease) ? profile.ease : START[profile?.experience] ?? 30);
// After a night: a gentle one (slow, or checking in with her) brings her on most; rushing one who is not used to him yet
// sets her back. His settings as each move carried them (scene.js sceneMessage), and the screen's own button.
export const easeAfter = (profile, scene) => {
  const asked = list(scene?.beats).map((beat) => String(beat?.asked ?? ""));
  // (A beat keeps its pace as a field of its own now: sceneNight.js.)
  const gentle = asked.filter((move, at) => scene.beats[at]?.how?.pace === "gentle" || /pace: (?:slow|gentle)/.test(move) || /^Check in with her/.test(move) || /^Let her lead/.test(move)).length;
  // Rushed: "Fuck rough". Intense is where every scene starts now ("default scenes need faster", HazePURPLEx,
  // 2026-12-18), so it no longer counts against her.
  const rushed = asked.filter((move) => /^Fuck rough\b/.test(move)).length;
  const now = easeOf(profile);
  const gain = 12 + Math.min(10, gentle * 3) + ({ loves: 8, likes: 4, lot: -5 }[profile?.size] || 0) - (now < 40 ? Math.min(18, rushed * 4) : 0);
  return bounded(now + gain);
};
export const easeText = (name, profile) => {
  const now = easeOf(profile);
  const how = now < 25 ? "he is a lot for her: she needs time, says when it is too much, and settles when he goes slowly, checks in or does what she likes; rushed, it is uncomfortable and she stops him"
    : now < 50 ? "she is still getting used to him: a while to settle, then it is good, better than she expected"
      : now < 75 ? "she is comfortable with him and knows how she likes him" : "she is used to him, takes what she wants of him and enjoys it openly";
  return `${name} and his size (His body): ${[
    profile?.experience ? `her experience before him: ${EXPERIENCE[profile.experience].toLowerCase()}` : "",
    profile?.size ? { loves: "it thrills her, nerves or not", likes: "she likes it", unbothered: "it is not what she cares about, and she may say so", lot: "it is more than she would choose, so she likes it taken easy" }[profile.size] : "",
    `how used to him she is, ${now} of 100: ${how}`,
  ].filter(Boolean).join("; ")}.`;
};
