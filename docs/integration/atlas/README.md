# The Living Atlas

A second look for the flat political map, chosen per game and per device with the **Atlas** button beside the map modes.
Off until pressed. It reads nothing from a save and writes nothing to one, and no AI request changes with it.

| Zoom | What shows |
|---|---|
| 2 to 9 | The countries' own colours, deepened for the eye only (`deepened`), over real ground: sea depths, hills, snow, and a coast drawn from shapes, so it stays sharp |
| 9 to 13 | The colours fade as roads, railways, parks and rivers come in |
| 13 and in | Every street and building |

## Where it comes from

- **Streets, water, parks, buildings**: [OpenFreeMap](https://openfreemap.org), streamed as the player looks. Free, with no key and
  no limit on map views; no promise of uptime either. OpenMapTiles schema, tiles to zoom 14. Nothing is downloaded, kept or shipped with the game.
- **Heights and depths**: the terrarium tiles the game already uses for its hills (`TERRAIN_TILE_TEMPLATE`).
- **Neither to be had**: the ETOPO1 relief the game carries (`public/offline-relief`), under the countries' colours. The street layers
  are taken off, the credit says streets can't load, and they are asked for again when the network returns, or after 20 seconds, then
  longer each time to 5 minutes. No answer for 10 seconds counts as none; a tile or two lost are only gaps. Until the first streets come, the countries keep their colours.

The credit on the map (OpenStreetMap, OpenFreeMap, OpenMapTiles, Mapzen, NOAA) is required by their licences: keep it in view and clear of the buttons.

## The code

| File | What |
|---|---|
| `src/Game/Map/atlas/style/buildAtlasStyle.js` | The world's colours: ground, depths, hills, and how strongly countries lie on them (`COUNTRY_STOPS`) |
| `src/Game/Map/atlas/style/streets.js` | Every layer read from OpenFreeMap. No names and no borders: those are the game's |
| `src/Game/Map/atlas/host/mount.js` | Puts the layers on the map and takes them off, and what happens with no network |
| `src/Game/Map/atlas/host/session.js`, `useAtlas.js`, `AtlasControl.jsx` | The choice, the hook into the map, and the button |

Layers that lie over the countries carry `ABOVE_FILLS` (`mapLayerOrder.js`), which keeps them under borders, names and everything the player clicks.

**Zooming fast.** MapLibre drops the tiles it was waiting for at each step, and where it holds neither a tile nor those inside it, it draws
nothing: the land was the deep sea's colour until its heights came. `FAR_SOURCE` is the same heights at levels 0 to 3, 85 tiles that stay in the
map's cache, drawn beneath the near ones at every zoom. Measured with a slow server (a quarter of a second a tile), 23 seconds of zooming between London and
New York: a quarter or more of the picture wrong for about 8 seconds before, under 4 after. [Before and after](pictures/zoom.png), on stand-in tiles.
Tried and left out, as they gained nothing: keeping dropped requests going, and a cache of 400 tiles.

Below 5 the height tiles have holes in the Caspian, in blocks. `CASPIAN` in `mount.js` covers them.

Tests: `node --test src/Game/Map/atlas/atlas.test.js`.

Pictures: [world](pictures/world.webp), [Britain](pictures/britain.webp) and [the usual map](pictures/britain-usual-map.webp), [London](pictures/london.webp), [Whitby](pictures/whitby.webp), [offline](pictures/offline.webp), [phone](pictures/phone.webp), [notice](pictures/notice.webp).
