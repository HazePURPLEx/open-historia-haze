# Sophie Sterling's own head (`woman-28-white-4`) and Valeria Thorne's (`woman-31-white-1`), the 38th and 39th

27 December 2026. Made from the owner's Meshy files; he said which is whose. Each 3D face was compared with the front picture that had been agreed. Test version only.

![Sophie Sterling above, Valeria below: in front, turned, mouth open, and as they are in the game](sophie-and-valeria.webp)

- **Each for her alone,** as [Seraphina's](seraphina.md): no `family`, no `skins`, no `.mix` files. Nobody else is given these heads by name, "Surprise me" doesn't pick them, and their features aren't offered for others. In the editor she is "Sophie Sterling", as there is a head called Sophie already.
- **They wear them:** `page/cast.js` has them in place of Hazel's and Daria's, with the make-up and eyes they had. Their skin is now the head's own. Hair, clothes and body are as they were.
- **Made with** `many.py`, `sight.py`, `sheet.mjs`. By hand: skin (Sophie's lighter, Valeria's paler and cooler than Meshy made it), lips and eyes nearer to the picture, less dark round the eyes, nostrils, ears.
- **Valeria's file gave her head only 18,524 triangles,** as the top took the rest. Two things changed in the tool for that: `fine` in `heads.json` says how many a head has to have (hers is made rounder, to 75,000), and the place of the forehead is looked for only in front. Before, it was found on the back of her head, so the slider for the space between the eyes moved it. The other heads don't change by it. Two small ones besides: `sheet.mjs --views` takes `look` and `face`, and `rims.py --look` no longer stops when the pictures differ in height.
- **Looked at,** from in front, turned and from the side: eyes shut, mouth open, talk, hug, kiss, their own hair and make-up, long dark hair, beanie, round glasses, the edges of lips and eyes.
- **Tests:** people 500 and the other scene maker tests 156, all pass, with Owen, Seraphina and these two in. The soak test: nothing grew.
- **Weak:** Valeria's crimson eyes are very strong. Meshy's whole model of her would make her sharper close up. Their hair, eyes, make-up and clothes are being made next, by somebody else. The game itself was not built.

No new interface strings. For the notice `2026-12-more-heads`, with Seraphina's line: "Seraphina, Sophie Sterling and Valeria each have a face of their own."
