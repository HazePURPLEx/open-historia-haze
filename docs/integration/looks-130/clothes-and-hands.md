# How people look: clothes and hands (job 130, Claude D, 26 December 2026)

Looked at on `try/editor` `d0885b484`, with Hazel, Sophie and our own heads: 14 of her tops and dresses and 6 of his, standing, arms up and on the sofa, and both their hands close up. 65 pictures. Nothing is changed by this list.

![Clothes and hands](clothes-and-hands.webp)

1. **Hands.** The fingertips are pointed and have corners, there is hardly a nail, the palm is broad and flat. A whole hand has 2,350 triangles. *What I would do:* round fingertips, a nail with an edge and a shine, a slimmer palm for her, knuckles; the bones stay, so every pose and hold stays.
2. **Cloth like rubber.** Her tops go in under the chest and again at the waist, with next to no folds, and small squares of the weave show from across the room. *What I would do:* loose tops fall from the chest, folds at the elbow, armpit and waist, a weave that shows only close up. What is cut to be tight stays tight.
3. **Collars and hoods** stand off the neck by two fingers, on our own heads as on his. *What I would do:* the collar lies on the neck, the hood on the back.
4. **Torn places:** a shirt's collar with arms up, the edge of a sleeveless dress, a sleeve at a tight elbow, a skirt's hem on her lap under her hands. Clear faults.

Found beside it: **folded arms are not folded** (B-231, [picture](arms-folded.webp)).

## Put right on this branch: collars and armholes with arms up

![Before and now](arms-up.webp)

- **He sees:** a shirt's or blouse's collar and the edge of a sleeveless top or dress stay whole when somebody lifts an arm. Before, skin came over them in ragged bits; a little of it at the armhole even with the arms down.
- **How:** the skin of the shoulder goes further with a lifted arm than the cloth does. The neck under a collar (`#collared` in `people.js`) and the skin beside an armhole or a neckline are now marked as well, and what is marked lies up to 3 cm further behind the cloth as the arm goes up (`up` in `materials.js`). Nothing of a garment, a look or a save is changed.
- **Looked at:** 22 pictures, twelve of her tops and dresses and six of his, Hazel, Sophie and our own heads, a heavier woman, a strong tall man. 149 near tests pass.

## Left, and why

- **The hem of a wide skirt under her own fingers** is still ragged (B-206). It isn't the leg coming over it, nor the strip turned in under it: I tried both, neither changed it, and both are out again. The pressing itself folds the hem over.
- **The torn elbow** comes with folded arms (B-231): right once the pose is.
- **A dark corner behind the armhole** with the arm up is a look inside the dress, which stands off her back there: it goes with 3.

# Her hands (he said yes, 26 December 2026, 16:05)

Branch `looks/finer-hands`, from `try/editor`. The hands alone. His are below.

![Before and now](hands.webp)

- **He sees:** round fingertips, a nail with an even round end, its own shine and a pale edge, a slimmer palm and slimmer fingers (0.9 mm in the middle, up to 3 at the nails), and no corners at the wrist. On light and on dark skin. Every woman has them, not only Hazel: they belong to the body.
- **How:** `people/hands.js` makes a finer pair out of the body's own when she is first drawn: once finer all over, twice at the fingertips. They are only what is drawn. Whatever asks where a hand is (every hold, every hand laid on something) still asks the body's own, which hasn't moved. No new file to load, no change to `her.bin` or to anybody saved.
- **Since the trial he saw:** the thumb's nail ended in a point 0.5 mm past the finger and now ends by it; a slider costs 3 ms a step more and not 7; the arm is drawn in under the edge of a sleeve as the body's is; shaping her by hand moves them while the brush is on, not only after; the X-ray doesn't draw them twice; whoever lost one arm keeps the finer hand on the other.
- **Under gloves** she has the glove's own hand, as before. On the lighter setting for small machines, on an arm that was copied and on one that something was taken off, it is the body's own hand.
- **Costs:** 40,000 triangles for 5,000 (two people are 755,000); 0.2 s once for all women.
- **Weak:** a hand on the hip still has its thumb and first finger straight: that is the pose. Not seen on a real graphics card.
- **Looked at,** beside the old ones: ten holds and poses of four couples, a blouse's and a jumper's cuff, gloves, four skins, a heavy short and a thin tall woman, Hazel, Sophie and our own head.
- **Tests:** 5 in `hands.test.js`.

# His hands (he said yes, 26 December 2026, 16:49)

Branch `looks/mens-hands`, on top of `looks/hairline-and-neck`.

![Before and now](his-hands.webp)

- **He sees:** round fingertips, real nails and no corners at the thumb and the wrist, on every man. His hands keep their breadth: they are not made slimmer as hers are. The nails are broader and squarer than hers, less pink and less shiny.
- **How:** the same tool as hers, told whose hands they are (`handsOf(data, who)`). Hers are the same, point for point.
- **Costs:** as hers: 41,000 triangles, 0.2 s once for all men, 2 to 3 ms a step of a body slider.
- **Under gloves** and on the lighter setting he has the old hands, as she has.
- **Looked at,** beside the old ones: holding hands, two embraces, hands behind the back, on the knee, on the sofa: every hold as before. A jumper's and a jacket's cuff, gloves, a heavy, a thin and a strong tall man, five skins.
- **Weak:** not seen on a real graphics card.
- **Tests:** 1 more in `hands.test.js`.
