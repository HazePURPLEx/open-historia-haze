# Mouths that open, on the ready-made heads

The ready-made heads were made as one closed skin with the lips drawn on it, so people with them talked, laughed and kissed with their mouths shut. Now all 34 open their mouths, and so do faces put together from several. The owner asked for it on 27 December 2026 and was asleep while it was made.

![Talking, laughing and kissing: Clara with Mateo above, Amara with a mixed face below](mouths.webp)

## How it works

- **No new files.** When a head is loaded, `people/mouth.js` parts its skin along the line where the lips meet. `rims.py` found that line for the make-up. It takes about 85 ms a head, once.
- **Behind the lips** come the lips' insides, a dark hollow, two even rows of teeth and a tongue. They are the same for everybody, sized by the mouth.
- **The jaw** turns about a point before the ear. How far each part of the face goes with it is worked out from where it lies: the lower lip and chin fully, the cheeks partly, the eyes and brow not at all.
- **The throat stays.** Further back under the chin the skin goes along less and less. Until 29 December 2026 it went along too far there: it was dragged back behind the top of our own neck, and a light strip showed under the jaw with the mouth wide open, seen from the side. Mended with one number (`under` in `mouth.js`, .30 to .40) for all heads. Shut, nothing changed.
- **What moves it** is what moved our own faces' mouths already: open, round, wide and lifted lips. Nothing in the moves was changed.
- **A laugh** brings the lower lids up a little.
- **A kiss** opens the lips on both. It used to stay shut as soon as one of the two had such a head.
- **Shut, a head looks as before.** Nothing of the inside is drawn then. All 34 were compared with their pictures from before: shut, not one dot differs; smiling, at most six dots at the edge of the lips on three of them.
- Freya, Rowan, Camila and Yasmin came with a slit between the lips. What lies deep in it is drawn only while the mouth is shut.

## A new head

Nothing to do. `mouth.test.js` tries every head in the list: that the skin is whole, that nothing gapes, and that nothing of the inside stands out through the chin. Then look at a talk and a kiss in the scene editor.

## What is weak

- Everybody has the same teeth.
- Seen from far above with the mouth barely open, the end of the lower row looks grey.
- In a kiss seen from the side, teeth show a little.
- The bright streak on a cheek under a closed eye in the kiss is light from the window; it was there before.
- Single moments were looked at, not a film, and no real graphics card was used.
