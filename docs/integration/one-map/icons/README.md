# The icons of his things (job 116)

Branch `one-map/icons`, from `try/editor` `33ec4ee7e` (`team/map` is the same), Claude D, 25 December 2026.

![All of them](icons.png)

*Top to bottom: large; at 16 pixels on a dark label; at 13 pixels in a gold ring. Then the ones that were there already, and last the two small rows of the new ones six and three times as big (`home` was there too).*

- Twelve new kinds in `src/Game/Map/lifeIcons.js`: `warehouse`, `tower`, `island`, `car`, `boat`, `plane`, `office`, `cafe`, `shop`, `lab`, `base`, `robots`. `home` stays as it was.
- They are made as the others are: `LIFE_ICONS[kind]` has `paths` (24 by 24, lines) and `colour`. Whoever draws those draws these.
- `lifeIconOf({ look, kind })` gives a thing's icon: by its `look` first, then by its `kind`.
- `car` is the picture `vehicle` has. A thing with no kind on its record keeps its category's icon.
- `colour` follows the category: homes amber, vehicles grey, businesses and the lab green, base and robots grey. The plan's pictures have a gold ring round all; that is for whoever draws the marks.

**Checked:** near tests, 66 pass, two of them new. No visual change in the game yet: nothing has these kinds until jobs 114 and 115. **Not looked at in Firefox:** it is not on this machine, and there is nothing in the game to see yet.
