/*! Open Historia — powers ready to add, and their settings © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "I want your uniqueness you described, your fixes and powers to matter" (HazePURPLEx, 2026-12-16). The powers he chose
// for himself that evening, each passing as something ordinary, to add on the Powers tab with one press and change as he
// likes (a power's words are his own: runtime/character.js normalizePower). Their settings are picked on the scene
// screen or the Powers tab. `has`: a power of that name he has already only gets its settings. Pure.

export const READY_POWERS = Object.freeze([
  { name: "The Creamer", has: true, settings: "Off, Low, Full", setting: "Full" },
  { name: "Open Ears", has: true, settings: "Off, On", setting: "Off" },
  {
    name: "The Grip", scene: true, settings: "Off, Low, Slow waves, Flutter, Hold", setting: "Slow waves",
    does: "With him inside her, her body holds on to him and draws him deeper by itself, even when they are both still. Low: faint. Slow waves: long and deep, building her up. Flutter: quick and light. Hold: it grips and stays until one of them gives in. It feels as good to her as to him, gets stronger as they get closer, and tightens when he does or says something she loves, even if she is hiding it. It is a little different with each woman, and the same with her every time.",
    limits: "It lets go the moment either of them wants to stop. It never changes what she wants. To her they simply fit.",
  },
  {
    name: "Three Lives", scene: true, settings: "Off, Warlord, Architect, Paragon", setting: "Off",
    does: "One of the men he has been comes to the front and changes how he talks, moves and treats her. Warlord: raw, rough and in charge. Architect: calm and exact, says what is going to happen and makes her wait for it. Paragon: gives her all his attention, as if nobody else exists.",
    limits: "She still says yes or no to any of it. To her he is in a different mood tonight.",
  },
  {
    name: "Echo", scene: true, settings: "Off, On", setting: "Off",
    does: "The best moment of the night comes back through her later, like an aftershock: seconds after, or the next day when she thinks of him.",
    limits: "Once a night. To her it is only the memory of it.",
  },
  {
    name: "Magnetism", settings: "Off, Low, Full", setting: "Full",
    does: "People notice him wherever he is: heads turn, strangers find a reason to talk to him, people lose their thread, some are jealous. Those who know him catch themselves looking. Low: now and then. Full: every room.",
    limits: "It makes people look, never like him, want him or agree to anything: that is up to them, and some are unmoved or taken. It passes as plain good looks.",
  },
]);
// Which of them his sheet has room for: { power, add } where add false only gives one he has its settings. `bedroom`:
// whether his game keeps one, without which those for a scene are not offered.
export const readyPowersFor = (powers, { bedroom = false } = {}) => READY_POWERS.map((power) => {
  const own = (Array.isArray(powers) ? powers : []).find((entry) => String(entry?.name ?? "").trim().toLowerCase() === power.name.toLowerCase());
  if (own ? own.settings : power.has || (power.scene && !bedroom)) return null;
  return own ? { power, add: false, record: { ...own, settings: power.settings, setting: power.setting } } : { power, add: true, record: { name: power.name, does: power.does, limits: power.limits, settings: power.settings, setting: power.setting, secret: true, ...(power.scene ? { scene: true } : {}) } };
}).filter(Boolean);
