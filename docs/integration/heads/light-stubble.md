# Stubble on men with light hair

Branch `worlds/fix-light-stubble`, from `try/editor` 2246bc9d0.

**What was wrong:** on the heads of the list, the stubble of a man with white, grey or blond hair was a patch of that colour round the mouth and chin: chalky on dark skin, like clay (grey) or mustard (blond) on medium and fair skin.

**Why:** stubble is painted in the colour of the hair, and so close together that dark hair looks right. Light hair painted as densely covers the skin.

**What is changed:** `STUBBLE` in `src/SceneMaker/js/people/heads.js`. How light the hair is (`pale`) goes from 0 at brown to 1 at grey and blond; red has a little of it. With it the skin stays as it is but for a faint shadow, and single hairs stand on it with skin between them. Grey hair has some dark hairs among the light ones, white hair fewer. From further off, where single hairs can't be drawn, they are a faint tint. As the slider goes on to a beard, the ground under it is as before.

**What stays:** black, dark brown, chestnut, brown and auburn hair: the pictures before and after are the same (largest difference 2 of 255 in single points, none on average). The slider means the same. Our own man's face has another kind of stubble, which never had the fault.

**Looked at:** three men (dark, medium, fair) with white, grey, blond and red hair, before and after, at an ordinary distance; the dark and the fair one also in a large picture from as near as the Editor goes; short and medium beards in white, grey and blond; dark brown and chestnut stubble. These in the living room at high quality. The dark and the fair man also in the café, and at medium quality in the living room and the bedroom, with white and grey or blond hair. Not looked at: a real graphics card.

Tells the AI: none. Blocks or limits: none.
