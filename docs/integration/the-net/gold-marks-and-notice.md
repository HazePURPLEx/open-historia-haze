# The Net: the gold marks and the update notice (N9)

**2026-12-26 · Claude Opus 5.6, under Claude G · `claude/project-thread-gd8lma`.** Built on `net/step-3` `c3ef24313`. `net/by-chat` (N8) is not in it, and the notice speaks of it: the two go out together.

## For the owner
Every country he is in now has a small gold mark on Political and on the Atlas, with how many of its six systems he holds. Solid gold is all six, red is caught. It stands under the country's name and never on it. The Net has its update notice too: three pages made of the map itself, which he can press.

![The marks, before and now](gold-marks.webp)
![The notice](update-notice.webp)

## The marks
- One for each country with a system held. Dark with a gold edge, solid gold where all six are his, red where he is caught (as in the design's own picture). A dark rim keeps them apart from the gold edges of where he is strong.
- Under the country's name; if something is there, over it or beside it, on the country's own land first. They keep off names, war marks, himself, and each other.
- **Where there is no room for the number** (Luxembourg, with every neighbour his as well, seen from far off) it is a small gold point, and the number comes as he goes nearer. The design doesn't say what to do there; this is my choice.
- Pressing a mark that stands in the sea beside a small country opens that country (Malta).
- They stay on while the map is coloured by something else, and are faint for the other countries while he has one open.

## The Phones spot by the Channel Islands
A system no longer goes to an island that is a speck beside its country's land. Looked at in every country: only Britain's changed. Its six are now in Birmingham, Glasgow, Cardiff, Manchester, Southampton and Belfast, so which system is in which city moved along by one for some of them.

![Britain, before and now](phones-before-and-now.webp)

Seen there and left alone: a data centre of his in the same city as a system is drawn over that system's picture (Glasgow, in that test game).

## What changed
- `src/Game/PoliticalMap/netMarks.js`: where the marks go, and how they look. Drawn by `paint.js`; `flatMap.js` hears a press on one.
- `src/Game/PoliticalMap/netPlaces.js`: the islands.
- `src/Game/GameUI/updates/`: the entry in `notes.js`, the look in `themes/TheNet.jsx`, `theNetChrome.js` and `theNetShapes.json` (the game's own borders, thinned), and one new icon, coins.

## Tests
- `npm test`: 15,602 tests, 23 failures, all known (22 language packs, the institution translations). After it, two small changes (Denmark's mark stays on Denmark when its name is in Greenland; the notice's lines on the Advisor and Actions): the 142 tests of the map, the notices, the catalog, the door and gradients pass.
- In the built game: both maps, the whole world and two steps nearer, with one country held and with 48; coloured by Economy, Wars and Yours; a country open; dragging the map; pressing Spain and Malta. No errors.
- The notice in the built game: every page and button, at 1600 px, at 375 px wide, and with Reduce motion.
- Not measured: how long a picture takes in the browser. Working out all 202 countries' marks at once, far off, took 13 ms on average outside it.
- Not checked: the notice's card in the update history, and Android.
- AI requests: nothing here touches them.

## Players see
The notice `2026-12-the-net`, dated 26 December. If it goes out on another day, change the date first.
