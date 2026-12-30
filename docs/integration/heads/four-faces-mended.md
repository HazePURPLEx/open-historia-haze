# Four faces mended: Minji, Dewi, Lihua and Irena

Branch `worlds/fix-nose-cracks`, from `try/editor` ee539de31. Seen by the thread that looks for faults in people and the Editor.

| Who | What was wrong | Why | What is changed in `tools/scene-maker-heads/made/recipes.json` |
| --- | --- | --- | --- |
| Minji (woman-36-east-asian-243) | a small dark crack where the left wing of her nose meets the cheek | all three have Naomi's nose. Hers has a sharp fold there, hardly to be seen on herself; at 1.24 and 1.39 times her nose it broke open | nose: Naomi .78 (was 1.24), Mina .44, Mali -.22 |
| Dewi (woman-33-east-asian-242) | the same | the same | nose: Naomi .8 (was 1.39), Mina .5, Jia -.3 |
| Lihua (woman-55-east-asian-244) | the same, faint | the same | nose: Naomi .72 (was .93), Jia .42, Mali -.14 |
| Irena (woman-43-white-230) | two dark dents on the left of the neck, under the jaw | 1.27 times Ylva's jaw, which reaches down there | jaw: Ylva .85 (was 1.27), Leila .6 (was .18); `jawline` 0, against a step at the sides of the neck |

**For whoever makes the next ones:** take Naomi's nose at .8 at most. Tamsin has a faint trace of Irena's dents (.79 of Ylva's jaw), so .85 is about the most there. She was left as she is.

How unlike they are from everybody else (`make.py near`): Minji .109, Dewi .100, Lihua .114, Irena .110.

Looked at: all four from the front and turned both ways from near, from the side, with the mouth open, and the changed part of each on Clara; Minji, Lihua and Irena also from behind and with eyes shut. Tests: the 65 that name one of the four, and 53 of new people, Surprise me, ears, mixing and extras: all pass.

Tells the AI: none. Blocks or limits: none.
