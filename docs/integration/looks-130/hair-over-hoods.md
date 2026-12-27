# Hair over hoods, roll necks and collars (27 December 2026)

B-524, and the hair part of B-515. Branch `claude/project-thread-jo0whl`, on top of `dedb24107`.

![Before and now: hers on one of the new heads and on our own, his on one of the new heads](hair-over-hoods.webp)

| Fault | What it was | What is changed |
|---|---|---|
| **Long hair goes in to a hood** | Hair was laid from 4 cm over the neck's root down, and a hood stands higher. Under it, hair lay on her back and not on the hood | `standing` in `people/drape.js`: what stands up round the neck has hair laid on it from higher up, and her back under a hood doesn't count |
| **A hole at the nape in a roll neck** | The inside of the roll neck drew the hair in | The side of any cloth that faces the neck doesn't count |
| **Hair at the front cut in two by her shirt collar** (not on the list) | The underside of the collar drew it in | The same line mends it |
| **A turned head pulls hair through the hood** | From the chin down hair goes with what it lies on, but that began too low for a hood | It begins halfway up what is laid there: `people/laying.js` |
| **Loose tufts of "Shoulder length" over a collar on the floor** (B-515) | The underside of the collar again | The hair lies over the collar |
| **Black patches in long hair at the shoulders, on the new heads, with every top** (not on the list) | Hair that runs inside the neck stayed where it was while the rest moved with the new skull, so dark inner locks came out through the outside | Near the nape it goes along: `inNeck` in `people/heads.js`, one factor |
| **Gaps between box braids at the nape, on the new heads** (not on the list) | Braids that start inside the neck were left out | One that hangs down her back from the back half of the neck stays: `throughNeck` in `people/drape.js` |

No hair, garment or head file is changed, and no saved person. Nothing is sent to the AI.

**Cost:** laying long hair on a hoodie takes about 0.33 s instead of 0.18 s, beside the page; on a shirt it is a little quicker than before (0.15 s). Measured without a graphics card.

**Looked at, beside the version before:** hers, straight, wavy, plaited, braided and shoulder length, in a hoodie, a roll neck, a shirt, a T-shirt and a jumper, from behind, the side and the front, head straight and turned 45 degrees either way, on our own head and on nine of the new ones (the hoodie on four of them); under a blazer and a coat; sitting on the floor. His three long styles in a hoodie, a roll neck and a smart shirt, on our own head and one of the new ones.

**Hair that was right:** in a T-shirt and a jumper it looks the same, but isn't the same to the dot. On our own head 1 to 5% of the picture differs, by locks that lie a few millimetres elsewhere.

**Tests:** 430 near tests pass, with three new ones. Not run: the full suite, the four long head-shape files, the build, a saved game.

**Still weak:**
- With the head turned far, hair over a hood bends sharply at the shoulder.
- "Wild loose waves" has curled ends standing off at the shoulders, as before.
- On the floor in a shirt, one thin strand lies across the collar, and the front lock spreads out a little on the shoulder.
- Dalia's box braids still have two narrow gaps (more before).
- Not looked at: hair over a hood in a hug, a dance or lying down, and the other 24 heads.

**For the notice:** "Long hair now lies over hoods, roll necks and shirt collars instead of going through them, also when they turn their head. The dark patches in long hair on the new heads are gone."
