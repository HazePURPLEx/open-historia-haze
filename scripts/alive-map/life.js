/*! Open Historia — the made-up life the trial map shows © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nobody here is real, and nobody is from any scenario. `face`: which of the game's own mixed heads (faces.webp, sixteen in a row of four).
// `knows`: how the map knows where they are, by what the game keeps.
export const START = "2016-03-01";
export const PLACES = {
  London: [-0.07, 51.54], Leeds: [-1.55, 53.8], Lisbon: [-9.14, 38.72], Madrid: [-3.7, 40.42], "New York": [-73.98, 40.75], Tokyo: [139.7, 35.68], Lagos: [3.4, 6.5], Dubai: [55.3, 25.2], Berlin: [13.4, 52.52],
};
export const PEOPLE = [
  { id: "you", name: "You", kind: "you", face: 9, town: "London", line: "Your flat in Hackney" },
  { id: "clara", name: "Clara Voss", kind: "close", tie: "Your girlfriend", face: 0, town: "London", knows: "She lives with you" },
  { id: "vivian", name: "Vivian Marlow", kind: "close", tie: "Your mum", face: 5, town: "Leeds", knows: "Her card says Leeds" },
  { id: "walter", name: "Walter Marlow", kind: "close", tie: "Your dad", face: 7, town: "Leeds", knows: "His card says Leeds" },
  { id: "nadia", name: "Nadia Marlow", kind: "close", tie: "Your sister", face: 4, town: "Lisbon", knows: "Her card says Lisbon" },
  { id: "marcus", name: "Marcus Bell", kind: "friend", tie: "Your best friend", face: 6, town: "New York", knows: "His card says New York" },
  { id: "kenji", name: "Kenji Arai", kind: "friend", tie: "Your friend", face: 8, town: "Tokyo", knows: "His card says Tokyo" },
  { id: "amara", name: "Amara Osei", kind: "work", tie: "Your business partner", face: 1, town: "Lagos", knows: "Her card says Lagos" },
  { id: "mateo", name: "Mateo Ruiz", kind: "work", tie: "Runs your Madrid office", face: 13, town: "Madrid", knows: "He works at your office there" },
  { id: "viktor", name: "Viktor Hale", kind: "enemy", tie: "Ruined your first company", face: 15, town: "Dubai", knows: "You found out where he lives" },
];
// Who has no place the game knows of.
export const NOWHERE = [{ id: "rowan", name: "Rowan Pike", kind: "enemy", tie: "Sold you out to Hale", face: 3 }];
export const KINDS = { you: "#ffc04a", close: "#6fd0a8", friend: "#7cb8f0", work: "#d9d3c4", enemy: "#ff6b57" };
// What happens, by the day since the start. `who`: whose town it is in, and why he is shown it. `move`: somebody goes somewhere that day.
export const HAPPENS = [
  { id: "lisbon", day: 3, lasts: 16, town: "Lisbon", mark: "crowd", title: "Dock strike shuts Lisbon's port", text: "Thousands are in the streets and no ship is being unloaded.", why: "Your sister Nadia lives here", does: [{ say: "Ring Nadia", how: "ring", who: "nadia" }, { say: "Go there", how: "go", town: "Lisbon" }, { say: "Pay the strikers' rent", how: "act" }] },
  { id: "war", day: 8, lasts: 50, at: [-1.6, 42.9], mark: "war", title: "France crosses into Spain", text: "The first towns over the border have fallen.", why: "Your Madrid office is in this country", does: [{ say: "Bring Mateo to London", how: "bring", who: "mateo", town: "London" }, { say: "Offer the Spanish army supplies", how: "act" }, { say: "Go to Madrid", how: "go", town: "Madrid" }] },
  { id: "hale", day: 14, lasts: 20, town: "London", mark: "enemy", title: "Viktor Hale has landed in London", text: "He was seen leaving the airport with two men.", why: "He is your enemy, and this is your city", move: { who: "viktor", town: "London", day: 10 }, does: [{ say: "Have him followed", how: "act" }, { say: "Cause him trouble", how: "act" }, { say: "Ring him", how: "ring", who: "viktor" }] },
  { id: "marcus", day: 22, lasts: 14, town: "London", mark: "friend", title: "Marcus is coming to see you", text: "He's in London for two weeks and wants a drink.", why: "He is your best friend", move: { who: "marcus", town: "London", day: 22 }, does: [{ say: "Meet him tonight", how: "act" }, { say: "Ring him", how: "ring", who: "marcus" }] },
  { id: "tokyo", day: 30, lasts: 12, town: "Tokyo", mark: "storm", title: "A typhoon hits Tokyo", text: "Trains have stopped and half the city has no power.", why: "Your friend Kenji lives here", does: [{ say: "Ring Kenji", how: "ring", who: "kenji" }, { say: "Send money for repairs", how: "act" }, { say: "Go there", how: "go", town: "Tokyo" }] },
];
