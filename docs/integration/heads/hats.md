# Hats on the whole heads

![Before and after: Dalia, Marcus and Imani](hats.webp)

![Sienna, Walter, Mina; Sophie, Mateo, Estelle](hats-more.webp)

**What he sees:** with any whole head on, Clothes, Hats and accessories has the hats again: beanie, cap and wide-brimmed hat for her; beanie, cap, flat cap and fedora for him. All 34 heads wear them, Sophie too. Somebody who had a hat chosen before a head was put on now wears it. Nobody else changes.

## How

- The hats are the ones we had (`people/wear.js`, unchanged). They are made round a skull; until now that was always our own, so on a whole head they weren't drawn.
- `hatOn(fit, joint, bald)` in `people/heads.js` gives the hat this head's own skull, and where its edge goes: 1.6 eye-halves above the eyes in front, and to the top of the ear at the sides, as on our own faces. `#skulled` in `people/people.js` asks for it when a whole head is on.
- The hat is made anew when the head's own sliders (forehead, ears …) or the body's have come to rest.
- Hair is laid flat under it as before (`underHat`), after it was set on that skull.
- `page/heads.js` no longer hides hats. A new head needs nothing for them.

## Chosen, easy to change

- **The edge sits a finger above the brows.** The place the heads have marked as their forehead is lower, and there the cap lay on the brows.
- **Sophie's hats sit level and higher behind,** above her bun, on her own hair. They are a little bigger than anybody else's for that.
- Both are the two numbers in `hatOn`.

## Tried

All 34 heads in a cap and a beanie or flat cap, front, side and back; every hat; 17 hairstyles of hers and 14 of his; forehead and ears at both ends of their sliders; short and heavy, tall and thin; talk, hug, kiss, dance; put on in the editor itself. Seven heads and faces without a hat, three views each, drawn before and after: not one point differs. 370 near tests pass, one of them new: over the brows of every head, and no skull through a hat.

Joined with the mixing of features (`9be55e640`): two mixed faces in a cap, a beanie and the wide brim sit the same; 385 near tests pass.

Not tried: his saves, a real graphics card.

## Weak

- **In a kiss the wide brim goes into the other's forehead,** and a few strands of a ponytail come through it. It is the same on our own faces. A cap and a beanie are fine.
- A cap pulls out a little at the back over Sophie's bun.
- His buzz cut and undercut look dotted at the neck, as they do without a hat.
