# London: places worth visiting

**2 January 2027 · "Make London worth visiting" · `claude/project-thread-l5a8dr`.** Built on `try/editor` `0ad96a1c2`. The owner's yes to the prices and rules below: by card, 2 January, 18:59.

## For the owner
The places in London open the pages the game already has. A shop opens the phone's Shop on what that shop sells, a gym raises your Fitness, pubs and clubs show who you know is out that night, and nearly any place can be bought, whole or in part, as one of your businesses. Business leads back to the place on the map. There is no separate money, shop or window for the city.

## Each place, and the page it uses

| Place | Page that was there | What that page lacked, and has now |
| --- | --- | --- |
| Shop | Shop on the phone | Food and everyday shelves. From a shop: only what that shop sells, and its name on the statement. |
| Café, restaurant, fast food | The Shop's food; the evening screen | Food to take with you, and eating it. |
| Pub, bar, nightclub | Evening screen; People, Haven't met | Who you know is out tonight; dancing; a drink at a club too. |
| Gym, sports centre | Fitness; your schedule | Training counts at once; a weekly routine from the card. |
| Bank | Bank on the phone; Business, The market | Two links: your money, and buying shares. |
| Hotel | Staying there (was there) | Buying it. |
| Pub, bar, restaurant, fast food, café, shop, hotel, gym, sports centre, nightclub | Business | Buying that very place. On the market page "Open London"; on the page of a place you own, "On the map". |

## Prices, in exact words
Food: Sandwich £3. Ready meal £3.50. Chocolate bar £0.70. Loaf of bread £1.10 (8 slices). Bag of apples £1.80 (6). Box of energy bars £6 (6). A week's food £45 (21 meals).

Everyday: Lighter £1. Umbrella £12. Toiletries £8. Painkillers £2.50. Paperback £8. Pack of cards £4.

Unchanged: cigarettes £9.50 and everything else the Shop sold.

What a whole place costs, and what it makes a month (a part costs and brings that part):

| | Nothing near it | An ordinary street (67 near) | The busiest (200 or more near) |
| --- | --- | --- | --- |
| Pub or bar | £141,000 · £2,349 | £285,000 · £4,746 | £732,000 · £12,192 |
| Restaurant, fast food | £220,000 · £3,663 | £345,000 · £5,752 | £879,000 · £14,651 |
| Café | £168,000 · £2,801 | £254,000 · £4,240 | £672,000 · £11,204 |
| Shop | £99,900 · £1,665 | £202,000 · £3,363 | £567,000 · £9,456 |
| Hotel | £362,000 · £6,035 | £644,000 · £10,734 | £1,450,000 · £24,140 |
| Gym, sports centre | £302,000 · £5,031 | £608,000 · £10,135 | £1,400,000 · £23,411 |
| Nightclub | £597,000 · £9,951 | £1,120,000 · £18,583 | £2,390,000 · £39,804 |

The price is worked out as for the firms already for sale: five years of what it makes, and half of that while a country's economy is doing badly.

## Rules, in exact words (Rules & AI page, all can be changed there)
1. "A drink at a bar, a pub or a club on the map costs £6." (Was: at a bar or a pub.)
2. "A pub, shop, gym or the like you buy on the map has room for 50% of the usual customers where nothing else stands near it."
3. "On the busiest streets it has room for 200% of the usual customers. In between it goes by how busy the street is."
4. "A street is at its busiest with 200 other shops, pubs, cafés and the like within 300 metres."
5. "Of the people you know who live in a town and are out that evening, one in 3 is at the pub or club you go to."

Not a number on that page, but it decides something: training from the card counts once a day, with what a session already gave (+1.3, more with your powers).

## Picked without being asked
- The parts one can buy: a quarter, half, all of it. The rest can be bought later.
- A place bought on the map opens a second one only when you say so; other businesses' managers do it by themselves.
- Banks, theatres, cinemas and swimming pools aren't for sale.
- Which shelves which kind of shop has (`placeKinds.js`, by the street map's own kinds). A shop of an unknown kind shows the whole Shop.
- "Meet somebody new" opens People with "Somebody I meet at <the place>" in the box. It can be changed. Nothing is sent until "Somebody new, who fits this" is pressed, and that is the same one request as before.
- The Shop now shows pence (£3.50, not £4).

## What changed
- `runtime/streetTrade.js`, `placeForSale.js`, `whoIsOut.js` are new; `places/OwnPlace.jsx` draws the buying.
- `ventures.js`: a venture has `street` (how much of the usual trade). `firmsForSale.js` lends its sums.
- `taking.js`, `shop.js`, `bodyScreen.js`, `wornPanel.jsx`: `takes: "food"`, agreed with the first person thread, which has hunger.
- `townPlaces.js`: training now and every week. `SpotCard.jsx`: the card's lines.
- `window/spots.js`, `store.js`, `PoliticalMap.jsx`: a link to a place may say how near (`zoom`) and that its card opens (`spot`).

## Tests
On this branch with `try/editor` `f9d1ed322` and the roleplay screen (pull request 446, `becc16919`) in it, the 1,486 test files that reach anything changed here were run. Failing: two in `rules.test.js`, `testing-mode.test.js`, `skipNights.test.js`, `roboticist67.test.js`, a language pack, and `server/appUpdate` and `server/parkedTurnStore`. All of them fail the same way without this work, or are known from before (the two rules tests, the language pack). None of them reaches this work. Left out: the 3D editor's own tests and `server-mp`, which this doesn't touch.

Played in Chromium with a pretend AI: a shop (bought and ate bread), a gym, a club and a pub with somebody out, a quarter of a club bought, its Business page and back to the map, the bank. Played again after the join: the market's "Open London", and an evening at a club on the new screen.

AI requests: the list of every text the code can send (`scripts/rules/build.mjs`) comes out the same, byte for byte, as on `try/editor`. What one has bought or eaten, and a business one owns, reach the AI by the lines that already tell it about things and businesses.

## Players see
Notice `2027-01-london-worth-visiting`, theme `highStreet`. Pictures in `pictures/`.

## Open
- A club's evening is at the bar on the roleplay screen. Its "Dance" button is there only where that screen can draw it; otherwise one types it under Do.
- Not checked: the built Windows client.
- Only London, until the owner asks for more.

## After the join (found by the joiner while playing)

- A shop one stands in takes cash where the bank has too little, as a bar does (`canPayIn` and `at` in `src/runtime/shop.js`). The Shop on the phone is still paid from the bank, and so is a gift, which is sent from there. The black market is unchanged.
- "‹ Business" stands in one line with "Space › Earth › …", so that line no longer goes under the list at the left (`src/Game/GameUI/main/main.css`).
