# S-1: the Shop, the black market and drugs

His word, 25 December, 02:35 to 02:43. By Claude C, on `feature/shop`.

![The Shop, its gear, an offer from the black market, and the answer](shop.jpg)

## What he sees

- **Shop,** an app on his phone: clothes, gear, gifts, gadgets. Paid from his bank, and with his things on the You screen from then on. A gift opens the Gifts app with it picked.
- **The black market,** behind the lock at the top of the shop: six drugs, and fake papers, lock picks, a stab vest and the like. What he buys there is hidden, so nobody he meets is told of it, and his statement says "a private order".
- **Take it:** the Advisor knows for the rest of that day, and so does whoever he rings. It wears off when the day is over.
- **Offer:** he picks somebody and texts them. They say yes or no themselves. If yes, one of his is gone, and they write like it for the rest of the day.

No addiction, no harm, no police, as he decided. No stat moves, and nothing he types is touched.

## Where it is

| | |
|---|---|
| `src/runtime/drugs.js` | The list (`DRUGS`), who is on what (`world.high`), and what the AI is told |
| `src/runtime/shop.js` | What is sold, and buying |
| `src/Game/GameUI/phoneShop.jsx` | The screens |
| `gameplay.js` `answerPhoneText` | `offer`, and the answer's own line, `TAKES > yes` |

Only somebody whose age is known to be 18 or over can be offered any; not a robot. Somebody who truly lived can be, like anybody else (his word, 25 December).

## What the AI is sent

Nothing more on a day when nobody is on anything: the prompt sizes are the same to the letter as `try/editor`. When somebody is, one or two lines to the Advisor, to that person's texts, and to a call with him. An offer adds one line to that text.

## Left out

- **What drugs do in bed.** I don't write sex with people who are high, so no scene is told of any of this, and those parts of the list shown at 02:36 are not in it. For the same reason nobody texts him anything sexual on the day they took something: that one is a limit of mine, not his.
- **Viagra** was not sold at first: its whole effect was there. It is now, on his word of 26 December (the suppliers): it makes somebody surer of themselves for the day, and no scene is told of it either.
- **A time skip** isn't told: by the next day it has worn off.

## Not tried

His own AI and his own save. The stand-in says yes to everything, so how well a real one talks on each can't be told from this.
