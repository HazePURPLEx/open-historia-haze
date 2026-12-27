// Where the two of them are when they aren't on the Earth: which room is home there, and what is outside its window. The page this is part of says so (`setAway`),
// before a room is drawn; by itself the scene maker is always on the Earth. Only numbers and names of rooms: no 3D, so a test can read it.
const EARTH = { key: "", there: (id) => id, outside: null, away: false };
let now = EARTH;
/** `there(id)`: the room that is this one there ("living" → "dome"); `outside(kind)`: a promise of what is seen of the "ground" or of "space", { image, wide, rim, dome }; `key`: changes when what is outside does. Nothing: back on the Earth. */
export const setAway = (next) => { now = next ? { ...EARTH, ...next } : EARTH; };
export const away = () => now;
/** The room somebody means by its name where they are now. */
export const roomHere = (id) => now.there(id) || id;
