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
