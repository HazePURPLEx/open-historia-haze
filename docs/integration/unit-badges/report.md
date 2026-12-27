# Unit badges: our own drawings in place of the borrowed ones

**27 December 2026 · Claude (thread "Draw our own unit badges") · `claude/project-thread-o8dlil`.** Built on `try/editor` `06a4bcba8`
(check it with `git ls-remote origin try/editor`). **Not to be joined until the owner has said yes to the picture below.**

## For the owner
The 19 white badges on the units of a war used to come from a free icon site, game-icons.net, and the game had to credit it. They are
now our own, drawn from nothing in one style. Units you have already made keep their badge, in its new drawing. The credit is gone from
the readme, as nothing in the game uses those icons any more.

![Old beside new, on the map's counter and on the card](old-beside-new.webp)

## What changed
- `src/Game/PoliticalMap/unitIcons.js`: the 19 shapes. Same keys, same square of 512, same way round (facing right), one path each. A
  unit in a save names its badge by the key, so a key must never be renamed or taken out.
- `scripts/art/unit-badges.mjs`: new. It draws the shapes and writes the file above. To change a badge, change it there and run
  `npm install --no-save paper && node scripts/art/unit-badges.mjs`. Don't edit the paths by hand. paper.js is only for this script and
  isn't one of the game's packages.
- `README.md`: the "Badges" section, which was the credit, is taken out.

Some badges show something else than before, so that they stay serious and read at 19 pixels: "strong" is a bull's head (was a man
flexing his arms), "enhanced" a person with two chevrons (was a strand of DNA), "special" a dagger on a shield (was a Greek helmet),
"helmet" a soldier's head in a modern helmet, "mask" a gas mask, "drone" a quadcopter from above.

## Where the badges show
All of them read the one file, so nothing else had to change:
- the counters on the map of a war and the card one opens into (`PoliticalMap/counters.js`);
- the unit designer, your own army and formations, in Power (`GameUI/power/UnitBadge.jsx`);
- the "Rise to power" update notice (`GameUI/updates/themes/RiseToPower.jsx`), which draws three of them.

## Is anything of game-icons.net left?
Not in the game. The whole branch was searched for the site's name, its artists' names, the licence (CC BY 3.0) and pieces of the old
paths: only the readme and `unitIcons.js` had any, and both are changed. Two things stay as they are: older commits, and the client that
is out now, which has the old badges and its own copy of the credit until the big update. Some old report pictures under
`docs/integration/units/` still show the old badges; they aren't part of the game.

## Tests
- `node --test src/Game/PoliticalMap/*.test.js`: 95 of 95 pass.
- `node --test src/runtime/units.test.js src/runtime/standoff.test.js src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js`: 57 of 57 pass.
- The full suite was not run.
- AI requests: unchanged. Only drawings changed.

## Players see
The picture above was drawn by the game's own counter code, at the size it has on the map. The designer, on a PC and at phone width:

![The unit designer](designer.webp)
![The unit designer on a phone](designer-phone.webp)

**Notice lines** (for whoever writes the big update's notice; not in `notes.js` yet, as asked):
- "Every unit in a war has a new badge, drawn for this game: clearer on the map and on its card."
- "Units you have already designed keep their badge, in its new drawing."

**New interface strings:** none.

## Open
- The owner's yes to the look. After it: Claude F checks, then Alpha joins it.
- Not checked: a whole war played in the browser, and the "Rise to power" notice with the new badges. Both use the same shapes in the
  same square.
