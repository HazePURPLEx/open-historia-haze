# Long hair lying down in bed (he said yes, 26 December 2026, 17:49)

Begun by Claude I (`looks/trial-pillow`), tried again by Claude F on 26 December 2026 (branch `claude/project-thread-n5ytme`, from `try/editor` with the first trial in it). The owner said yes to another try, and then to this one.

![As it is, the first try and this one](hair/trial-pillow.webp)

- **He sees:** when she lies on her back, her long hair comes down beside her head and lies there in a few thick locks that curve round towards her shoulders, their ends drawn together. As it is now, it stands up over her chest. Sitting, leaning back and lying on her side are as they were.
- **Since the first try:** it no longer spreads in wings, and its ends don't look like straw. The plait, the two braids and the box braids come down too, each in one piece. It stays down when she turns her head to whoever lies beside her (it went back up on her chest then). Blonde hair behind her neck is no longer dark brown.
- **How:** `people/pillow.js`; `#onPillow` and the end of `update` in `people.js`. The locks in front and at the sides are put in seven groups a side, and each group follows one line on the pillow. What hangs behind her head stays under her. Every lock is as long as it was. It is one or the other, with only a short way between: halfway there, hair would go through her shoulders.
- **What it costs:** worked out once when she first lies down in a style, 50 to 130 ms here, then nothing while she lies still. No file is bigger, no save is changed, and nothing more goes to the AI.
- **Looked at:** 24 styles on Hazel; Sophie; on the bed, the sofa and the floor; beside him; her head turned both ways; on her side; leaning back on the sofa. 216 near tests pass with the test version of 17:50 in it, 10 of them in `pillow.test.js`, and the notice was seen wide and at phone width. Not the full suite, nor the build.
- **Weak:** a bob, a long bob and shoulder-length hair fall back with a thick end beside the ear, seen from straight above. What lies past the edge of the pillow hangs level with it and doesn't come down to the sheet. His hand or face beside her head goes through the hair. On her side it is as it was. A backrest leaned back to about 60 degrees can catch it halfway. Not seen on a real graphics card, nor as a film.
