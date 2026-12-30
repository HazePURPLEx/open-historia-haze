# Life on Earth: what you are worth, and three small slips

**2026-12-30 · Claude Code · `worlds/life-mends-3`.** Built on `try/editor`.

## For the owner
Taking over a listed company raised "Worth in all" by the price of the company twice: once as your company, once as shares. It counts once now. Three small slips found while buying and dating are mended with it.

## What changed
- `enterprise.js`: the shares of a company he took over are left out of what his shares are worth. The company stands on its own card, and once it is sold its money is in his bank.
- `companyDesk.jsx`, `window.css`: on the market, Buy, Sell, Take a stake and Give the mandate are dim until there is something to do. Buy did nothing and said nothing with an empty box. "Bought 10,000", with its comma.
- `household.jsx` `toYou`: the game's own words "he is dating them" read "you're dating" to the player.
- `phoneMessages.jsx`: a gift without a note was named twice in its bubble.

## Tests
- New: a takeover adds the company's worth and its bank once, and the shares stay what they were; after a sale too.
- AI requests: unchanged. What is mended is only shown: `sharesHeld` and `portfolio` are read by the pages alone, and `toYou` too.

## Players see
Update notice `2026-12-taken-over-counted-once`. Picture: `worth-and-market.jpg`.

## Open: for the owner to say
- A company he took over earns into its own account, and pays him share dividends besides (about £6.4m a quarter for one bought at £677m), out of nowhere. It goes on after he has sold it. Nothing was changed, as it touches the balance.
