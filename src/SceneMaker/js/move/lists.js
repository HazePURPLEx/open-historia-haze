// Everything there is to choose from, in plain words, for the page to show. Nothing here does any work.

// What can be taken hold of. `size`: how big its dot is, next to the others. `turns`: ways mover.turn can turn it.
const deg = (key, label, min, max, step = 1) => ({ key, label, min, max, step, unit: "°" });
const HAND = { turns: [["turn", "Turn the palm"], ["bend", "Bend the wrist"], ["side", "Tip the wrist"], ["elbow", "Swing the elbow"]], sliders: [deg("turn", "Palm", -100, 100), deg("bend", "Wrist", -70, 70), deg("side", "Wrist sideways", -30, 30), deg("elbow", "Elbow", -90, 130)] };
const FOOT = { turns: [["turn", "Point the foot"], ["lift", "Heel up, toes up"], ["knee", "Swing the knee"]], sliders: [deg("turn", "Points", -80, 80), deg("lift", "Heel or toes up", -30, 70), deg("knee", "Knee", -60, 80), { key: "up", label: "Off the floor", min: 0, max: 1, step: .01, unit: "m" }] };
export const PARTS = [
  { key: "body", label: "Whole person", size: 1.3, turns: [["yaw", "Turn round"]], sliders: [] },
  { key: "hips", label: "Hips", size: 1.2, turns: [["yaw", "Turn"], ["lean", "Lean"], ["tilt", "Tilt"], ["roll", "Roll over"]], sliders: [{ key: "up", label: "Height", min: 0, max: 1, step: .01, unit: "" }, deg("yaw", "Turn", -180, 180), deg("lean", "Lean", -95, 95), deg("tilt", "Tilt", -30, 30), deg("roll", "Roll over", -180, 180)] },
  { key: "chest", label: "Chest", size: 1.1, turns: [["turn", "Turn"], ["lean", "Lean"], ["side", "Bend sideways"]], sliders: [deg("turn", "Turn", -50, 50), deg("lean", "Lean", -35, 65), deg("side", "Sideways", -35, 35)] },
  { key: "head", label: "Head", size: 1.1, turns: [["turn", "Turn"], ["nod", "Nod"], ["tilt", "Tilt"]], sliders: [deg("turn", "Turn", -80, 80), deg("nod", "Nod", -50, 50), deg("tilt", "Tilt", -40, 40)] },
  ...["L", "R"].flatMap((s) => { const w = s === "L" ? "Left" : "Right"; return [
    { key: `hand${s}`, label: `${w} hand`, size: 1, ...HAND }, { key: `elbow${s}`, label: `${w} elbow`, size: .7, of: `hand${s}`, turns: [["elbow", "Swing"]], sliders: [] },
    { key: `foot${s}`, label: `${w} foot`, size: 1, ...FOOT }, { key: `knee${s}`, label: `${w} knee`, size: .7, of: `foot${s}`, turns: [["knee", "Swing"]], sliders: [] }]; }),
];

const list = (rows) => rows.map(([key, label]) => ({ key, label }));
export const LOOKS = list([["ahead", "Straight ahead"], ["eyes", "At the other's eyes"], ["lips", "At the other's lips"], ["hands", "At their hands"], ["down", "Down"], ["away", "Away"], ["camera", "At the camera"]]);
export const FACES = list([["calm", "Calm"], ["smile", "Smile"], ["warm", "Warm"], ["amused", "Amused"], ["grin", "Big smile"], ["laugh", "Laughing"], ["tender", "Tender"], ["shy", "Shy"], ["closed", "Eyes closed"], ["asleep", "Asleep"], ["surprised", "Surprised"], ["serious", "Serious"], ["cross", "Cross"], ["worried", "Worried"], ["sad", "Sad"], ["wink", "Wink"], ["open", "Mouth open"]]);
export const FINGERS = list([["relaxed", "Relaxed"], ["flat", "Flat"], ["curled", "Curled"], ["hold", "Holding"], ["point", "Pointing"], ["fist", "Fist"], ["open", "Spread"], ["thumb", "Thumb up"]]);

// Ways of being joined. hands: done with a hand (part "handL" or "handR"). sides: there is a left and a right one to choose. own: on themselves.
// only: can only be done to him. styles: kinds to choose from. strength: has a 0..1 slider.
const h = (key, label, more = {}) => ({ key, label, group: "Hands", hands: true, sides: true, ...more }), own = (key, label, more = {}) => ({ key, label, group: "Own hands", hands: true, sides: true, own: true, ...more });
export const LINKS = [
  { key: "hold", label: "Hold hands", group: "Hands", hands: true, sides: true, styles: list([["palm", "Palm in palm"], ["laced", "Fingers laced"], ["dance", "As in a dance"]]) },
  h("waist", "Hand on the waist"), h("back", "Hand on the back", { sides: false }), h("small", "Hand on the small of the back", { sides: false }), h("shoulder", "Hand on the shoulder"), h("arm", "Hand on the arm"),
  h("elbow", "Arm in arm"), h("around", "Arm round the shoulders"), h("neck", "Hand behind the neck", { sides: false }), h("cheek", "Hand on the cheek"), h("chin", "Hand under the chin", { sides: false }), h("hair", "Hand in the hair"),
  h("knee", "Hand on the knee"), h("chest", "Hand on his chest", { only: "him" }),
  { key: "kiss", label: "Kiss on the lips", group: "Heads", styles: list([["peck", "Little kiss"], ["slow", "Slow kiss"], ["deep", "Deep kiss"]]), strength: true },
  { key: "kisscheek", label: "Kiss on the cheek", group: "Heads", sides: true }, { key: "kissbrow", label: "Kiss on the forehead", group: "Heads" }, { key: "kisshand", label: "Kiss the hand", group: "Heads", sides: true },
  { key: "brows", label: "Forehead to forehead", group: "Heads" }, { key: "cheeks", label: "Cheek to cheek", group: "Heads" },
  { key: "headshoulder", label: "Head on the shoulder", group: "Heads", sides: true }, { key: "headchest", label: "Head on his chest", group: "Heads", only: "him" },
  { key: "chests", label: "Chest to chest", group: "Bodies" }, { key: "side", label: "Side by side, touching", group: "Bodies", sides: true }, { key: "leanback", label: "Lean back against the other", group: "Bodies" },
  { key: "legs", label: "Legs between legs", group: "Bodies" }, { key: "lap", label: "Sit across the other's lap", group: "Bodies", sides: true }, { key: "carry", label: "Be carried in the other's arms", group: "Bodies", sides: true },
  own("ownhip", "Hand on own hip"), own("ownknee", "Hand on own knee"), own("ownarm", "Arms folded"), own("ownchin", "Hand to own chin", { sides: false }), own("ownhair", "Hand in own hair"), own("ownneck", "Hand on own neck", { sides: false }),
  own("ownhands", "Hands together", { sides: false }), own("rest", "Hand resting on what's beneath it", { sides: false }),
];

// Things they go on doing while a pose is held. `options` say what to show for each: a slider, a choice or a switch; `start` is the usual value.
const num = (key, label, min, max, step, start) => ({ key, label, type: "slider", min, max, step, start }), pick = (key, label, start, choices) => ({ key, label, type: "choice", start, choices: list(choices) }), on = (key, label, start) => ({ key, label, type: "switch", start });
export const ACTS = [
  { key: "dance", label: "Dance", options: [
    pick("steps", "Steps", "slow", [["sway", "Sway on the spot"], ["slow", "Slow dance"], ["side", "Side to side"], ["box", "Box step"], ["rock", "Forward and back"]]),
    pick("holding", "Holding", "close", [["close", "Close, one hand held"], ["neck", "Arms round neck and waist"], ["open", "Both hands, apart"], ["own", "As I have posed them"]]),
    num("tempo", "Beats a minute", 40, 150, 1, 72), num("size", "Size of the steps", 0, 1, .05, .5), num("hips", "Hips", 0, 1, .05, .5), num("near", "How close", 0, 1, .05, .8), on("between", "Legs between legs", true),
    num("spin", "Turning on the spot", -1, 1, .05, .3), num("bounce", "Bounce", 0, 1, .05, .15)] },
  { key: "talk", label: "Talk", options: [pick("who", "Who talks", "both", [["both", "In turns"], ["him", "He does"], ["her", "She does"]]), num("hands", "Talks with the hands", 0, 1, .05, .5), num("mood", "Serious to laughing", 0, 1, .05, .4)] },
  { key: "sway", label: "Sway together", options: [num("size", "How far", 0, 1, .05, .4), num("tempo", "Sways a minute", 6, 40, 1, 16)] },
];

// Ready-made parts to drop on one person, by group for the menu.
export const READY = [
  ["stand", "Standing, relaxed", "Whole body"], ["standhip", "Weight on one leg", "Whole body"], ["sit", "Sitting", "Whole body"], ["sitback", "Sitting back", "Whole body"], ["sitturned", "Sitting, turned to the other", "Whole body"], ["sitlegs", "Sitting, legs crossed", "Whole body"], ["sitknee", "Sitting turned, a knee up on the seat", "Whole body"],
  ["kneel", "Kneeling", "Whole body"], ["kneelone", "On one knee", "Whole body"], ["crouch", "Crouching", "Whole body"], ["floor", "Sitting on the floor", "Whole body"], ["lieback", "Lying on the back", "Whole body"], ["lieside", "Lying on the side", "Whole body"], ["step", "Mid-step", "Whole body"],
  ["armsdown", "Arms down", "Arms"], ["armsfolded", "Arms folded", "Arms"], ["handship", "Hands on hips", "Arms"], ["armsopen", "Arms open", "Arms"], ["armsup", "Arms up", "Arms"], ["wave", "Wave", "Arms"], ["reach", "Reach out a hand", "Arms"], ["armback", "An arm along the back of the sofa", "Arms"], ["shrug", "Shrug", "Arms"],
  ["armsround", "Arms round the other", "Together"], ["armswaist", "Hands on the other's waist", "Together"], ["armsneck", "Arms round the other's neck", "Together"], ["dancehold", "Dance hold", "Together"], ["faceother", "Turn to face the other", "Together"], ["behind", "Stand behind the other", "Together"], ["beside", "Stand beside the other", "Together"],
].map(([key, label, group]) => ({ key, label, group }));
