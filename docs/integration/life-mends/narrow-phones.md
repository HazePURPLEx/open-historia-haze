# The map on a narrow phone

Mended, at 360 to 400 wide:
- "Look back" lay under the button that shows where he is by 12 pixels at 360, and touched it at 390. The rule that gives the buttons of the narrowest phones less padding reached only those in the first row; it now reaches Places, Markers and Look back too, and phones up to 400 wide (`politicalMap.css`).
- "Markers" and "Look back" didn't answer a tap at any phone width: the unseen box round the row of map kinds, as wide as that row, lay over them. Only what is seen of it can be pressed now (`bar.css`).
- The search button lay over the open Timeline. It lies on the map as the map's own buttons do; opened, it is over everything as before (`search.jsx`).

The AI is told nothing new. Desktop looks as it did. On phones wider than 400 only the taps are new.

Checked: measured at 414, 400, 390, 384, 375, 360 and 320 wide; every page of the seven windows at 360 (nothing runs out of the screen or is cut); a week skipped, Events, the Timeline and a search; the tests that touch these files.

Not tried: a real phone. At 320 wide the two still touch. The full suite was not run.

![Before and after: the buttons, and the Timeline](narrow-phones.jpg)
