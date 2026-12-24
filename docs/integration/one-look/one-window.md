# The one window, its links and Back

*Step 3 of [one look for every screen](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/one-look/plan.md). 24 December, Claude C. Power and the unit designer stand on it; no other screen does yet, and no name in the game is a link yet. That comes with People.*

![Power before and after, the same](power-before-after.webp)
![The same on a phone](power-before-after-phone.webp)

**Not a pixel different:** all nine pages of Power pictured before and after at 1366 by 850 and 390 by 844. A computer's are the same. So are a phone's but for one thing put right: coming back from the unit
designer, or opened on a person, its menu now shows the page he is on.

![Back, in the window](back.webp)
![Back, on the map on a phone](back-on-the-map-phone.webp)

## For whoever puts a screen on it
| | |
|---|---|
| `GameUI/window/OneWindow.jsx` | `<OneWindow name tabs tab onTab beside page spot said onClose>`: the frame, the menu down the side (along the top on a phone), ✕ and Escape, and Back where a link brought him |
| `GameUI/window/window.css` | its look, taken out of `power.css`: cards, small headings, rows (`oh-win-row`), quiet gold buttons (`oh-win-quiet`), two columns (`oh-win-two`), badges. A screen's own style holds only what is its own |
| `GameUI/window/Link.jsx` | `<Link to={{ kind, id, name, country }}>`: a person, a company, a place, a law, a vote or an event. With nothing kept of it, the name alone |
| `GameUI/window/spots.js` | what each leads to, by the records' own ids and names. Part of a name is never that name, and nothing is looked for in prose |
| `GameUI/window/trail.js` | where he is and where he came from. What he opens himself begins afresh; twenty steps at most; nothing of it is kept or sent |
| `GameUI/window/openSpot.js` | how each screen is opened at a spot. A screen that moves changes its door here, and every link to it still works |

- `spot` is where he is in the window, `{ screen, … }`, so that Back returns to the same tab and person. `said` is what a Back to it says ("‹ Priya Nair").
- A link to a place shuts the window and opens the place on the map, whichever map he was on. The same Back stands beside the map's title.
- A company opens on its page of the Character screen for now, as no company has a page of its own yet. An event with an id that isn't kept opens nothing.

**The AI, money, saves:** nothing.
