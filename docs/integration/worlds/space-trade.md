# Buying and selling at space stations

**30 December 2026 · Worlds team · branch `worlds/space-trade`,** from `try/editor` 163672cf0. A draft: the owner sees the window and the prices before it is joined.

## For the owner

The market on a station has a window of its own. It shows what they sell, what they want, what is in your ship and what you paid for it. Fourteen goods are new, each with a picture. Where a good comes from it is cheap, where it is lacking they pay well, and the price moves a little with each load you trade. Markets use credits, and you change money there, both ways, at the same rate.

## Where it is

| File | What |
| --- | --- |
| `runtime/space/age/goods.js` | The one list of goods and their usual prices. Mining and what pirates drop read it too |
| `runtime/space/age/credits.js` | The only place where credits are paid in and out, and their rate |
| `runtime/space/age/buying.js` | Prices at each place, buying, selling, changing money. A place's moved prices are in `age.markets` |
| `runtime/space/age/hold.js` | What is in the ship (it existed); a row keeps what was paid in credits |
| `Game/Space/stations/Trade.jsx`, `trade.css` | The window |
| `public/space-age/goods/` | The pictures, made by `scripts/space-age/trade/shoot-goods.mjs` |
| `scripts/space-age/trade/routes.mjs` | Flies routes by numbers, to see what they earn |
| `scripts/space-age/trade/shoot-window.mjs` | The window by itself, wide and narrow |

## Tells the AI, blocks or limits

- Tells the AI: nothing new.
- Limits: rules on the Rules & AI page, under stations: `s-credit`, `s-load-credits`, `s-cheap`, `s-dear`, `s-differs`, `s-moves`, `s-back`, and `n-hold` (20 loads), which existed.

## What a route earns

A full hold, 20 loads, by `routes.mjs`. A ship to fly costs as much as 50,000 cr.

| Route | A trip |
| --- | --- |
| The first trip on any of nine routes | 8,283 to 10,894 cr |
| Earth and Moon, every 3 days | falls to 237 cr |
| Earth and Moon, every 30 days | 5,940 cr |
| Earth and Mars, every 60 days | 6,476 cr |
| Ceres, every 90 days | 8,835 cr |
| Jupiter, every 120 days | 9,033 cr |

Buying and selling again at one place never earns anything.

## Next

- All other prices of space in credits: a plan is with the owner. Nothing of it is built.
- Stations that sell the new weapons and armor for ships, once those are in `try/editor`.
