# The light from the window on the side of the nose

Branch `worlds/fix-light-through-face`, from `try/editor` fec47658b.

**What was wrong:** a pale violet streak with a sharp edge along the left side of the nose, on every head of the list, most of all on dark skin. It shows in the living room, the bedroom and the other rooms of the Editor, at every quality, and more at medium and low.

**Why:** it is the blue light from behind (`rim` in `stage/stage.js`), which is there for the edges of hair, neck and shoulders. At medium and low quality it throws no shadow, so it goes through the head. At high quality it throws one, but a coarse and soft one (6 cm along the skin's turn, 5 mm a point), which the side of a nose slips out of.

**What is changed:** one term in `people/heads.js`. The throat was already kept from any light behind the head (`vThroat`, `pastNeck`); now the front of the face is too: up to 1.1 to 1.7 half eye distances to each side, from the chin to a little over the brows. Our own two faces have had the same for long (`reach` in `materials.js`). It costs nothing to speak of and needs no shadow.

**What stays:** the light on the head, the ears, the neck and the shoulders, and every light from in front or from the side. The numbers of the light itself are not touched, so clothes and rooms look as before.

**Looked at,** before and after: Latoya in the living room, from in front at high and medium quality, and from both sides and behind with an open mouth at medium; one of the men in the bedroom at medium; Maren in the home under a dome from both sides and behind. Not looked at: the short scenes with a light of their own (`small/moods.js`), and low quality (it has the same light as medium).

The small pictures in the list of heads were not drawn again; on some of them the streak can still be made out.

Tells the AI: none. Blocks or limits: none.
