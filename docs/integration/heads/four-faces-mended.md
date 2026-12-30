# Four faces mended: Minji, Dewi, Lihua and Irena

Branch `worlds/fix-nose-cracks`, from `try/editor` ee539de31. Seen by the thread that looks for faults in people and the Editor.

| Who | What was wrong | Why | What is changed in `tools/scene-maker-heads/made/recipes.json` |
| --- | --- | --- | --- |
| Minji (woman-36-east-asian-243) | a small dark crack where the left wing of her nose meets the cheek | all three have Naomi's nose. Hers has a sharp fold there, hardly to be seen on herself; at 1.24 and 1.39 times her nose it broke open | nose: Naomi .5 (was 1.24), Mina .72, Mali -.22, with the skin of Mina's nose instead of Naomi's |
| Dewi (woman-33-east-asian-242) | the same | the same | nose: Naomi .8 (was 1.39), Mina .5, Jia -.3 |
| Lihua (woman-55-east-asian-244) | the same, faint | the same | nose: Naomi .45 (was .93), Jia .69, Mali -.14 |
| Irena (woman-43-white-230) | two dark dents on the left of the neck, under the jaw | 1.27 times Ylva's jaw, which reaches down there | jaw: Ylva .85 (was 1.27), Leila .6 (was .18); `jawline` 0, against a step at the sides of the neck |

**For whoever makes the next ones:** take Naomi's nose at .5 at most. (At .7 to .8 the crack is closed, but on light skin a hard dark line still shows beside the nostril when she is turned a little. On Dewi's darker skin .8 gives a soft fold.) Tamsin has a faint trace of Irena's dents (.79 of Ylva's jaw), so .85 is about the most there. She was left as she is.

How unlike they are from everybody else (`make.py near`): Minji .108, Dewi .100, Lihua .099 (Mireille, a younger woman with other skin, who came in meanwhile; everybody else .105), Irena .110.

Looked at: all four from near, from the front and turned to the lit and the dark side; Minji, Lihua and Irena also from the side, from behind and with eyes shut. With the mouth open, and the changed part of each on Clara: Dewi and Irena as they are now, Minji and Lihua as they were one step before. Tests: the 65 that name one of the four, and 53 of new people, Surprise me, ears, mixing and extras: all pass.

Tells the AI: none. Blocks or limits: none.
