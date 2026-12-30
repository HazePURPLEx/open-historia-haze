# Nine faces mended: Minji, Dewi, Lihua, Irena, Veronica, Haruka, Achara, Xiulan and Rukmini

Branch `worlds/fix-nose-cracks`, from `try/editor` ee539de31. Seen by the thread that looks for faults in people and the Editor.

| Who | What was wrong | Why | What is changed in `tools/scene-maker-heads/made/recipes.json` |
| --- | --- | --- | --- |
| Minji (woman-36-east-asian-243) | a small dark crack where the left wing of her nose meets the cheek | all three have Naomi's nose. Hers has a sharp fold there, hardly to be seen on herself; at 1.24 and 1.39 times her nose it broke open | nose: Naomi .5 (was 1.24), Mina .72, Mali -.22, with the skin of Mina's nose instead of Naomi's |
| Dewi (woman-33-east-asian-242) | the same | the same | nose: Naomi .8 (was 1.39), Mina .5, Jia -.3 |
| Lihua (woman-55-east-asian-244) | the same, faint | the same | nose: Naomi .45 (was .93), Jia .69, Mali -.14 |
| Irena (woman-43-white-230) | two dark dents on the left of the neck, under the jaw | 1.27 times Ylva's jaw, which reaches down there | jaw: Ylva .85 (was 1.27), Leila .6 (was .18); `jawline` 0, against a step at the sides of the neck |

Five of the women who came in with 213 and 229 had the same crack beside the left wing of the nose, for the same reason, and are mended the same way:

| Who | Nose now | Naomi's share before |
| --- | --- | --- |
| Veronica (woman-42-latina-287) | Naomi .5, Maren .88, Leila -.38 | 1.1 |
| Haruka (woman-56-east-asian-295) | Naomi .5, Sienna .7, Jia -.2 | .99 |
| Achara (woman-34-east-asian-297) | Naomi .5, Mina .79, Mali -.29 | 1.05 |
| Xiulan (woman-35-east-asian-314) | Naomi .45, Mina .94, Mali -.39 | 1.19 |
| Rukmini (woman-34-south-asian-328) | Naomi .62, Vivian .54, Miriam -.16 | 1.02 |

The nearest other face is .101 (Rukmini) to .112 (Veronica, Haruka) away. Veronica, Haruka and Achara got a small step at the side of the neck by it (`nape.test.js`), so `jawline` is .14, .105 and .14 on them. Meiling (.75) and Eunji (.74) show nothing and were left. Of the women with much of Ylva's jaw (Rania, Hedda, Consuelo, Marisela, Agnes, Nahla) none has dents to speak of; it takes her jaw together with the neck Irena had. Marisela and Tamsin have a faint trace.

**For whoever makes the next ones:** take Naomi's nose at .5 at most. (At .7 to .8 the crack is closed, but on light skin a hard dark line still shows beside the nostril when she is turned a little. On Dewi's darker skin .8 gives a soft fold.) Look at the neck of everybody with more than .8 of Ylva's jaw.

How unlike they are from everybody else (`make.py near`): Minji .108, Dewi .100, Lihua .099 (Mireille, 49, with much darker skin, who came in meanwhile; everybody else .105), Irena .110.

Looked at: all four from near, from the front and turned to the lit and the dark side; Minji, Lihua and Irena also from the side, from behind and with eyes shut. With the mouth open, and the changed part of each on Clara: Dewi and Irena as they are now, Minji and Lihua as they were one step before. Tests: the 65 that name one of the four, and 53 of new people, Surprise me, ears, mixing and extras: all pass.

The five: looked at from near, from the front and turned, and from the side, from behind and with eyes shut. The tests that name them all pass.

Tells the AI: none. Blocks or limits: none.
