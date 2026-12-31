/*! Open Historia — artifacts, loot, trade goods and explorer's things © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one list of all there is to find, take, carry and trade, for every people and every place. How to add your own: docs/integration/items/things.md.
// Nothing reads this list yet: no shop sells from it, no chest is filled from it and nothing here is told to the AI. Pure.
//
//   PLACES   where something is found, sold or wanted   { name, says }
//   SETS     artifacts that belong together             { name, people, does, use }
//   THINGS   { id, kind, people, name, says, from, at, use, does, weight, grade, price, ... }
//     kind     "artifact" (one of a kind), "loot", "trade" (a load for the hold) or "gear" (an explorer's things)
//     people   whose it is, by the keys of races.js            says   what it is, in one line
//     from     where it comes from, in words                   at     the PLACES where it is found or sold
//     use      what it is for, in words                        does   the same for the game: { kind: a key of DOES, ... }, or a list of them
//     weight   kilograms; of a trade good, the loads it takes in a hold (hold.js)
//     grade    common, fine, rare or fabled (gear.js GRADES)   price  in credits (credits.js), of a trade good for one load
//   An artifact also has
//     maker    who made it       story   what happened to it   set    a key of SETS
//     mark     "cursed", "forged" or "stolen", if it is        curse  what a cursed one does to people. It never takes anything from the player
//     keep     true: worth more kept than sold                 wanted { by, gives, why }: who looks for it, and the credits they give
//     passes   what a forged one sells for to somebody who takes it for real
//   Loot also has     drops  who leaves it: pirates, wrecks, ruins, caves or chests
//   A trade good has  rich, wants   the PLACES where it is cheap and dear (as in goods.js), forbidden { place: why }
const row = (all) => Object.freeze(Object.fromEntries(all.map((one) => [one.id, Object.freeze(one)])));

/** What a thing can do. `asks`: whose part of the game has to carry it out (docs/integration/items/things.md, "What is needed"). */
export const DOES = Object.freeze({
  light: { says: "Lights the dark, so many metres far, for so many hours", asks: "worlds" },
  air: { says: "Lets him breathe under water, for so many minutes", asks: "worlds" },
  deep: { says: "Lets him dive so many metres deep", asks: "worlds" },
  climb: { says: "Lets him climb or go down so many metres", asks: "worlds" },
  finds: { says: "Tells him when something of a kind is so many metres near", asks: "worlds" },
  opens: { says: "Opens locks of a kind", asks: "worlds" },
  calls: { says: "Is heard so many metres far, and whoever hears it comes or listens", asks: "worlds" },
  shows: { says: "Puts something on his map", asks: "maps" },
  heals: { says: "Takes so many days off an injury", asks: "items" },
  feeds: { says: "Food for so many days", asks: "items" },
  mends: { says: "Mends so much of his ship's hull, in hundredths", asks: "ships" },
  pays: { says: "Is taken as money, or for a bed or a meal, at a place", asks: "shops" },
  cheaper: { says: "A place sells to him so much cheaper, in hundredths", asks: "shops" },
  liked: { says: "A people, or whoever he gives it to, thinks so many points better of him", asks: "peoples" },
  hides: { says: "Keeps a load or his face from whoever searches", asks: "law" },
  papers: { says: "Makes so many forbidden loads lawful", asks: "law" },
  sold: { says: "Bought cheap in one place and sold dear in another", asks: "markets" },
});

export const PLACES = Object.freeze({
  // The Liss
  council: { name: "The Drowned Council", says: "The first house of the Tidemothers, under water for three thousand years. The hall still stands, and most of its doors are shut." },
  auralis: { name: "Auralis", says: "A town of fishers and divers round one white lighthouse." },
  hollow: { name: "The Singing Hollow", says: "A sea cave whose pearls are alive. They keep the first note they ever heard and sing it back." },
  "liss-city": { name: "The city of the Liss", says: "The canal streets under the ring." },
  // The others
  lair: { name: "The pirates' lairs", says: "Where pirates bring what they take." },
  earth: { name: "The Earth", says: "Home." },
  hurn: { name: "The Hurn", says: "Warlords in fortress cities." },
  kessari: { name: "The Kessari", says: "Desert traders, and the largest bazaar there is." },
  naiun: { name: "The Naiun", says: "Fish people in cities on the sea floor." },
  velune: { name: "The Velune", says: "Moth people whose towns live by their lamps." },
  ennu: { name: "The Ennu", says: "Greys without a planet, at home in their ships." },
  ordin: { name: "The Ordin", says: "Machines, each built for one task." },
  orrukai: { name: "The Orrukai", says: "Soldiers for hire." },
  violet: { name: "The violet Liss", says: "The Liss of the dusk, who hide behind a storm giant." },
});

export const SETS = row([
  { id: "eighth-seat", people: "liss", name: "The Eighth Seat", use: "With all four in one home of yours, the Liss think 15 points better of you.", does: { kind: "liked", people: "liss", more: 15 } },
  { id: "light-of-auralis", people: "liss", name: "The Light of Auralis", use: "With all three yours, everything in Auralis costs you a fifth less.", does: { kind: "cheaper", place: "auralis", less: 20 } },
  { id: "three-voices", people: "liss", name: "The Three Voices", use: "Carried together they sing in three parts, and every living pearl within a kilometre answers.", does: { kind: "finds", what: "living pearls", metres: 1000 } },
]);

// --- The Liss: artifacts -------------------------------------------------------------------------------------------------------------------------------------
const artifact = (one) => ({ kind: "artifact", people: "liss", grade: "fabled", ...one }), LISS_ARTIFACTS = [
  { id: "eighth-cup", name: "The Eighth Cup", set: "eighth-seat", weight: 1.1, price: 4200, at: ["council"], maker: "The goldsmiths of the eighth sea",
    says: "A guest's cup of pearl and old gold, with coral grown round its foot.",
    story: "Seven seas have a Tidemother each. Once there were eight. Nobody dared to break the eighth one's cup, so they sank the house with the cup still on the table.",
    from: "On the long table in the flooded hall of the Drowned Council.",
    use: "Whoever drinks from it in your home is your guest for a year and a day, and thinks 10 points better of you.", does: { kind: "liked", who: "guest", more: 10, days: 366 },
    keep: true, wanted: { by: "Maelwyn, who carries the cup", gives: 6000, why: "She has carried the seventh for four hundred years and always sets out eight places." } },
  { id: "bowl-of-votes", name: "The Bowl of Eight Votes", set: "eighth-seat", weight: 3.4, price: 2600, at: ["council"], maker: "A potter of the first sea",
    says: "A dark blue bowl with seven white pebbles in it, and one black.",
    story: "White was for sinking the house. The black one is hers. She voted last, saw the seven, and put hers in all the same.",
    from: "Under the fallen roof of the voting room in the Drowned Council.",
    use: "The pattern in the glaze is a plan of the house. It shows the walled-up room on your map.", does: { kind: "shows", what: "walled-up room", place: "council" } },
  { id: "speakers-shell", name: "The Speaker's Shell", set: "eighth-seat", weight: 2.2, price: 3100, at: ["council"], maker: "Nobody. It was found, and given a silver mouth",
    says: "A shell as long as an arm, worn smooth where hands have held it.",
    story: "It was blown once to open the council and twice to close it. On the last night it was blown only once. Strictly speaking, they are still sitting.",
    from: "In the speaker's niche of the Drowned Council, behind a shoal that won't move.",
    use: "Blow it, and every Liss within 300 metres stops and listens to you.", does: { kind: "calls", who: "liss", metres: 300 }, keep: true },
  { id: "face-of-the-eighth", name: "The Face of the Eighth", set: "eighth-seat", weight: 1.8, price: 5200, at: ["council"], maker: "Her sister, who sits for the third sea today", mark: "cursed",
    says: "A woman's face in one piece of pearl. The eyes are shut.",
    story: "Every other picture of her was chipped off the walls. This one was walled in, by somebody who couldn't do it.",
    from: "In the walled-up room of the Drowned Council. The door needs a tide key.",
    curse: "Every Liss who sees it falls silent for a minute. None of them will say why.",
    use: "Hang it in your home and no Liss raises her voice under your roof.", does: { kind: "liked", people: "liss", more: 5 },
    wanted: { by: "The Tidemother of the third sea", gives: 9000, why: "She wants it back or she wants it gone. She hasn't decided." } },
  { id: "heart-of-auralis", name: "The Heart of Auralis", set: "light-of-auralis", weight: 14, price: 6500, at: ["lair"], maker: "The first keeper, by hand, in ninety years", mark: "stolen",
    says: "The first lens of the lighthouse: rings of glass in a frame of gold.",
    story: "Pirates cut it out of the tower one foggy night. Eleven boats missed the harbour before morning.",
    from: "In a pirates' lair, where they use it as a table lamp.",
    use: "Any lamp behind it reaches three times as far. Give it back, and there is a bed for you in Auralis for good.", does: [{ kind: "light", times: 3 }, { kind: "pays", place: "auralis", what: "bed", back: true }],
    wanted: { by: "The keeper of Auralis", gives: 7000, why: "The new lens is better. Nobody in town says so." } },
  { id: "fog-bell", name: "The Fog Bell", set: "light-of-auralis", weight: 38, price: 2900, at: ["auralis"], maker: "A shipwrecked Hurn smith, in payment for his life", mark: "cursed",
    says: "A heavy iron bell with a Hurn oath round its rim.",
    story: "Rung in fog, it is answered by a second bell. They have looked for the second one for six hundred years.",
    from: "On the sea floor below the lighthouse, where its rope broke.",
    curse: "Whoever sleeps within hearing of it talks in their sleep, and says what is true.",
    use: "Ring it, and every boat within 5 kilometres comes to see who called.", does: { kind: "calls", who: "boats", metres: 5000 } },
  { id: "last-page", name: "The Keeper's Last Page", set: "light-of-auralis", weight: 0.02, price: 3800, at: ["auralis"], maker: "The last keeper but one",
    says: "One page of the lighthouse's log, in a small neat hand.",
    story: "She wrote down every ship that passed. This page is dated the day after she disappeared, and it gets longer.",
    from: "Behind a loose stone in the lamp room of Auralis.",
    use: "On the first of each month there is a new line on it: a ship with something fine on board, and where it will be.", does: { kind: "shows", what: "rich ship", every: "month" }, keep: true },
  { id: "answering-pearl", name: "The Pearl That Answers", set: "three-voices", weight: 0.6, price: 1500, at: ["hollow"], maker: "The Hollow itself",
    says: "A living pearl as big as a fist, warm to the hand.",
    story: "Every pearl in the Hollow keeps the first note it heard. This one heard a question.",
    from: "In the deepest pool of the Singing Hollow, alone.",
    use: "It sings when another artifact is within 200 metres, louder as you come closer.", does: { kind: "finds", what: "artifacts", metres: 200 }, keep: true },
  { id: "widows-strand", name: "The Widow's Strand", set: "three-voices", weight: 0.12, price: 3400, at: ["hollow"], maker: "A diver of Auralis, for his wife", mark: "cursed",
    says: "Thirty-one grey pearls on a silver thread.",
    story: "She came to the Hollow every year to hear his voice in them. The year she stayed away, the strand was found halfway to her house.",
    from: "On the last ledge of the Singing Hollow, laid out as if on a table.",
    curse: "Whoever is near its wearer hears somebody they miss.",
    use: "Worn, it makes people stay with you longer than they meant to. A gift nobody forgets: 15 points.", does: { kind: "liked", who: "given", more: 15 } },
  { id: "false-moon", name: "The False Moon", set: "three-voices", weight: 0.9, price: 1200, passes: 8800, at: ["hollow"], maker: "Osk, a Kessari glassblower, on a bet", mark: "forged",
    says: "A great white pearl with a light in it. It is glass.",
    story: "Osk bet that he could fool the Hollow itself. The pearls round it learned its note and sing it to this day. He signed it where only a thief would look.",
    from: "In the largest shell of the Singing Hollow, where a real one ought to be.",
    use: "Sells once, for seven times its price, to somebody who takes it for real. A collector who knows is worth more: he leads you to Osk's other work.", does: { kind: "shows", what: "forger's workshop", place: "kessari" },
    wanted: { by: "Gorzhun, of the darker corner", gives: 2500, why: "He has bought it twice." } },
].map(artifact);

// --- The Liss: loot ------------------------------------------------------------------------------------------------------------------------------------------
const loot = (one) => ({ kind: "loot", people: "liss", ...one }), LISS_LOOT = [
  { id: "lamp-token", name: "Lamp token", grade: "common", weight: 0.02, price: 0.08, at: ["auralis"], drops: ["pirates", "wrecks", "chests"], says: "A brass disc with a lighthouse on it, worn thin.", from: "Every crew that calls at Auralis carries a few.", use: "Good for one bed and one supper in Auralis.", does: { kind: "pays", place: "auralis", what: "bed" } },
  { id: "pearl-purse", name: "Purse of sleeping pearls", grade: "common", weight: 0.3, price: 0.6, at: ["hollow", "lair"], drops: ["pirates", "chests"], says: "Small grey pearls that never woke, in a purse of eel skin.", from: "The first thing a Liss hides and a pirate finds.", use: "The shops of the Liss take them as money.", does: { kind: "pays", people: "liss", what: "credits", credits: 0.6 } },
  { id: "tally-cord", name: "Pirate's tally", grade: "common", weight: 0.05, price: 0.3, at: ["lair"], drops: ["pirates"], says: "A cord full of knots: who owes whom, and how much.", from: "Round the wrist of a pirate.", use: "The last knot is the lair the crew sails from. It goes on your map.", does: { kind: "shows", what: "lair" } },
  { id: "bottle-letter", name: "Letter in a bottle", grade: "common", weight: 0.4, price: 0.1, at: ["council", "hollow", "auralis"], drops: ["wrecks", "caves"], says: "Somebody wrote down where they hid it, and then to whom it belongs.", from: "Washed into wrecks and caves.", use: "Read it, and a chest goes on your map.", does: { kind: "shows", what: "chest" } },
  { id: "floor-tile", name: "Council floor tile", grade: "common", weight: 0.8, price: 0.2, at: ["council"], drops: ["ruins"], says: "Blue glaze with one piece of a wave on it.", from: "Loose all over the Drowned Council.", use: "Lay it in the gap it came from, and the wave points to a hidden door.", does: { kind: "opens", what: "hidden doors", place: "council" } },
  { id: "cracked-breather", name: "Cracked breather", grade: "common", weight: 2.5, price: 1.5, at: ["council", "auralis"], drops: ["wrecks"], says: "A diver's breather with a split shell.", from: "On divers' boats that didn't come home.", use: "Ten minutes of air. Two of them make one that works.", does: { kind: "air", minutes: 10, joins: "breather" } },
  { id: "smoked-eel", name: "Tin of smoked eel", grade: "common", weight: 0.4, price: 0.05, at: ["auralis", "lair"], drops: ["pirates", "wrecks"], says: "Smoked over driftwood in Auralis. The lid says so in four scripts.", from: "In every galley.", use: "Food for one day.", does: { kind: "feeds", days: 1 } },
  { id: "hull-plaster", name: "Hull plaster", grade: "common", weight: 6, price: 2, at: ["auralis", "lair"], drops: ["pirates", "wrecks"], says: "Grey putty that sets hard under water, or without any air at all.", from: "Beside the pumps of any old ship.", use: "Closes a hole in your ship: 5 of 100 of its hull.", does: { kind: "mends", hull: 5 } },
  { id: "captains-keys", name: "Captain's keys", grade: "fine", weight: 0.6, price: 6, at: ["lair"], drops: ["pirates"], says: "Seven keys of seven taken ships, on one iron ring.", from: "On the belt of a pirate captain.", use: "Opens the chests and lockers of pirates.", does: { kind: "opens", what: "pirates' chests" } },
  { id: "two-floored-crate", name: "Crate with two floors", grade: "fine", weight: 40, price: 9, at: ["lair"], drops: ["pirates"], says: "Dried kelp on top. Nobody has ever looked under dried kelp.", from: "In the holds of smugglers.", use: "Hides one load when your ship is searched.", does: { kind: "hides", what: "load", loads: 1 } },
  { id: "singing-splinter", name: "Singing splinter", grade: "fine", weight: 0.1, price: 4, at: ["hollow"], drops: ["caves"], says: "A sliver of the cave's own wall, as thin as a leaf.", from: "On the floor of the Singing Hollow.", use: "Hums when a living pearl is within 20 metres.", does: { kind: "finds", what: "living pearls", metres: 20 } },
  { id: "ear-comb", name: "Comb for long ears", grade: "fine", weight: 0.08, price: 5, at: ["liss-city", "council"], drops: ["wrecks", "chests"], says: "Silver and shell, bent to sit behind an ear that isn't yours.", from: "Among the things of travellers.", use: "A gift. The Liss who gets it thinks 5 points better of you.", does: { kind: "liked", who: "given", people: "liss", more: 5 } },
  { id: "low-tide-veil", name: "Low tide veil", grade: "fine", weight: 0.2, price: 7, at: ["council", "auralis"], drops: ["ruins", "chests"], says: "Grey sea silk, worn on the day somebody goes back into the sea.", from: "Folded in chests, kept for a day nobody talks about.", use: "Nobody asks a veiled person's name. Guards don't know you by your face.", does: { kind: "hides", what: "face" } },
  { id: "log-spool", name: "Ship's log spool", grade: "fine", weight: 1.2, price: 8, at: ["lair", "council"], drops: ["wrecks"], says: "The last hour of a ship, on a spool of wire.", from: "In the wall behind the helm. Wreckers seldom look there.", use: "Tells where the ship that went down with it lies. It goes on your map.", does: { kind: "shows", what: "wreck" } },
  { id: "harbour-seal", name: "Harbour seal", grade: "rare", weight: 0.04, price: 45, at: ["auralis", "lair"], drops: ["pirates", "chests"], says: "The seal ring of a harbour mistress. She has reported it missing.", from: "Taken with a customs boat.", use: "Stamps papers: three forbidden loads become lawful.", does: { kind: "papers", loads: 3 } },
  { id: "old-tide-ampoule", name: "Ampoule of the old tide", grade: "rare", weight: 0.05, price: 30, at: ["council"], drops: ["ruins", "chests"], says: "Water from before the house sank, in a finger of thick glass.", from: "In the healers' room of the Drowned Council.", use: "Takes 60 days off an injury.", does: { kind: "heals", days: 60 } },
  { id: "star-glass", name: "Pilot's star glass", grade: "rare", weight: 1.4, price: 60, at: ["lair"], drops: ["wrecks"], says: "A disc of black glass with somebody's own sky scratched into it.", from: "Hung before the window of a pilot who trusted nothing else.", use: "Shows you five stars you haven't been to, and what goes round them.", does: { kind: "shows", what: "stars", many: 5 } },
  { id: "wreckers-lamp", name: "Wrecker's lamp", grade: "rare", weight: 5, price: 38, at: ["hollow", "lair"], drops: ["pirates", "caves"], says: "It blinks like the lighthouse of Auralis, from the wrong place.", from: "Hidden in caves above bad rocks.", use: "Light it, and a pirate ship comes to you within the day.", does: { kind: "calls", who: "pirates", days: 1 } },
  { id: "ship-heart", name: "Heart of a grown ship", grade: "fabled", weight: 70, price: 420, at: ["council", "lair"], drops: ["wrecks"], says: "The Liss grow their oldest ships. This is what was in the middle of one, and it still beats.", from: "Deep in the wreck of an old Liss ship.", use: "Set into your ship, it closes the hull by itself: 5 of 100 a day.", does: { kind: "mends", hull: 5, every: "day" } },
  { id: "rooks-map", name: "Captain Rook's own map", grade: "fabled", weight: 0.2, price: 600, at: ["lair"], drops: ["pirates"], says: "Tamsin Rook drew it herself. It says 'mine' in eleven places.", from: "On her flagship, and nowhere else.", use: "Shows where three artifacts are that nobody has found yet.", does: { kind: "shows", what: "artifacts", many: 3 } },
].map(loot);

// --- The Liss: trade goods (one load each) -------------------------------------------------------------------------------------------------------------------
const trade = (one) => ({ kind: "trade", people: "liss", weight: 1, does: { kind: "sold" }, forbidden: Object.freeze({}), at: one.rich, ...one }), LISS_TRADE = [
  { id: "sea-silk", name: "Sea silk", grade: "fine", price: 900, rich: ["auralis"], wants: ["earth", "kessari"], says: "Cloth spun from the beards of deep shells. Water runs off it.", from: "Woven in Auralis, one family to a pattern.", use: "Clothes, sails and curtains that never get wet." },
  { id: "moon-salt", name: "Moon salt", grade: "common", price: 240, rich: ["auralis"], wants: ["kessari", "orrukai"], says: "Large white grains, raked at the lowest tide of the year.", from: "The flats before Auralis.", use: "Keeps meat for a year. In the desert they pay for that." },
  { id: "keepers-oil", name: "Keeper's oil", grade: "common", price: 320, rich: ["auralis"], wants: ["velune"], forbidden: { naiun: "One cask in the water is one street without air." }, says: "Lamp oil that burns white and leaves no soot.", from: "Pressed in Auralis for the lighthouse. What is over is sold.", use: "Fuel for lamps that must never go out." },
  { id: "reef-glass", name: "Reef glass", grade: "fine", price: 450, rich: ["auralis"], wants: ["ennu", "kessari"], says: "Green sheets that bend a hand's width before they break.", from: "Melted from reef sand below the town.", use: "Windows for ships and houses in a storm." },
  { id: "glass-eels", name: "Live glass eels", grade: "fine", price: 380, rich: ["auralis"], wants: ["liss-city"], forbidden: { naiun: "The Naiun count them as neighbours." }, says: "Tanks of eels one can read a letter through.", from: "Caught at night, by lamplight, off Auralis.", use: "The Seventh Plate and every good kitchen on the canal serve them." },
  { id: "kelp-flour", name: "Kelp flour", grade: "common", price: 160, rich: ["auralis"], wants: ["orrukai", "hurn"], says: "Green flour in waxed sacks. It bakes, it boils, it keeps.", from: "Dried on the roofs of Auralis.", use: "Bread for whoever has to feed an army." },
  { id: "wound-moss", name: "Wound moss", grade: "rare", price: 1100, rich: ["council"], wants: ["hurn", "orrukai"], says: "Silver moss, packed wet. Laid on a cut, it closes it overnight.", from: "Grows only on the drowned walls of the council.", use: "Field medicine for people who fight." },
  { id: "drowned-marble", name: "Drowned marble", grade: "rare", price: 1300, rich: ["council"], wants: ["hurn"], forbidden: { "liss-city": "The house is a grave, and its stones stay in it.", auralis: "The house is a grave, and its stones stay in it." }, says: "White stone with the paths of old shells in it.", from: "Broken out of the Drowned Council by night.", use: "The Hurn build thrones of it, because somebody else sat there first." },
  { id: "deep-ink", name: "Deep ink", grade: "fine", price: 520, rich: ["council"], wants: ["liss-city", "naiun"], says: "Black ink that writes under water and stays written.", from: "Milked from the squid that live in the council's cellars.", use: "Letters, charts and contracts of everybody who lives in the sea." },
  { id: "sleeping-pearls", name: "Sleeping pearls", grade: "fine", price: 1600, rich: ["hollow"], wants: ["earth", "kessari"], says: "Pearls that never heard a note and never will.", from: "Gathered from the floor of the Singing Hollow. That is allowed.", use: "Jewellery, and buttons for people with too much money." },
  { id: "living-pearls", name: "Living pearls", grade: "rare", price: 4200, rich: ["hollow"], wants: ["lair", "earth"], forbidden: { "liss-city": "They are alive, and nobody asked them.", auralis: "They are alive, and nobody asked them." }, says: "They hum in their crates. Smugglers sing along, so that nobody notices.", from: "Cut from the walls of the Singing Hollow.", use: "Rich houses hang them up as lamps that know a song." },
  { id: "song-shells", name: "Song shells", grade: "fine", price: 800, rich: ["hollow"], wants: ["velune", "earth"], forbidden: { ordin: "No Ordin can copy the song. Nine were lost trying." }, says: "Shells laid in the Hollow for a year. Hold one to your ear.", from: "The Singing Hollow, by the shelf.", use: "Music without a machine, for one listener at a time." },
  { id: "pearl-lacquer", name: "Pearl lacquer", grade: "fine", price: 950, rich: ["hollow"], wants: ["ordin", "hurn"], says: "Pearl dust in clear resin. It dries as hard as a tooth.", from: "Made of what the tide sweeps out of the Hollow.", use: "The Ordin have their faces done with it. The Hurn do their armour." },
  { id: "drip-wax", name: "Drip wax", grade: "common", price: 360, rich: ["hollow"], wants: ["auralis", "velune"], says: "Pale wax that glows for a week once it has been in the sun.", from: "Hangs from the roof of the Hollow like icicles.", use: "Candles without a flame, for boats and for towns that fear the dark." },
  { id: "tide-clocks", name: "Tide clocks", grade: "fine", price: 1200, rich: ["liss-city"], wants: ["earth", "ordin"], says: "Water runs up inside them. Nobody outside the ring knows how.", from: "The workshops along the canal.", use: "They keep the time of two worlds at once. Captains swear by them." },
  { id: "ring-magnets", name: "Ring magnets", grade: "rare", price: 1500, rich: ["liss-city"], wants: ["ordin", "earth"], says: "The rings that carry the city's trains, one size down.", from: "Left over when the ring was mended.", use: "Trains, lifts and engines that never touch what they move." },
  { id: "first-water", name: "Casks of first water", grade: "rare", price: 600, rich: ["lair"], wants: ["kessari"], forbidden: { "liss-city": "Water is given to a guest. It is never sold.", auralis: "Water is given to a guest. It is never sold." }, says: "The water a Liss gives a guest, by the cask.", from: "Drawn off at night, by pirates with a long hose.", use: "The Kessari serve it at weddings and say a Liss gave it to them." },
  { id: "radio-tapes", people: "earth", name: "Old radio tapes", grade: "common", price: 500, rich: ["earth"], wants: ["liss-city", "auralis"], says: "A century of songs, news and weather, in cardboard boxes.", from: "Attics and closed radio stations on the Earth.", use: "The Liss heard all of it once, from very far off. They want to hear it without the noise." },
  { id: "ember-stones", people: "hurn", name: "Ember stones", grade: "fine", price: 650, rich: ["hurn"], wants: ["auralis", "ennu"], says: "Black stones that stay hot for a month after one night in lava.", from: "The Hurn lay them out below their halls.", use: "Warm the boats of Auralis and the cold ships of the Ennu." },
  { id: "dusk-resin", people: "violet", name: "Dusk resin", grade: "rare", price: 750, rich: ["violet"], wants: ["kessari", "lair"], forbidden: { "liss-city": "Whatever comes from behind the storm is turned back at the port.", auralis: "Whatever comes from behind the storm is turned back at the port." }, says: "Blue-black incense. A room that smells of it feels an hour later than it is.", from: "The violet Liss, who say they don't sell it.", use: "Bazaars, taverns and anybody who wants a guest to stay the night." },
].map(trade);

// --- The Liss: explorer's things -----------------------------------------------------------------------------------------------------------------------------
const gear = (one) => ({ kind: "gear", people: "liss", ...one }), LISS_GEAR = [
  { id: "divers-lamp", name: "Diver's lamp", grade: "common", weight: 0.9, price: 1.4, at: ["auralis", "liss-city"], says: "Thick glass in a cage of brass, with a ring to hold it by.", from: "Made in Auralis, tested by throwing it off the lighthouse.", use: "Lights 40 metres, for 30 hours, under water too.", does: { kind: "light", metres: 40, hours: 30, water: true } },
  { id: "breather", name: "Shell breather", grade: "fine", weight: 1.8, price: 9, at: ["auralis"], says: "A shell for mouth and nose, with two gills that open and close.", from: "Grown in Auralis, one winter each.", use: "90 minutes of air under water.", does: { kind: "air", minutes: 90 } },
  { id: "deep-skin", name: "Deep skin", grade: "rare", weight: 7, price: 45, at: ["auralis", "liss-city"], says: "A diving suit that tightens as you go down, until you forget it.", from: "Cut to measure in Auralis.", use: "Lets you dive 400 metres deep, and keeps you warm there.", does: { kind: "deep", metres: 400 } },
  { id: "sounding-glass", name: "Sounding glass", grade: "rare", weight: 1.1, price: 32, at: ["liss-city"], says: "A bowl of water under glass. Rings run over it when something hollow is near.", from: "Built on the canal for the people who look after the ring.", use: "Finds chests, rooms and metal behind stone, up to 120 metres off.", does: { kind: "finds", what: "hidden rooms and chests", metres: 120 } },
  { id: "council-chart", name: "Chart of the Drowned Council", grade: "fine", weight: 0.1, price: 12, at: ["auralis"], says: "Drawn by four divers, each of whom went a little further than the last.", from: "Sold in Auralis under the counter, to people who can swim.", use: "Puts the Drowned Council on your map, with the doors that were open last year.", does: { kind: "shows", what: "place", place: "council" } },
  { id: "tide-key", name: "Tide key", grade: "rare", weight: 0.3, price: 60, at: ["council", "liss-city"], says: "A key with moving teeth. It fits only when the tide is right, and it knows when that is.", from: "One hangs in the house of the seven. The other was in the council.", use: "Opens the low doors of the Drowned Council.", does: { kind: "opens", what: "low doors", place: "council" } },
  { id: "eel-line", name: "Eel line", grade: "common", weight: 2.2, price: 1.8, at: ["auralis"], says: "A grey rope that holds on by itself until you whistle.", from: "Plaited in the boat sheds of Auralis.", use: "Up or down 60 metres of rock, wet or dry.", does: { kind: "climb", metres: 60 } },
  { id: "wound-balm", name: "Wound balm", grade: "fine", weight: 0.15, price: 3.5, at: ["auralis", "liss-city"], says: "Wound moss in fat, in a shell with a lid.", from: "Every healer on the coast makes her own and laughs at the others'.", use: "Takes 14 days off an injury.", does: { kind: "heals", days: 14 } },
  { id: "divers-bread", name: "Diver's bread", grade: "common", weight: 0.3, price: 0.12, at: ["auralis"], says: "Kelp, honey and fish in a loaf as hard as a boat. Bite off what you can.", from: "Baked twice in Auralis.", use: "Food for two days.", does: { kind: "feeds", days: 2 } },
  { id: "listening-shell", name: "Listening shell", grade: "fine", weight: 0.4, price: 15, at: ["hollow", "auralis"], says: "Put its flat side to a wall and its mouth to your ear.", from: "Cut by the people who look after the Hollow.", use: "Tells you what lives behind 30 metres of rock, and how many there are.", does: { kind: "finds", what: "living things", metres: 30 } },
].map(gear);

// --- All of them. Another people adds its four lists here ------------------------------------------------------------------------------------------------------
export const THINGS = row([...LISS_ARTIFACTS, ...LISS_LOOT, ...LISS_TRADE, ...LISS_GEAR]);
export const thingBy = (id) => (Object.hasOwn(THINGS, id) ? THINGS[id] : null);
/** All of a kind, of a people, or found at a place: thingsOf({ kind: "loot", people: "liss", at: "council" }). */
export const thingsOf = ({ kind, people, at } = {}) => Object.values(THINGS).filter((one) => (!kind || one.kind === kind) && (!people || one.people === people) && (!at || one.at.includes(at)));
