# The line down Sophie's lips and chin (B-506)

Claude J, 26 December, `heads/sophie-chin`, from `team/scenes-130` `f98aca4ea`.

![Before and now, Sophie and Hazel](relief.webp)

**What was wrong:** the fine relief of his heads (`*.head-n.webp`) was read with up and down the wrong way round. Its pictures lie the other way up from three's (`flipY` is off), and three's own reader of such files turns that number for the same reason. Where two pieces of the picture meet, as down the middle of Sophie's chin, that showed as a line; elsewhere small hollows were lit as if they were bumps.

**What is changed:** one line in `headMaterial` (`people/heads.js`). His pictures and files are as they were, and so is how strong the relief is (Sophie 1, Hazel 0.4). It holds for every head made later.

**Hazel** changes hardly at all, as her relief is weak.
