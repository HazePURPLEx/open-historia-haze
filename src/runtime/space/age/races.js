/*! Open Historia — the great peoples: whose is what © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// OWNERS says whose each thing is, one word each: change that word and it is another people's, everywhere. The rest says what a thing is. How it is drawn is Game/Space/races/ and,
// for ships and stations, theirs (ships/fleetShips.js, stations/). Nothing asks for a people by name where it can ask here. Nothing is told to the AI. Pure.
import { chance } from "../../../SceneMaker/js/people/anybody.js";
import { hasMet, otherBy } from "./others.js";
import { homeOf } from "./homes.js";
import { partyRead, partyRef } from "./parties.js";
import { ageOf, withAge } from "./record.js";

export const OWNERS = Object.freeze({
  ilvane: "liss",
  "liss-folk": "liss",
  "celestial-ring": "liss",
  golden: "liss",
  drovhan: "hurn",
  "hurn-folk": "hurn",
  "great-hold": "hurn",
  shadow: "hurn",
  demon: "hurn",
  ozhara: "kessari",
  "kessari-folk": "kessari",
  bazaar: "kessari",
  sovereign: "kessari",
  oressa: "naiun",
  othraun: "naiun",
  envoy: "naiun",
  leviathan: "naiun",
  "naiun-folk": "naiun",
  "trench-ring": "naiun",
  watcher: "ouranth",
  "ouranth-folk": "ouranth",
  "sleeping-ring": "ouranth",
  seraph: "ouranth",
  captain: "orrukai",
  "the-ennu": "ennu",
  void: "ennu",
  saucer: "ennu",
  seraphel: "velune",
  glasswing: "velune",
  "velune-folk": "velune",
  "lantern-ring": "velune",
  thaleira: "green",
  talon: "green",
  "green-folk": "green",
  "grown-ring": "green",
  nyvaren: "violet",
  dragon: "violet",
  soldiers: "ordin",
  patrol: "ordin",
  "ordin-folk": "ordin",
  "sum-ring": "ordin",
  hive: "thrum",
  dreadwing: "thrum",
  "thrum-folk": "thrum",
  "gnawed-moon": "thrum",
});

// Who speaks for a people to somebody they meet: `kind`, a body (Game/Space/races/looks.js), `home`, what is behind them (faceToFace.js), and who stands beside them.
const SPEAKERS = Object.freeze({ ilvane: Object.freeze({ kind: "ilvane", drawn: "her", name: "Ilvane", home: "liss" }),
  drovhan: Object.freeze({ kind: "hurn", drawn: "him", name: "Drovhan", home: "hurn", beside: Object.freeze([Object.freeze({ drawn: "her", name: "Yskarra", x: 1.12, z: -1.1 })]) }),
  // (`body`: a found body, its file in public/space-age/races/.)
  ozhara: Object.freeze({ kind: "found", body: "ozhara", drawn: "her", name: "Ozhara", home: "kessari", x: -0.1, beside: Object.freeze([Object.freeze({ body: "ruzhan", drawn: "him", name: "Ruzhan", x: 1.05, z: -0.55 }), Object.freeze({ body: "gorzhun", drawn: "him", name: "Gorzhun", x: -1.5, z: -1.5 })]) }),
  oressa: Object.freeze({ kind: "found", body: "oressa", drawn: "her", name: "Oressa", home: "naiun", x: 0.3, z: 0.35, beside: Object.freeze([Object.freeze({ body: "othraun", drawn: "him", name: "Othraun", x: -1.15, z: -2.8 }), Object.freeze({ body: "naiun-envoy", drawn: "him", name: "Their envoy", x: 1.45, z: -1.4 })]) }),
  captain: Object.freeze({ kind: "found", body: "orrukai-captain", drawn: "him", name: "The captain", home: "orrukai", x: -0.05, beside: Object.freeze([Object.freeze({ body: "orrukai-sergeant", drawn: "him", name: "The sergeant", x: 1.3, z: -1.5 }), Object.freeze({ body: "orrukai-woman", drawn: "her", name: "The quartermaster", x: -1.35, z: -1.9 }), Object.freeze({ body: "orrukai-scout", drawn: "him", name: "The scout", x: 2.25, z: -2.15 }), Object.freeze({ body: "orrukai-breaker", drawn: "him", name: "The breaker", x: 0.95, z: -3.6 })]) }),
  watcher: Object.freeze({ kind: "found", body: "ouranth", drawn: "her", name: "The one who is awake", home: "ouranth" }),
  "the-ennu": Object.freeze({ kind: "found", body: "ennu", drawn: "him", name: "The Ennu", home: "ennu", beside: Object.freeze([Object.freeze({ body: "ennu", drawn: "him", name: "Another of them", x: 0.95, z: -1.3 }), Object.freeze({ body: "ennu-scholar", drawn: "him", name: "The scholar", x: -1.3, z: -1.9 })]) }),
  seraphel: Object.freeze({ kind: "found", body: "seraphel", drawn: "her", name: "Seraphel", home: "velune", x: -0.2, beside: Object.freeze([Object.freeze({ body: "velune", drawn: "her", name: "Another of them", x: 1.5, z: -1.7 })]) }),
  thaleira: Object.freeze({ kind: "found", body: "thaleira", drawn: "her", name: "Thaleira", home: "green", x: -0.15, beside: Object.freeze([Object.freeze({ body: "green-liss-guard", drawn: "her", name: "Her guard", x: 1.0, z: -1.2 }), Object.freeze({ body: "green-liss-scout", drawn: "him", name: "Her scout", x: -1.35, z: -1.7 })]) }),
  nyvaren: Object.freeze({ kind: "found", body: "nyvaren", drawn: "him", name: "Nyvaren", home: "violet", x: -0.1, beside: Object.freeze([Object.freeze({ body: "maelis", drawn: "her", name: "Maelis", x: 0.92, z: -0.5 }), Object.freeze({ body: "violet-liss-soldier", drawn: "her", name: "Their soldier", x: -1.25, z: -1.6 }), Object.freeze({ body: "violet-liss-seer", drawn: "her", name: "Their seer", x: 0.52, z: -2.1 })]) }),
  soldiers: Object.freeze({ kind: "found", body: "soldier", drawn: "him", name: "A Keeper", home: "ordin", beside: Object.freeze([Object.freeze({ body: "soldier", drawn: "him", name: "Another", x: 1.7, z: -1.6 })]) }),
  hive: Object.freeze({ kind: "found", body: "thrum-hunter", drawn: "him", name: "The Thrum", home: "thrum", beside: Object.freeze([Object.freeze({ body: "thrum-worker", drawn: "him", name: "Another of it", x: 1.7, z: -1.7 })]) }) });
// The people in their streets. `stands`: who has a place of their own in the first street of their station. `kind`: their body; their names, women's and men's; and what they say to whoever stops, each line true on any day.
const FOLK = Object.freeze({
  "liss-folk": Object.freeze({
    kind: "liss",
    her: Object.freeze(["Aelis", "Mirea", "Sela", "Ione", "Wynna", "Nerys", "Talia", "Oruel", "Ysenne", "Liora", "Caith", "Elowe", "Senna", "Avaris", "Thessa", "Maruen"]),
    him: Object.freeze(["Tharen", "Oriel", "Dorian", "Luen", "Kaeso", "Ilar", "Nerian", "Sorel", "Eskan", "Veyl", "Arden", "Taliesh", "Corin", "Hael", "Ruan", "Isander"]),
    says: Object.freeze(["We listened to your radio for a century. Is it true that you argue about the weather?", "The light on my arms? My mother's pattern, and a little of a friend's.", "At home we would be lying in the shallows at this hour.", "You walk so fast, all of you. Is somebody waiting?", "I am older than your country. It isn't polite to ask how much.", "In our houses the women decide. I hear you do it otherwise.", "Listen. The ring sings when a ship comes in.", "Stay until the evening. We tell our stories in light."]),
    stands: Object.freeze([Object.freeze({ body: "sea-liss-scholar", drawn: "him", name: "Ithriel", who: "reads the tides", x: -53.5, z: 7.4, turn: Math.PI * 1.25, says: Object.freeze(["I have read nine thousand years of tides. They repeat themselves, but never quite.", "Your numbers go by tens. Is it the fingers?", "Every star you have named had a name already. I am making a list, so that both are kept.", "Ask me about the weather in your year 1200. Go on, nobody ever does."]) }),
      Object.freeze({ body: "sea-liss-cup-bearer", drawn: "her", name: "Maelwyn", who: "carries the cup", x: -38, z: 8, turn: Math.PI, says: Object.freeze(["Guests drink first. It is older than the ring, that rule.", "Only water, from the first sea. You will remember the taste.", "I carry it with both hands, so that everybody sees I hold nothing else.", "Whoever has drunk from it is under our roof. That holds for a year and a day."]) }),
      Object.freeze({ body: "sea-liss-city-guard", drawn: "him", name: "Haldren", who: "guards the lift", x: -58, z: -6.6, turn: 0, says: Object.freeze(["Your ship is safe where it lies. I would hear it if it wasn't.", "Forty years at this lift. It has never been stolen.", "Walk where you like. If a door is shut, somebody behind it is singing.", "My arms are crossed because it is cold by the lift. I am told it looks stern."]) }),
      Object.freeze({ body: "sea-liss-commander", drawn: "her", name: "Serethil", who: "commands the guard", x: -28, z: -7.6, turn: 0, says: Object.freeze(["Four hundred stand guard over seven seas. We have never needed four hundred and one.", "The blade is grown, not forged. It took longer than your house.", "I ask my guards for two things: stay dry, and stay awake. The first is a joke.", "You carry yourself like somebody who has been shot at. Welcome."]) }),
      Object.freeze({ body: "sea-liss-tidemother", drawn: "her", name: "The Tidemother of the third sea", who: "one of the seven", x: 15, z: -7.6, turn: 0, says: Object.freeze(["Seven of us, one for each sea. We agree about twice in a century.", "I come up here to be asked small questions. Below, they are all large.", "You swim badly, I am told, and do it all the same. We like that about you.", "A tide that nobody pushes comes in just as far."]) }),
      Object.freeze({ body: "talvenne", drawn: "her", name: "Talvenne", who: "builds their boats", x: 1, z: 3.9, turn: -0.5, says: Object.freeze(["A boat is a house that has agreed to leave.", "This pool is all the water I have up here. I float my small ones in it when nobody is looking.", "They asked me for a ship to the stars once. I asked where the water goes.", "The first thing I want of a boat is that it comes back. The second is that it looks well doing it."]) })]),
  }),
  "hurn-folk": Object.freeze({
    kind: "hurn",
    her: Object.freeze(["Varka", "Ishrael", "Thessen", "Orvara", "Maghra", "Sevrin", "Aldrakh", "Keshra", "Ulvane", "Brannoch", "Dreya", "Harrowen"]),
    him: Object.freeze(["Korvath", "Thargrim", "Brakhor", "Uldren", "Vorsk", "Gorhal", "Rhadek", "Morvash", "Skarn", "Haldrik", "Orgath", "Tyrvan"]),
    says: Object.freeze(["You are small. So is a coal, before the bellows.", "Every oath I swore is on my skin. Read them, if you dare to stand so near.", "Five houses, one throne. Ask any of the five who should have it.", "Don't bow. We never know whether it is an insult.", "The forge doesn't sleep, and nor does whoever feeds it.", "I lost a ring match this morning. A good one.", "Break bread with me or fight me. Standing about is for statues.", "You came in that ship? And it held together?"]),
  }),
  // (`body`: there is one body for them so far, a trader's, so all of them are women.)
  "kessari-folk": Object.freeze({
    kind: "found", body: "kessari-trader",
    her: Object.freeze(["Ashuni", "Tesmet", "Orsha", "Vazira", "Keleth", "Imrani", "Sabet", "Nahuri", "Jezhar", "Parisa", "Zamira", "Uthane", "Marezh", "Irsa", "Dhalet", "Yasmeh", "Sirwa", "Melikhe", "Tahirat", "Bezura", "Ranoush", "Ishtel", "Corazim", "Naveh"]),
    says: Object.freeze(["Everything here has a price. The price also has a price.", "Look with your hands behind your back. Whoever touches, buys.", "You were told we cheat? Who told you, and what did you pay for it?", "I remember your face, and what you owe. So far it is nothing.", "It never gets light in here. Nobody sees a flaw by lamplight.", "My grandmother sold water in the desert. I sell the way to it.", "A secret is best on the day it is made. After that it is only news.", "The Mother of Coins sees every ledger. Every one."]),
    stands: Object.freeze([Object.freeze({ body: "gorzhun", drawn: "him", name: "Gorzhun", who: "of the darker corner", x: 122.05, z: -9.93, turn: 0, says: Object.freeze(["You walked past every lamp to get here. So you want something.", "Ozhara owns the street. I own what falls off it.", "Nothing is for sale here today. I say that every day.", "Sit, if you like. The chair is mine. So is the quiet."]) }),
      Object.freeze({ body: "kessari-water-carrier", drawn: "him", name: "Hadur", who: "carries water", x: -53.5, z: 7.4, turn: Math.PI * 1.25, says: Object.freeze(["Water, cold and clean. From under the ice, not out of the pipes.", "The first cup costs nothing. That is how I got rich.", "Where I was born, whoever has water has friends.", "The pot is older than the station. It never leaks. I do, on hot days."]) }),
      Object.freeze({ body: "kessari-mask-maker", drawn: "her", name: "Shirazeh", who: "makes masks", x: -44, z: -8, turn: 0, says: Object.freeze(["A mask doesn't hide you. It says which of you came today.", "I made one for a king once. He wore it until nobody knew he had died.", "Your face is a good one. A little plain round the edges.", "None of these are for sale. They are waiting for whoever they belong to."]) }),
      // (These two are of the violet Liss, who have no station of their own.)
      Object.freeze({ body: "ysrene", drawn: "her", name: "Ysrene", who: "captain of the grey ships", x: -26, z: 8, turn: Math.PI, says: Object.freeze(["Four ships follow me, and I follow Nyvaren. Ask me again on a day when he is wrong.", "I buy lamp oil and rope here. The rest we take from people who are rude about us.", "My sisters by the sea say we walked out. We flew.", "Don't look for our port. We have none. It saves a great deal of cleaning."]) }),
      Object.freeze({ body: "sorvane", drawn: "her", name: "Sorvane", who: "healer of the grey ships", x: -1.7, z: 5.4, turn: Math.PI * 1.3, says: Object.freeze(["I have sewn up three captains. Two of them said thank you.", "I come here for herbs. Aboard, nothing grows but the list of who needs them.", "Lie down on the warm stone if your back hurts. That is most of what I know, and it costs nothing.", "I have mended all three kinds of Liss. Inside, nobody can tell which is which."]) })]),
  }),
  "naiun-folk": Object.freeze({
    kind: "found", body: "naiun-envoy",
    him: Object.freeze(["Oolun", "Meroth", "Issul", "Bahari", "Thoom", "Ulloa", "Nerevo", "Orrin", "Galuun", "Sivoo", "Marrow", "Ephyr", "Lomuu", "Tavik", "Ondro", "Wessel", "Hadurro", "Ebbun", "Sarool", "Pelagun", "Mourne", "Oshei", "Tidrik", "Vaasu"]),
    says: Object.freeze(["You breathe the thin stuff. How do you keep from falling up?", "The light comes from the great tree. We have never needed a sun.", "Walk softly. The coral hears it.", "Beyond the rail is the trench. We don't ask it questions.", "Two thrones, one sea. When they quarrel, the current turns.", "I carried a message to the surface once. There was so much nothing up there.", "On dark nights our town shines all the way up. Is that how you found us?", "The rays come at this hour. Let them pass over you, it brings luck."]),
  }),
  // (`body` with her and him: another for women than for men.)
  "green-folk": Object.freeze({
    kind: "found", body: Object.freeze({ her: "green-liss-guard", him: "green-liss-captain" }),
    her: Object.freeze(["Briala", "Mosswyn", "Ivara", "Fernelle", "Tamsin", "Aldera", "Rowenna", "Sedge", "Linnea", "Hazelin", "Verbena", "Yarrow"]),
    him: Object.freeze(["Alder", "Corvane", "Thornel", "Bracken", "Oakhar", "Sorrel", "Rushan", "Elmar", "Hollin", "Birkan", "Lindor", "Tarrow"]),
    says: Object.freeze(["Nobody built this. We asked it to grow, and we waited.", "Step over the roots. They were here first.", "The sea Liss left the forest. We stayed. Both of us think the others will be sorry.", "Thaleira knows every tree by its name. She expects us to know them too.", "I guard a door that has never been shut. It's a good post.", "Eat the fruit, but plant the stone. That is the whole law.", "You smell of metal. Don't mind me, so does every guest.", "The lights at night are alive. Don't catch them, they are off duty."]),
    stands: Object.freeze([Object.freeze({ body: "green-liss-tree-keeper", drawn: "her", name: "Eldruin", who: "keeps the oldest tree", x: -53.5, z: 7.4, turn: Math.PI * 1.25, says: Object.freeze(["The ring grew from one seed. I carried it up here in my hand.", "Speak a little slower. I keep a tree's hours.", "The antlers? They are its wood, not mine. It lends them to whoever keeps it.", "It has dropped one leaf in my time. We held a feast."]) })]),
  }),
  // (`few`: most of them sleep, so no more than these are about in a street, and one in the harbour. `skins`: colours laid over their body, one after the other, where the usual ones (Game/Space/races/looks.js) would spoil it. `tall`: times as big as whoever speaks for them, so that they fit under the roof of a counter.)
  "ouranth-folk": Object.freeze({
    kind: "found", body: "ouranth", few: 5, tall: 0.7, skins: Object.freeze(["#ffffff", "#ece6f4", "#f4ead8", "#e2dde8"]),
    her: Object.freeze(["Auriane", "Hesperel", "Solenne", "Celestine", "Orphiel", "Immarel", "Vigilia", "Anahel", "Theoriel", "Eluned", "Sarisel", "Dormiel", "Halcyone", "Empyra", "Ophanne", "Aeviterne"]),
    says: Object.freeze(["Softly, please. Every pane of violet glass has one of us asleep behind it.", "We wake by turns. My turn is a hundred years, and I am near the end of it.", "I was asleep when your people learned to write. I am told I missed very little.", "The star in the shell isn't finished. Whoever began it is asleep, and nobody likes to ask.", "We gave a gift once to everybody who came. Some of them remember.", "They dream, all of them. On quiet days one can almost hear it.", "You are the first guest of my watch. Forgive me if I forget how it is done.", "When I lie down somebody else gets up. We meet for as long as it takes to say good night."]),
  }),
  "ordin-folk": Object.freeze({
    kind: "found", body: "soldier", tall: 0.92, skins: Object.freeze(["#ffffff", "#e2e8ee", "#cdd5dc"]),
    him: Object.freeze(["The Third Keeper", "The Seventh Keeper", "The Ninth Keeper", "The Twelfth Keeper", "The Fifteenth Keeper", "The Twentieth Keeper", "The Twenty-second Keeper", "The Thirty-first Keeper", "The Fortieth Keeper", "The Forty-fourth Keeper", "The Fifty-eighth Keeper", "The Sixtieth Keeper", "The Seventy-first Keeper", "The Eighty-third Keeper", "The Ninetieth Keeper", "The Hundredth Keeper"]),
    says: Object.freeze(["You were counted at the lift. The count is now correct.", "This street is straight. The wheel bends it. We allow for that.", "Nothing here is for comfort. You may sit on the floor. It is level.", "Those who made us asked us to keep. They did not say until when.", "The shrines are shut. What is in them is kept.", "Your question has eleven answers. Ten of them are wrong. Which did you want?", "We hold the front against the Thrum. It has moved by nothing in four hundred years.", "You will leave on your own two feet. That is not a threat. It is what most do."]),
  }),
  // (Nobody can talk to them, so what is said is what they do.)
  "thrum-folk": Object.freeze({
    kind: "found", body: Object.freeze({ her: "thrum-worker", him: "thrum-hunter" }), skins: Object.freeze(["#ffffff", "#e6dcf0", "#f0dede"]),
    her: Object.freeze(["One that carries", "One that cleans", "One that builds", "One that feeds", "One that waits", "One that listens", "One that mends", "One that tends the eggs", "One that chews", "One that gathers"]),
    him: Object.freeze(["One that guards", "One that watches", "One that hunts", "One that follows you", "One that circles", "One that doesn't move", "One that leads", "One that tastes the air", "One that stands apart", "One that was hurt once"]),
    says: Object.freeze(["turns its whole head to you. So do all the others, at the same moment.", "touches your sleeve, very lightly, and goes on with its work.", "hums. The floor hums the same note.", "opens its jaws, shuts them, and seems to decide against it.", "goes round you as water goes round a stone.", "holds out something wet. It is hard to say whether that is a gift.", "stands still until you have looked your fill. Then it is gone again, into the work.", "looks at your boots, your hands, your face, in that order."]),
  }),
  "velune-folk": Object.freeze({
    kind: "found", body: "velune",
    her: Object.freeze(["Lysiane", "Ombrelle", "Sefina", "Noctua", "Amaris", "Phalene", "Ilunae", "Vespera", "Cirrine", "Tamsel", "Odelle", "Sylphae", "Lucerne", "Maurelle", "Evanthe", "Orielle", "Papilla", "Seline", "Nuitelle", "Corisse", "Aubelle", "Mothea", "Isaure", "Lunette"]),
    says: Object.freeze(["You have only two arms. How do you hold a lamp and a letter?", "The First Lamp has never gone out. We dance so that it doesn't.", "It is always this hour here. You get used to never being late.", "I sleep by day, in the loft, with my wings folded. So does everybody.", "News from the Earth! Say it slowly, I want to carry it well.", "Mind the edge. We forget that some of our guests can't fly.", "Whatever shines brightest, we go and look. That is all our history.", "The silk is hung out to dry. Touch it, if your hands are clean."]),
  }),
});
// A station that stands at their home from the day he has met them. `size` and `look`: stations.js; `people`: how many live there.
const STATIONS = Object.freeze({ "celestial-ring": Object.freeze({ name: "Celestial Ring", size: "wheel", look: "pearl", people: 1800 }), bazaar: Object.freeze({ name: "The Bazaar of Ozhara", size: "wheel", look: "bronze", people: 1900 }),
  "trench-ring": Object.freeze({ name: "The Heart of Ice", size: "wheel", look: "trench", people: 1600 }), "lantern-ring": Object.freeze({ name: "The Lantern Ring", size: "wheel", look: "lantern", people: 1700 }), "great-hold": Object.freeze({ name: "The Great Hold", size: "wheel", look: "iron", people: 1900 }), "grown-ring": Object.freeze({ name: "The Grown Ring", size: "wheel", look: "green", people: 1200 }),
  "sleeping-ring": Object.freeze({ name: "The Sleeping Ring", size: "wheel", look: "dream", people: 1000 }),
  // (`parts`: all that can be done there. The Thrum deal with nobody.)
  "sum-ring": Object.freeze({ name: "The Sum", size: "wheel", look: "sum", people: 1500 }), "gnawed-moon": Object.freeze({ name: "The Gnawed Moon", size: "wheel", look: "maw", people: 2000, parts: Object.freeze([Object.freeze({ kind: "dock" })]) }) });

// Their ships, by their names in Game/Space/ships/fleetShips.js, and which kind of a battle (battleKinds.js) each is.
const SHIPS = Object.freeze({ golden: "cruiser", shadow: "cruiser", demon: "escort", sovereign: "cruiser", void: "cruiser", talon: "cruiser", dragon: "cruiser", patrol: "cruiser", dreadwing: "cruiser", glasswing: "cruiser", leviathan: "fighter", saucer: "escort", seraph: "escort" });

const theirs = (id, rows) => Object.keys(rows).filter((key) => OWNERS[key] === id);
/** Who speaks for a people, or null where nobody is made yet. */
/** Whoever speaks for the Liss once Ilvane is dead (highOnes.js): one of the seven, by the name of her place. The same one each time, so that nobody is made twice. */
const FIRSTS = new Map(), firstLight = (name) => { if (!FIRSTS.has(name)) FIRSTS.set(name, Object.freeze({ kind: "found", body: "sea-liss-tidemother", drawn: "her", name, home: "liss" })); return FIRSTS.get(name); };
export const speakerAfter = (id, now) => (id === "liss" && now?.nth ? firstLight(now.name) : speakerOf(id));
export const speakerOf = (id) => SPEAKERS[theirs(id, SPEAKERS)[0]] || null;
/** The people of a party's streets (parties.js), or null where they look as people of the Earth do. */
export const folkOf = (owner) => { const read = partyRead(owner); return read?.kind === "other" ? FOLK[theirs(read.id, FOLK)[0]] || null : null; };
const shipsOf = (owner) => { const read = partyRead(owner); return read?.kind === "other" ? theirs(read.id, SHIPS) : []; };
/** Which ship goes round what a party (parties.js) has, or "". */
export const shipOf = (owner) => shipsOf(owner)[0] || "";
/** What the ships of a party look like in a battle, by their kind: { cruiser: "golden" }. */
export const looksOf = (owner) => Object.fromEntries(shipsOf(owner).map((key) => [SHIPS[key], key]));
// Whose ships fire light instead of shells and missiles. Only how it looks and sounds: what a shot does is the same for everybody (battleKinds.js).
const LIGHT = new Set(["liss"]);
export const shootsLight = (owner) => { const read = partyRead(owner); return read?.kind === "other" && LIGHT.has(read.id); };
/** Those about in a street of theirs, in the place of the ones who would be there: the same rows with names and bodies of that people, no two of one name. `nth`: which of the names, one after the other, so that whoever draws them can have them differ. */
export const asFolk = (folk, rows) => {
  const start = rows.length ? Math.floor(chance(`folk ${rows[0].name}`)() * 97) : 0, next = { her: 0, him: 0 };
  return rows.map((row) => { const drawn = folk[row.drawn] ? row.drawn : folk.her ? "her" : "him", names = folk[drawn], nth = (start + next[drawn]) % names.length, more = next[drawn] >= names.length; next[drawn] += 1; return { ...row, drawn, name: more ? row.name : names[nth], nth, race: folk.kind, ...(folk.body ? { body: folk.body[drawn] || folk.body } : {}), ...(folk.skins ? { skins: folk.skins } : {}), ...(folk.tall ? { tall: folk.tall } : {}) }; });
};
/** From the day he has met a people, what is theirs stands at their home: the same world where all of it is there already. */
export const withRace = (world, id, date) => {
  if (!hasMet(world, id, date) || !otherBy(world, id)) return world; const place = homeOf(id), owner = partyRef("other", id), had = new Set(ageOf(world).stations.map((one) => one.id));
  const rows = place ? theirs(id, STATIONS).map((key) => ({ id: `race-${key}`, ...STATIONS[key], owner, place, since: date })).filter((one) => !had.has(one.id)) : [];
  return rows.length ? withAge(world, ({ stations }) => ({ stations: [...stations, ...rows] })) : world;
};
