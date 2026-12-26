# How the people could look better: what I told him

Claude E, 26 December 2026, 00:28 to 00:49. **Nothing is built and nothing is decided. He is talking to Alpha about it.**

**His words:** "the editor doesnt produce high quality npcs as i was hoping for"; what matters to him is "the 3d scenes really, eventually i want to expand into more 3d stuff but atm the actors look very poor".

**What I think:** the engine is good enough, the heads and the hair are not. All faces start from one head and all hair from one method, both made in code. More sliders won't cure that. Bodies, clothes, rooms and movement can stay.

| Way | For | Against |
|---|---|---|
| Ready-made heads and hair, free or bought | no Unreal; the editor stays | not looked for yet; a new head has to be joined to the neck, and its expressions and sliders set up again |
| **Meshy, which he has bought (26 Dec, 01:49)** | tried, see below: far better than ours at first go, he makes them himself in minutes, and they are his own | one piece: no change of clothes or hair, no sliders; no face movement in the file; fitted to our moves not tried |
| MetaHuman | the best quality; since Unreal 5.6 allowed in other engines, free under a million dollars a year | he makes them in Unreal himself; the files can't be on our public GitHub; **not checked: what its licence says about adult content** (the page wouldn't open) |
| A painted or graphic novel style over what we have | far less work, the editor stays, hides the hair | doesn't cure face shapes or staring eyes; may flicker in movement, not tried |
| Photographed skin | free ones exist | he saw a painted guess beside today's and said "looks identical lol" |

Character Creator is out: it costs money, and its content licence forbids pornographic use.

He found MetaHuman "alot of work" and asked about a style instead. He hasn't said which he likes.

**My advice:** no more work on faces and hair in code till he has seen one head he likes. First look for ready-made heads and hair and show him pictures; beside that, one short moving clip in the painted style.

![Now, painted, graphic novel: quick filters over our own pictures](styles.webp)
![Sophie now, and a guess at photographed skin](skin.webp)

**Free skins found, should they be wanted:** Female Head Textured by Alexander Antipov (Sketchfab, CC BY), HSRD-100 by Digital Reality Lab (CC BY 4.0, ten adults with signed releases), Smokeworks Skins Vol. 0 and 1 (itch.io, CC BY 4.0), MakeHuman Skins 01 and 02 (CC0), Microsoft Rocketbox (MIT). None was downloaded.

## Meshy, tried in our living room (26 December, 02:04 to 02:12)

He made a woman from a picture (GPT Image 2.6 Sunburst), had her remeshed to 80,000 triangles and rigged, and sent the file. Shown with a page of my own, on our stage and in our light, with nothing changed in the game.

![Ours on the left, his on the right](meshy.webp)

- **In the file:** 80,000 triangles, 52 bones named as Mixamo's, fingers too, a walk and a run; colour and bumps at 4096, shine at 2048. 47 MB, nearly all of it PNG; as WebP a small part of that (not measured).
- **Not in it:** any movement of the face: no blink, no talk, no smile.
- **Good:** the face, the skin, the hair pulled back, the hands; it stands in our light as if it were ours; the walk goes over the floor at 1.45 m a second.
- **Weak:** two stiff strands of hair by the ears, a loose crumb by one of them; the walk is Meshy's own and a little crouched.
- **Not tried:** our own moves on her (sitting, hugging, hands on somebody), her head on our body, how quick it is with several of them, his graphics card.

The file itself is his and is **not in this repository**, which is public.

## Her head on our body (26 December, 02:17 to 02:38): it works

![Ours now, her head on our body, and in our sofa scene](head.webp)

Meshy's head and neck, cut above the collar, laid on our own body. **Every outfit, move and scene stays:** seen in a T-shirt and jeans and in the cream dress; standing, on the sofa in Talk, in the hug and the dance, all with the moves as they are. The code of the trial is in `head-trial/` (a page of its own, rough; not the game's). His file isn't there.

- **The join:** her neck is drawn on to ours over 4 cm and fades out over 1; ours is sunk a little beneath it. Our `neck` slider goes to 0.15 (hers is wider), her head to 93 %, our skin to `#e3b9a6`, which is hers. It bends with the bones of our neck. A faint line is left when she turns hard to the side.
- **A blink:** a lid painted over the eye by the shader. **A smile:** the corners of the mouth and the cheeks are moved. Both were placed by hand for this head.
- **The two loose strands** are cut away by how thin they are; a faint line of one is still painted on her cheek.
- **Not done:** talking (her mouth is one closed surface), eyes that look about, hair that moves, long hair, hats and glasses, light under it on a graphics card, how it is saved and picked in the maker, how big the file gets.
- **Not tried:** a man, a dark skin, another head.
- **For the next heads:** hair tied back, no loose strands, mouth closed, a close-up for the texture; head and shoulders are enough, and no rig.
