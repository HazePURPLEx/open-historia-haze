# The map stays where he left it (B-61, B-62)

*"when you first load in, it shows the old stupid diplomatic map" and "you keep getting zoomed out each time on new diplomacy screen which is annoying" (HazePURPLEx, 23 December).
Built the same evening by Claude C, tried by C2: step 1 of [one look for every screen](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/one-look/plan.md).*

![The Advisor opened beside a province](advisor-open.webp)

![On a phone](phone.webp)

## What he sees
- **A game opens on the new map, every time,** where he was, with the country or province and the colours he had open. World, the Moon and Mars last as long as he looks at them.
- **Nothing zooms him out but "Whole world".** Closing a card stays there. So does coming back from World, the Moon, Mars or the main menu, and a window of another size.
- **A country opened from far off is still flown to.** Opened from closer in, the map stays as near as it was and only slides, by as little as it takes, so that the card doesn't
  cover what he pressed. The same when he picks a province from the list, when the Advisor or Events opens beside it, or when a phone is turned on its side.
- **Land that lies far from the rest of its country** (Greenland, Martinique) is opened where it is when he presses it from close by. From far off he is flown to the country, as before.
- "Watch" on a war or a count shows all of that country, as he asked to see it. A place he looks up is still flown to.

## How
- `PoliticalMap/whereLeft.js` keeps { view, land, pick, layer } for each game in his browser (`map_left:<game>`). Nothing of it is in a save or sent to anybody.
- `flatMap.js`: `open` (nearer or the same, never further off), `clear` (the least the map has to move), `place`. A new size of window no longer fits anything again.
- `diplomaticMapSettings.js` no longer keeps "world", and reads one kept by an older version as the new map. `store.js` `openOnFlat`: the menu puts it back.
- While the map's shapes are read, its sea is there and not the old map.

## Checks
- 8 tests of its own; 1,870 in the 151 files around it pass, with trunk `2832691a` in it. `localStorage` full, refused or broken: it keeps its place for that sitting.
- In the running game by Claude C, on a computer and a phone: World, the Moon, a reload, the menu and back, closing a card, a second country from close in, the Advisor, the list
  of provinces, a finger, two fingers, Back, and turning the phone.
- **By C2, on a computer:** every province pressed at four sizes of screen, about 215,000 presses, and none took him further out; two games in turn; a country taken while it is
  open; Watch a war, Watch the count, Look back; search and Find me; a game without the flat map; Reduce motion.
- **Not tried:** a real time skip by its button, which needs an AI. C2 wrote the days after with the game's own savers instead.
- **The AI:** nothing. **Money:** none. **Saves:** nothing in them.

## What C2 found, and is put right
1. Pressing Martinique or Nuuk slid the map across an ocean to France or Denmark.
2. A country that was gone came back when he looked back at older days, and took the map to it. Only what he does himself moves the map now.
3. Find me pressed twice left the next country he opened unmoved.
4. A double click stopped the map half way there. (In the trunk too.)
5. The card could end up over what he had open, after a drawer opened while he was on World, or in a smaller window.
6. Leaving while a war played brought back the wrong card.
7. A game without the flat map lost its Moon at the menu.
8. Flown past the edge of the map (New Zealand), it hopped back at the next touch. Escape did nothing after Find me.

**Found on the phone by Claude C, in the trunk too:** Back shut a province, and a second Back left the game. The country has a step of its own now.
