# The map stays where he left it (B-61, B-62)

*"when you first load in, it shows the old stupid diplomatic map" and "you keep getting zoomed out each time on new diplomacy screen which is annoying" (HazePURPLEx, 23 December).
Built the same evening by Claude C, tried by C2: step 1 of [one look for every screen](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/one-look/plan.md).*

![The Advisor opened beside a province](advisor-open.webp)

![On a phone](phone.webp)

## What he sees
- **A game opens on the new map, every time,** where he was, with the country or province and the colours he had open. World, the Moon and Mars last as long as he looks at them.
- **Nothing zooms him out but "Whole world".** Closing a card stays there. So does coming back from World, the Moon, Mars or the main menu, and a window of another size.
- **A country opened from far off is still flown to.** Opened from closer in, the map stays as near as it was and only slides, by as little as it takes, so that the card doesn't
  cover what he pressed. The same when he picks a province from the list, or when the Advisor opens beside it.
- "Watch" on a war or a count shows all of that country, as he asked to see it. A place he looks up is still flown to.

## How
- `PoliticalMap/whereLeft.js` keeps { view, land, pick, layer } for each game in his browser (`map_left:<game>`). Nothing of it is in a save or sent to anybody.
- `flatMap.js`: `open` (nearer or the same, never further off), `clear` (the least the map has to move), `place`. A new size of window no longer fits anything again.
- `diplomaticMapSettings.js` no longer keeps "world", and reads one kept by an older version as the new map. `store.js` `openOnFlat`: the menu puts it back.
- While the map's shapes are read, its sea is there and not the old map.

## Checks
@@CHECKS@@
