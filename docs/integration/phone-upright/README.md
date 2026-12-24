# The bar of six, and a phone held upright

`feature/phone-upright`, on top of `feature/dicks-book` and Claude C's `feature/one-look-plan` (`2b1a7fa50`: Plan, the three lives, the event window), joined
and tested together. Two things: the bar the one look promised, and a walk of every screen at phone size.

## The bar
**Left is what he said yes to, right is the game:**
![The bar on a computer](the-bar.jpg)
**On a phone: what he said yes to, then the game, twice:**
![The bar on a phone](on-a-phone.jpg)

- **You · People · Business · Power · Science · Plan,** with their names, gold for the open one. On a wide screen the Advisor and the phone come first on the same bar;
  under 1,040 wide (a tablet held upright) they are closer together and smaller. On a phone the six are along the bottom, those two stand over the map, and a screen fills all the rest.
- **You, Business, Power and Science open on a phone held upright** as the others do. Science had no way in at all.
- **Actions** have left the bar: they are Plan's. **Projects and operations** are a page of Science.
- **Only in a game played as one person.** A country's or a group's bar is as it was.

**Different from the picture, and why:** 64 high, not 78, so that every panel over it stays where it is. Search stands beside it. On a phone the map keeps its own
buttons (nearer, further, Search, where you are, the other maps): the picture was drawn without them.

## The walk
B2 opened everything at 390 by 780, 360 by 640 and 430 by 930, touch only. **13 finds.** Put right:
- From the World map, "Political" was under Search: one press in five found it. The map's buttons stand clear of each other now, each at least 40 high.
- The map's card lay over the open menu, and over the bar. It stands on the bar and under the menu, and what is over the map there makes way for it.
- The ⋮ menu of a game in the library ran off the left side.
- The phone and Projects sat against the left edge. With the bar, the phone is the whole screen.
- The Advisor's "New Life" form left the talk 50 high, and "+ Contact" on a small phone put the message box off the bottom.
- The standing goal asked one person what his government was steering toward.

## B2 on the bar
Twelve sizes, three maps, the keyboard, a country's game and a group's. **Nine finds.** Put right:
- From 701 to 767 wide the map's switch lay under the bar. It stands over it where there is no room beside it.
- From 701 to 1,039 wide the names only came when pointed at, which a finger can't do. They are always there.
- On a phone a text that came while a screen was open came behind it. It comes down from the top, over whatever is open.
- At 320 wide "Whole world" lay under the phone's button, and on a phone on its side the map's colours lay under the zoom row.

**Left, and said so:** Science is its old panel till Claude C's is on the window, and so is Projects (no Back; Escape doesn't shut either, nor the phone nor the
Advisor, as before). From the map the bar is 42 presses of Tab away.
**Held:** no name cut at any size, gold always right, the count right, a country's and a group's game with their old bar.

## Tests
`GameUI/window/bar.test.js` and 2,045 around it pass. Looked at in the running game at 1366 by 850, 390 by 780 and 360 by 640. **Not tried:** a real phone, the
on-screen keyboard, a notch, his save, a real AI.

## Tried again on 24 December, 11:15, with Space, Rostra's and the Advisor's new looks in it
On `try/day-and-words`, at 390x780, 780x390 and 1366x850. Upright, Space with its pages, the Advisor and Rostra have nothing under anything and nothing out of reach. Put right:
- **The open search lay over the switch between the maps** (on a computer too), and over the Advisor's box on a phone on its side. The switch makes way while it is open, and the search puts itself away when he opens something.
- Space on a phone on its side: the places are one row to slide, where three rows covered the planets.

![The search open, and put away as the Advisor opens](search-makes-way.jpg)

**Left:** Rostra on a phone on its side has room for its own buttons and little of a post. The scene screen wasn't looked at: it is being made anew.
