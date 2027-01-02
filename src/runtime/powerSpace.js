/*! Open Historia — what a power of the player's does up in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Picked on the power's own page (`space`, one of POWER_SPACE), or by what the game does of it on the Earth (`act`, character.js POWER_ACTS) where nothing was picked. Never by its name:
// a scenario gives its powers theirs as data, and any power of any player can have one. One that is switched off does nothing up there either.
//
//   go     there at once (space/age/teleport.js)                      fly    a pilot and a gunner aboard, beside the crew (space/age/crewed.js)
//   heal   mends one of the crew (space/age/crewed.js)                mend   an engineer aboard, the same way
//   face   let in as somebody else (stations.js, police.js)           lead   leads whatever fights beside the player (battles.js)
//   bubble nothing hurts the ship he flies for a while (Game/Space/fly/battle/powers.js), and there too:   leaps   strikes one enemy ship after another   slows   all but he goes slower
//   The same three work on foot, and there alone   floats   he flies (Game/Space/made/powers/walkPowers.js)
//   luck   chance never goes against the player (battles.js, police.js)   liked  thought better of by whoever the player meets in person (him.js)
//
// What holds each of them back is on the Rules & AI page (rules/numbers.js SPACE_POWERS). Nothing here is told to the AI. Pure.

/** What there is to pick, as the page has it: { <key>: { name, says } }. "" goes by `act`. */
export const POWER_SPACE = Object.freeze({
  "": Object.freeze({ name: "As on the Earth", says: "" }),
  none: Object.freeze({ name: "Nothing", says: "" }),
  go: Object.freeze({ name: "Takes you there at once", says: "Up in space you can be on another world at once. Press Teleport there on its card, or name it when you use the power." }),
  heal: Object.freeze({ name: "Heals your crew", says: "Anybody hurt in your crew is well again at once. Press Heal on their card, or name them when you use the power." }),
  face: Object.freeze({ name: "Gets you in with another face", says: "While you go by one of your identities, every station lets you in, and police put no price on your head." }),
  fly: Object.freeze({ name: "Flies and aims your ship", says: "The ship you fly turns and aims as if the best pilot and gunner were aboard, beside your crew." }),
  mend: Object.freeze({ name: "Mends your ship", says: "The ship you fly mends as if the best engineer were aboard, beside your crew." }),
  lead: Object.freeze({ name: "Leads your fleets", says: "Fleets that fight beside you fight as if a good admiral led them." }),
  luck: Object.freeze({ name: "Brings you luck", says: "In a battle your fleets fight without you, chance never goes against you. Police look through your ship less often." }),
  bubble: Object.freeze({ name: "Shields your ship", says: "In a battle you fly yourself, press Z and nothing can hurt your ship for a while. On foot, Z keeps everything off you." }),
  leaps: Object.freeze({ name: "Strikes ships in a row", says: "In a battle you fly yourself, press G and it leaps from one enemy ship in front of you to the next. On foot, G strikes whoever you look at and leaps on." }),
  slows: Object.freeze({ name: "Slows time in a battle", says: "In a battle you fly yourself, press B and everything but you slows down for a while. On foot, hold B." }),
  floats: Object.freeze({ name: "Lets you fly", says: "On foot in a city on another world, hold Space and you fly." }),
  liked: Object.freeze({ name: "Makes peoples like you", says: "A people thinks better of you once you come to its star yourself." }),
});
const BY_ACT = Object.freeze({ go: "go", heal: "heal", face: "face", build: "mend" });
/** What one does up there: a key of POWER_SPACE, never "". */
export const powerInSpace = (power) => (power?.space && Object.hasOwn(POWER_SPACE, power.space) ? power.space : BY_ACT[power?.act] || "none");

const list = (value) => (Array.isArray(value) ? value : []), settings = (power) => String(power?.settings ?? "").split(/[,;]/).map((one) => one.trim().toLowerCase()).filter(Boolean);
const isOff = (power) => settings(power).length > 0 && String(power.setting ?? "").trim().toLowerCase() === "off";
/** The first power of the player's that does this up there and isn't switched off, or null. */
export const spacePower = (world, kind) => list(world?.character?.powers).find((power) => power?.name && powerInSpace(power) === kind && !isOff(power)) || null;
/** Whether one is set as high as it goes: the last of its settings, or it has none. */
export const isFull = (power) => { const all = settings(power); return !all.length || String(power.setting ?? "").trim().toLowerCase() === all.at(-1); };
const ofHis = (world, all) => all.flatMap((does) => { const power = spacePower(world, does); return power ? [{ does, name: power.name }] : []; });
/** What his powers do in a battle he flies himself: [{ does, name }], those of battle/powers.js, each once. */
export const battlePowers = (world) => ofHis(world, ["bubble", "leaps", "slows"]);
/** What they do where he walks: [{ does, name }], those of made/powers/walkPowers.js, each once. */
export const footPowers = (world) => ofHis(world, ["leaps", "bubble", "slows", "floats"]);
