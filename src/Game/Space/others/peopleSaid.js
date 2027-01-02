/*! Open Historia — how what a people thinks of him reads © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The words of every reason there is (runtime/space/age/others.js `marks`), for all pages that show them.
export const WHY = Object.freeze({
  start: "As they came", wait: "You let their ship watch", guns: "You raised your guns at their ship",
  trade: "You traded with them", gift: "Presents you sent", treaty: "The treaty between you", ended: "You ended a treaty with them", liked: "They met you, and like you",
  seeds: "Living seeds you brought them", healed: "You helped to heal their wood", port: "You let them hide in a port of yours", relic: "Relics you brought back", meant: "Your answer to their question", worlds: "You destroyed a world",
  crowned: "The side you backed won their throne", against: "You backed whoever lost their throne",
  crime: "What you did in their city",
  beside: "You fought beside them", fought: "You fought against them",
  beat: "You beat their warships",
  wish: "You did what they asked", "wish-no": "You said no to them", "wish-broken": "You broke your word to them",
  word: "You spoke between them and another people", help: "You sent them what they lacked",
});
// What moves one voice of theirs (councilLiss.js, throneHurn.js). The same words for each side of it.
export const VOICE_WHY = Object.freeze({
  mood: "What they think of you", news: "News you brought", both: "Your present to both", dive: "You went down to him", sister: "You talked to his sister",
  all: "What the Liss think of you", gift: "Your present to her",
  trade: "She cares about trade, and you trade with them", young: "She cares about young peoples, and you help or trade with one", living: "She cares about living worlds, and you made one green", peace: "She cares about peace, and you let their ship watch",
  "young-no": "She cares about young peoples, and one fought itself over what you brought", "living-no": "She cares about living worlds, and you destroyed a world", "peace-no": "She cares about peace, and you raised your guns or destroyed a world",
  start: "What a house owes the throne", wants: "Tharsika wants the throne", theirs: "One of their own has the throne", lost: "One of their own lost the throne", dealings: "What went on between them and the throne", ships: "Cruisers you gave them for it", "ships-against": "Cruisers you gave them against it",
  settled: "You ended a quarrel of theirs", "settled-against": "You ended a quarrel of theirs, and stand against the throne", ring: "The last fight for the throne", "war-won": "The throne won a war", "war-lost": "The throne lost a war",
});
export const CARES = Object.freeze({ trade: "Trade with the Liss wins her.", young: "Helping or trading with a young people wins her.", living: "A world you made green wins her, a destroyed one loses her.", peace: "Letting their ship watch won her. Raised guns or a destroyed world lose her.", "": "She goes by what they all think of you." });
export const pointsSaid = ({ kind, worth }) => (["start", "all", "mood"].includes(kind) || worth < 0 ? String(worth).replace("-", "−") : `+${worth}`);
export const MOODS = Object.freeze([[70, "Warm"], [60, "Friendly"], [40, "Polite"], [25, "Cool"], [0, "Cold"]].map(Object.freeze));
export const moodWord = (mood) => MOODS.find(([from]) => mood >= from)[1];
