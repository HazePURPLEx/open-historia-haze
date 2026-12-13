# Map redesign (design-layer)

Asked for by HazePURPLEx on 2026-12-13: change how the map looks, and make what happens in the game show on it, when something is built or a country has influence or control over an area. Chosen: the **strategy-game** look; show **influence**, **occupied vs owned**, **contested ground** and **who runs it**; buildings with **bigger, clearer icons**, that **change the land**, and **connections** between places.

## Stages

1. **The strategy-game look.** Done. Countries solid flat colour at every zoom (fill 0.84 to 0.9, was 0.46 to 0.84: `vnext/presentationPolicy.js`), national borders about twice as thick with a broader dark edge, a country's own regions only faintly lined (`provinceOutlineStyle.js`), country names in chunky bold sans capitals (`Nations.jsx` labelFontStack, text-transform). A scenario's own label font still wins.
2. **Control, not only ownership.** Who runs it: done (a puppet's borders carry a dashed stripe of its overlord's colour, for the subordinations the player may see: `Nations.jsx` puppetEdge, `runtime/puppets.js` visiblePuppetsFor). Occupation was already striped in both colours. Still to do: Land held by force striped in the occupier's colour over the owner's; contested ground (fought over, rioting, in revolt) marked; puppets, vassals and protectorates edged in their master's colour.
3. **Influence.** A new record: each country's influence in each region (0 to 100), raised by embassies, bases, trade, aid, media and spies and moved by time skips; drawn as a tint in the country's colour, stronger with more influence.
4. **Buildings.** Proper icons for each kind sized by importance; a region changed by what is built in it (industrial, fortified, a growing city); built roads, railways, pipelines and power lines drawn between places.
5. **Update notice** with its own theme, and screenshots.
