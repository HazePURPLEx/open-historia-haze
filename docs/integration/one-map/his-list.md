# One list of what he owns (job 114)

`src/runtime/ownedOnMap.js` gives `{ him, things, waiting }`; its head says what a row is. Only the map reads it.

- **On the map now:** what was there (homes, cars, businesses, work, studies, people), and with it structures in his name, his robots by squad, companies abroad, and a business run from home, which is where he lives till he moves it.
- **B-460:** a car, or a business, at a home of his stands at that home. **B-461:** a town is looked for in his own country first; a far bigger one abroad (Boston, from Britain) is meant all the same.
- **Not on the map yet:** `waiting`: a home he hasn't put down, a car nobody has said the place of, a place the map doesn't know.
- **Its icon:** `icon` on a car or a business (`mapLook.js`), chosen on its form; a home goes by the kind of place it is. Never read from a name.
- **Moved with a press:** `placeBusiness({ id })` in `Game/Map/placingProperty.js`, as `placeProperty` is for a home.
- **His AI:** told of no more countries, and asked about no more places: about fewer, as a car at a home of his is no longer asked about.
- **For the map:** [the lines for `PoliticalMap.jsx`](his-list-for-the-map.diff), as they were tried here.

![Forty things of his, tried with those lines and today's marks](his-list-map.webp)
![A boat's icon](his-list-icon.webp)

**Not done:** not tried in Firefox. A region's middle stands for a town neither the map nor job 117's list has (York, till then). A region's own card still counts by `lifeOnMap`, so Birmingham's things aren't on it.
