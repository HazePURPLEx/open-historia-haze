# A street of the Liss as in the concept picture: state and how to use its parts

Branch `claude/project-thread-5zzemz`, on top of `claude/project-thread-qezx2r` (a67d6c008). A trial beside the city, no pull request. The aim is [liss-3-shopping-street.jpg](../../design/races/cities/pictures/liss-3-shopping-street.jpg).

## Ready to use
- **Dusk** (`src/Game/Space/made/dusk.js`): `createMade({ hour: "dusk" })`. A world has it by `dusk: duskOf({ way })` in its description, beside `night`; `way` is the compass direction the sun went down in (0 looks to -z). It takes the same `lights` as the night. In it: `glow` (what colour all lamps' light has besides their own: warm), `teal` (what canals and pools send up of themselves; before that water was black), `top`, `rim`, `shade`, the sky with its clouds.
- **A shell lit from behind** (`OF.litshell` in `net.js`, `LITSHELL` in `fine.js`): `net.sheet(at, nu, nv, "#f4e6cf", OF.litshell, { skin: (u, v) => [how much light comes through 0 to 1, ribs] })`. A rib lies at every whole number of the second value: `u * 12` gives twelve panels. Give the outside of the same roof `OF.shell`, and its edge a round bar of `OF.metal`.

Measured: nothing yet on a real graphics card. Neither adds a pass, a lamp or a picture.

## Next
1. The street itself, with its light worked out beforehand.
