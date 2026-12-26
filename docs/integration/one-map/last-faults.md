# The map's last small faults

Claude K, 26 December, `map/last-two` from `try/editor` `e3a17cc4f`.

![Before on the left, now on the right: Austria, a link to Greece, the Thames](last-faults.webp)

| | Before | Now |
|---|---|---|
| **B-491** borders inside Austria | broke off half way | whole. The shapes were made with 45 % of the borders' points thrown away, and neighbours no longer met |
| **B-490** (and B-337, the same) a link to a country, close by | its card opened, the map stayed | the map goes there |
| **B-483** the coast and the edges near the streets | half of Britain's coast within 1.1 km of the real one, nine tenths within 2.9 | 0.7 and 2.2. **Better, not cured:** the map's own areas are no finer than that, so at street level an edge can still cut a corner. More would need real coast data, a job of its own |
| **B-482** the mud of spring | brown squares, up to 8 pixels | grains, as frost has. Seen on the game's own tiles laid on a colour, not on the map: no mud fell in the test game |

**Cost:** the shapes are 1.3 MB, from 0.9. One picture while dragging, no graphics card here: Political with all Europe in sight 31 ms, from 25; nearer in and on the Atlas the same as before. The same 4,815 areas, so nothing he holds moves.

**Tests:** 108 near ones pass, 2 of them new, and those two fail on the old game. **Saves, money, his AI:** nothing.

**For the notice:** "The coast is drawn much finer: the Thames has its islands. A link to a country always takes you there."
