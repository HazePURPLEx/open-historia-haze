# Visual guide · the approved 2D atlas

[Plan](README.md) · [Open the unmodified 1536 × 1024 image](living-atlas.webp) · [Repeat these camera positions](cameras.json)

![Design reference showing the ocean relief, thin borders, country names, player badge and three contrasting city views.](living-atlas.webp)

**The test is legibility while playing.** At a glance, the player can tell where they are, pick out the river or coastline, and find the next place to click. At rest the geography should take up most of the screen. Keep the current game controls and panel positions. The four views above are a comparison sheet.

## Read the image from far to near

| View | What to keep from the reference | What to avoid |
|---|---|---|
| World | Deep blue water, lighter continental shelves, relief through muted national tints, fine boundaries and a few widely spaced ivory serif names | Opaque grey countries, repeated country names, giant labels crossing the player or an icon for every contact |
| Britain | Clear coastline and subtle land texture. Thin internal lines. Capitals appear before smaller cities. London has one compact group and a visible player badge. | A long diagonal country name over London or a full home address at national scale |
| City | The sea and rivers remain blue as land turns into warm blocks, green spaces, rail lines, main roads and small streets. The political wash fades away. | The same large tinted polygon magnified into an empty field, or roads hidden under an ownership layer |
| Neighbourhood | Flat, quiet building footprints, readable paths and a few crisp badges. Details open on selection. | 3D extrusion, shadows cast by artificial towers, forced perspective, a stack of names or randomly placed homes |

### Starting palette

These are suggested tuning values for the first trial. Compare screenshots to the image under the game's actual colour settings. The existing gold and ink values already fit the design.

| Element | Starting treatment |
|---|---|
| Deep ocean and shelf | `#073953` and `#3988A0`. Preserve variation from depth and terrain. Keep coasts sharp. |
| Inland water | `#237E9C`. Draw water before bridges and piers. Keep the Thames open between its banks. |
| Land and parks | Warm neutral `#D8D0BC`, park green `#8AAB67`, woodland `#52774E`. Let natural variation show through. |
| Ownership | Desaturate the scenario's existing colours for display only. Trial opacity around 0.35 at world scale, 0.18 near cities and zero in the street view. Check neighbours stay distinguishable. |
| Streets and blocks | Main roads `#F6F1DD` with thin warm grey casing, minor roads a step quieter, footprints `#B9AE9D`. Use widths and patterns as well as colour. |
| Labels | Warm ivory `#F8F3E7` with subtle dark halo for countries. Start at 16–23 CSS pixels for major names. Use the existing supported fonts and local glyphs. Hide labels that cannot fit. |
| Player and places | Gold `#F2C14E`, ink `#14181F`. Use the current character initial. Give property and company pins a dark disc, white pictogram and thin light edge. Reserve gold for the player. |
| Controls | Compact dark translucent surfaces, white text, an unobstructed map centre and accessible attribution. Reuse the date display. No duplicate World or date boxes. |

### Zoom choreography

Use continuous transitions inside the current map. The ranges are trial values. Current camera limits are 2.25–16, and life markers already change at 9 and 14. Respect the user's reduced-motion setting.

1. **2.25–5** · Keep political geography dominant. A world overview must fit the available viewport or pan naturally. Test the proposed framing against the current minimum zoom. If the complete world will not fit, show the real crop and report a separate fit option. Avoid stretching the world to reproduce the composition.
2. **5–9** · Bring in major rivers, relief, capitals, trunk roads and rail. Fade broad country labels before they collide with city names. Keep badges counted.
3. **9–12** · Fade political fill as the city source becomes ready. Show parks, rail corridors and primary streets first. If tiles fail, leave the previous usable map visible. Maintain political information through existing selection.
4. **12–14** · Resolve side streets, bridges, water edges and neighbourhoods. Reveal known locations as spacing permits. Shift attention to the selected place.
5. **14–16** · Show individual footprints when the source supports them. Use real pins for known spots. For shared or approximate points, use a compact group with a selectable list. Keep a way to reach every item.

## Three city tests

| Location | First visual read | Close inspection |
|---|---|---|
| London | Follow the bends of the Thames through the centre and distinguish parks, railway approaches and bridges. | Pan northeast to Hackney. Select a synthetic pinned home. Check a contact known only to be in London stays approximate. |
| Tokyo | The palace moat and green centre contrast with densely connected streets and rail. The waterfront has coherent piers and channels. | Rail, expressways and local streets stay visually distinct. Check Japanese glyph fallback and duplicate bilingual labels. |
| Rio de Janeiro | The shoreline, lagoon, green hills and narrow developed coastal strip are recognisable. | Parks and steep terrain remain legible next to dense blocks. Check accented labels and roads along the beach. |

The cities share one style. Use their real geography. Landmark descriptions guide inspection, never hand-draw a missing feature to pass a screenshot test.

## What happens to the ring of icons?

The supplied London screen has multiple people and possessions around one centre, with the home label shown twice. Show a count while zoomed out. At close range show distinct known positions. When several records still share a point, open a list on click, tap or keyboard selection. Display the home name once in the selected detail. Preserve the original character and circle destinations, Find me and access to unplaced items. Keep private records inside the existing visibility rules.

## Sign-off

Capture each comparison in the running game with the HUD visible, north up and pitch zero. Use the same date, map choice and weather for both sides. Repeat once with weather enabled to catch washed-out roads and labels. Include a phone-width view with the Advisor open and closed. Record an uninterrupted zoom in and back out. Label any artist's mock clearly and keep it separate from gameplay evidence.

Reject a candidate if it needs the concept image as a background, hides the gold player under a label, leaves the close view featureless where a pack is loaded, blocks a normal game control, exposes a secret or gives a city-only record a precise address.
