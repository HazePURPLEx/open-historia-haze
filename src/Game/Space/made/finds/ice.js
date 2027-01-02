/*! Open Historia — the words of an ice planet's finds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every word a player reads, and nothing else. Nothing here is told to the AI.
export const MARKS = Object.freeze({ recorder: "Abandoned camp", light: "Light under the ice", bones: "Something in the ice", lamp: "The hall", mouth: "Where the geyser comes up", rover: "Your rover" });
export const AIMS = Object.freeze({
  look: "Your scan found a camp, and a light under the ice. Follow the marks.", wait: "The geyser under the great ice bursts it open in {n}.", open: "The ice is open. Jump in.", down: "Look round. Something is lit down here.",
  out: "Stand where the geyser comes up. It blows in {n}.", blows: "It is blowing. Step into it.", home: "Take it with you, to your rover.", done: "You have it.",
});
/** An aim with how long it still is: a minute there goes by in a second while he walks. */
export const aimed = (words, until) => words.replace("{n}", `${Math.floor(until)}:${String(Math.floor((until % 1) * 60)).padStart(2, "0")}`);
export const DOES = Object.freeze({ recorder: "Play the recorder", bones: "Look closer", lamp: "Take it" });
export const SAYS = Object.freeze({
  recorder: ["The camp's recorder", "“Day 9. Every few hours the geyser under the big ice blows and breaks it to pieces, and for a while there is a way in. So we jumped. Ilse stood too long where it comes up, and was back on top before the rest of us had found the rope. We have left the rope behind. Nobody needs it.”"],
  swimmer: ["Something that swam", "It lay in the ice long before anybody built here. There was a sea under this shell, and it was not empty."],
  lamp: ["A lamp that never went out", "It is warm in your hands. Above it hang the stars as they stood when it was lit. Somebody wanted to be found."],
});
export const TOLD = Object.freeze({ bursts: "The ice is breaking", thrown: "The geyser throws you up", fell: "You are under the ice", closes: "The ice is growing over again" });
