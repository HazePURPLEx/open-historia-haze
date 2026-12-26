# How quick the editor is with his heads on (job 130)

Claude K, 26 December, `speed/heads` from `try/editor` `d0885b484`. The processor's time in the page; no graphics card here.

| ms | Before | Now |
|---|---|---|
| Her weight, one step, Hazel on | 130 | 65 |
| Her height, one step, Hazel on | 130 | 50 |
| The same with our own face | 22 | 22 |
| Working out the skull our hair sits on (in node) | 87 | 34, and 17 while a slider moves |

**What was slow:** the head was fitted twice at every step, and for the skull every triangle was asked at 21 points, each with an arcsine and an arctangent. Now the corners are asked once and the inside only where it could still tell. While a body slider is drawn along, the last skull is kept (hair is then at most a ten thousandth of a millimetre off, a third of a millimetre where she grows taller) and it is done exactly when the slider rests.

**The same picture:** Hazel with long hair after two sliders, old and new: 15 pixels of two million differ, none by an amount that can be seen.

**Tried and left:** the laying of hair on the shoulders (`drape.js`), most of the half second a new head or hair style takes. Asking only the nearest part of her for each point gave the same numbers and was no quicker: nearly all of what it asks counts. It needs another way of doing it, not a trim.

**Tests:** 125 near ones pass, 1 new. **Saves, money, his AI:** nothing. **For the notice:** "The sliders move twice as easily with one of your heads on."

# The hair laid beside the page

Claude K, 26 December, `speed/laying` from `try/editor` `bfbd5bfdf`.

Long hair is laid on her shoulders by looking at every bit of her near every bit of it. The page stood still for that when a head was put on. Now a worker does it on another core of his PC (`people/laying.js`, `people/laying-worker.js`), and the page goes on. Where there is no worker, or it breaks, the page does it as before.

| ms, two readings | Before: all of it, and of that the page stood still | Now |
|---|---|---|
| Hazel, the first time | 986, 766 | 849 and 894, 402 and 359 |
| Hazel again | 510, 510 | 605 and 674, 243 and 247 |
| Sophie | 379, 279 | 257 and 261, 167 and 145 |
| Our own face back | 373, 373 | 388 and 384, 73 and 53 |
| Long waves | 611, 137 | 444 and 445, 173 and 122 |
| A jumper, a coat | 820 and 871, 273 and 236 | about 700, about the same |

**The same picture:** the longest hair over a jumper and a coat: not one pixel of two million differs. A new head is never seen with unlaid hair: every picture was watched while heads, hair and clothes changed, and they come in the same order as before. While her new hair is laid (a third of a second) the picture before it stays; buttons work.

**What still stops the page:** a quarter of a second for a head, for her new shape and neck, and as much for a garment, for fitting it. Curls came no quicker (556 before, 600 and 634 now).

**Mended on the way:** "The head is coming" could stay standing when nothing had been said before it.

**Tests:** 130 near ones pass, 3 new. The build works, and the worker's built file answers. **Not tried:** the built game itself, a PC with a graphics card and more than two cores, where the gain should be greater. **Saves, money, his AI:** nothing. **For the notice:** "Putting on a head no longer freezes the editor."
