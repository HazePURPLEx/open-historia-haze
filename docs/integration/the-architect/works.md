# She works for him (part 3)

`src/runtime/webWorks.js`: what each woman of his does, a day at a time, as a step of a skip's days (`countryDays.js`). The records are `theWeb.js` ([web.md](web.md)).

| She | What he sees |
|---|---|
| **Opens her door** | It works for him where she is (`doorAt`). Nothing else happens |
| **Introduces** | Once a month: "Dana Holt knows somebody." A woman beside her, a level up, or behind another door, as he asked. She waits till he says yes or not now, and brings no other meanwhile |
| **Rises** | A season for the level above, a month less for each other door he has open where she is, and never under a month (`RISES_LEAST`; his word, 26 December 2026). Then the next; at the top she opens her door |
| **Watches** a woman of the web | Once a month she has found out what the woman is missing, wants, likes, or when she is alone. His AI gives the words with its next answer, a skip or the Advisor |
| **Watches** nobody in particular | A husband who has begun to wonder, or a vote within two months and how it stands. A month with neither brings nothing |

**The head of a region:** with three at work there he may name one. What the others do he then hears from her, once, on the 1st. Whoever waits to meet him still waits.

- **It moves no seduction:** nobody's warmth, and nobody who isn't his.
- **The two a month that may wait for him** (`waiting.js`) have whom she brings among them, for her month. With no room she waits, whoever has waited longest first. What the skip may bring him from others leaves them that room.
- **What the story was told stands:** the turn does it again as it was told (`given.web`) and works nothing out twice.
- **Nobody is made by the game.** `introductionWords` gives the words for "Somebody new, who fits this", so his AI makes her up when he presses it, as it does today.

## Over a border

![Dana Holt, in London, asked for somebody in the United States](over-a-border.webp)

"Up a level or over a border", as the plan has it. Under "Introduces you to somebody" he may write **in another country**: `withJob(world, her, "introduce", { date, brings, abroad })`. Whom she brings is then there, beside her, a step up or in another door as before; empty, and it is her own country. It stays till he says otherwise, and a country the map hasn't is refused. Kept as `abroad` on her row, and on the one who waits to meet him.

## Nobody special (part 5b)

![Ruby Lane on her way into law, and what of his she runs](nobody-special.webp)

One who is nobody special does the same four things, and nowhere is she told as lacking anything: her line says who she is and what she does.

- **You help her up:** he picks any class, his own among them, and says how she gets there in his own words ("I pay for her course"). In a season (90 days) she has a place of her own in it, Local, and goes on from there like anybody. She needs a town or a borough. `withJob(world, her, "rise", { date, into, how })`; `into` and `how` are on her row until she is there. Another class picked starts the season again.
- **She runs something of his:** a company of his and her pay a year, from her own panel. It is the company's own director line (CEO), so its card, its salaries and what a CEO does are as they were. A company with no account of its own pays nobody, and the panel says so.
- **His AI:** "She is on her way into law: I pay for her course." in place of "She is on her way up": no line more, his own words 120 characters at most.

## For the page (part 7)

| To | Call |
|---|---|
| give her something to do | `withJob(world, her, "introduce", { date, brings })`, `brings` "beside", "up" or a door; `"watch"` with `watches`, a woman of the web or "" |
| show who waits to meet him | `introductionsOf(world)`: `[{ id, by, way, date, her }]`; `introducedAs(world, one)` is what she might be classed as; `introductionWords(world, one)` |
| he has met her, or not now | `metBy(world, id, name, { class, level, place }, { date })`; `notNow(world, id)` |
| say when she'll have risen | `risesIn(world, her)` days from `jobSince` |
| a head | `mayHead`, `withHead(world, her)`, `withoutHead(world, region)`, `headOf(world, region)` |
| what is found out and has no words yet | `foundOut(world)`, `FOUND_OUT` |

## Measured

- **His AI:** one line more, about 130 characters, only for a skip or a message after something was found out, three such lines at the most. Else nothing.
- Two months played in the game with a pretend AI: introduced on 31 January, found out the same day, and the next skip was asked for the words.

## Not settled

- **The first introduction comes a month after he asks for it.** The plan says one a month and not when the first is.
- **A wife on board brings two a month:** part 5's, where `EVERY` is asked for by who she is.
