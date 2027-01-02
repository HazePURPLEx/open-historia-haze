/*! Open Historia — the words of a red desert's finds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every word a player reads, and nothing else. Nothing here is told to the AI.
export const MARKS = Object.freeze({ recorder: "Crashed ship", hollow: "Hollow under the sand", pillar: "Old pillar", star: "Fallen star", bones: "Uncovered by the storm", clock: "The hall", rover: "Your rover" });
export const AIMS = Object.freeze({
  look: "Your scan found three things. Follow the marks.", wait: "The next storm reaches the pillars in {n}.", none: "No storm is on its way to the pillars this week.", comes: "A storm is about to reach the pillars. Get close to them, or find shelter.",
  wake: "The pillars are awake. Touch all three before the wind drops.", shelter: "Your suit is giving out. Get behind something big.", rises: "Something is coming up.", inside: "Go in.", home: "Take it with you, to your rover or your ship.", done: "You have it.",
});
/** An aim with how long it still is until the next storm: an hour there goes by in a minute while he walks or flies. */
export const aimed = (words, due) => words.replace("{n}", due === null ? "" : due < 1.5 ? "about an hour" : due < 40 ? `about ${Math.round(due)} hours` : `about ${Math.round(due / 24)} days`);
export const DOES = Object.freeze({ recorder: "Play the ship's recorder", star: "Break off a piece", bones: "Look closer", pillar: "Touch the pillar", asleep: "The pillar is cold and dark", clock: "Take it" });
export const SAYS = Object.freeze({
  recorder: ["The ship's recorder", "“Day 41. We know now what the three pillars are for. They only wake while a storm blows. Touch all three in the same storm and the ground between them opens. We managed two. Then the wind dropped, and they went dark. We are going out again tomorrow.”"],
  star: ["A piece of a fallen star", "Iron and nickel, older than this planet. It is still warm on the side that faces the sun."],
  bones: ["Ribs, fourteen metres of them", "Something swam here once. The storm has laid it bare, and the next one will cover it again."],
  clock: ["A clock with eleven hours", "It is still going. Above it hang the stars as they stood when it was made, and one of them is marked: Ross 154. Whoever built this hall built another one there."],
});
export const TOLD = Object.freeze({
  comes: "Dust storm on the horizon", blows: "The storm is here. Your scanner is blind", lit: "The pillar is burning", dark: "The wind dropped. The pillars went dark", over: "The storm has passed, and it has uncovered something", past: "The storm has passed", opens: "All three are burning", swept: "The storm knocked you over. You came to beside your rover, and you still have everything", sweptShip: "The storm knocked you over. You came to beside your ship, and you still have everything",
});
