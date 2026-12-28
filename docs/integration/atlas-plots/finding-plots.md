# Street plots: finding, outlining and picking them

**28 December 2026 · "Design country progress, version B" · `claude/project-thread-x8mnb9`.** Built on `bdda36d1d`.

## For the owner
Zoom in on the Atlas until you see the streets, and point between them: the plot of land there gets an outline. Press it for a card with its streets, its size and what is on it. It works on the real streets of the whole world. Buying, prices, owners and building aren't in it yet.

![A plot in London](london.jpg)

![Farmland near Leeds, one plot of 208 hectares](leeds.jpg)

## Limits a player runs into
- Only on the Atlas, zoomed in to the streets, and with internet, as the streets themselves.
- Close up on the Atlas a press between the streets opens the plot, where it opened the country or province before. A press on a street or on water still opens those; with a plot open it closes the plot first.
- Land under 400 square metres is no plot. Nor is land that isn't closed off by streets, railways or water within half a map tile (about 750 metres in London, 1.2 km at the Equator) of the edge of the screen: desert, open sea coast.
- Footpaths, driveways, farm tracks, tunnels and the Underground don't divide a plot. A field between roads is one plot, however large.
- Buildings are those of the real world now, whatever the game's date. Heights nobody has written down on the street map aren't shown. A building across the edge of two tiles may count twice or not at all.
- Not while days gone by are watched, nor on Political or the Net.

## What changed
- `src/Game/PoliticalMap/plots/findPlots.js`: the plots of some tiles, pure. Streets are widened and taken out of the land in squares of about a metre and a half; what hangs together is a plot, with its outline straightened. Every number is at its top.
- `plots/streetTile.js`: reads the tile's own bytes. No new package.
- `plots/plotWorker.js`, `plots/plots.js`: finding them away from the page, for the tiles in view and half a tile round them; what is under the pointer; the drawing.
- `plots/PlotCard.jsx`: the card, in the place of the country's, which comes back as it closes. It folds like the others.
- `flatMap.js`, `ground.js`, `PoliticalMap.jsx`: pointing, pressing, Escape and Back.
- Nothing is kept in the save, and nothing new is said to the AI. The tiles are the Atlas's own, asked for again out of the browser's cache, with up to one more row round the screen.

## Tests
- New: `plots/plots.test.js`, 7 pass.
- Full suite: see buying-plots.md, run on both parts together.
- Tried on the street map's own tiles: central London (1,885 plots in 12 tiles, 0.6 s to find), east Leeds (about 230), Mbandaka (about 1,450), Rannoch Moor (3).
- Played in Chromium, the built game: London. On the development server: east Leeds; closing by ✕, Escape and pressing again; folding; going to Political.
- AI requests: nothing that writes them was touched. Not captured.

## Players see
The notice `2026-12-street-plots`.

## Open
- Prices, owners and homes: a proposal waits for the owner's word.
- Large fields will have to be divided once they can be bought.
- A street name can be that of an underpass, as the street map doesn't say so by the name.
- Not looked at: Windows, a real graphics card, a phone.
