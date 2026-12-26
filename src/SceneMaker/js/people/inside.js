// What is inside them: every bone, and the organs of head, chest and belly, from BodyParts3D (CREDITS.md). Loaded only when it is first asked for.
//   const inside = await loadInside({ base: "assets/" }), x = inside.attach(person, { kind: "human" });
//   x.layer = "organs" (as it begins), "muscles" or "bones": how deep it goes; one fades into the next
//   skinName(person, ray) of skin-name.js says what part of the outside is under a line
//   x.show(1); each frame x.update(dt) after the bones are set; x.at(raycaster) -> { key, name, says } or null; x.dispose()
// It is fitted to whoever it is given by their own `rest`, `mouth` and `eyes` and the outside of their body as it is now, so no size or pose is special.
// Long bones run from joint to joint; the spine, the ribs and what is behind them bend with the back.
import { Bone, Box3, BufferAttribute, BufferGeometry, Color, Group, Matrix4, Mesh, PlaneGeometry, Quaternion, Raycaster, ShaderMaterial, Skeleton, SkinnedMesh, Vector2, Vector3, DoubleSide, EqualDepth, GreaterDepth, FrontSide } from "three";
import { openPack } from "./data.js";
import { skinned } from "./skeleton.js";
import { CORE, MUSCLES, MUSCLEF, MUSCLEV, fitMuscles, loadMuscles, muscleGeometry } from "./muscles.js";

// --- Whose insides, in plain words ------------------------------------------------------------------------------------------------------
// One line an organ, in the order they are drawn from the back of the body to the front. For another kind, copy this and change it: `parts` are the
// pieces of the file it is made of; `places` says how many there are and where: [{ at: [x, y, z] in metres (their left, up, forward), size }], one just
// where it belongs if it is left out, and [] for none; `colour`; `clear` 0 to 1, how much is seen through it; `beats` for what beats.
const ribs = Array.from({ length: 12 }, (_, i) => [`rib${i + 1}.L`, `rib${i + 1}.R`]).flat(), sides = (...n) => n.flatMap((k) => [k + ".L", k + ".R"]);
const BONE = "#e9dfc8", each = (letter, n) => Array.from({ length: n }, (_, i) => `${letter}${i + 1}`);
export const KINDS = {
  human: {
    name: "Human", heart: 64, breaths: 13,
    organs: {
      skull: { name: "Skull", says: "Eight bones locked together round the brain, and fourteen more for the face.", bone: true, clear: .52, parts: ["skull"] },
      jaw: { name: "Jaw", says: "The only bone of the head that moves, and the strongest in the face.", bone: true, parts: ["jaw"] },
      teeth: { name: "Teeth", says: "The hardest thing in the body. A grown-up has up to thirty-two.", bone: true, colour: "#f6f1e6", parts: ["teeth_up", "teeth_low"] },
      hyoid: { name: "Hyoid", says: "A small bone in the throat that holds up the tongue and touches no other bone.", bone: true, parts: ["hyoid"] },
      neck: { name: "Neck bones", says: "Seven, as many as a giraffe has.", bone: true, parts: each("C", 7) },
      back: { name: "Spine", says: "Twelve bones behind the chest and five in the small of the back, one on top of another round the spinal cord.", bone: true, parts: [...each("T", 12), ...each("L", 5)] },
      discs: { name: "Discs", says: "Soft pads between the bones of the back. They flatten by day, so you are taller in the morning.", bone: true, colour: "#a9bcc4", parts: ["discs"] },
      sacrum: { name: "Sacrum", says: "Five bones that grew into one, where the back meets the hips.", bone: true, parts: ["sacrum"] },
      ribs: { name: "Ribs", says: "Twelve pairs. They lift and open with each breath.", bone: true, clear: .16, parts: ribs },
      cartilage: { name: "Rib cartilage", says: "It joins the ribs to the breastbone and bends, so that the chest can move.", bone: true, clear: .30, colour: "#a9bcc4", parts: sides("cartilage") },
      sternum: { name: "Breastbone", says: "The shield in front of the heart.", bone: true, clear: .36, parts: ["sternum"] },
      clavicle: { name: "Collarbone", says: "The strut that holds the shoulder out from the chest. The bone most often broken.", bone: true, parts: sides("clavicle") },
      scapula: { name: "Shoulder blade", says: "It slides over the ribs, held almost only by muscle.", bone: true, parts: sides("scapula") },
      humerus: { name: "Upper arm bone", says: "The funny bone is a nerve that runs behind its lower end.", bone: true, parts: sides("humerus") },
      radius: { name: "Radius", says: "The forearm bone on the thumb's side. It rolls over the other when the hand is turned.", bone: true, parts: sides("radius") },
      ulna: { name: "Ulna", says: "The forearm bone on the little finger's side. Its top end is the point of the elbow.", bone: true, parts: sides("ulna") },
      wrist: { name: "Wrist bones", says: "Eight small bones in two rows.", bone: true, parts: sides("carpals") },
      hand: { name: "Hand bones", says: "Nineteen in the palm and fingers. With the wrists, the hands have over a quarter of all your bones.", bone: true, parts: sides(...each("metacarpal", 5), ...[1, 2, 3, 4, 5].flatMap((i) => [1, 2, 3].filter((j) => i > 1 || j !== 2).map((j) => `finger${i}-${j}`))) },
      pelvis: { name: "Pelvis", says: "It carries all that is above it. A woman's is wider and shallower than a man's.", bone: true, parts: sides("hip") },
      femur: { name: "Thigh bone", says: "The longest and strongest bone there is: about a quarter of your height.", bone: true, parts: sides("femur") },
      patella: { name: "Kneecap", says: "Babies are born with theirs still soft.", bone: true, parts: sides("patella") },
      tibia: { name: "Shin bone", says: "It takes nearly all the weight below the knee.", bone: true, parts: sides("tibia") },
      fibula: { name: "Calf bone", says: "Thin, beside the shin. Its lower end is the bump on the outside of the ankle.", bone: true, parts: sides("fibula") },
      foot: { name: "Foot bones", says: "Twenty-six in each foot, in arches that give like a spring.", bone: true, parts: sides("foot", "toes") },
      brain: { name: "Brain", says: "About 1.4 kilograms, and it uses a fifth of all your energy.", colour: "#d3a59b", clear: 0, parts: ["brain"] },
      cerebellum: { name: "Cerebellum", says: "The little brain at the back: balance, and moving smoothly.", colour: "#c08f88", clear: 0, parts: ["cerebellum"] },
      brainstem: { name: "Brain stem", says: "It keeps the heart and the breath going while you sleep.", colour: "#dcc0a4", clear: 0, parts: ["brainstem"] },
      eyes: { name: "Eyes", says: "They move faster than anything else you have.", colour: "#b9bdbb", clear: 0, parts: ["eyes"] },
      kidneys: { name: "Kidneys", says: "They clean all of your blood about forty times a day.", colour: "#8d3f35", clear: .05, parts: sides("kidney") },
      ureters: { name: "Ureters", says: "The two tubes from the kidneys down to the bladder.", colour: "#c9a067", clear: 0, parts: ["ureters"] },
      cava: { name: "Great vein", says: "The vena cava: it brings the blood back to the heart.", colour: "#4f6d96", clear: 0, parts: ["cava"] },
      veins: { name: "Veins", says: "They carry blood back to the heart. It is dark red, never blue: they are only drawn so.", colour: "#4f6d96", clear: 0, parts: ["veins"], course: "veins" },
      aorta: { name: "Aorta", says: "The largest artery, as wide as a garden hose, straight out of the heart.", colour: "#b8392f", clear: 0, parts: ["aorta"], beats: .35 },
      arteries: { name: "Arteries", says: "They carry blood from the heart to everywhere else.", colour: "#b8392f", clear: 0, parts: ["arteries"], course: "arteries" },
      gullet: { name: "Gullet", says: "It squeezes food down in about eight seconds, even upside down.", colour: "#c98a7c", clear: 0, parts: ["gullet"] },
      windpipe: { name: "Windpipe", says: "Held open by rings of cartilage; it parts into one branch for each lung.", colour: "#d8cdb6", clear: 0, parts: ["windpipe"] },
      pulmonary: { name: "Lung vessels", says: "They take the blood to the lungs for air and bring it back.", colour: "#8a5470", clear: .1, parts: ["pulmonary_artery", "pulmonary_vein"] },
      heart: { name: "Heart", says: "The size of a fist. It beats about a hundred thousand times a day.", colour: "#a23a34", clear: 0, parts: ["heart"], beats: 1 },
      coronary: { name: "Heart's own vessels", says: "The heart feeds itself first.", colour: "#d8a548", clear: 0, parts: ["heart_vessels"], beats: 1 },
      lungs: { name: "Lungs", says: "Three lobes on the right and two on the left, where the heart needs the room.", colour: "#d99a94", clear: .5, parts: ["lung_ul", "lung_ll", "lung_ur", "lung_mr", "lung_lr"] },
      diaphragm: { name: "Diaphragm", says: "The sheet of muscle under the lungs that does most of the breathing.", colour: "#a4544a", clear: .45, parts: ["diaphragm"] },
      spleen: { name: "Spleen", says: "It takes out old blood cells and keeps some blood in reserve.", colour: "#6f2f3e", clear: .05, parts: ["spleen"] },
      pancreas: { name: "Pancreas", says: "It makes insulin, which keeps the sugar in your blood steady.", colour: "#d9b27a", clear: 0, parts: ["pancreas"] },
      stomach: { name: "Stomach", says: "It makes itself a new lining every few days, or it would digest itself.", colour: "#d08f80", clear: .12, parts: ["stomach"] },
      gallbladder: { name: "Gall bladder", says: "A small bag of bile, which breaks up fat.", colour: "#6f8b4a", clear: 0, parts: ["gallbladder"] },
      liver: { name: "Liver", says: "The largest organ inside you, and the only one that can grow back.", colour: "#7c3128", clear: .1, parts: ["liver"] },
      small: { name: "Small bowel", says: "About six metres of it, folded up. Most of your food is taken in here.", colour: "#d8a08a", clear: .06, parts: ["small_bowel"] },
      large: { name: "Large bowel", says: "It goes round the small one and takes the water back.", colour: "#b97f68", clear: .08, parts: ["large_bowel"] },
      bladder: { name: "Bladder", says: "It holds about half a litre.", colour: "#d7bd86", clear: .1, parts: ["bladder"] },
    },
  },
};

// The atlas's vessels stop at the shoulder, the groin and half way up the neck. From there these carry them on by the way they are known to run: points of
// the atlas's own body (its left side; the right is its mirror), each with the piece it lies beside, and how thick the vessel is there.
const LIMB = { arteries: [
  [["arteries", .017, 1.375, .107, .0030], ["C5", .021, 1.410, .104, .0030], ["C3", .024, 1.448, .097, .0028], ["skull", .026, 1.478, .078, .0022]],
  [["arteries", .083, 1.349, .101, .0036], ["scapula", .122, 1.330, .096, .0034], ["scapula", .152, 1.292, .086, .0032], ["humerus", .172, 1.235, .082, .0029], ["humerus", .184, 1.15, .078, .0027], ["humerus", .198, 1.08, .084, .0025], ["ulna", .214, 1.040, .090, .0023], ["radius", .238, .985, .098, .0019], ["radius", .254, .90, .114, .0017], ["radius", .264, .835, .131, .0016], ["carpals", .268, .800, .140, .0014], ["metacarpal3", .258, .772, .138, .0012], ["metacarpal4", .243, .776, .137, .0012], ["carpals", .240, .802, .135, .0014], ["ulna", .232, .84, .128, .0016], ["ulna", .226, .90, .112, .0017], ["ulna", .222, .98, .094, .0019], ["ulna", .214, 1.040, .090, .0021]],
  [["arteries", .053, .830, .154, .0042], ["hip", .064, .800, .142, .0042], ["femur", .076, .74, .122, .0040], ["femur", .070, .64, .104, .0038], ["femur", .060, .54, .082, .0036], ["femur", .064, .48, .048, .0034], ["femur", .072, .43, .034, .0033], ["tibia", .078, .375, .040, .0030], ["tibia", .074, .30, .048, .0025], ["tibia", .062, .20, .046, .0023], ["tibia", .050, .10, .034, .0021], ["foot", .050, .045, .050, .0020], ["foot", .072, .012, .095, .0017]],
  [["tibia", .078, .375, .040, .0026], ["tibia", .096, .345, .070, .0022], ["tibia", .094, .24, .090, .0021], ["tibia", .084, .12, .090, .0019], ["foot", .078, .068, .098, .0018], ["foot", .076, .048, .135, .0016]],
], veins: [
  [["veins", .027, 1.383, .115, .0040], ["C5", .031, 1.412, .108, .0040], ["C3", .034, 1.450, .094, .0036], ["skull", .034, 1.480, .068, .0028]],
  [["veins", .088, 1.343, .110, .0044], ["scapula", .126, 1.322, .104, .0041], ["scapula", .150, 1.284, .094, .0038], ["humerus", .165, 1.23, .088, .0032], ["humerus", .176, 1.15, .084, .0030], ["humerus", .188, 1.075, .088, .0027], ["ulna", .204, 1.030, .096, .0024], ["ulna", .212, .96, .102, .0021], ["ulna", .222, .88, .118, .0019], ["carpals", .232, .806, .130, .0016]],
  [["veins", .038, .830, .147, .0048], ["hip", .052, .800, .138, .0048], ["femur", .066, .74, .114, .0046], ["femur", .062, .64, .096, .0043], ["femur", .054, .54, .074, .0040], ["femur", .068, .48, .040, .0038], ["femur", .080, .43, .028, .0036], ["tibia", .086, .37, .034, .0033], ["tibia", .080, .29, .042, .0028], ["tibia", .070, .19, .038, .0025], ["tibia", .058, .10, .028, .0022], ["foot", .056, .045, .046, .0019]],
  [["femur", .066, .74, .114, .0028], ["femur", .046, .70, .122, .0026], ["femur", .036, .60, .108, .0024], ["femur", .030, .47, .062, .0023], ["tibia", .036, .38, .060, .0022], ["tibia", .050, .25, .086, .0020], ["tibia", .046, .10, .078, .0018], ["foot", .052, .060, .092, .0017]],
] };
const ONE = new Set(["arteries", "veins", "skull", "C3", "C5"]);

// --- Fitting ---------------------------------------------------------------------------------------------------------------------------------
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, soft = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const V = (a) => new Vector3(a[0], a[1], a[2]);
/** A line through points [x, y], x rising; beyond the ends it goes on as it was. */
const line = (pts) => (x) => { let i = 1; while (i < pts.length - 1 && x > pts[i][0]) i++; const [a, b] = [pts[i - 1], pts[i]]; return b[1] + (a[1] - b[1]) * (b[0] - x) / (b[0] - a[0]); };

/** The outside of the body as it stands: how far it goes forward and back in the middle, and to the side, at each height. Arms left out. */
const outside = (person) => {
  const seen = [], rest = person.rest, crotch = rest["upperleg01.L"].head[1] - .06, crown = rest.head.tail[1] + .06, step = .02, n = Math.ceil((crown - crotch) / step), rows = Array.from({ length: n }, () => ({ front: -9, back: 9, side: 0 }));
  for (const m of [person.body, person.head]) if (m?.isSkinnedMesh) seen.push(m);
  if (!seen.length) person.root.traverse((o) => { if (o.isSkinnedMesh && !o.userData.inside) seen.push(o); });
  for (const m of seen) {
    const p = m.geometry.attributes.position, si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight, arm = m.skeleton.bones.map((b) => /arm|wrist|finger|shoulder|clavicle|leg|foot|toe/.test(b.name));
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), r = Math.floor((y - crotch) / step); if (r < 0 || r >= n) continue; let a = 0; for (let k = 0; k < 4; k++) if (arm[si.getComponent(i, k)]) a += sw.getComponent(i, k);
      const x = Math.abs(p.getX(i)), z = p.getZ(i), row = rows[r]; if (x < .022) { if (z > row.front) row.front = z; if (z < row.back) row.back = z; } if (a < .3 && x > row.side) row.side = x;
    }
  }
  // what no point of the body tells is taken from its neighbours, and all of it is made smooth
  const fill = (key, bad) => { let last = null; for (const r of rows) if (bad(r[key])) r[key] = last ?? null; else last = r[key]; last = null; for (const r of [...rows].reverse()) if (r[key] === null) r[key] = last ?? 0; else last = r[key]; };
  fill("front", (v) => v < -8); fill("back", (v) => v > 8); fill("side", (v) => !v);
  return (key, y, wide = .05) => { let s = 0, w = 0; for (let r = 0; r < n; r++) { const k = Math.exp(-(((crotch + (r + .5) * step - y) / wide) ** 2)); s += rows[r][key] * k; w += k; } return s / w; };
};

const RIBS = [0.1256, 0.1264, 0.1357];   // half the width of the source's ribs at 1.05, 1.10 and 1.16 m
const X = new Vector3(1, 0, 0), arc = (from, to) => new Quaternion().setFromUnitVectors(from.clone().normalize(), to.clone().normalize());
const turnOf = (along, across) => { const y = along.clone().normalize(), x = across.clone().addScaledVector(y, -across.dot(y)).normalize(), z = new Vector3().crossVectors(x, y); return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z)); };

/** Where each piece of the file goes in this person, and what it moves with: { [piece]: { to(x, y, z, out), on(x, y, z, out) } } and the struts. */
const fit = (person, meta) => {
  const { rest } = person, M = Object.fromEntries(Object.entries(meta.marks).map(([k, v]) => [k, V(v)])), S = meta.spine, her = person.who === "her", H = (n) => V(rest[n].head), T = (n) => V(rest[n].tail), of = outside(person), out = {}, struts = [];
  const head = H("head"), eyes = V(person.eyes.left).add(V(person.eyes.right)).multiplyScalar(.5).add(head), at = (n) => V(person.mouth[n]).add(head), crown = at("crown"), tall = crown.y, k = tall / 1.655;
  // --- the trunk: heights first, then depth from the skin of the back and of the breastbone, then width
  const hip = H("upperleg01.L"), sc = H("clavicle.L"), nape = H("neck01"), hipAt = clamp(hip.x, .047 * tall, .057 * tall), top = eyes.y - .046 * k, low = her ? .93 : 1;
  const up = line([[.70, hip.y - .12 * k * low], [M["hip.L"].y, hip.y], [.936, hip.y + (sc.y - hip.y) * .222], [1.084, hip.y + (sc.y - hip.y) * .508], [M["sc.L"].y, sc.y], [S.C7[0], sc.y + (nape.y - sc.y) * .72], [S.C1[0], top], [1.6, top + .12 * k]]);
  const tip = line(Object.values(S).map((v) => [v[0], v[2]]).sort((a, b) => a[0] - b[0])), chest = up(1.24), flesh = .011 + .5 * Math.max(0, of("side", up(1.10)) - .135 * k), back = (y) => of("back", up(y), .06) + .009;
  const deep = clamp((of("front", chest) - .013 - back(1.24)) / (.203 - tip(1.24)), .8, 1.3), wide = clamp((of("side", up(1.15), .03) - .016 - Math.min(.05, flesh) * .5) / .1365, .8, 1.32), hips = hipAt / M["hip.L"].x, thin = k * (her ? .95 : 1);
  const crest = Math.min(mix(hips, wide, .35), (of("side", up(.94), .03) - .013 * k) / .132), rib = (y, half) => Math.min(wide, (of("side", up(y), .03) - .020 * k - Math.max(0, person.shape?.weight || 0) * .009 - Math.max(0, person.shape?.muscle || 0) * .010) / half), over = line([[.80, Math.min(hips, crest * 1.02)], [.94, crest], [.99, mix(crest, rib(1.06, RIBS[0]), .4)], [1.05, rib(1.05, RIBS[0])], [1.10, rib(1.10, RIBS[1])], [1.16, rib(1.16, RIBS[2])], [1.26, wide], [1.36, mix(wide, thin, .6)], [1.42, thin], [1.6, thin]]), into = (y) => mix(deep, thin, soft(1.33, 1.43, y));
  const legs = (y) => 1 - soft(.86, 1.02, y);                          // how much of it goes with the hip joints
  const trunk = (x, y, z, o) => {
    let sx = over(y); if (her && y < .82) sx *= 1 + .10 * soft(.82, .76, y);
    const a = back(Math.max(y, 1.0)) + (z - tip(Math.max(y, 1.0))) * into(y), b = hip.z + (z - M["hip.L"].z) * thin * .98, l = legs(y);
    return o.set(x * sx, up(y), mix(a, b, l));
  };
  // --- the head: eyes to eyes, crown to crown, teeth behind the lips
  const lips = at("lips"), chin = at("chin"), brow = at("forehead"), hs = clamp((of("side", eyes.y + .05 * k, .012) - .006) / .0735, .8, 1.25), hb = of("back", eyes.y + .03 * k, .02) + .008, hd = clamp((brow.z - .005 - hb) / (.187 - .004), .8, 1.3), hy = line([[1.436, chin.y - .012 * k], [1.467, lips.y + .001], [1.527, eyes.y], [1.638, crown.y - .006]]);
  const dEye = eyes.z - (hb + (.159 - .004) * hd), dLip = lips.z - .011 - (hb + (.188 - .004) * hd), dChin = chin.z - .010 - (hb + (.180 - .004) * hd), dz = line([[1.440, dChin], [1.467, dLip], [1.500, mix(dLip, dEye, .55)], [1.527, dEye], [1.575, 0], [1.70, 0]]);
  const skull = (x, y, z, o) => o.set(x * hs, hy(y), hb + (z - .004) * hd + dz(clamp(y, 1.436, 1.6)) * soft(.075, .15, z));
  const neck = (x, y, z, o) => { const t = soft(1.395, 1.475, y); trunk(x, y, z, o); if (t > 0) { const [a, b, c] = [o.x, o.y, o.z]; skull(x, y, z, o); o.set(mix(a, o.x, t), mix(b, o.y, t), mix(c, o.z, t)); } return o; };
  // --- which of the back's bones a height goes with
  const chain = ["spine05", "spine04", "spine03", "spine02", "spine01", "neck01", "neck02", "neck03", "head"], hs2 = chain.map((n) => rest[n].head[1]);
  const spine = (y, w) => { // y as the person stands; w filled with [bone, weight] pairs
    let i = 0; while (i < chain.length - 1 && y > hs2[i + 1]) i++; const a = hs2[i], b = hs2[i + 1] ?? a + .1, t = (y - a) / (b - a), lo = .5 * soft(.5, 0, t), hi = .5 * soft(.5, 1, t);
    w.push([chain[i], 1 - (i ? lo : 0) - (i < chain.length - 1 ? hi : 0)]); if (i && lo > 0) w.push([chain[i - 1], lo]); if (i < chain.length - 1 && hi > 0) w.push([chain[i + 1], hi]);
  };
  const level = (y0) => { const w = []; spine(up(y0), w); return () => w; }, only = (n) => { const w = [[n, 1]]; return () => w; };
  // the front of the chest goes with the part of the back its ribs come from
  const chestAt = (y, z) => mix(y, clamp(1.374 - (1.345 - y) * .76, 1.10, 1.40), soft(.06, .19, z) * soft(1.02, 1.14, y)), each = (f) => (x, y, z) => { const w = []; spine(up(f ? f(y, z) : y), w); return w; };
  const put = (key, to, on) => { out[key] = { to, on }; };
  for (const [n, v] of Object.entries(S)) put(n, neck, v[0] > 1.46 ? only("head") : level(v[0]));
  const nearest = (y) => Object.values(S).reduce((a, v) => (Math.abs(v[0] - .017 - y) < Math.abs(a - .017 - y) ? v[0] : a), 9); const discs = new Map();
  put("discs", neck, (x, y) => { const h = nearest(y); let w = discs.get(h); if (!w) discs.set(h, w = level(h - .016)()); return w; });
  put("sacrum", trunk, only("root")); for (const q of ["L", "R"]) put(`hip.${q}`, trunk, only("root"));
  for (let i = 1; i <= 12; i++) for (const q of ["L", "R"]) put(`rib${i}.${q}`, trunk, level(S[`T${i}`][0]));
  for (const n of ["sternum", "cartilage.L", "cartilage.R", "diaphragm", "lung_ul", "lung_ll", "lung_ur", "lung_mr", "lung_lr", "heart", "heart_vessels", "pulmonary_artery", "pulmonary_vein"]) put(n, trunk, each(chestAt));
  for (const n of ["aorta", "arteries", "cava", "veins", "gullet", "windpipe", "hyoid"]) put(n, neck, each(chestAt));
  for (const n of ["liver", "gallbladder", "stomach", "spleen", "pancreas", "kidney.L", "kidney.R", "ureters", "small_bowel", "large_bowel", "bladder"]) put(n, trunk, (x, y, z) => { if (y < .87) return [["root", 1]]; const w = []; spine(up(y), w); const t = soft(.95, .87, y); if (t) { for (const p of w) p[1] *= 1 - t; w.push(["root", t]); } return w; });
  for (const n of ["skull", "teeth_up", "brain", "cerebellum", "brainstem"]) put(n, skull, only("head")); put("eyes", (x, y, z, o) => { skull(x, y, z, o); o.z -= .0068 * k; return o; }, only("head"));
  for (const n of ["jaw", "teeth_low"]) put(n, skull, only("jaw"));
  const hinge = skull(0, 1.505, .088, new Vector3());
  // --- arms and legs: from joint to joint
  const thick = k * (her ? .90 : 1);
  /** Lays a piece with its marks a-b along A-B: longer or shorter that way, `t` times as thick, turned by `q0` first. */
  const lay = (a, b, A, B, t, q0 = new Quaternion()) => { const u = b.clone().sub(a), W = B.clone().sub(A), long = W.length() / u.length(), q = arc(u.clone().applyQuaternion(q0), W).multiply(q0), d = u.clone().normalize(), p = new Vector3(); return Object.assign((x, y, z, o) => { p.set(x - a.x, y - a.y, z - a.z); const s = p.dot(d); p.multiplyScalar(t).addScaledVector(d, s * (long - t)); return o.copy(p.applyQuaternion(q)).add(A); }, { turn: q }); };
  const strut = (name, from, a, to, b, roll, own) => { struts.push({ name, from, a, to, b, roll, own }); return only(name); };
  for (const [q, s] of [["L", 1], ["R", -1]]) {
    const m = (n) => M[`${n}.${q}`], j = (n) => H(`${n}.${q}`), w = new Vector3();
    // legs
    const ball = trunk(...m("hip").toArray(), new Vector3()), knee = j("lowerleg01"), ankle = j("foot"), toe = j("toe");
    put(`femur.${q}`, lay(m("hip"), m("knee"), ball, knee, thick), strut(`femur.${q}`, "root", ball, `lowerleg01.${q}`, knee, `upperleg02.${q}`, `upperleg01.${q}`));
    const shin = strut(`shin.${q}`, `lowerleg01.${q}`, knee, `foot.${q}`, ankle, `lowerleg02.${q}`, `lowerleg01.${q}`); for (const n of ["tibia", "fibula"]) put(`${n}.${q}`, lay(m("knee"), m("ankle"), knee, ankle, thick), shin);
    put(`patella.${q}`, lay(m("knee"), m("ankle"), knee, ankle, thick), only(`patella.${q}`)); struts.push({ name: `patella.${q}`, between: [`femur.${q}`, `shin.${q}`], a: knee, own: `lowerleg01.${q}` });
    const sole = m("ankle").clone().setZ(m("toe").z), foot = lay(m("ankle"), m("toe"), ankle, toe.clone().setY(Math.max(toe.y - .012 * k, .014 * k)), thick, new Quaternion()); void sole;
    put(`foot.${q}`, foot, only(`foot.${q}`)); put(`toes.${q}`, foot, only(`toe.${q}`));
    // shoulder and arm. The elbow bends about a line across the arm; the hand faces the way its knuckles lie
    const shoulder = j("upperarm01"), elbow = j("lowerarm01"), wrist = j("wrist"), ac = foot && new Vector3(), arm = elbow.clone().sub(shoulder).normalize(), fore = wrist.clone().sub(elbow).normalize();
    const across = new Vector3().crossVectors(fore, arm); if (across.length() < .08 || across.x < 0) across.copy(X); const q1 = turnOf(arm, across).multiply(turnOf(m("elbow").clone().sub(m("shoulder")), X).invert());
    const upper = lay(m("shoulder"), m("elbow"), shoulder, elbow, thick, q1); put(`humerus.${q}`, upper, strut(`humerus.${q}`, `shoulder01.${q}`, shoulder, `lowerarm01.${q}`, elbow, `upperarm02.${q}`, `upperarm01.${q}`));
    // the blade lies on the ribs behind, its socket at the shoulder
    const from = trunk(...m("shoulder").toArray(), new Vector3()), shift = shoulder.clone().sub(from), blade = (x, y, z, o) => { trunk(x, y, z, o); const t = soft(.055, .145, Math.abs(x)); o.x = s * (Math.abs(o.x) + mix(.35, 1, t) * shift.x * s); o.y += shift.y * mix(.7, 1, t); o.z += shift.z * t; return o; };
    put(`scapula.${q}`, blade, only(`shoulder01.${q}`)); blade(...m("ac").toArray(), ac); const inner = trunk(...m("sc").toArray(), new Vector3());
    put(`clavicle.${q}`, lay(m("sc"), m("ac"), inner, ac, thick), strut(`clavicle.${q}`, "spine01", inner, `shoulder01.${q}`, ac, `clavicle.${q}`, `clavicle.${q}`));
    // the hand's own way round
    const k2 = j("finger2-1"), k3 = j("finger3-1"), k5 = j("finger5-1"), q2 = turnOf(k3.clone().sub(wrist), k2.clone().sub(k5).multiplyScalar(s)).multiply(turnOf(m("f3-1").clone().sub(m("wrist")), m("f2-1").clone().sub(m("f5-1")).multiplyScalar(s)).invert()), hand = lay(m("wrist"), m("f3-1"), wrist, k3, thick * 1.02, q2);
    const spot = (n, by) => by(...m(n).toArray(), new Vector3()), rTop = spot("radius_top", upper), rLow = spot("radius_low", hand), uTop = spot("elbow", upper), uLow = spot("ulna_low", hand);
    put(`radius.${q}`, lay(m("radius_top"), m("radius_low"), rTop, rLow, thick, q2), strut(`radius.${q}`, `lowerarm01.${q}`, rTop, `wrist.${q}`, rLow, `lowerarm02.${q}`, `lowerarm01.${q}`)); put(`ulna.${q}`, lay(m("elbow"), m("ulna_low"), uTop, uLow, thick, q1), strut(`ulna.${q}`, `lowerarm01.${q}`, uTop, `wrist.${q}`, uLow, `lowerarm01.${q}`, `lowerarm01.${q}`));
    put(`carpals.${q}`, hand, only(`wrist.${q}`));
    for (let i = 1; i <= 5; i++) {
      const J = [1, 2, 3].map((n) => j(`finger${i}-${n}`)), end = T(`finger${i}-3.${q}`), f = (n) => m(`f${i}-${n}`), t = thick * .98;
      if (i === 1) { [[`metacarpal1.${q}`, 0, J[0], J[1], 1], [`finger1-1.${q}`, 1, J[1], J[2], 2], [`finger1-3.${q}`, 2, J[2], end, 3]].forEach(([key, n, A, B, b]) => put(key, lay(f(n), f(n + 1), A, b === 3 ? A.clone().lerp(B, .9) : B, t, q2), only(`finger1-${b}.${q}`))); continue; }
      put(`metacarpal${i}.${q}`, lay(f(0), f(1), spot(`f${i}-0`, hand), J[0], t, q2), only(`wrist.${q}`));
      [[1, J[0], J[1]], [2, J[1], J[2]], [3, J[2], J[2].clone().lerp(end, .88)]].forEach(([n, A, B]) => put(`finger${i}-${n}.${q}`, lay(f(n), f(n + 1), A, B, t, q2), only(`finger${i}-${n}.${q}`)));
    }
    void w;
  }
  struts.push({ name: "jaw", hinge, own: "head" }); return { out, struts, k, up, her, own: Object.fromEntries(struts.map((s) => [s.name, s.own])) };
};

// --- How it looks ------------------------------------------------------------------------------------------------------------------------------
const VERT = /* glsl */`
#include <common>
#include <skinning_pars_vertex>
attribute vec4 tint; attribute vec3 air; attribute float beat, veil, sink; attribute vec3 middle;
uniform float breath, pulse, back; varying vec3 vN, vV; varying vec4 vT; varying float vC; varying vec3 vP;
void main() {
  #include <skinbase_vertex>
  vec3 objectNormal = normal;
  #include <skinnormal_vertex>
  vec3 transformed = position + air * breath + (middle - position) * beat * pulse; vP = position;
  #include <skinning_vertex>
  vec4 at = modelViewMatrix * vec4(transformed, 1.); vV = -at.xyz; vN = normalMatrix * objectNormal; vT = tint; vC = veil; gl_Position = projectionMatrix * at;
  if (back > 0.) { vec4 far = projectionMatrix * vec4(at.xyz * (1. + back * sink / length(at.xyz)), 1.); gl_Position.z = far.z / far.w * gl_Position.w; } // (no bone stands in front of the muscle that lies on it)
}`;
const FRAG = /* glsl */`
#include <common>
uniform float show, clear, wet, amount, through; varying vec3 vN, vV; varying vec4 vT; varying float vC; varying vec3 vP;
void main() {
  vec3 n = normalize(vN), v = normalize(vV); if (!gl_FrontFacing) n = -n; float f = 1. - abs(dot(n, v)), o = vT.a;
  float key = max(0., dot(n, normalize(vec3(-.45, .62, .64)))), low = max(0., dot(n, normalize(vec3(.75, -.1, .35)))), sky = .5 + .5 * n.y;
  vec3 c = vT.rgb * vT.rgb, warm = vec3(1.06, 1., .93), cool = vec3(.62, .78, 1.);
  float grain = sin(vP.x * 310. + sin(vP.y * 270.) * 1.7) * sin(vP.z * 290. + sin(vP.x * 210.) * 1.9); c *= 1. + grain * .035 * wet;
  key = smoothstep(-.05, 1.05, key * .92 + .08 * n.z); vec3 lit = c * (warm * (.10 + 1.02 * key) * mix(.22, 1., o) + cool * (.16 * low + .15 * sky) * o * o) + c * c * .16 * (1. - o);
  vec3 h = normalize(normalize(vec3(-.45, .62, .64)) + v); lit += wet * (.22 * pow(max(0., dot(n, h)), 34.) + .05 * pow(max(0., dot(n, h)), 8.)) * o;
  float rim = pow(f, 2.6); lit += mix(vec3(.60, .82, 1.) * .42, mix(c, vec3(1., .86, .8), .5) * .35, wet) * rim * (.35 + .65 * o);
  float k = clear * vC * through, a = mix(1. - k, 1., clamp(rim * 1.3 + (1. - o) * .25, 0., 1.) * step(.001, k)); gl_FragColor = vec4(lit, a * show * amount);
  #include <colorspace_fragment>
}`;
const FAINT = /* glsl */`
#include <common>
uniform float show, some; varying vec3 vN, vV; varying vec4 vT;
void main() {
  float f = 1. - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(mix(vec3(.80, .84, .86), vec3(1.), f), (.10 + .30 * f * f) * show * some * vT.a);
  #include <colorspace_fragment>
}`;
const GLASS = /* glsl */`
#include <common>
uniform float show, fork; varying vec3 vN, vV; varying vec3 vP;
void main() {
  vec3 n = normalize(vN), v = normalize(vV); float f = 1. - abs(dot(n, v)), r = pow(f, 2.4); // (plain where the legs meet: no seam, no fold)
  r *= smoothstep(.55, 1., length((vP.xy - vec2(0., fork)) / vec2(.085, .10)));
  gl_FragColor = vec4(mix(vec3(.30, .46, .62), vec3(.80, .92, 1.), r), (.045 + .62 * r) * show);
  #include <colorspace_fragment>
}`;
const GLASSV = /* glsl */`
#include <common>
#include <skinning_pars_vertex>
uniform float back; varying vec3 vN, vV; varying vec3 vP;
void main() {
  vP = position;
  #include <skinbase_vertex>
  vec3 objectNormal = normal;
  #include <skinnormal_vertex>
  vec3 transformed = position;
  #include <skinning_vertex>
  vec4 at = modelViewMatrix * vec4(transformed, 1.); vV = -at.xyz; vN = normalMatrix * objectNormal; at.xyz *= 1. + back / length(at.xyz); gl_Position = projectionMatrix * at;
}`;

/** The skeleton the insides hang on: the person's own bones, and a few of our own that run between two of them. */
class Within extends Skeleton {
  constructor(person, struts) { const names = Object.keys(person.bones); super([...names.map((n) => person.bones[n]), ...struts.map(() => new Bone())], [...names, ...struts].map(() => new Matrix4())); this.person = person; this.names = [...names, ...struts.map((s) => s.name)]; this.fit(struts); }
  fit(struts) { this.struts = struts; const { rest } = this.person; this.names.forEach((n, i) => { if (rest[n]) { const h = rest[n].head; this.boneInverses[i].makeTranslation(-h[0], -h[1], -h[2]); } }); this.index = Object.fromEntries(this.names.map((n, i) => [n, i])); this.own = struts.map(() => new Matrix4()); }
  update() {
    const { bones, boneInverses, boneMatrices: a, index, struts, names } = this, n = names.length - struts.length, m = Within.m, M = this.now ??= names.map(() => new Matrix4());
    for (let i = 0; i < n; i++) M[i].multiplyMatrices(bones[i].matrixWorld, boneInverses[i]);
    struts.forEach((s, i) => {
      const o = M[n + i], { p, r, u, w, q, q2 } = Within;
      if (s.hinge) { const h = M[index.head]; o.makeRotationX(clamp(this.person.face?.open || 0, 0, 1) * .30); m.makeTranslation(-s.hinge.x, -s.hinge.y, -s.hinge.z); o.multiply(m); m.makeTranslation(s.hinge.x, s.hinge.y, s.hinge.z); o.premultiply(m).premultiply(h); return; }
      if (s.between) { const [A, B] = s.between.map((b) => M[index[b]]); q.setFromRotationMatrix(A).slerp(q2.setFromRotationMatrix(B), .5); p.copy(s.a).applyMatrix4(B); }
      else { // from one joint to the other as they are now, rolled as the limb is
        q.setFromRotationMatrix(M[index[s.roll]]); p.copy(s.a).applyMatrix4(M[index[s.from] ?? index[s.own]]); r.copy(s.b).applyMatrix4(M[index[s.to]]).sub(p).normalize(); u.copy(s.b).sub(s.a).normalize().applyQuaternion(q); q.premultiply(q2.setFromUnitVectors(u, r));
      }
      w.copy(s.a).applyQuaternion(q); o.makeRotationFromQuaternion(q); o.setPosition(p.x - w.x, p.y - w.y, p.z - w.z);
    });
    for (let i = 0; i < names.length; i++) M[i].toArray(a, i * 16);
    if (this.boneTexture) this.boneTexture.needsUpdate = true;
  }
}
Object.assign(Within, { m: new Matrix4(), p: new Vector3(), r: new Vector3(), u: new Vector3(), w: new Vector3(), q: new Quaternion(), q2: new Quaternion() });

const keepFaces = (I, gone) => { const out = []; for (let i = 0; i < I.length; i += 3) if (!gone[I[i]] && !gone[I[i + 1]] && !gone[I[i + 2]]) out.push(I[i], I[i + 1], I[i + 2]); return out; };
const SINK = [[/^(clavicle|scapula|rib)/, 26], [/^cartilage/, 32], [/^sternum/, 20], [/^hip/, 18], [/^skull/, 14]];   // how far (mm) a bone is set back while the muscle that lies on it is shown
const AWAY = 31;                                                            // a layer nothing looks at: what the X-ray has put away
class Inside {
  /** `part`: only what is inside a part of somebody that is stuck on (parts/pieces.js): { of: whose Inside, size, move, has: the bones it has }. */
  constructor(lib, person, kind, part = null) {
    this.lib = lib; this.part = part; if (!part) lib.all.add(this); this.person = person; this.key = KINDS[kind] ? kind : "human"; this.kind = KINDS[this.key]; this.twins = new Map(); this.parts = new Map(); this.want = this.k = 0; this.time = Math.random() * 3; this.faded = new Map(); this.mats = new Map();
    this.root = new Group(); this.root.name = "inside"; this.root.visible = false; this.root.userData.inside = true; person.root.add(this.root);
    this.u = { breath: { value: 0 }, pulse: { value: 0 }, show: { value: 0 }, organs: { value: 1 }, muscles: { value: 0 }, eyes: { value: 1 }, back: { value: 0 }, gape: { value: 0 }, hinge: { value: new Vector3() } }; this.depth = { layer: "organs", organs: 1, muscles: 0 }; this.meshes = []; this.organs = []; this.#build();
  }
  #material(clear, wet, extra = {}, amount = { value: 1 }) { return new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...this.u, clear: { value: clear }, wet: { value: wet }, amount, through: this.u.organs }, transparent: true, toneMapped: false, ...extra }); }
  #mesh(g, mat, order) { const m = new SkinnedMesh(g, mat); m.bind(this.skeleton, new Matrix4()); m.frustumCulled = false; m.renderOrder = order; m.userData.inside = true; this.root.add(m); this.meshes.push(m); return m; }
  /** What stands behind somebody who is not looked through is still seen, only just, so that no hand ends in mid-air. */
  #faint(g) { return this.#mesh(g, new ShaderMaterial({ vertexShader: VERT, fragmentShader: FAINT, uniforms: { ...this.u, some: this.lib.some }, transparent: true, depthWrite: false, depthFunc: GreaterDepth, toneMapped: false }), 7); }
  #fitted() {
    if (this.part) { const { of, size, move, has } = this.part, F = of.#fitted(), to = (v) => v && v.clone().multiplyScalar(size).add(move); return { ...F, struts: F.struts.filter((s) => has.has(s.own)).map((s) => ({ ...s, a: to(s.a), b: to(s.b), hinge: to(s.hinge) })) }; }
    if (!this.F || this.version !== this.person.version) { this.F = fit(this.person, this.lib.data.meta); this.version = this.person.version; } return this.F;
  }
  /** Whether what goes with this bone is there: not when that part of them is taken off. */
  #there(own, bone) { const b = own[bone] ?? bone; return this.part ? this.part.has.has(b) : !this.person.off?.bones?.has(b); }
  /** A neck is cut straight across, as its skin is (parts/pieces.js): how far a point of them at rest is on the side that is kept, or null. */
  #neck() {
    const who = this.part ? this.part.of.person : this.person, cut = this.part ? this.part.has.has("head") : this.person.off?.bones?.has("head"); if (!cut) return null; const r = who.rest, c = V((r.neck02 ?? r.head).head), n = V(r.head.head).sub(V((r.neck02 ?? r.neck01).head)).normalize(), side = this.part ? 1 : -1, p = new Vector3(); return (at) => side * p.copy(at).sub(c).dot(n) - .002;
  }
  #build() {
    const { data } = this.lib, F = this.#fitted(), parts = Object.fromEntries(data.meta.parts.map((p) => [p[0], p])); this.off = this.person.off ?? null;
    if (this.skeleton) this.skeleton.fit(F.struts); else this.skeleton = new Within(this.person, F.struts);
    const bones = [], cage = [], soft_ = [], solid = []; Object.entries(this.kind.organs).forEach(([key, o]) => (!o.bone ? ((o.clear || 0) < .06 && key !== "eyes" && !o.places ? solid : soft_) : o.clear ? cage : bones).push([key, o]));
    const again = this.meshes.length > 0, make = (list) => this.#geometry(list, F, parts);
    if (again) { for (const s of this.solid) { const g = make(s.list); for (const m of s.meshes) m.geometry = g; s.g.dispose(); s.g = g; } this.#glass(); return; }
    this.solid = []; const add = (list, build) => { const g = make(list); if (this.part && !g.index.count) return null; const s = { list, g, key: list.length === 1 ? list[0][0] : null, meshes: build(g) }; this.solid.push(s); return s; };
    // Bones first, solid. Those that stand in front of something (the skull, the ribs, the breastbone) are drawn as if behind it all, then the organs over
    // them, the farthest first, then such of them again as are in front, half clear.
    const block = () => new ShaderMaterial({ vertexShader: VERT, fragmentShader: "void main() { gl_FragColor = vec4(1.); }", uniforms: this.u, colorWrite: false, transparent: true }), over = { depthFunc: EqualDepth, depthWrite: false };
    if (bones.length) add(bones, (g) => [this.#mesh(g, this.#material(0, 0), 10), this.dim_ = this.#faint(g)]);
    if (cage.length) add(cage, (g) => [this.#mesh(g, this.#material(0, 0, { depthWrite: false }), 11), this.#mesh(g, block(), 50), this.#mesh(g, this.#material(1, 0, over), 51)]);
    for (const some of [solid, ...soft_.map((x) => [x])]) { if (!some.length) continue; const [one] = some, organ = add(some, (g) => [this.#mesh(g, block(), 20), this.#mesh(g, this.#material(one[1].clear || 0, 1, over, one[0] === "eyes" ? this.u.eyes : this.u.organs), 20)]); if (organ) this.organs.push(organ); }
    if (this.organs.length) this.organs[0].meshes[0].onBeforeRender = (r, sc, camera) => this.#order(camera); this.#glass();
  }
  /** How deep it goes: "muscles", "organs" or "bones". The muscles are brought in the first time; until they are here it stays as it was. */
  set layer(to) {
    if (!["muscles", "organs", "bones"].includes(to) || to === this.asked) return; this.asked = to; if (to !== "muscles") { this.depth.layer = to; this.ready = Promise.resolve(); return; }
    if (this.lib.flesh) { this.flesh = this.lib.flesh; this.depth.layer = to; this.ready = Promise.resolve(); return; }
    this.ready = this.lib.muscles().then((data) => { if (this.gone) return; this.flesh = data; if (this.asked === "muscles") this.depth.layer = to; });
  }
  get layer() { return this.asked ?? "organs"; }
  get levels() { return ["muscles", "organs", "bones"]; }
  #fleshed(data) { const F = this.#fitted(); if (this.fitM?.version !== this.version || this.fitM.under !== this.person.worn?.under?.key) this.fitM = Object.assign(fitMuscles(data, F, this.person, (...a) => this.#air(...a)), { version: this.version, under: this.person.worn?.under?.key }); this.lib.laid = performance.now(); return this.fitM; }
  /** The muscles bend with the person's own skin, on the person's own bones. */
  #muscle() {
    const { part, person } = this, whose = part ? part.of : this, data = whose.flesh; if (!data || this.kind.muscles === null) return; const fitted = whose.#fleshed(data), off = person.off ?? null; if (this.muscled && this.muscled.fit === fitted && this.muscled.off === off) return;
    const g = muscleGeometry(fitted, (b) => (/^neck/.test(b) && (part ? part.has.has("head") : off?.bones?.has("head"))) || this.#there({}, b), part && { ...part, index: Object.fromEntries(part.sk.bones.map((b, i) => [b.name, i])) }, this.#neck()); this.u.hinge.value.copy(this.#fitted().struts.find((s) => s.name === "jaw")?.hinge ?? this.u.hinge.value);
    if (!this.muscled) { const sk = part ? part.sk : person.skeleton, make = (mat, order) => { mat.onBeforeCompile = skinned; const m = new SkinnedMesh(g, mat); m.bind(sk, new Matrix4()); m.frustumCulled = false; m.renderOrder = order; m.userData.inside = true; this.root.add(m); return m; }, base = { vertexShader: MUSCLEV, uniforms: { ...this.u, amount: this.u.muscles }, transparent: true, toneMapped: false, side: DoubleSide }; this.muscled = { meshes: [make(new ShaderMaterial({ ...base, fragmentShader: "void main() { gl_FragColor = vec4(1.); }", colorWrite: false }), 52), make(new ShaderMaterial({ ...base, fragmentShader: MUSCLEF, depthFunc: EqualDepth, depthWrite: false }), 53)] }; this.#core(make); }
    else { this.muscled.g.dispose(); for (const m of this.muscled.meshes) m.geometry = g; this.#core(); } Object.assign(this.muscled, { g, fit: fitted, off });
  }
  #core(make) {
    for (const m of this.cores ?? []) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } this.cores = []; const p = this.person, less = p.off?.body; if (this.part) return; make ??= this.coreMake; this.coreMake = make; const lies = this.fitM.under_;
    for (const [m, I, gone] of [[p.body, p.figure?.data?.bodyI, less]]) if (m && I) {
      const g = new BufferGeometry(), si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight, deep = m.skeleton.bones.map((b) => CORE.bone.test(b.name) && !p.off?.bones?.has(b.name)), on = new Uint8Array(si.count); for (let i = 0; i < si.count; i++) { let w = 0; for (let c = 0; c < 4; c++) if (deep[si.getComponent(i, c)]) w += sw.getComponent(i, c); on[i] = w > .6 && !gone?.[i] && lies[i] >= 0 ? 0 : 1; } g.setAttribute("lies", new BufferAttribute(lies, 1));
      for (const n of ["position", "normal", "skinIndex", "skinWeight"]) g.setAttribute(n, m.geometry.attributes[n]); g.setIndex(new BufferAttribute(Uint32Array.from(keepFaces(I, on)), 1)); const c = make(new ShaderMaterial({ vertexShader: CORE.vertex, fragmentShader: CORE.fragment, uniforms: { show: this.u.show, amount: this.u.muscles }, transparent: true, toneMapped: false }), 51.5); c.geometry = g; this.cores.push(c);
    }
  }
  /** The farthest organ is drawn first: worked out from where the camera was in the last picture. */
  #order(camera) {
    const p = Within.p, b = this.skeleton; for (const s of this.organs) { const { w, at } = s.g.userData; p.copy(at).applyMatrix4(b.now?.[b.index[w]] ?? this.person.root.matrixWorld).applyMatrix4(camera.matrixWorldInverse); s.far = p.z; }
    [...this.organs].sort((a, b2) => a.far - b2.far).forEach((s, i) => { s.meshes[0].renderOrder = 20 + i; s.meshes[1].renderOrder = 20.5 + i; });
  }
  #geometry(list, F, parts) {
    const { pos, nor, open, tri } = this.lib.data, index = this.skeleton.index, all = list.flatMap(([key, o]) => (o.places || [{}]).flatMap((place) => o.parts.map((n) => ({ key, o, place, part: parts[n], how: F.out[n] })).filter((a) => a.part && a.how)));
    const runs = list.filter(([, o]) => LIMB[o.course] && !(o.places && !o.places.length)).map(([key, o]) => [key, LIMB[o.course], LIMB[o.course].reduce((s, p) => s + ((p.length - 1) * 5 + 1) * 2, 0)]), rings = runs.reduce((s, x) => s + x[2], 0), lines = runs.reduce((s, x) => s + x[1].length, 0);
    const n = all.reduce((a, b) => a + b.part[2], 0) + rings * 6, t = all.reduce((a, b) => a + b.part[4], 0) + (rings - lines * 2) * 12, P = new Float32Array(n * 3), N = new Float32Array(n * 3), I = new (n < 65536 ? Uint16Array : Uint32Array)(t * 3), SI = new Uint8Array(n * 4), SW = new Float32Array(n * 4), C = new Uint8Array(n * 4), A = new Float32Array(n * 3), B = new Float32Array(n), Q = new Uint8Array(n).fill(255), D = new Uint8Array(n).fill(70), Mid = new Float32Array(n * 3), G = new Uint8Array(n).fill(1), gone = this.part || this.person.off, line = gone && this.#neck(), keys = [], v = new Vector3(), v2 = new Vector3(), c = new Color();
    let a = 0, f = 0; const box = new Vector3(), load = new Map();
    for (const { key, o, place, part: [name, from, count, tf, tn], how } of all) {
      c.set(o.colour || BONE); const col = [c.r, c.g, c.b].map((x) => Math.round(255 * Math.sqrt(x))), start = a, deep = Math.round(255 / 40 * (SINK.find(([k]) => k.test(name))?.[1] ?? 11)), mid = new Vector3(), size = place.size || 1, thin = F.her && /^(rib|skull|humerus|radius|ulna|fibula|tibia|femur|clavicle)/.test(name) ? .0005 : 0;
      for (let i = from; i < from + count; i++, a++) {
        const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], nx = nor[i * 3] / 127, ny = nor[i * 3 + 1] / 127, nz = nor[i * 3 + 2] / 127, e = .002;
        how.to(x, y, z, v); how.to(x + nx * e, y + ny * e, z + nz * e, v2).sub(v).normalize(); v.addScaledVector(v2, -thin); P[a * 3] = v.x; P[a * 3 + 1] = v.y; P[a * 3 + 2] = v.z; N[a * 3] = v2.x; N[a * 3 + 1] = v2.y; N[a * 3 + 2] = v2.z; mid.add(v);
        if (name === "eyes") { const d = Math.hypot(Math.abs(x) - .0275, y - 1.527, z - .159), r = Math.hypot(Math.abs(x) - .0275, y - 1.527) / d; if (z > .159 && r < .52) { const e = r < .2 ? [16, 18, 22] : [92, 120, 132]; C.set(e, a * 4); C[a * 4 + 3] = 255; col.eye = true; } }
        const w = how.on(x, y, z); for (let h = 0; h < Math.min(4, w.length); h++) { SI[a * 4 + h] = index[w[h][0]] ?? 0; SW[a * 4 + h] = w[h][1]; } load.set(w[0][0], (load.get(w[0][0]) || 0) + 1); if (gone) { let b = w[0]; for (const e of w) if (e[1] > b[1]) b = e; G[a] = this.#there(F.own, b[0]) && !(name === "eyes" && this.person.off?.eyes?.has(x > 0 ? "L" : "R")) ? 1 : 0; }
        if (col.eye) col.eye = false; else { C[a * 4] = col[0]; C[a * 4 + 1] = col[1]; C[a * 4 + 2] = col[2]; C[a * 4 + 3] = open[i]; } if (o.bone) D[a] = deep; Q[a] = 255 * (o.clear || 0) * (name === "skull" ? soft(1.500, 1.545, y) : 1); this.#air(name, x, y, z, F.k, A, a * 3); if (o.beats) B[a] = o.beats * (name === "aorta" ? soft(1.22, 1.30, y) * .2 : 1);
      }
      mid.divideScalar(count); box.addScaledVector(mid, count); if (line) { const whole = /^(C\d|T\d+|hyoid|rib|skull|jaw|teeth|brain|cerebellum|eyes)/.test(name), keepIt = whole && line(mid) > 0; for (let i = start; i < a; i++) if (!(whole ? keepIt : line(v.fromArray(P, i * 3)) > 0)) G[i] = 0; else if (/^(C\d|hyoid|discs|gullet|windpipe|arteries|veins)/.test(name)) G[i] = 1; }
      if (o.beats) for (let i = start; i < a; i++) mid.toArray(Mid, i * 3);
      if (size !== 1 || place.at) for (let i = start; i < a; i++) for (let h = 0; h < 3; h++) P[i * 3 + h] = mid.getComponent(h) + (P[i * 3 + h] - mid.getComponent(h)) * size + (place.at?.[h] || 0);
      for (let i = 0; i < tn * 3; i++) I[f + i] = tri[tf * 3 + i] - from + start; keys.push([f / 3, key]); f += tn * 3;
    }
    for (const [key, tubes, ring] of runs) { this.#course(key, tubes, F, { P, N, I, SI, SW, C, G, index, gone, line }, a, f, keys); a += ring * 6; f += (ring - tubes.length * 2) * 36; }
    box.divideScalar(n || 1); if (this.part) { const { size, move } = this.part; for (const L of [P, Mid]) for (let i = 0; i < L.length; i++) L[i] = L[i] * size + move.getComponent(i % 3); box.multiplyScalar(size).add(move); A.fill(0); }
    // what is gone is left out, with its points
    let J = I, ks = keys, to = null, m = n; if (G.includes(0)) { const list_ = []; ks = []; let e = 0, last = null; to = new Int32Array(n).fill(-1); m = 0; for (let i = 0; i < I.length; i += 3) { while (e < keys.length - 1 && keys[e + 1][0] <= i / 3) e++; if (!G[I[i]] || !G[I[i + 1]] || !G[I[i + 2]]) continue; if (last !== keys[e][1]) ks.push([list_.length / 3, last = keys[e][1]]); for (let h = 0; h < 3; h++) { const q = I[i + h]; if (to[q] < 0) to[q] = m++; list_.push(to[q]); } } J = I.constructor.from(list_); }
    const g = new BufferGeometry(), put = (k, arr, s, norm) => { let L = arr; if (to) { L = new arr.constructor(m * s); for (let i = 0; i < n; i++) if (to[i] >= 0) for (let h = 0; h < s; h++) L[to[i] * s + h] = arr[i * s + h]; } g.setAttribute(k, new BufferAttribute(L, s, norm)); }; g.setIndex(new BufferAttribute(J, 1)); put("position", P, 3); put("normal", N, 3); put("skinIndex", SI, 4); put("skinWeight", SW, 4); put("tint", C, 4, true); put("air", A, 3); put("beat", B, 1); put("veil", Q, 1, true); put("sink", D, 1, true); put("middle", Mid, 3);
    g.userData = { keys: ks, at: box, w: [...load].sort((x, y) => y[1] - x[1])[0]?.[0] || "root" }; return g;
  }
  /** The vessels of the arms, the legs and the neck, run along the bones they lie beside. */
  #course(key, tubes, F, { P, N, I, SI, SW, C, G, index, gone, line }, a, f, keys) {
    const c = new Color(), u = new Vector3(), s1 = new Vector3(), s2 = new Vector3(); c.set(this.kind.organs[key]?.colour || "#b8392f"); keys.push([f / 3, key]);
    for (const path of tubes) for (const [q, m] of [["L", 1], ["R", -1]]) {
      const at = path.map(([n, x, y, z, r]) => { const how = F.out[ONE.has(n) ? n : `${n}.${q}`], w = how.on(x * m, y, z); return { p: how.to(x * m, y, z, new Vector3()), w, r: r * F.k }; }), g = (i) => at[clamp(i, 0, at.length - 1)], pts = [];
      for (let i = 0; i < at.length - 1; i++) for (let j = 0; j < (i === at.length - 2 ? 6 : 5); j++) {
        const t = j / 5, [p0, p1, p2, p3] = [g(i - 1).p, g(i).p, g(i + 1).p, g(i + 2).p], h = (e) => .5 * (2 * p1[e] + (p2[e] - p0[e]) * t + (2 * p0[e] - 5 * p1[e] + 4 * p2[e] - p3[e]) * t * t + (3 * p1[e] - p0[e] - 3 * p2[e] + p3[e]) * t * t * t), w = new Map(), k = t * t * (3 - 2 * t);
        for (const [l, v] of [[g(i).w, 1 - k], [g(i + 1).w, k]]) for (const [b, x] of l) w.set(b, (w.get(b) || 0) + x * v); const four = [...w].sort((x, y) => y[1] - x[1]).slice(0, 4), sum = four.reduce((x, y) => x + y[1], 0); pts.push({ p: new Vector3(h("x"), h("y"), h("z")), r: mix(g(i).r, g(i + 1).r, t), w: four.map(([b, v]) => [b, v / sum]) });
      }
      s1.set(.3, .1, 1); pts.forEach((o, i) => {
        u.copy(pts[Math.min(i + 1, pts.length - 1)].p).sub(pts[Math.max(i - 1, 0)].p).normalize(); s1.addScaledVector(u, -s1.dot(u)).normalize(); s2.crossVectors(u, s1);
        for (let e = 0; e < 6; e++, a++) { const h = e / 6 * Math.PI * 2; for (let d = 0; d < 3; d++) { const v = s1.getComponent(d) * Math.cos(h) + s2.getComponent(d) * Math.sin(h); N[a * 3 + d] = v; P[a * 3 + d] = o.p.getComponent(d) + v * o.r; } o.w.forEach(([b, v], d) => { SI[a * 4 + d] = index[b] ?? 0; SW[a * 4 + d] = v; }); if (gone) G[a] = o.w.reduce((x, [b, v]) => x + (line && /^(neck|head)/.test(b) || this.#there(F.own, b) ? 0 : v), 0) < .12 && !(line && line(o.p) < 0) ? 1 : 0; C.set([c.r, c.g, c.b].map((x) => Math.round(255 * Math.sqrt(x))), a * 4); C[a * 4 + 3] = 235; if (i) { const A = a - 6, B = a - e + (e + 1) % 6, D = B - 6; I[f++] = A; I[f++] = D; I[f++] = a; I[f++] = D; I[f++] = B; I[f++] = a; } }
      });
    }
  }
  /** How a point moves as they breathe in, in metres: ribs up and out, the breastbone forward, the diaphragm down and the belly with it. */
  #air(name, x, y, z, k, A, i) {
    if (!(y > .8 && y < 1.40) || /^(T|L|C)\d|disc|sacrum|hip|femur|humerus|radius|ulna|carpal|meta|finger|patella|tibia|fibula|foot|toes|aorta|cava|ureter|kidney|arteries|veins/.test(name)) return;
    const front = soft(.02, .19, z), side = clamp(x / .13, -1, 1), up = soft(1.05, 1.16, y) * soft(1.42, 1.32, y); let ax = side * .0045 * up * (1 - front * .5), ay = .0042 * front * up, az = .0052 * front * up;
    const under = /liver|gall|stomach|spleen|pancreas|bowel|bladder/.test(name); if (name === "diaphragm" || under) { const d = under ? soft(.86, 1.12, y) * .6 : soft(1.05, 1.17, y); ax *= 1 - d; ay = mix(ay, -.011, d); az = mix(az, .003, d); } else if (/^lung|heart|pulmonary/.test(name)) { const d = soft(1.26, 1.13, y); ay -= .010 * d; if (/heart/.test(name)) { ax *= .3; ay *= .5; az *= .4; } }
    A[i] = ax * k; A[i + 1] = ay * k; A[i + 2] = az * k;
  }
  /** Their outline: their own body as clear glass, only its edges seen. */
  #glass() {
    if (this.part) return; const p = this.person; for (const m of this.shell ?? []) { m.removeFromParent(); m.userData.g?.dispose(); } this.shell = []; const full = (m, I, under) => { if (!m) return; const g = new BufferGeometry(); for (const n of ["position", "normal", "skinIndex", "skinWeight"]) g.setAttribute(n, m.geometry.attributes[n]); g.setIndex(I ? new BufferAttribute(I, 1) : m.geometry.index); const mat = under ? this.lib.under : this.lib.glass; for (const [mm, order] of [[mat.depth, 60], [mat.colour, 61]]) { const s = new SkinnedMesh(g, mm); s.bind(m.skeleton, new Matrix4()); s.frustumCulled = false; s.renderOrder = order; s.userData = { inside: true, g }; this.root.add(s); this.shell.push(s); s.onBeforeRender = () => { if (mm.uniforms.show) { mm.uniforms.show.value = this.k * (1 - .45 * this.depth.muscles); mm.uniforms.fork.value = p.rest["upperleg01.L"].head[1] - .075; mm.uniformsNeedUpdate = true; } }; } };
    const all = p.figure?.data?.bodyI; full(p.head); const less = p.off?.body; full(p.body, all && Uint32Array.from(less ? keepFaces(all, less) : all)); const u = p.worn?.under; if (u?.mesh) full(u.mesh, Uint32Array.from(u.data.I), true); this.wore = u?.key;
  }
  /** Whatever else is on them (horns, a tail, a third arm, the end of an arm that is gone) has its own outline, and a part of somebody has its own bones in it. */
  #more(k) {
    if (this.part) return; const found = []; if (k > 0) this.person.root.traverse((m) => { if (m.isMesh && !m.userData.inside && !this.twins.has(m)) found.push(m); });
    if (found.length) {
      const p = this.person, plain = new Set([p.body, p.head, p.hands?.mesh]), mats = new Set(); for (const { person: o } of this.lib.all) { for (const x of [o.lash, o.lashes?.material, o.eyeL?.material, o.eyeR?.material, o.throat?.material]) if (x) mats.add(x); for (const w of Object.values(o.worn ?? {})) { if (w.mat) mats.add(w.mat); if (w.mesh) plain.add(w.mesh); } }
      for (const m of found) {
        if (plain.has(m) || m.userData.eye || [m.material].flat().some((x) => mats.has(x))) { this.twins.set(m, null); continue; }
        const mat = m.isSkinnedMesh ? this.lib.glass : this.lib.solid, two = [[mat.depth, 60], [mat.colour, 61]].map(([mm, order]) => { const t = m.isSkinnedMesh ? new SkinnedMesh(m.geometry, mm) : new Mesh(m.geometry, mm); if (m.isSkinnedMesh) t.bind(m.skeleton, new Matrix4()); t.frustumCulled = false; t.renderOrder = order; t.userData.inside = true; if (mm.uniforms.show) t.onBeforeRender = () => { mm.uniforms.show.value = this.k * (1 - .45 * this.depth.muscles); mm.uniforms.fork.value = -9; mm.uniformsNeedUpdate = true; }; m.add(t); return t; }); this.twins.set(m, two);
        if (m.isSkinnedMesh && m.skeleton !== p.skeleton && !this.parts.has(m.skeleton)) this.parts.set(m.skeleton, this.#partOf(m.skeleton));
      }
    }
    if (!this.twins.size) return; const used = new Set();
    for (const [m, two] of this.twins) { let top = m; while (top.parent) { if (top === this.person.root) break; top = top.parent; } if (k <= 0 || top !== this.person.root) { two?.forEach((t) => t.removeFromParent()); this.twins.delete(m); continue; } two?.forEach((t) => { t.geometry = m.geometry; }); if (m.isSkinnedMesh) used.add(m.skeleton); }
    for (const [sk, x] of this.parts) if (!used.has(sk)) { x?.dispose(); this.parts.delete(sk); }
  }
  /** Whose part it is, and how large, by where its bones lie. */
  #partOf(sk) {
    const names = sk.bones.map((b) => b.name), at = sk.boneInverses.map((m) => new Vector3().setFromMatrixPosition(m).negate()); if (names.length < 2) return null; const d = new Vector3();
    for (const of of this.lib.all) {
      const { rest } = of.person; if (!names.every((n) => rest[n])) continue; const H = names.map((n) => V(rest[n].head)), size = at[1].distanceTo(at[0]) / H[1].distanceTo(H[0]), move = at[0].clone().addScaledVector(H[0], -size); if (!H.every((h, i) => d.copy(h).multiplyScalar(size).add(move).distanceTo(at[i]) < 2e-4)) continue;
      const own = { root: this.person.root, bones: Object.fromEntries(sk.bones.map((b) => [b.name, b])), rest: Object.fromEntries(names.map((n, i) => [n, { head: at[i].toArray() }])), get face() { return of.person.face; }, get off() { return null; } };
      const x = new Inside(this.lib, own, of.key, { of, size, move, has: new Set(names), sk }); x.depth = this.depth; return x;
    }
    return null;
  }
  /** What they wear and look like goes, and comes back. A material may be on several things, and on somebody else too: what it was is kept once, and it is
   *  only touched while the change is on its way. */
  #fade(k) {
    const { faded, mats } = this, whole = k <= 0 || k >= 1;
    this.person.root.traverse((m) => {
      if (!m.isMesh || m.userData.inside) return; if (k <= 0) { if (faded.has(m)) { m.layers.mask = faded.get(m); faded.delete(m); } return; }
      if (!faded.has(m)) faded.set(m, m.layers.mask); const list = [m.material].flat(), theirs = list.some((x) => this.#others(x)); if (k >= 1 || (theirs && k > .5)) { m.layers.set(AWAY); return; } m.layers.mask = faded.get(m); if (theirs) return;
      for (const x of list) { if (!mats.has(x)) mats.set(x, [x.transparent, x.opacity]); const [t, o] = mats.get(x); if (!x.transparent) { x.transparent = true; x.needsUpdate = true; } x.opacity = (t ? o : 1) * (1 - k); }
    });
    if (whole && mats.size) { for (const [x, [t, o]] of mats) { if (x.transparent !== t) { x.transparent = t; x.needsUpdate = true; } x.opacity = o; } mats.clear(); }
    if (k <= 0) { for (const [m, was] of faded) m.layers.mask = was; faded.clear(); } // (and what was taken off them meanwhile)
  }
  #others(mat) { for (const { person: o } of this.lib.all) if (o !== this.person && (o.body?.material === mat || o.head?.material === mat || o.lash === mat || o.worn?.hair?.mat === mat)) return true; return false; }
  /** 0 is as ever, 1 is the X-ray. It goes there over a third of a second as update is called, or at once with `now`. */
  show(amount, now = false) { this.want = clamp(+amount || 0, 0, 1); if (now) this.k = this.want; this.update(0); }
  get showing() { return this.k > 0 || this.want > 0; }
  update(dt = 0) {
    if (this.gone) return; const s = 3.2 * dt; this.k += clamp(this.want - this.k, -s, s); const k = this.k, on = k > 0; if (!on && !this.root.visible) return;
    if (on && !this.part) { if (this.off !== (this.person.off ?? null) || this.version !== this.person.version && this.#settled(dt)) this.#build(); else if (this.wore !== this.person.worn?.under?.key) this.#glass(); }
    const L = this.depth, u = this.u; if (!this.part) { const to = (v, w) => v + clamp(w - v, -s, s), now = this.k <= 0 || this.k >= 1 && s === 0 && !L.begun; L.begun = on; const late = L.layer === "muscles" && this.flesh && !this.muscled && performance.now() - this.lib.laid < 25; if (late) { /* one person a picture, so that nothing stops */ } else if (now) { L.organs = +(L.layer === "organs"); L.muscles = +(L.layer === "muscles"); } else { L.organs = to(L.organs, +(L.layer === "organs")); L.muscles = to(L.muscles, +(L.layer === "muscles")); } }
    if (on && L.muscles > 0) { if (!this.part || this.part.of.flesh) this.#muscle(); else { this.part.of.flesh = this.lib.flesh; this.#muscle(); } } u.organs.value = L.organs; u.muscles.value = L.muscles; u.back.value = .040 * L.muscles; u.eyes.value = Math.max(L.organs, L.muscles); u.gape.value = clamp(this.person.face?.open || 0, 0, 1) * .30;
    if (this.dim_) this.dim_.visible = this.lib.some.value > 0; for (const o of this.organs) { const show = (o.key === "eyes" ? u.eyes.value : L.organs) > 0; for (const m of o.meshes) m.visible = show; } for (const m of [...this.muscled?.meshes ?? [], ...this.cores ?? []]) m.visible = L.muscles > 0;
    this.root.visible = on; if (!this.part) { this.#fade(k); this.#more(k); for (const x of this.parts.values()) if (x) { x.want = x.k = k; x.time = this.time; x.update(dt); } } this.u.show.value = k; this.time += dt; const { heart, breaths } = this.kind;
    const b = (this.time * breaths / 60) % 1; this.u.breath.value = b < .42 ? soft(0, .42, b) : 1 - soft(.42, .92, b);
    const h = (this.time * heart / 60) % 1, squeeze = (a, l) => Math.max(0, Math.sin(Math.PI * clamp((h - a) / l, 0, 1))); this.u.pulse.value = .045 * squeeze(0, .16) + .085 * squeeze(.13, .32);
    if (!this.part) this.lib.dim(this, k);
  }
  /** While they are being made larger or smaller all of this is only fitted anew when that rests a moment, or twice a second. */
  #settled(dt) { const v = this.person.version; if (!this.root.visible) return true; if (this.now_ !== v) { this.now_ = v; this.still = 0; } else this.still += dt; this.since = (this.since || 0) + dt; if (this.still < .1 && this.since < .5) return false; this.since = 0; return true; }
  /** What is under a press: a Raycaster, or a ray { origin, direction }. */
  at(ray) {
    if (this.k < .5) return null; const r = ray?.ray ? ray : Object.assign(new Raycaster(), { ray: ray.origin ? new Raycaster(ray.origin, ray.direction).ray : ray }); let best = null; this.person.root.updateWorldMatrix(true, true);
    if (!this.part) { const box = Inside.box.makeEmpty(), p = Within.p; this.person.root.traverse((b) => { if (b.isBone) box.expandByPoint(p.setFromMatrixPosition(b.matrixWorld)); }); if (!r.ray.intersectsBox(box.expandByScalar(.22))) return null; }
    this.skeleton.update();
    const { layer } = this.depth, all = [...this.solid]; if (layer === "muscles" && this.muscled) all.push({ list: null, g: this.muscled.g, meshes: this.muscled.meshes }); for (const s of all) { if (layer !== "organs" && this.organs.includes(s) && !(layer === "muscles" && s.key === "eyes")) continue; const m = s.meshes[0], hits = this.#hits(m, r.ray); if (!hits) continue; const sunk = layer === "muscles" && s.list ? s.g.attributes.sink.array[s.g.index.array[hits.face * 3]] / 255 * .040 : 0; if (!best || hits.far + sunk < best.reach) best = { ...hits, s, reach: hits.far + sunk }; }
    for (const x of this.parts.values()) { const one = x?.at(ray); if (one && (!best || one.far < best.far)) best = { ...one, done: true }; } if (best?.done) return best;
    if (!best) return null; let key = best.s.key; if (!key) for (const [f, n] of best.s.g.userData.keys) if (f <= best.face) key = n; const o = best.s.list ? this.kind.organs[key] : (this.kind.muscles ?? MUSCLES)[key]; return { key, name: o.name, says: o.says, point: best.point, far: best.far };
  }
  #hits(m, ray) {
    const g = m.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, b = m.skeleton.boneMatrices, n = P.count, W = this.scratch?.length >= n * 3 ? this.scratch : (this.scratch = new Float32Array(n * 3)), I = g.index.array;
    for (let i = 0; i < n; i++) { const x = P.array[i * 3], y = P.array[i * 3 + 1], z = P.array[i * 3 + 2]; let X_ = 0, Y = 0, Z = 0; for (let h = 0; h < 4; h++) { const w = SW.array[i * 4 + h]; if (!w) continue; const o = SI.array[i * 4 + h] * 16; X_ += w * (b[o] * x + b[o + 4] * y + b[o + 8] * z + b[o + 12]); Y += w * (b[o + 1] * x + b[o + 5] * y + b[o + 9] * z + b[o + 13]); Z += w * (b[o + 2] * x + b[o + 6] * y + b[o + 10] * z + b[o + 14]); } W[i * 3] = X_; W[i * 3 + 1] = Y; W[i * 3 + 2] = Z; }
    const A = new Vector3(), B = new Vector3(), C = new Vector3(), at = new Vector3(); let best = null; for (let f = 0; f < I.length; f += 3) { A.fromArray(W, I[f] * 3); B.fromArray(W, I[f + 1] * 3); C.fromArray(W, I[f + 2] * 3); if (ray.intersectTriangle(A, B, C, true, at)) { const far = at.distanceTo(ray.origin); if (!best || far < best.far) best = { far, face: f / 3, point: at.clone() }; } } return best;
  }
  dispose() { if (this.gone) return; if (!this.part) { this.#fade(0); this.#more(0); this.lib.all.delete(this); this.lib.dim(this, 0); } this.gone = true; for (const s of this.solid) { s.g.dispose(); for (const m of s.meshes) m.material.dispose(); } for (const m of this.shell ?? []) m.userData.g.dispose(); for (const m of this.cores ?? []) { m.geometry.dispose(); m.material.dispose(); } if (this.muscled) { this.muscled.g.dispose(); for (const m of this.muscled.meshes) m.material.dispose(); } this.skeleton.dispose(); this.root.removeFromParent(); }
}

Inside.box = new Box3();

let library = null;
/** Brings the file in, once. */
export const loadInside = ({ base = new URL("../../assets/", import.meta.url).href, onBytes } = {}) => library ??= openPack(base.replace(/\/?$/, "/") + "inside.bin", onBytes).then((data) => {
  // (Their skin stops under what is worn last of all. That stands in for it there, set back a little, so that no hem of it is seen.)
  const clear = (back) => { const g = { depth: new ShaderMaterial({ vertexShader: GLASSV, fragmentShader: "void main() { gl_FragColor = vec4(1.); }", uniforms: { back: { value: back } }, colorWrite: false, transparent: true }), colour: new ShaderMaterial({ vertexShader: GLASSV, fragmentShader: GLASS, uniforms: { show: { value: 0 }, fork: { value: 0 }, back: { value: back } }, transparent: true, depthWrite: false, depthFunc: EqualDepth, side: FrontSide, toneMapped: false }) }; g.depth.onBeforeCompile = g.colour.onBeforeCompile = skinned; return g; }, glass = clear(0), solid = clear(0), under = clear(.022);
  // The room goes a little dark behind them: one sheet over all that is drawn before them, however many are looked through.
  const sheet = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { k: { value: 0 }, size: { value: new Vector2(1, 1) } }, vertexShader: "varying vec2 q; void main() { q = position.xy; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: "uniform float k; varying vec2 q; void main() { gl_FragColor = vec4(.012, .020, .034, k * (.60 + .16 * dot(q, q) * .5)); }" }));
  sheet.frustumCulled = false; sheet.renderOrder = 5; sheet.userData.inside = true; const on = new Map();
  const lib = { data, glass, solid, under, all: new Set(), some: { value: 0 }, flesh: null, laid: 0, muscles: () => loadMuscles(base).then((d) => (lib.flesh = d)), dim(x, k) { if (k > 0) on.set(x, k); else on.delete(x); const [first] = on.keys(); if (!first) { sheet.removeFromParent(); return; } const others = [...lib.all].filter((o) => o.person.root.parent && o.person.root.visible), most = Math.max(...on.values()), least = Math.min(most, ...others.map((o) => on.get(o) || 0)); sheet.material.uniforms.k.value = mix(most * .45, most, most ? least / most : 0); lib.some.value = most - least; if (sheet.parent !== first.root) first.root.add(sheet); } };
  return { attach: (person, { kind = "human" } = {}) => new Inside(lib, person, kind), kinds: KINDS };
}).catch((e) => { library = null; throw e; });
