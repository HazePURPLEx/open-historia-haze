/*! Open Historia — what there is to do with somebody where they are © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The buttons under "Do here" (GameUI/evening/WithThem.jsx). Each is what he could have typed after "Do", word for word, and is answered as that is: nothing else is
// told of it. `round`: it costs two drinks, by the game's own price (townPlaces.js withDrink). Sitting down, a dance, a hug and a kiss are evening.js's. Pure.
const PHONE = { key: "phone", text: "Show them your phone" }, WRESTLE = { key: "wrestle", text: "Arm wrestle" }, ROUND = { key: "round", text: "Buy a round", round: true };
const HERE = Object.freeze({
  pub: [ROUND, WRESTLE, PHONE], bar: [ROUND, WRESTLE, PHONE], mess: [WRESTLE, PHONE], home: [{ key: "tea", text: "Make them a tea" }, { key: "telly", text: "Put the telly on" }],
  work: [{ key: "shake", text: "Shake their hand" }, { key: "face", text: "Face up to them" }, PHONE], gym: [{ key: "train", text: "Train together" }, WRESTLE], shop: [{ key: "look", text: "Look round together" }, PHONE],
  street: [{ key: "walk", text: "Walk along together" }, PHONE], park: [{ key: "walk", text: "Walk along together" }, PHONE],
});
export const doHere = (at) => HERE[at] || [];
