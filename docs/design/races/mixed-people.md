# Mixed people (29 Dec)

The Orrukai have their own page: `orrukai/STATE.md`. All are designs, not in the game, without bones. Claude E passed all of them 29 Dec 10:14 UTC; the small mends asked for are made. Shown to the owner after that.

- **Naiun, deep worker**, 2.7 m (`naiun-worker/`): the Gloomfin whole. Skin #0E1C33 to #2F6FA8 with mauve in the light, fins sea blue, leather deep sea, weed mauve #7A6796, eyes and lure #7CD8F5.
- **Kessari, water carrier**, 2.2 m (`kessari-worker/`): the lizardfolk warrior without base, shield and spear head. A brass lantern on the staff, a bronze keg with a blue enamel band on a strap (both ours). His keg arm is his staff arm turned over (the shield had left a hole). Matt scales #4A3426, belly sand #D2B58A, pale horn, light #F28A2E, lantern blue enamel #245A86.
- **Ennu, scholar**, 2.45 m (`ennu/`): the Sea Emissary's gown and cape with the head of the Silent Visitor. Black #0C0D0F, cape smoke #3C4045, skin #B4B7B6.
- **Ennu, keeper**, 2.6 m (`ennu/`): their finished one (`models/ready/ennu.glb`) under the hood and cloak of the hooded iron knight, all black. In the picture the finished one stands between the two.
- **Velune workers**: "Design how the aliens look" makes them.

Build: `scripts/` to `/tmp/mix/`, light copies `orrukai/src/` to `/tmp/mix/src/` (and `ennu.glb`), then `python -I workers.py gloomfin|kessari|scholar|keeper`, pictures `python -I sets.py naiun|kessari|ennu /tmp/mix/f 1920 1080 28 group close`.
For bones: keeper and carrier are more than one piece.

Ready bodies with their materials (Blender 5.2): `blends/b_<name>.blend`, nine of them.
