var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/SceneMaker/js/people/data.js
var T = { u8: Uint8Array, i8: Int8Array, u16: Uint16Array, f32: Float32Array };
var un = /* @__PURE__ */ __name((z) => z >>> 1 ^ -(z & 1), "un");
var openPack = /* @__PURE__ */ __name(async (url, onBytes) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const packed = new Uint8Array(await res.arrayBuffer());
  onBytes?.(packed.length);
  const plain = packed[0] === 31 && packed[1] === 139 ? new Uint8Array(await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()) : packed;
  const n = new DataView(plain.buffer, plain.byteOffset).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(plain.subarray(4, 4 + n)));
  const base = 4 + n, out = { meta: head.meta };
  for (const e of head.arrays) {
    const at = base + e.o, count = e.shape.reduce((a2, b2) => a2 * b2, 1), b = plain.subarray(at, at + e.len);
    if (e.m === "raw") {
      out[e.n] = new T[e.t](b.slice().buffer);
      continue;
    }
    if (e.m === "tri") {
      const a2 = new Uint32Array(count);
      for (let i = 0, v = 0; i < count; i++) a2[i] = v += un(b[i] | b[i + count] << 8 | (e.b === 3 ? b[i + 2 * count] << 16 : 0));
      out[e.n] = a2;
      continue;
    }
    const rows = e.shape[0], k = count / (rows || 1), a = e.s ? new Float32Array(count) : new Int32Array(count), s2 = e.s || 1;
    for (let c2 = 0, p = 0; c2 < k; c2++) for (let i = 0, v = 0; i < rows; i++, p++) {
      v += un(b[p] | b[p + count] << 8);
      a[i * k + c2] = v * s2;
    }
    out[e.n] = a;
  }
  return out;
}, "openPack");
var openRims = /* @__PURE__ */ __name((at, key, onBytes) => openPack(`${at}${key}.rims.bin`, onBytes).then(({ rims, sight, meta }) => ({ rims, lit: meta.lit, ...sight && { sight, irises: meta.irises } }), () => ({})), "openRims");
var bitmapOf = /* @__PURE__ */ __name((from) => typeof ImageBitmap === "function" && from instanceof ImageBitmap ? from : createImageBitmap(from, { colorSpaceConversion: "none", premultiplyAlpha: "none" }), "bitmapOf");

// src/SceneMaker/js/people/heads-list.js
var WHOLE_HEADS = [
  { key: "sophie", name: "Sophie", who: "her", picture: "sophie.head.webp", hair: "#6b5847", does: ["face", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "hazel", name: "Hazel", who: "her", picture: "hazel.head.webp", bald: true, family: "white", skins: ["#e7b49d", "#cb9b7f", "#b58a71"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-30-black-1", name: "Amara", who: "her", picture: "woman-30-black-1.head.webp", bald: true, family: "african", skins: ["#99694e", "#865a3f", "#785038", "#664530", "#4f3628"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "man-35-white-1", name: "Callum", who: "him", picture: "man-35-white-1.head.webp", bald: true, family: "white", skins: ["#ca9984", "#b1846a", "#9e755f"], irises: ["grey", "green", "hazel", "brown"], age: 35, mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-30-white-1", name: "Freya", who: "her", picture: "woman-30-white-1.head.webp", bald: true, family: "white", skins: ["#d39c7c", "#c69375", "#ae7e5e", "#9b7054"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "man-40-south-asian-1", name: "Arjun", who: "him", picture: "man-40-south-asian-1.head.webp", bald: true, family: "mideast", also: { "white": ["#dcb29c", "#d6ab95"] }, lends: ["nose", "jaw"], skins: ["#bc9076", "#a57c5f", "#936f55", "#7e5e48"], age: 40, mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "man-30-black-1", name: "Marcus", who: "him", picture: "man-30-black-1.head.webp", bald: true, family: "african", skins: ["#835f4f", "#725240", "#664939", "#573e31"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-28-east-asian-1", name: "Mina", who: "her", picture: "woman-28-east-asian-1.head.webp", bald: true, family: "eastasian", skins: ["#e1b398", "#c59a7b", "#b0896d"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-27-south-asian-1", name: "Anika", who: "her", picture: "woman-27-south-asian-1.head.webp", bald: true, family: "mideast", skins: ["#b68466", "#a07152", "#8e6549", "#79563f"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-27-white-1", name: "Clara", who: "her", picture: "woman-27-white-1.head.webp", bald: true, family: "white", skins: ["#efb397", "#d19a7a", "#bb896d"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-28-white-1", name: "Astrid", who: "her", picture: "woman-28-white-1.head.webp", bald: true, family: "white", skins: ["#d8a79b", "#be907d", "#a98070"], irises: ["blue", "grey", "green"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-30-south-asian-1", name: "Leila", who: "her", picture: "woman-30-south-asian-1.head.webp", bald: true, family: "mideast", skins: ["#f0aa84", "#d2926a", "#bb825f"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-30-white-2", name: "Sienna", who: "her", picture: "woman-30-white-2.head.webp", bald: true, family: "white", skins: ["#d89978", "#be8461", "#a97556"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-55-white-1", name: "Vivian", who: "her", picture: "woman-55-white-1.head.webp", bald: true, family: "white", skins: ["#d9a28c", "#be8b71", "#aa7c65"], age: 55, mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-28-latina-1", name: "Elena", who: "her", picture: "woman-28-latina-1.head.webp", bald: true, family: "mideast", skins: ["#e29e7d", "#c68865", "#b0795a"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-25-black-1", name: "Imani", who: "her", picture: "woman-25-black-1.head.webp", bald: true, family: "african", skins: ["#694b3e", "#5c4032", "#52392d"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-27-middle-eastern-1", name: "Dalia", who: "her", picture: "woman-27-middle-eastern-1.head.webp", bald: true, family: "mideast", skins: ["#cda68e", "#b48f73", "#a17f67"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-25-ginger-1", name: "Rowan", who: "her", picture: "woman-25-ginger-1.head.webp", bald: true, family: "white", skins: ["#e6b2a0", "#ca9982", "#b48874"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-28-thai-1", name: "Mali", who: "her", picture: "woman-28-thai-1.head.webp", bald: true, family: "eastasian", skins: ["#d8a383", "#be8c6a", "#a97d5e"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-25-white-1", name: "Daria", who: "her", picture: "woman-25-white-1.head.webp", bald: true, family: "white", skins: ["#e2bbad", "#c6a18c", "#b0907d"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-25-white-2", name: "Vera", who: "her", picture: "woman-25-white-2.head.webp", bald: true, family: "white", skins: ["#f3c2ad", "#d5a78c", "#be947d"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-25-white-3", name: "Emma", who: "her", picture: "woman-25-white-3.head.webp", bald: true, family: "white", skins: ["#dcb4a2", "#c19b83", "#ac8a74"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-50-east-asian-1", name: "Naomi", who: "her", picture: "woman-50-east-asian-1.head.webp", bald: true, family: "eastasian", skins: ["#d9b69c", "#be9c7e", "#aa8b71"], age: 50, mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-50-black-1", name: "Estelle", who: "her", picture: "woman-50-black-1.head.webp", bald: true, family: "african", skins: ["#976c4d", "#845d3e", "#765337", "#65472f", "#4f3825"], age: 50, mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-27-white-2", name: "Jade", who: "her", picture: "woman-27-white-2.head.webp", bald: true, family: "white", skins: ["#dca285", "#c18b6b", "#ac7c60"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-28-white-2", name: "Nora", who: "her", picture: "woman-28-white-2.head.webp", bald: true, family: "white", skins: ["#f4bc9b", "#d6a27d", "#bf9070"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-26-white-1", name: "Hanna", who: "her", picture: "woman-26-white-1.head.webp", bald: true, family: "white", skins: ["#f4bea0", "#d6a482", "#bf9274"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-28-jewish-1", name: "Miriam", who: "her", picture: "woman-28-jewish-1.head.webp", bald: true, family: "mideast", skins: ["#d99e7e", "#be8866", "#aa795b"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-35-latina-1", name: "Camila", who: "her", picture: "woman-35-latina-1.head.webp", bald: true, family: "mideast", skins: ["#f09d7c", "#d28764", "#bb7959"], age: 35, mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-27-middle-eastern-2", name: "Yasmin", who: "her", picture: "woman-27-middle-eastern-2.head.webp", bald: true, family: "mideast", skins: ["#c99471", "#b07f5c", "#9d7152"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-25-black-2", name: "Nia", who: "her", picture: "woman-25-black-2.head.webp", bald: true, family: "african", skins: ["#aa745a", "#956349", "#855941", "#724c37", "#593b2b"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "man-28-latino-1", name: "Mateo", who: "him", picture: "man-28-latino-1.head.webp", bald: true, family: "mideast", also: { "white": ["#e3b8a2", "#d8a78e", "#e8bfa6"] }, skins: ["#ebae8f", "#ce9674", "#b88667", "#9d7258"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "man-30-east-asian-1", name: "Kenji", who: "him", picture: "man-30-east-asian-1.head.webp", bald: true, family: "eastasian", skins: ["#e0b29b", "#c4997d", "#af8870"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "man-62-white-1", name: "Walter", who: "him", picture: "man-62-white-1.head.webp", bald: true, family: "white", skins: ["#c1998a", "#a98470", "#977563"], irises: ["grey", "green", "hazel", "brown"], age: 62, beard: true, mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-28-white-3", name: "Tessa", who: "her", picture: "woman-28-white-3.head.webp", bald: true, family: "white", skins: ["#d7ab98", "#bd937b", "#a8836d"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "man-25-white-1", name: "Owen", who: "him", picture: "man-25-white-1.head.webp", bald: true, family: "white", skins: ["#d7a691", "#bd8f75", "#a87f68"], age: 25, mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-30-white-3", name: "Seraphina", who: "her", picture: "woman-30-white-3.head.webp", bald: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-28-white-4", name: "Sophie Sterling", who: "her", picture: "woman-28-white-4.head.webp", bald: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-31-white-1", name: "Valeria", who: "her", picture: "woman-31-white-1.head.webp", bald: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-28-white-5", name: "Maren", who: "her", picture: "woman-28-white-5.head.webp", bald: true, family: "white", skins: ["#d6a594", "#bc8e78", "#a77f6a"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-28-white-70", name: "Linnea", who: "her", picture: "woman-28-white-70.head.webp", bald: true, family: "white", skins: ["#d6a386", "#bc8c6c", "#a77d60"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "man-25-white-60", name: "Adrian", who: "him", picture: "man-25-white-60.head.webp", bald: true, family: "white", skins: ["#c8a498", "#af8d7b", "#9c7e6d"], age: 25, mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-28-white-100", name: "Tilda", who: "her", picture: "woman-28-white-100.head.webp", bald: true, family: "white", skins: ["#e3b3a7", "#c79a87", "#b28978"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-27-white-80", name: "Signe", who: "her", picture: "woman-27-white-80.head.webp", bald: true, family: "white", skins: ["#d6a793", "#bc9077", "#a78069"], mixes: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-27-white-110", name: "Ylva", who: "her", picture: "woman-27-white-110.head.webp", bald: true, family: "white", skins: ["#dbb2a4", "#c09985", "#ab8975"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-28-white-110", name: "Celeste", who: "her", picture: "woman-28-white-110.head.webp", bald: true, family: "white", skins: ["#dab0a1", "#bf9882", "#aa8773"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-27-white-120", name: "Isolde", who: "her", picture: "woman-27-white-120.head.webp", bald: true, family: "white", skins: ["#ddb7ad", "#c29e8c", "#ad8c7c"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-28-white-121", name: "Renata", who: "her", picture: "woman-28-white-121.head.webp", bald: true, family: "white", skins: ["#dcad9a", "#c1957d", "#ac856e"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-25-white-122", name: "Coralie", who: "her", picture: "woman-25-white-122.head.webp", bald: true, family: "white", skins: ["#e1b59e", "#c59c80", "#b08b71"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-29-white-123", name: "Juno", who: "her", picture: "woman-29-white-123.head.webp", bald: true, family: "white", skins: ["#dcafa4", "#c19785", "#ac8675"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-30-white-124", name: "Lenora", who: "her", picture: "woman-30-white-124.head.webp", bald: true, family: "white", skins: ["#c99884", "#b0836b", "#9d755f"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-26-white-125", name: "Roxy", who: "her", picture: "woman-26-white-125.head.webp", bald: true, family: "white", skins: ["#d3a89c", "#b9917e", "#a58170"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-25-east-asian-200", name: "Jia", who: "her", picture: "woman-25-east-asian-200.head.webp", bald: true, family: "eastasian", skins: ["#d4aa99", "#ba927c", "#a6826e"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-28-black-126", name: "Zadie", who: "her", picture: "woman-28-black-126.head.webp", bald: true, family: "african", skins: ["#c9987e", "#b08366", "#9d755a"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-30-white-127", name: "Harper", who: "her", picture: "woman-30-white-127.head.webp", bald: true, family: "white", skins: ["#e3b69d", "#c79d7f", "#b28c70"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] },
  { key: "woman-27-latina-128", name: "Selene", who: "her", picture: "woman-27-latina-128.head.webp", bald: true, family: "mideast", skins: ["#d6a58b", "#bc8e70", "#a77f64"], mixes: true, ears: true, does: ["face", "skin", "eyes", "makeup"], not: ["age", "browThickness"] }
];

// src/SceneMaker/js/people/names.js
var s = /* @__PURE__ */ __name((key, label, group, more) => ({ key, label, group, min: -1, max: 1, default: 0, ...more }), "s");
var SHAPES = [
  { key: "height", label: "Height", group: "Body", min: 160, max: 205, default: 180, who: "him", unit: "cm" },
  { key: "height", label: "Height", group: "Body", min: 150, max: 188, default: 167, who: "her", unit: "cm" },
  s("weight", "Weight", "Body"),
  s("muscle", "Muscle", "Body"),
  s("neck", "Neck", "Upper body"),
  s("shoulders", "Shoulders", "Upper body"),
  s("bust", "Bust", "Upper body", { who: "her" }),
  s("chest", "Chest", "Upper body", { who: "him" }),
  s("arms", "Arms", "Upper body"),
  s("waist", "Waist", "Upper body"),
  s("stomach", "Stomach", "Upper body"),
  s("abs", "Abs", "Upper body", { min: 0 }),
  s("hips", "Hips", "Lower body"),
  s("bum", "Bum", "Lower body"),
  s("thighs", "Thighs", "Lower body"),
  s("calves", "Calves", "Lower body"),
  s("legs", "Leg length", "Lower body"),
  s("eyeSize", "Eye size", "Face"),
  s("eyeSpacing", "Eye spacing", "Face"),
  s("eyeTilt", "Eye tilt", "Face"),
  s("browHeight", "Brow height", "Face"),
  s("browThickness", "Brow thickness", "Face"),
  s("noseLength", "Nose length", "Face"),
  s("noseWidth", "Nose width", "Face"),
  s("noseBridge", "Nose bridge", "Face"),
  s("lips", "Lip fullness", "Face"),
  s("mouthWidth", "Mouth width", "Face"),
  s("jaw", "Jaw width", "Face"),
  s("chin", "Chin", "Face"),
  s("cheekbones", "Cheekbones", "Face"),
  s("faceFullness", "Face fullness", "Face"),
  s("eyeHood", "Eyelids", "Face", { ends: ["Wide open", "Heavy"] }),
  s("eyeDepth", "Eye depth", "Face", { ends: ["Near the front", "Deep-set"] }),
  s("browAngle", "Brow angle", "Face", { ends: ["Gentle", "Fierce"] }),
  s("noseTip", "Nose tip", "Face", { ends: ["Down", "Up"] }),
  s("nostrils", "Nostrils", "Face"),
  s("upperLip", "Upper lip", "Face"),
  s("lowerLip", "Lower lip", "Face"),
  s("mouthCorners", "Mouth corners", "Face", { ends: ["Down", "Up"] }),
  s("chinLength", "Chin length", "Face"),
  s("chinPoint", "Chin tip", "Face", { ends: ["Square", "Pointed"] }),
  s("jawAngle", "Jaw corners", "Face", { ends: ["Soft", "Square"] }),
  s("cheekHollow", "Cheeks under the bone", "Face", { ends: ["Full", "Hollow"] }),
  s("forehead", "Forehead height", "Face"),
  s("ears", "Ears", "Face"),
  { key: "age", label: "Age", group: "Face", min: 20, max: 65, default: 25, step: 1, unit: "years" },
  // By hand only (tools/scene-maker-faces/hand.py): "Describe" sends the AI nothing of them, and nobody made from a name alone has them, so everybody there is stays as they are.
  ...[
    s("noseOut", "How far the nose sticks out", "Face", { ends: ["Flat", "Far out"] }),
    s("noseTipSize", "Nose tip size", "Face", { ends: ["Fine", "Round"] }),
    s("noseBridgeWidth", "Bridge width", "Face", { ends: ["Narrow", "Wide"] }),
    s("noseRoot", "Nose between the eyes", "Face", { ends: ["Low", "High"] }),
    s("faceWidth", "Face width", "Face", { ends: ["Narrow", "Wide"] }),
    s("cheekHeight", "Cheekbone height", "Face", { ends: ["Low", "High"] }),
    s("jawHeight", "Jaw corner height", "Face", { ends: ["Low", "High"] }),
    s("underChin", "Under the chin", "Face", { ends: ["Tight", "Full"] }),
    s("chinCleft", "Chin dimple", "Face", { ends: ["Smooth", "Deep"] })
  ].map((x) => ({ ...x, hand: true }))
];
var o = /* @__PURE__ */ __name((key, label) => ({ key, label }), "o");
var late = /* @__PURE__ */ __name((key, label) => ({ key, label, late: true }), "late");
var painted = /* @__PURE__ */ __name((key, label) => ({ ...late(key, label), painted: true }), "painted");
var WARDROBE = {
  him: {
    under: [o("trunks", "Boxer trunks"), o("boxers", "Boxer shorts"), { ...o("boxerbriefs", "Boxer briefs, fitted"), home: true }, { ...o("swimtrunks", "Swim trunks, fitted"), swim: true }],
    top: [o("shirt", "Shirt, sleeves rolled"), o("tee", "T-shirt"), o("jumper", "Jumper"), o("vest", "Vest"), o("shirttie", "Shirt and tie"), o("dressshirt", "Smart shirt"), o("polo", "Polo shirt"), o("turtleneck", "Roll neck"), o("hoodie", "Hoodie"), o("none", "None"), { ...o("rashvest", "Rash vest"), swim: true }],
    bottom: [o("jeans", "Jeans"), o("trousers", "Trousers"), o("chinos", "Chinos"), o("joggers", "Joggers"), o("shorts", "Shorts"), o("none", "None"), { ...o("swimshorts", "Swim shorts"), swim: true }, { ...o("pyjamas", "Pyjama trousers"), home: true }],
    onepiece: [o("none", "None")],
    over: [o("jacket", "Suit jacket"), o("waistcoat", "Waistcoat"), o("leather", "Leather jacket"), o("bomber", "Bomber jacket"), o("coat", "Long coat"), o("none", "None"), { ...o("robe", "Dressing gown"), home: true }],
    shoes: [o("trainers", "Trainers"), o("boots", "Leather boots"), o("smart", "Smart shoes"), o("none", "Barefoot")],
    glasses: [o("none", "None"), o("round", "Round, thin"), o("square", "Square, dark"), o("shades", "Sunglasses"), o("aviator", "Aviators")],
    earrings: [o("none", "None"), o("studs", "Small studs"), late("smallhoops", "Small hoops")],
    necklace: [o("none", "None"), o("chain", "Fine chain"), o("pendant", "Pendant"), late("cross", "Small cross"), late("crucifix", "Crucifix"), late("locket", "Locket"), late("thick", "Heavier chain")],
    hat: [o("none", "None"), late("beanie", "Beanie"), late("cap", "Cap"), late("flatcap", "Flat cap"), late("fedora", "Fedora")],
    scarf: [o("none", "None"), late("wound", "Scarf, wound round"), late("loose", "Scarf, hanging loose")],
    gloves: [o("none", "None"), late("leather", "Leather gloves"), late("knitted", "Knitted gloves")],
    belt: [o("none", "None"), late("leather", "Leather belt"), late("slim", "Slim belt")],
    watch: [o("none", "None"), late("leather", "Watch, leather strap"), late("metal", "Watch, metal strap")],
    hair: [o("short", "Side parting"), o("swept", "Swept back"), o("crop", "Textured crop"), o("slicked", "Slicked back"), o("curly", "Curls"), o("tied", "Tied back"), o("buzz", "Buzz cut"), o("none", "Shaved"), o("tousled", "Medium, tousled"), o("shoulder", "To the shoulders"), o("undercut", "Undercut"), o("fade", "Side fade, parted"), o("afro", "Afro"), { ...o("waves", "Shoulder-length waves"), unsaid: true }, { ...o("longback", "Long, top tied back"), unsaid: true }, late("mullet", "Shaggy mullet"), late("locs", "Short locs"), late("longlocs", "Long locs"), late("cornbun", "Cornrows and a bun"), late("manbun", "Knot, shaved sides"), late("crystal", "Crystal crown"), late("vines", "Living vines"), late("tide", "Tide"), late("ember", "Ember mane"), late("tendrils", "Tendrils"), late("feathers", "Feather crest"), late("veil", "Star veil")]
  },
  her: {
    under: [o("bra", "Bra and briefs"), o("croptop", "Crop top and shorts"), { ...o("swimsuit", "Swimsuit"), swim: true }, { ...o("bikini", "Bikini"), swim: true }, { ...painted("sirensuit", "Halter swimsuit with a gold plate"), swim: true }, { ...o("sporty", "Sporty two-piece"), swim: true }, { ...o("laceset", "Lace-trimmed bra and briefs"), home: true }, { ...o("bralette", "Bralette and briefs"), home: true }, { ...o("bodysuit", "Bodysuit"), home: true }],
    top: [o("tee", "T-shirt"), o("jumper", "Jumper"), o("vest", "Vest top"), o("shirt", "Shirt, sleeves rolled"), o("blouse", "Blouse"), o("turtleneck", "Roll neck"), o("camisole", "Camisole"), o("offshoulder", "Off the shoulder"), o("hoodie", "Hoodie"), o("none", "None"), { ...o("pyjamatop", "Pyjama top"), home: true }, painted("flaretop", "Red top, flared sleeves"), painted("roguetop", "Laced corset, wrapped gloves"), painted("ribbontop", "White top, black ribbon and pearls")],
    bottom: [o("jeans", "Jeans"), o("trousers", "Trousers"), o("skirt", "Skirt"), o("pencilskirt", "Pencil skirt"), o("miniskirt", "Mini skirt"), o("leggings", "Leggings"), o("shorts", "Shorts"), o("none", "None"), { ...o("sarongskirt", "Sarong"), swim: true }, { ...o("pyjamas", "Pyjama trousers"), home: true }, painted("flarejeans", "Flared jeans, red panels"), painted("roguebelt", "Belted briefs with a pouch"), painted("ribbonskirt", "Black pleated skirt"), painted("denimskirt", "Pleated denim skirt"), painted("ridingleathers", "Riding leathers over jeans")],
    onepiece: [o("dress", "Summer dress"), o("evening", "Long dress"), o("cocktail", "Cocktail dress"), o("slip", "Slip dress"), o("jumpsuit", "Jumpsuit"), o("none", "None"), { ...o("chemise", "Chemise"), home: true }, painted("chaindress", "Black evening dress, silver chains")],
    over: [o("blazer", "Blazer"), o("leather", "Leather jacket"), o("coat", "Long coat"), o("none", "None"), { ...o("robe", "Dressing gown"), home: true }, { ...o("uniform", "Long coat with gold trim"), unsaid: true }, { ...o("chaincoat", "Long coat with chains"), unsaid: true }, { ...o("mantle", "Embroidered robe"), unsaid: true }, painted("roguehood", "Hooded cape, silver trim"), painted("denimjacket", "Denim jacket, sleeves turned up")],
    shoes: [o("flats", "Flat shoes"), o("trainers", "Trainers"), o("boots", "Leather boots"), o("heels", "Heels"), o("ankleboots", "Ankle boots"), o("longboots", "Long boots"), o("sandals", "Sandals"), o("none", "Barefoot"), painted("rogueboots", "Stockings with heeled boots")],
    glasses: [o("none", "None"), o("round", "Round, thin"), o("square", "Square, dark"), o("shades", "Sunglasses"), o("aviator", "Aviators")],
    earrings: [o("none", "None"), o("studs", "Small studs"), o("hoops", "Hoops"), o("drops", "Drops"), late("smallhoops", "Small hoops"), late("pearls", "Pearls"), late("long", "Long drops")],
    necklace: [o("none", "None"), o("chain", "Fine chain"), o("pendant", "Pendant"), late("cross", "Small cross"), late("crucifix", "Crucifix"), late("locket", "Locket"), late("pearls", "String of pearls")],
    hat: [o("none", "None"), late("beanie", "Beanie"), late("cap", "Cap"), late("widebrim", "Wide-brimmed hat")],
    scarf: [o("none", "None"), late("wound", "Scarf, wound round"), late("loose", "Scarf, hanging loose")],
    gloves: [o("none", "None"), late("leather", "Leather gloves"), late("knitted", "Knitted gloves")],
    belt: [o("none", "None"), late("leather", "Leather belt"), late("slim", "Slim belt"), late("wide", "Wide belt")],
    watch: [o("none", "None"), late("leather", "Watch, leather strap"), late("metal", "Watch, metal strap")],
    hair: [o("medium", "Shoulder length"), o("wavy", "Long loose waves"), o("straight", "Long and straight"), o("fringe", "Soft fringe"), o("bob", "Sleek bob"), o("ponytail", "High ponytail"), o("halfup", "Half up"), o("bun", "Low bun"), o("pixie", "Pixie cut"), o("curls", "Natural curls"), o("braids", "Box braids"), o("none", "Shaved"), o("loose", "Loose waves, side parting"), o("flowing", "Very long"), o("curtain", "Long, curtain fringe"), o("blunt", "Long, straight fringe"), o("lob", "Tousled bob"), o("braid", "Single braid"), o("sleek", "Sleek low ponytail"), o("topknot", "High messy bun"), o("afro", "Afro"), { ...o("crownbraid", "Braid round the head"), unsaid: true }, late("crystal", "Crystal crown"), late("vines", "Living vines"), late("tide", "Tide"), late("ember", "Ember mane"), late("tendrils", "Tendrils"), late("feathers", "Feather crest"), late("veil", "Star veil"), late("wildtail", "Wild high ponytail"), late("flipped", "Flipped-out layers"), late("rolled", "Very long, rolled back"), late("mullet", "Shaggy mullet"), late("locs", "Short locs"), late("longlocs", "Long locs"), late("cornbun", "Cornrows and a bun"), late("halfshaved", "Long, one side shaved"), { ...o("sidebraids", "Two braids"), unsaid: true }, { ...o("combedwaves", "Long, swept back"), unsaid: true }, { ...o("softwaves", "Wild loose waves"), unsaid: true }, { ...o("glossy", "Sleek, middle parting"), unsaid: true }, { ...o("seraphina", "Seraphina's long waves"), unsaid: true }, { ...o("valeria", "Valeria's long, straight hair"), unsaid: true }, { ...o("sophie", "Sophie's waves with a gold clasp"), unsaid: true }]
  }
};
var c = /* @__PURE__ */ __name((key, label, hex) => ({ key, label, hex }), "c");
var COLOURS = [
  c("white", "White", "#ebe8e1"),
  c("cream", "Cream", "#ddd0b6"),
  c("oat", "Oat", "#b9a588"),
  c("camel", "Camel", "#a5794c"),
  c("rust", "Rust", "#8e4a2b"),
  c("wine", "Wine", "#5e1f2b"),
  c("red", "Red", "#a32a2a"),
  c("rose", "Rose", "#c08a86"),
  c("mustard", "Mustard", "#b98a2e"),
  c("olive", "Olive", "#5c5f3b"),
  c("forest", "Forest green", "#27453a"),
  c("sage", "Sage", "#8d9c84"),
  c("teal", "Teal", "#23555a"),
  c("sky", "Sky blue", "#8fabc2"),
  c("denim", "Denim", "#41597a"),
  c("indigo", "Dark denim", "#27334a"),
  c("navy", "Navy", "#1f2a40"),
  c("grey", "Grey", "#85868a"),
  c("charcoal", "Charcoal", "#3a3b3f"),
  c("black", "Black", "#17171a"),
  c("brown", "Brown", "#4c3224")
];
var SKINS = [
  c("snow", "Snow", "#f1d8cc"),
  c("porcelain", "Porcelain", "#efd0c0"),
  c("fair", "Fair", "#e6bfa9"),
  c("light", "Light", "#dfb594"),
  c("olive", "Olive", "#c1946f"),
  c("golden", "Golden", "#d8ab86"),
  c("tan", "Tan", "#aa7a58"),
  c("brown", "Brown", "#8b5b3e"),
  c("deep", "Deep", "#583423"),
  c("dark", "Dark", "#412619"),
  c("sand", "Sand", "#cda685"),
  c("bronze", "Bronze", "#8f6442"),
  c("ebony", "Ebony", "#321b0f"),
  { ...c("cocoa", "Cocoa", "#704630"), unsaid: true }
];
var HAIR_COLOURS = [
  c("raven", "Raven", "#0b0a0d"),
  c("black", "Black", "#16120f"),
  c("espresso", "Dark brown", "#2b1c14"),
  c("chestnut", "Chestnut", "#4a3020"),
  c("brown", "Brown", "#5f422b"),
  c("auburn", "Auburn", "#4d2c1f"),
  c("ginger", "Ginger", "#80502f"),
  c("darkblonde", "Dark blonde", "#8b6c47"),
  c("honey", "Honey blonde", "#a9824f"),
  c("blonde", "Blonde", "#b99762"),
  c("platinum", "Platinum", "#d8c8a8"),
  c("grey", "Grey", "#85817c")
];
var EYE_COLOURS = [
  c("darkbrown", "Dark brown", "#3a2214"),
  c("brown", "Brown", "#5f3a1e"),
  c("hazel", "Hazel", "#7a5c2e"),
  c("amber", "Amber", "#94652a"),
  c("green", "Green", "#5d7446"),
  c("grey", "Grey", "#76828a"),
  c("blue", "Blue", "#4f7ea3"),
  c("emerald", "Bright green", "#5fa377"),
  c("crimson", "Crimson", "#720f1b")
];
var PAINT = [o("liner", "Eyeliner"), o("shadow", "Eye shadow"), o("lashes", "Mascara"), o("lips", "Lipstick"), o("cheeks", "Blusher")];
var LIP_COLOURS = [c("nude", "Nude", "#b0705f"), c("rose", "Rose", "#a84d55"), c("coral", "Coral", "#c25a48"), c("berry", "Berry", "#7e2740"), c("red", "Red", "#a8161f"), c("wine", "Wine", "#6e0f1c"), c("brown", "Brown", "#74402f")];
var LID_COLOURS = [c("taupe", "Taupe", "#80604f"), c("bronze", "Bronze", "#7c4e2c"), c("smoke", "Smoke", "#332e30"), c("plum", "Plum", "#5a3343"), c("gold", "Gold", "#a98048"), c("sage", "Sage", "#5e6a52"), c("navy", "Navy", "#2b3550")];

// src/SceneMaker/js/people/figure.js
var normals = /* @__PURE__ */ __name((pos, tri, out, more) => {
  out.fill(0);
  gather(pos, tri, out, null);
  if (more) {
    const bare = new Uint8Array(out.length / 3);
    for (let i = 0; i < bare.length; i++) bare[i] = out[i * 3] || out[i * 3 + 1] || out[i * 3 + 2] ? 0 : 1;
    gather(pos, more, out, bare);
  }
  for (let i = 0; i < out.length; i += 3) {
    const l = Math.hypot(out[i], out[i + 1], out[i + 2]);
    if (l > 1e-20) {
      out[i] /= l;
      out[i + 1] /= l;
      out[i + 2] /= l;
    } else {
      out[i] = out[i + 1] = 0;
      out[i + 2] = 1;
    }
  }
  return out;
}, "normals");
var gather = /* @__PURE__ */ __name((pos, tri, out, only) => {
  for (let i = 0; i < tri.length; i += 3) {
    const a = tri[i] * 3, b = tri[i + 1] * 3, c2 = tri[i + 2] * 3;
    if (only && !only[tri[i]] && !only[tri[i + 1]] && !only[tri[i + 2]]) continue;
    const ax = pos[a], ay = pos[a + 1], az = pos[a + 2], ux = pos[b] - ax, uy = pos[b + 1] - ay, uz = pos[b + 2] - az, vx = pos[c2] - ax, vy = pos[c2 + 1] - ay, vz = pos[c2 + 2] - az;
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    if (!only || only[tri[i]]) {
      out[a] += x;
      out[a + 1] += y;
      out[a + 2] += z;
    }
    if (!only || only[tri[i + 1]]) {
      out[b] += x;
      out[b + 1] += y;
      out[b + 2] += z;
    }
    if (!only || only[tri[i + 2]]) {
      out[c2] += x;
      out[c2 + 1] += y;
      out[c2 + 2] += z;
    }
  }
}, "gather");
var SEAT = 74 / 57.29578;

// src/SceneMaker/js/people/mixes.js
var FEATURES = ["eyes", "nose", "mouth", "jaw"];
var PARTS = [...FEATURES, "ears", "skin"];

// src/SceneMaker/js/people/skin.js
var LIN = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2);
var byte = /* @__PURE__ */ __name((v) => Math.round(255 * Math.min(1, Math.max(0, v)) ** (1 / 2.2)), "byte");
var bright = /* @__PURE__ */ __name((r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b, "bright");
var linear = /* @__PURE__ */ __name((hex) => [1, 3, 5].map((i) => LIN[parseInt(hex.slice(i, i + 2), 16)]), "linear");
var skinMeta = /* @__PURE__ */ __name((meta, scaly) => ({ ...meta, skin: scaly[0], tone: linear(scaly[2]), scaly: scaly.slice(1) }), "skinMeta");
var PALE = 0.3;
var LIPS = [0.72, 0.55, 0.46];
var LIPS_STAY = 0.75;
var dress = /* @__PURE__ */ __name(({ colour, slopes }, skin, mask, tone, { same = false, parts = null } = {}) => {
  const n = colour.width, h = n / 2, C = colour.data, S = slopes.data, M = mask.data, K = skin.data, w = skin.width, by = n / w, lt = bright(...tone), at4 = parts && Int32Array.from(parts, (p) => [0, 1, 2, h * 4][p]);
  for (let y = 0; y < n; y++) {
    const v = Math.max(0, Math.min(h - 1.001, (y - 0.5) / 2)), j = v | 0, g = v - j, row = j * n, k0 = Math.min(w - 1, y / by | 0) * w;
    for (let x = 0; x < n; x++) {
      const u = Math.max(0, Math.min(h - 1.001, (x - 0.5) / 2)), i = u | 0, f = u - i, a = (row + i) * 4, b = a + n * 4;
      if (at4) {
        let any = 0;
        for (const p of at4) any |= M[a + p] | M[a + 4 + p] | M[b + p] | M[b + 4 + p];
        if (!any) continue;
      }
      const at = /* @__PURE__ */ __name((q) => ((M[a + q] * (1 - f) + M[a + 4 + q] * f) * (1 - g) + (M[b + q] * (1 - f) + M[b + 4 + q] * f) * g) / 255, "at"), ball = at(h * 4 + 1), lip = at(h * 4 + 2), o2 = (y * n + x) * 4, k = (k0 + Math.min(w - 1, x / by | 0)) * 4, painted2 = same ? K[k + w * w * 8] / 255 : 0;
      if (painted2 < 0.996 || same && parts) {
        const r = LIN[C[o2]], G = LIN[C[o2 + 1]], B = LIN[C[o2 + 2]], lit = same ? 1 : Math.min(1.7, bright(r, G, B) / lt), red = Math.max(0, Math.min(1, (r / (G + 4e-3) - 1.35) / 0.6));
        const over = parts && same ? bright(r, G, B) / Math.max(4e-3, bright(LIN[K[k]], LIN[K[k + 1]], LIN[K[k + 2]])) : 1, held = over > 1 ? over ** (PALE - 1) : 1;
        for (let c2 = 0; c2 < 3; c2++) {
          const own = c2 === 0 ? r : c2 === 1 ? G : B;
          let to = LIN[K[k + c2]] * lit;
          if (same) to += (own * (1 - ball) * held + own * ball - to) * Math.max(painted2, ball, lip);
          else {
            to += (own * LIPS[c2] - to) * lip * LIPS_STAY;
            to += (own * (1 - red * (c2 === 0 ? 0.18 : c2 === 1 ? 0.1 : 0.25)) - to) * ball;
          }
          C[o2 + c2] = byte(to);
        }
      }
      S[o2 + 3] = Math.round(K[k + w * w * 4] * (1 - Math.max(ball, lip * 0.85)) * (1 - 0.55 * painted2));
    }
  }
}, "dress");
var dressLids = /* @__PURE__ */ __name((shut, tone, round2) => {
  const lt = bright(...tone);
  return Uint8Array.from(shut, (v, o2) => {
    if (o2 % 4 === 3) return v;
    const i = o2 - o2 % 4;
    return byte(round2[o2 % 4] * Math.min(1.7, bright(LIN[shut[i]], LIN[shut[i + 1]], LIN[shut[i + 2]]) / lt));
  });
}, "dressLids");
var dressedLips = /* @__PURE__ */ __name((lit) => lit.map((v) => v * (LIPS_STAY * LIPS.reduce((s2, l, c2) => s2 + l * [0.3, 0.59, 0.11][c2], 0) + (1 - LIPS_STAY))), "dressedLips");
var roundEyes = /* @__PURE__ */ __name((S, skin) => {
  const sum = [0, 0, 0], w = skin.width;
  let n = 0;
  for (let i = 0; i < S.place.length; i++) {
    const p = S.place[i] * 3, x = Math.abs(S.at[p]), y = S.at[p + 1];
    if (S.at[p + 2] < 2 || Math.abs(x - 1) > 0.9 || Math.abs(y) > 0.6) continue;
    const o2 = (Math.min(w - 1, S.uv[i * 2 + 1] / 65535 * w | 0) * w + Math.min(w - 1, S.uv[i * 2] / 65535 * w | 0)) * 4;
    for (let c2 = 0; c2 < 3; c2++) sum[c2] += LIN[skin.data[o2 + c2]];
    n++;
  }
  return sum.map((v) => v / Math.max(1, n));
}, "roundEyes");

// src/SceneMaker/js/people/ears.js
var BY = 64;
var TURN = 2 * Math.PI;
var BEND = 0.15;
var UNDER = 0.025;
var WIDE = 0.12;
var GOES = 0.4;
var hold = /* @__PURE__ */ __name((v) => Math.min(1, Math.max(0, v)), "hold");
var soft = /* @__PURE__ */ __name((x) => x * x * (3 - 2 * x), "soft");
var round = /* @__PURE__ */ __name((P, ring) => {
  const mid = [0, 0, 0];
  let all = 0;
  for (let j = 0; j < ring.length; j++) {
    const a = ring[j] * 3, b = ring[(j + 1) % ring.length] * 3, l = Math.hypot(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]);
    all += l;
    for (let c2 = 0; c2 < 3; c2++) mid[c2] += l * (P[a + c2] + P[b + c2]) / 2;
  }
  for (let c2 = 0; c2 < 3; c2++) mid[c2] /= all;
  return mid;
}, "round");
var way = /* @__PURE__ */ __name((mid, y, z) => (Math.atan2(y - mid[1], z - mid[2]) + TURN) % TURN, "way");
var crossing = /* @__PURE__ */ __name((P, ring, mid) => (a) => {
  const s2 = Math.sin(a), c2 = Math.cos(a);
  let best = null, far = -1;
  for (let j = 0; j < ring.length; j++) {
    const p = ring[j] * 3, q = ring[(j + 1) % ring.length] * 3, py = P[p + 1] - mid[1], pz = P[p + 2] - mid[2], qy = P[q + 1] - mid[1], qz = P[q + 2] - mid[2], u = py * c2 - pz * s2, v = qy * c2 - qz * s2;
    if (u < 0 === v < 0) continue;
    const t = u / (u - v), out = (py + (qy - py) * t) * s2 + (pz + (qz - pz) * t) * c2;
    if (out > far) {
      far = out;
      best = [j, t];
    }
  }
  return best ?? [0, 0];
}, "crossing");
var sides = /* @__PURE__ */ __name((E) => E.sides ??= (() => {
  let v = 0, i = 0, r = 0;
  return E.meta.ears.map(([m, t, n]) => {
    const s2 = { from: v, many: m, tri: i, tris: t, ring: Array.from(E.ring.subarray(r, r + n)) };
    v += m;
    i += t;
    r += n;
    return s2;
  });
})(), "sides");
var web = /* @__PURE__ */ __name((E) => E.web ??= (() => {
  const n = E.at.length / 3, set = Array.from({ length: n }, () => /* @__PURE__ */ new Set());
  for (let t = 0; t < E.I.length; t += 3) {
    const [a, b, c2] = [0, 1, 2].map((k) => E.place[E.I[t + k]]);
    set[a].add(b).add(c2);
    set[b].add(a).add(c2);
    set[c2].add(a).add(b);
  }
  const from = new Uint32Array(n + 1), to = [];
  set.forEach((s2, i) => {
    for (const j of s2) if (j !== i) to.push(j);
    from[i + 1] = to.length;
  });
  return [from, Uint32Array.from(to)];
})(), "web");
var spread = /* @__PURE__ */ __name((E, v, free, times) => {
  const [from, to] = web(E), at = [];
  free.forEach((f, p) => {
    if (f && from[p + 1] > from[p]) at.push(p);
  });
  for (let i = 0; i < times; i++) for (let q = 0; q < at.length; q++) {
    const p = at[i & 1 ? at.length - 1 - q : q], a = from[p], b = from[p + 1];
    for (let c2 = 0; c2 < 3; c2++) {
      let sum = 0;
      for (let j = a; j < b; j++) sum += v[to[j] * 3 + c2];
      v[p * 3 + c2] = sum / (b - a);
    }
  }
  return v;
}, "spread");
var fitted = /* @__PURE__ */ __name((E, H, P) => {
  const frame = /* @__PURE__ */ __name((P2, ring, m) => {
    const n = [0, 0, 0];
    for (let j = 0; j < ring.length; j++) {
      const p = ring[j] * 3, q = ring[(j + 1) % ring.length] * 3, u = m.map((v2, c2) => P2[p + c2] - v2), v = m.map((w, c2) => P2[q + c2] - w);
      for (let c2 = 0; c2 < 3; c2++) n[c2] += (u[(c2 + 1) % 3] * v[(c2 + 2) % 3] - u[(c2 + 2) % 3] * v[(c2 + 1) % 3]) / 2;
    }
    const area = Math.hypot(...n), x = n.map((v) => v / area), up = [-x[1] * x[0], 1 - x[1] * x[1], -x[1] * x[2]], l = Math.hypot(...up), y = up.map((v) => v / l);
    return { area, axes: [x, y, [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]] };
  }, "frame");
  const at = new Float32Array(E.at.length), nor = new Int8Array(E.nor.length);
  let r = 0;
  sides(E).forEach((s2, side) => {
    const ring = Array.from(H.ring.subarray(r, r + H.meta.rings[side]));
    r += ring.length;
    const its = round(E.at, s2.ring), mid = round(P, ring), a = frame(E.at, s2.ring, its), b = frame(P, ring, mid), by = Math.sqrt(b.area / a.area), R = [0, 1, 2].map((i) => [0, 1, 2].map((j) => a.axes.reduce((sum, x, k) => sum + b.axes[k][i] * x[j], 0))), turned = /* @__PURE__ */ __name((v) => R.map((w) => w[0] * v[0] + w[1] * v[1] + w[2] * v[2]), "turned");
    for (let i = s2.from; i < s2.from + s2.many; i++) {
      const o2 = E.place[i] * 3;
      at.set(turned(its.map((v, c2) => E.at[o2 + c2] - v)).map((v, c2) => v * by + mid[c2]), o2);
      nor.set(turned([E.nor[i * 3], E.nor[i * 3 + 1], E.nor[i * 3 + 2]]).map((v) => Math.max(-127, Math.min(127, Math.round(v)))), i * 3);
    }
  });
  return { ...E, at, nor, was: void 0 };
}, "fitted");
var withEars = /* @__PURE__ */ __name((S, H, data, E, own = false) => {
  const m = S.place.length, corner = S.corner ??= (() => {
    const c2 = new Int32Array(S.at.length / 3).fill(-1);
    S.I.forEach((i, t) => {
      if (!(H.gone[(t / 3 | 0) >> 3] >> ((t / 3 | 0) & 7) & 1)) c2[S.place[i]] = i;
    });
    return c2;
  })();
  const key_ = /* @__PURE__ */ __name((a, b) => Math.min(a, b) * 65536 + Math.max(a, b), "key_"), rim = S.rim ??= (() => {
    const near = new Set(H.ring), r2 = /* @__PURE__ */ new Map();
    for (let t = 0; t < S.I.length; t += 3) {
      if (H.gone[t / 3 >> 3] >> (t / 3 & 7) & 1) continue;
      const on = [S.I[t], S.I[t + 1], S.I[t + 2]], p = on.map((i) => S.place[i]);
      for (let k2 = 0; k2 < 3; k2++) if (near.has(p[k2]) && near.has(p[(k2 + 1) % 3])) r2.set(key_(p[k2], p[(k2 + 1) % 3]), on);
    }
    return r2;
  })();
  const P = new Float32Array(S.at.length);
  for (let i = 0; i < m; i++) for (let c2 = 0; c2 < 3; c2++) P[S.place[i] * 3 + c2] = data.pos[i * 3 + c2];
  if (!own) E = fitted(E, H, P);
  const n = E.at.length / 3, at = Float32Array.from(E.at), turn2 = new Float32Array(n * 3), tri = E.tri ??= Uint32Array.from(E.I, (i) => E.place[i]), far = new Float32Array(n), was = E.was ??= normals(E.at, tri, new Float32Array(n * 3));
  E.place.forEach((p, i) => {
    far[p] = E.far[i] / 255;
  });
  const off = new Float32Array(n * 3), free = new Uint8Array(n), hem = { pos: [], nor: [], uv: [], I: [] }, all = m + E.place.length, sewn = [];
  let r = 0;
  sides(E).forEach((s2, side) => {
    const ring = Array.from(H.ring.subarray(r, r + H.meta.rings[side]));
    r += ring.length;
    const mid = round(P, ring), its = round(E.at, s2.ring), out = crossing(P, ring, mid), SKIN = E.meta.skin;
    const to = Array.from({ length: BY * 4 }, (_, i) => {
      const [j, t] = out(i / BY / 4 * TURN), a = ring[j], b = ring[(j + 1) % ring.length];
      return { at: [0, 1, 2].map((c2) => P[a * 3 + c2] * (1 - t) + P[b * 3 + c2] * t), nor: [0, 1, 2].map((c2) => data.nor[corner[a] * 3 + c2] * (1 - t) + data.nor[corner[b] * 3 + c2] * t), uv: [corner[a], corner[b], t] };
    });
    const edge = crossing(E.at, s2.ring, its), draw = to.map((q, i) => {
      const [j, t] = edge(i / BY / 4 * TURN), a = s2.ring[j] * 3, b = s2.ring[(j + 1) % s2.ring.length] * 3;
      return q.at.map((v, c2) => v - E.at[a + c2] * (1 - t) - E.at[b + c2] * t);
    }), near = /* @__PURE__ */ __name((l, a, c2) => {
      const x = a / TURN * l.length, i = x | 0, f = x - i;
      return l[i % l.length][c2] * (1 - f) + l[(i + 1) % l.length][c2] * f;
    }, "near");
    const mine = /* @__PURE__ */ new Set();
    for (let i = s2.from; i < s2.from + s2.many; i++) mine.add(E.place[i]);
    const nors = to.map((q) => q.nor), ats = to.map((q) => q.at), onEdge = new Set(s2.ring);
    for (const p of mine) {
      const o2 = p * 3, a = way(its, E.at[o2 + 1], E.at[o2 + 2]), k2 = soft(far[p]);
      for (let c2 = 0; c2 < 3; c2++) {
        off[o2 + c2] = onEdge.has(p) ? near(ats, a, c2) - E.at[o2 + c2] : near(draw, a, c2) * k2;
        turn2[o2 + c2] = near(nors, a, c2) / 127;
      }
      free[p] = far[p] && !onEdge.has(p) ? 1 : 0;
    }
    const last = { side, to, its, mine, mid, tall: 0 };
    sewn.push(last);
    const its_ = free.map((f, p) => f && mine.has(p) ? 1 : 0), L = to.length;
    spread(E, off, its_, 60);
    for (const p of mine) for (let c2 = 0; c2 < 3; c2++) at[p * 3 + c2] = E.at[p * 3 + c2] + off[p * 3 + c2];
    if (!own) spread(E, at, its_, 40);
    for (const p of mine) {
      const o2 = p * 3;
      if (!free[p]) continue;
      const away = (1 - far[p]) * SKIN, k2 = soft(hold(1 - away / (own ? BEND : 2 * BEND)));
      if (!k2) continue;
      const j = Math.round(way(mid, at[o2 + 1], at[o2 + 2]) / TURN * L) % L, on = ats[j], N = nors[j], up = [0, 1, 2].reduce((sum, c2) => sum + (at[o2 + c2] - on[c2]) * N[c2], 0) / (N[0] ** 2 + N[1] ** 2 + N[2] ** 2);
      for (let c2 = 0; c2 < 3; c2++) at[o2 + c2] -= up * N[c2] * k2;
    }
    const first = /* @__PURE__ */ new Map();
    for (let i = s2.from; i < s2.from + s2.many; i++) {
      const p = E.place[i];
      if (onEdge.has(p) && !first.has(p)) first.set(p, i);
    }
    const start = all + hem.pos.length / 3;
    s2.ring.forEach((p) => {
      const o2 = p * 3, i = first.get(p), y = at[o2 + 1] - mid[1], z = at[o2 + 2] - mid[2], l = Math.hypot(y, z) || 1, N = [0, 1, 2].map((c2) => turn2[o2 + c2]), d = [0, y / l, z / l], on = d[1] * N[1] + d[2] * N[2];
      for (const h of [0, 1]) {
        hem.pos.push(...[0, 1, 2].map((c2) => at[o2 + c2] + h * ((d[c2] - on * N[c2]) * WIDE - N[c2] * UNDER)));
        hem.nor.push(...N.map((v) => Math.round(v * 127)));
        hem.uv.push(i);
      }
    });
    for (let j = 0; j < s2.ring.length; j++) {
      const a = start + j * 2, b = start + (j + 1) % s2.ring.length * 2;
      hem.I.push(a, a + 1, b, b, a + 1, b + 1, a, b, a + 1, b, b + 1, a + 1);
    }
    const N_ = s2.ring.length, M_ = ring.length, turns = /* @__PURE__ */ __name((from, to2) => (to2 - from + TURN * 1.5) % TURN - TURN / 2, "turns"), wayOf = /* @__PURE__ */ __name((Q) => (p) => way(mid, Q[p * 3 + 1], Q[p * 3 + 2]), "wayOf"), mineAt = s2.ring.map(wayOf(at)), itsAt = ring.map(wayOf(P)), go = Math.sign(mineAt.reduce((sum, w, j) => sum + turns(w, mineAt[(j + 1) % N_]), 0)), nearest = /* @__PURE__ */ __name((w, l) => l.reduce((best, v, j) => Math.abs(turns(w, v)) < Math.abs(turns(w, l[best])) ? j : best, 0), "nearest");
    const put = /* @__PURE__ */ __name((Q, p, n3, on) => {
      const v = [0, 1, 2].map((c2) => Q[p * 3 + c2]), [A, B, C] = on.map((i) => [0, 1, 2].map((c2) => P[S.place[i] * 3 + c2])), sub = /* @__PURE__ */ __name((a, b) => a.map((x, c2) => x - b[c2]), "sub"), dot = /* @__PURE__ */ __name((a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], "dot"), e = sub(B, A), f = sub(C, A), g = sub(v, A), ee = dot(e, e), ef = dot(e, f), ff = dot(f, f), d = ee * ff - ef * ef || 1, t = (ff * dot(g, e) - ef * dot(g, f)) / d, u = (ee * dot(g, f) - ef * dot(g, e)) / d;
      hem.pos.push(...v);
      hem.nor.push(...n3);
      hem.uv.push([0, 1].map((c2) => data.uv[on[0] * 2 + c2] * (1 - t - u) + data.uv[on[1] * 2 + c2] * t + data.uv[on[2] * 2 + c2] * u));
    }, "put");
    for (let i = 0, j = nearest(mineAt[0], itsAt), i_ = 0, j_ = 0; i_ < N_ || j_ < M_; ) {
      const p = (i + 1) % N_, q = (j + 1) % M_, one = i_ < N_ && (j_ >= M_ || go * turns(mineAt[p], itsAt[q]) >= 0), on = rim.get(key_(ring[j], ring[q])), here = all + hem.pos.length / 3, turned = /* @__PURE__ */ __name((k2) => [0, 1, 2].map((c2) => Math.round(turn2[s2.ring[k2] * 3 + c2] * 127)), "turned"), its2 = /* @__PURE__ */ __name((k2) => [0, 1, 2].map((c2) => data.nor[corner[ring[k2]] * 3 + c2]), "its");
      put(at, s2.ring[i], turned(i), on);
      put(P, ring[j], its2(j), on);
      if (one) put(at, s2.ring[p], turned(p), on);
      else put(P, ring[q], its2(q), on);
      hem.I.push(here, here + 1, here + 2, here, here + 2, here + 1);
      if (one) {
        i = p;
        i_++;
      } else {
        j = q;
        j_++;
      }
    }
  });
  const now = normals(at, tri, new Float32Array(n * 3)), k = E.place.length, more = hem.pos.length / 3, pos = new Float32Array((all + more) * 3), nor = new Int8Array((all + more) * 3), uv = new Uint16Array((all + more) * 2), dark = new Uint8Array(all + more), { tile: W, size, room } = H.meta;
  pos.set(data.pos);
  nor.set(data.nor);
  uv.set(data.uv);
  if (data.dark) dark.set(data.dark);
  const spot = E.spot = new Float32Array(k * 2);
  sides(E).forEach((s2, side) => {
    for (let i = s2.from; i < s2.from + s2.many; i++) {
      const o2 = E.place[i] * 3, w = soft(E.far[i] / 255) ** 2, N = [0, 1, 2].map((c2) => (E.nor[i * 3 + c2] / 127 + now[o2 + c2] - was[o2 + c2]) * (1 - w) + turn2[o2 + c2] * w), l = Math.hypot(...N) || 1, x = E.uv[i * 2] / 65535 * W, y = E.uv[i * 2 + 1] / 65535 * W * 2, low = y >= W ? 1 : 0, [X, Y] = room[side * 2 + low];
      for (let c2 = 0; c2 < 3; c2++) {
        pos[(m + i) * 3 + c2] = at[o2 + c2];
        nor[(m + i) * 3 + c2] = Math.round(N[c2] / l * 127);
      }
      uv[(m + i) * 2] = Math.round((x + X) / size * 65535);
      uv[(m + i) * 2 + 1] = Math.round((y - low * W + Y) / size * 65535);
      dark[m + i] = E.dark[i];
      spot[i * 2] = x + side * W;
      spot[i * 2 + 1] = y;
    }
  });
  pos.set(hem.pos, all * 3);
  nor.set(hem.nor, all * 3);
  hem.uv.forEach((i, j) => {
    if (Array.isArray(i)) {
      uv[(all + j) * 2] = Math.round(i[0]);
      uv[(all + j) * 2 + 1] = Math.round(i[1]);
      return;
    }
    uv[(all + j) * 2] = uv[(m + i) * 2];
    uv[(all + j) * 2 + 1] = uv[(m + i) * 2 + 1];
  });
  for (const e of sewn) for (const p of e.mine) if (!far[p]) e.tall = Math.max(e.tall, Math.hypot(...e.mid.map((v, c2) => at[p * 3 + c2] - v)));
  const kept = [];
  for (let t = 0; t < S.I.length; t += 3) if (!(H.gone[t / 3 >> 3] >> (t / 3 & 7) & 1)) kept.push(S.I[t], S.I[t + 1], S.I[t + 2]);
  const I = new Uint32Array(kept.length + E.I.length + hem.I.length);
  I.set(kept);
  for (let t = 0; t < E.I.length; t++) I[kept.length + t] = E.I[t] + m;
  I.set(hem.I, kept.length + E.I.length);
  return { data: { ...data, pos, nor, uv, dark, I, skull: { I: S.I, many: m, far: E.far } }, ears: { E, sewn, uv: S.uv, H, at } };
}, "withEars");
var bright2 = /* @__PURE__ */ __name((r, g, b) => 0.3 * r + 0.59 * g + 0.11 * b, "bright");
var LIN2 = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2);
var back = /* @__PURE__ */ __name((l) => Math.round(255 * hold(l) ** (1 / 2.2)), "back");
var GRID = 192;
var ROUND = 7;
var bareSides = /* @__PURE__ */ __name((B) => B.seen ??= sides(B).map((s2) => {
  const tri = B.I.subarray(s2.tri * 3, (s2.tri + s2.tris) * 3), y = /* @__PURE__ */ __name((i) => B.at[B.place[i] * 3 + 1], "y"), z = /* @__PURE__ */ __name((i) => B.at[B.place[i] * 3 + 2], "z"), out = /* @__PURE__ */ __name((i) => Math.abs(B.at[B.place[i] * 3]), "out");
  let lo = [Infinity, Infinity], hi = [-Infinity, -Infinity];
  for (const i of tri) {
    lo = [Math.min(lo[0], y(i)), Math.min(lo[1], z(i))];
    hi = [Math.max(hi[0], y(i)), Math.max(hi[1], z(i))];
  }
  const step = Math.max(hi[0] - lo[0], hi[1] - lo[1]) / (GRID - 1), on = new Int32Array(GRID * GRID).fill(-1), top = new Float32Array(GRID * GRID).fill(-1);
  for (let t = 0; t < tri.length; t += 3) {
    const [a, b, c2] = [tri[t], tri[t + 1], tri[t + 2]], Y = [a, b, c2].map((i) => (y(i) - lo[0]) / step), Z = [a, b, c2].map((i) => (z(i) - lo[1]) / step), D = (Y[1] - Y[0]) * (Z[2] - Z[0]) - (Y[2] - Y[0]) * (Z[1] - Z[0]);
    if (Math.abs(D) < 1e-9) continue;
    const x = (out(a) + out(b) + out(c2)) / 3;
    for (let i = Math.ceil(Math.min(...Y)); i <= Math.max(...Y); i++) for (let j = Math.ceil(Math.min(...Z)); j <= Math.max(...Z); j++) {
      const u = ((i - Y[0]) * (Z[2] - Z[0]) - (Y[2] - Y[0]) * (j - Z[0])) / D, v = ((Y[1] - Y[0]) * (j - Z[0]) - (i - Y[0]) * (Z[1] - Z[0])) / D;
      if (u < 0 || v < 0 || u + v > 1 || x <= top[i * GRID + j]) continue;
      top[i * GRID + j] = x;
      on[i * GRID + j] = t;
    }
  }
  const queue = [];
  on.forEach((t, q) => {
    if (t >= 0) queue.push(q);
  });
  for (let h = 0; h < queue.length; h++) {
    const q = queue[h], i = q / GRID | 0, j = q % GRID;
    for (const [a, b] of [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]]) if (a >= 0 && b >= 0 && a < GRID && b < GRID && on[a * GRID + b] < 0) {
      on[a * GRID + b] = on[q];
      queue.push(a * GRID + b);
    }
  }
  return { tri, lo, size: [hi[0] - lo[0], hi[1] - lo[1]], step, on };
}), "bareSides");
var bareAt = /* @__PURE__ */ __name((B, { tri, lo, step, on }) => {
  const known = /* @__PURE__ */ new Map(), of = /* @__PURE__ */ __name((t) => {
    let k = known.get(t);
    if (!k) {
      const [a, b, c2] = [0, 1, 2].map((n) => tri[t + n]), at = /* @__PURE__ */ __name((i) => [B.at[B.place[i] * 3 + 1], B.at[B.place[i] * 3 + 2], B.uv[i * 2] / 65535, B.uv[i * 2 + 1] / 65535], "at"), A = at(a), e = at(b).map((v, n) => v - A[n]), f = at(c2).map((v, n) => v - A[n]);
      known.set(t, k = { A, e, f, d: e[0] * f[1] - e[1] * f[0] || 1e-9, lies: liesAs(e, f) });
    }
    return k;
  }, "of"), cell = /* @__PURE__ */ __name((v, l) => Math.min(GRID - 1, Math.max(0, Math.round((v - l) / step))), "cell");
  return (y, z) => {
    const { A, e, f, d, lies } = of(on[cell(y, lo[0]) * GRID + cell(z, lo[1])]), u = ((y - A[0]) * f[1] - (z - A[1]) * f[0]) / d, v = (e[0] * (z - A[1]) - e[1] * (y - A[0])) / d;
    return [A[2] + e[2] * u + f[2] * v, A[3] + e[3] * u + f[3] * v, lies];
  };
}, "bareAt");
var scalesOf = /* @__PURE__ */ __name((B, { width: w, height: h, data: d }) => B.scales ??= (() => {
  const L = new Float32Array(w * h), sum = new Float64Array((w + 1) * (h + 1)), out = new Float32Array(w * h), R = ROUND;
  for (let i = 0; i < w * h; i++) L[i] = Math.log(0.3 * LIN2[d[i * 4]] + 0.59 * LIN2[d[i * 4 + 1]] + 0.11 * LIN2[d[i * 4 + 2]] + 4e-3);
  for (let y = 0; y < h; y++) {
    let row = 0;
    for (let x = 0; x < w; x++) {
      row += L[y * w + x];
      sum[(y + 1) * (w + 1) + x + 1] = sum[y * (w + 1) + x + 1] + row;
    }
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1);
    out[y * w + x] = L[y * w + x] - (sum[y1 * (w + 1) + x1] - sum[y0 * (w + 1) + x1] - sum[y1 * (w + 1) + x0] + sum[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
  }
  return out;
})(), "scalesOf");
var folded = /* @__PURE__ */ __name((v, lo, wide) => {
  const a = lo + wide * 0.3, l = wide * 0.4, t = Math.abs((v - a) / l % 2);
  return a + l * (t > 1 ? 2 - t : t);
}, "folded");
var faces = /* @__PURE__ */ __name((a, b, c2) => {
  const e = b.map((v, n2) => v - a[n2]), f = c2.map((v, n2) => v - a[n2]), n = [e[1] * f[2] - e[2] * f[1], e[0] * f[1] - e[1] * f[0], e[2] * f[0] - e[0] * f[2]].map((v) => v ** 4), all = n[0] + n[1] + n[2] || 1;
  return [n[0] / all, n[1] / all, n[2] / all];
}, "faces");
var liesAs = /* @__PURE__ */ __name((e, f) => {
  const d = e[2] * f[3] - f[2] * e[3] || 1e-12, one = /* @__PURE__ */ __name((a, b) => {
    const l = Math.hypot(a, b) || 1;
    return [a / l, b / l];
  }, "one");
  return [...one((e[0] * f[3] - f[0] * e[3]) / d, (e[1] * f[3] - f[1] * e[3]) / d), ...one((f[0] * e[2] - e[0] * f[2]) / d, (f[1] * e[2] - e[1] * f[2]) / d)];
}, "liesAs");
var earsOn = /* @__PURE__ */ __name(({ E, sewn, uv, H, at: lies }, base, { colour, slopes }, by, { bare = null, asIs = false } = {}) => {
  const size = base.colour.width, { tile: W, room } = H.meta, wide = colour.width, high = colour.height, C = base.colour.data, its = colour.data, gain = new Float32Array(wide * high * 3), plain = new Float32Array(wide * high * 4), at = /* @__PURE__ */ __name((d, w, x, y) => {
    const o2 = (Math.min(w - 1, Math.max(0, Math.round(y))) * w + Math.min(w - 1, Math.max(0, Math.round(x)))) * 4;
    return [d[o2], d[o2 + 1], d[o2 + 2]];
  }, "at"), more = new Float32Array(E.at.length), skin = new Float32Array(E.at.length), far = new Float32Array(E.at.length / 3);
  E.place.forEach((p, i) => {
    far[p] = soft(hold(E.far[i] / 255 / GOES));
  });
  for (const { side, to, its: mid, mine } of sewn) {
    const s2 = sides(E)[side], sum = new Float32Array(to.length * 3), many = new Float32Array(to.length), first = /* @__PURE__ */ new Map();
    for (let i = s2.from; i < s2.from + s2.many; i++) if (!first.has(E.place[i])) first.set(E.place[i], i);
    const there = to.map(({ uv: [a, b, t] }) => {
      const p = [a, b].map((i) => at(C, size, uv[i * 2] / 65535 * size - 0.5, uv[i * 2 + 1] / 65535 * size - 0.5).map((v) => LIN2[v]));
      return p[0].map((v, c2) => v * (1 - t) + p[1][c2] * t);
    });
    for (const p of s2.ring) {
      const i = first.get(p), here = at(its, wide, E.spot[i * 2] - 0.5, E.spot[i * 2 + 1] - 0.5), j = Math.floor(way(mid, E.at[p * 3 + 1], E.at[p * 3 + 2]) / TURN * to.length) % to.length;
      for (let c2 = 0; c2 < 3; c2++) sum[j * 3 + c2] += Math.log((there[j][c2] + 4e-3) / (by[c2][here[c2]] + 4e-3));
      many[j]++;
    }
    const L = to.length, even = Array.from({ length: L }, (_, j) => {
      let n = 0;
      const v = [0, 0, 0];
      for (let e = -14; e <= 14; e++) {
        const q = (j + e + L) % L, w = many[q] * Math.exp(-((e / 6) ** 2));
        n += w;
        for (let c2 = 0; c2 < 3; c2++) if (many[q]) v[c2] += sum[q * 3 + c2] / many[q] * w;
      }
      return n ? v.map((x) => x / n) : v;
    }), all = [0, 1, 2].map((c2) => there.reduce((sum2, v) => sum2 + v[c2], 0) / L);
    const mean = [0, 1, 2].map((c2) => even.reduce((sum2, v) => sum2 + v[c2], 0) / L), edge = new Set(s2.ring), free = new Uint8Array(E.at.length / 3);
    for (const p of mine) {
      const a = way(mid, E.at[p * 3 + 1], E.at[p * 3 + 2]) / TURN * L, i = a | 0, f = a - i, on = edge.has(p);
      free[p] = on ? 0 : 1;
      for (let c2 = 0; c2 < 3; c2++) skin[p * 3 + c2] = on ? there[i % L][c2] * (1 - f) + there[(i + 1) % L][c2] * f : all[c2];
      for (let c2 = 0; c2 < 3; c2++) more[p * 3 + c2] = on ? even[i % L][c2] * (1 - f) + even[(i + 1) % L][c2] * f : mean[c2];
    }
    spread(E, more, free, 60);
    spread(E, skin, free, 60);
  }
  const tilt = bare ? new Float32Array(wide * high * 2) : null, seen = bare ? bareSides(bare.E).map((s2) => ({ ...s2, at: bareAt(bare.E, s2) })) : [], rough_ = bare && scalesOf(bare.E, bare.colour), toneLight = bright2(...E.meta.tone), scaleAt = /* @__PURE__ */ __name((side, u, v) => {
    const w = bare.colour.width, T2 = w / 2;
    return rough_[Math.min(bare.colour.height - 1, Math.max(0, Math.floor(v * bare.colour.height))) * w + side * T2 + Math.min(T2 - 1, Math.max(0, Math.floor(u * T2)))];
  }, "scaleAt"), lit = /* @__PURE__ */ __name((side, u, v, n) => {
    const w = bare.colour.width, T2 = w / 2, X = Math.min(T2 - 1.001, Math.max(0, u * T2 - 0.5)) + side * T2, Y = Math.min(bare.colour.height - 1.001, Math.max(0, v * bare.colour.height - 0.5)), i = X | 0, j = Y | 0, f = X - i, g = Y - j, d = n.data, o2 = (j * w + i) * 4;
    return [0, 1, 2].map((c2) => (d[o2 + c2] * (1 - f) + d[o2 + 4 + c2] * f) * (1 - g) + (d[o2 + w * 4 + c2] * (1 - f) + d[o2 + w * 4 + 4 + c2] * f) * g);
  }, "lit");
  for (let t = 0; t < E.I.length; t += 3) {
    const [a, b, c2] = [E.I[t], E.I[t + 1], E.I[t + 2]], [ax, ay, bx, by_, cx, cy] = [a, b, c2].flatMap((i) => [E.spot[i * 2] - 0.5, E.spot[i * 2 + 1] - 0.5]), D = (by_ - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(D) < 1e-6) continue;
    const g = [a, b, c2].map((i) => E.place[i] * 3), corner = /* @__PURE__ */ __name((i, k) => [lies[g[k] + 1], lies[g[k] + 2], E.spot[i * 2], E.spot[i * 2 + 1]], "corner"), side = E.spot[a * 2] >= W ? 1 : 0, facing = bare ? faces(...g.map((o2) => [lies[o2], lies[o2 + 1], lies[o2 + 2]])) : null, mine = bare ? ((A, B, C2) => liesAs(B.map((v, n) => v - A[n]), C2.map((v, n) => v - A[n])))(corner(a, 0), corner(b, 1), corner(c2, 2)) : null;
    for (let y = Math.max(0, Math.floor(Math.min(ay, by_, cy)) - 1); y <= Math.min(high - 1, Math.max(ay, by_, cy) + 2); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx, cx)) - 1); x <= Math.min(wide - 1, Math.max(ax, bx, cx) + 2); x++) {
      let u = ((by_ - cy) * (x - cx) + (cx - bx) * (y - cy)) / D, v = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / D;
      const w = 1 - u - v, o2 = (y * wide + x) * 3, inside = u >= 0 && v >= 0 && w >= 0;
      if (!inside && gain[o2] + gain[o2 + 1] + gain[o2 + 2]) continue;
      u = hold(u);
      v = hold(v);
      const q = hold(1 - u - v), l = u + v + q;
      for (let k = 0; k < 3; k++) {
        gain[o2 + k] = (more[g[0] + k] * u + more[g[1] + k] * v + more[g[2] + k] * q) / l;
        plain[(y * wide + x) * 4 + k] = (skin[g[0] + k] * u + skin[g[1] + k] * v + skin[g[2] + k] * q) / l;
      }
      plain[(y * wide + x) * 4 + 3] = (far[g[0] / 3] * u + far[g[1] / 3] * v + far[g[2] / 3] * q) / l;
      if (mine) {
        const p = y * wide + x, k = p * 4, to = /* @__PURE__ */ __name((c3) => (lies[g[0] + c3] * u + lies[g[1] + c3] * v + lies[g[2] + c3] * q) / l, "to"), X = to(0), Y = to(1), Z = to(2), S = seen[side], { mid, tall } = sewn.find((e) => e.side === side), w2 = plain[k + 3], turned = /* @__PURE__ */ __name((n, way3) => {
          const nx = n[0] - 127.5, ny = n[1] - 127.5, up2 = nx * way3[0] + ny * way3[2], on = nx * way3[1] + ny * way3[3];
          return [up2 * mine[0] + on * mine[1], up2 * mine[2] + on * mine[3]];
        }, "turned");
        const [bu, bv, way2] = S.at(Y, Z), under = lit(side, bu, bv, bare.colour), lean = turned(lit(side, bu, bv, bare.slopes), way2);
        const up = soft(hold(Math.hypot(X - mid[0], Y - mid[1], Z - mid[2]) / tall)), rough = 1 - 0.85 * up, dyed = 1 - 0.5 * up, seen_ = [[Y, Z], [Y, X], [X, Z]].map(([a2, b2]) => S.at(folded(a2, S.lo[0], S.size[0]), folded(b2, S.lo[1], S.size[1]))), d = seen_.reduce((sum, [a2, b2], n) => sum + facing[n] * scaleAt(side, a2, b2), 0), [su, sv, sway] = seen_[0], lift = turned(lit(side, su, sv, bare.slopes), sway).map((v2) => v2 * facing[0]), light = bright2(LIN2[its[k]], LIN2[its[k + 1]], LIN2[its[k + 2]]) / toneLight, W_ = dyed * (1 - w2) + w2;
        for (let c3 = 0; c3 < 3; c3++) plain[k + c3] = (plain[k + c3] * light * Math.exp(d * rough) * dyed * (1 - w2) + (under[c3] / 255) ** 2.2 * w2) / W_;
        plain[k + 3] = W_;
        for (let c3 = 0; c3 < 2; c3++) tilt[p * 2 + c3] = (slopes.data[k + c3] - 127.5) * (1 - w2) + lean[c3] * w2 + lift[c3] * rough * (1 - w2);
      }
    }
  }
  for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) {
    const side = x >= W ? 1 : 0, low = y >= W ? 1 : 0, [X, Y] = room[side * 2 + low], o2 = (y * wide + x) * 4, q = ((y - low * W + Y) * size + x - side * W + X) * 4;
    const w = asIs ? 0 : plain[o2 + 3];
    for (let c2 = 0; c2 < 3; c2++) {
      C[q + c2] = back(by[c2][its[o2 + c2]] * Math.exp(gain[(y * wide + x) * 3 + c2]) * (1 - w) + plain[o2 + c2] * w);
      base.slopes.data[q + c2] = tilt && c2 < 2 ? Math.max(0, Math.min(255, Math.round(127.5 + tilt[(o2 >> 1) + c2]))) : slopes.data[o2 + c2];
    }
  }
}, "earsOn");

// src/SceneMaker/js/people/horns.js
var withHorns = /* @__PURE__ */ __name((S, data, B, K) => {
  const first = S.first ??= (() => {
    const f = new Int32Array(S.at.length / 3).fill(-1);
    S.place.forEach((p, i) => {
      if (f[p] < 0) f[p] = i;
    });
    return f;
  })();
  const n = data.pos.length / 3, k = K.on.length, pos = new Float32Array((n + k) * 3), nor = new Int8Array((n + k) * 3), uv = new Uint16Array((n + k) * 2), dark = new Uint8Array(n + k), I = new Uint32Array(data.I.length + K.I.length);
  pos.set(data.pos);
  nor.set(data.nor);
  nor.set(K.nor, n * 3);
  uv.set(data.uv);
  uv.set(K.uv, n * 2);
  if (data.dark) dark.set(data.dark);
  I.set(data.I);
  for (let i = 0; i < k; i++) for (let c2 = 0; c2 < 3; c2++) pos[(n + i) * 3 + c2] = K.at[i * 3 + c2] + data.pos[first[K.on[i]] * 3 + c2] - B.places[K.on[i] * 3 + c2];
  for (let t = 0; t < K.I.length; t++) I[data.I.length + t] = K.I[t] + n;
  return { ...data, pos, nor, uv, dark, I, skull: data.skull ?? { I: S.I, many: S.place.length, far: new Uint8Array(0) } };
}, "withHorns");
var hornsOn = /* @__PURE__ */ __name(({ meta: { row } }, base, { colour, slopes }) => {
  for (const [to, of] of [[base.colour, colour], [base.slopes, slopes]]) to.data.set(of.data, row * to.width * 4);
  if (base.scaly) for (let o2 = row * base.slopes.width * 4 + 3; o2 < base.slopes.data.length; o2 += 4) base.slopes.data[o2] = 115;
}, "hornsOn");

// src/SceneMaker/js/people/mixed.js
var LIN3 = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2);
var FINE = 4095;
var BACK = Uint8Array.from({ length: FINE + 1 }, (_, i) => Math.round(255 * (i / FINE) ** (1 / 2.2)));
var mixShape = /* @__PURE__ */ __name((S, B, from) => {
  const n = S.at.length / 3, tri = S.tri ??= Uint32Array.from(S.I, (i) => S.place[i]), parts = Object.keys(from).map((k) => ({ k, i: FEATURES.indexOf(k), H: from[k] })), w = /* @__PURE__ */ __name((v, i) => S.part[v * FEATURES.length + i], "w");
  const rest = new Float32Array(n * 3);
  for (const { k, H } of parts) for (let o2 = 0; o2 < rest.length; o2++) rest[o2] += H[k][o2] - B[k][o2];
  const at = /* @__PURE__ */ __name((H) => H.places ??= S.at.map((v, o2) => v + H.off[o2]), "at"), turned = /* @__PURE__ */ __name((H) => H.turned ??= normals(at(H), tri, new Float32Array(n * 3)), "turned"), P = Float32Array.from(at(B));
  for (let v = 0; v < n; v++) for (const { i, H } of parts) {
    const g = w(v, i);
    if (g) for (let c2 = 0; c2 < 3; c2++) P[v * 3 + c2] += g * (H.off[v * 3 + c2] - B.off[v * 3 + c2]);
  }
  for (let o2 = 0; o2 < P.length; o2++) P[o2] += rest[o2];
  const N = normals(P, tri, new Float32Array(n * 3)), nb = turned(B), all = parts.map(({ H }) => turned(H));
  for (let v = 0; v < n; v++) {
    let own = 1;
    for (const { i } of parts) own -= w(v, i);
    let l = 0;
    for (let c2 = 0; c2 < 3; c2++) {
      const o2 = v * 3 + c2;
      let d = own * (B.nor[o2] / 127 - nb[o2]);
      parts.forEach(({ i, H }, j) => {
        d += w(v, i) * (H.nor[o2] / 127 - all[j][o2]);
      });
      N[o2] += d;
      l += N[o2] ** 2;
    }
    l = Math.sqrt(l) || 1;
    for (let c2 = 0; c2 < 3; c2++) N[v * 3 + c2] /= l;
  }
  const m = S.place.length, pos = new Float32Array(m * 3), nor = new Int8Array(m * 3);
  for (let i = 0; i < m; i++) for (let c2 = 0; c2 < 3; c2++) {
    pos[i * 3 + c2] = P[S.place[i] * 3 + c2];
    nor[i * 3 + c2] = Math.round(N[S.place[i] * 3 + c2] * 127);
  }
  const near = /* @__PURE__ */ __name((name, mark) => {
    const v = S.meta.marks[name];
    return [0, 1, 2].map((c2) => {
      const o2 = v * 3 + c2;
      let own = 1, s2 = P[o2];
      for (const { i, H } of parts) {
        own -= w(v, i);
        s2 += w(v, i) * (mark(H.meta)[c2] - at(H)[o2]);
      }
      return +(s2 + own * (mark(B.meta)[c2] - at(B)[o2])).toFixed(3);
    });
  }, "near"), marks = Object.fromEntries(Object.keys(B.meta.at).map((k) => [k, near(k, (x) => x.at[k])])), eyes = from.eyes ?? B, nose = from.nose ?? B;
  const meta = { ...B.meta, at: marks, corner: near("corner", (x) => [...x.corner, x.at.lips[2]]).slice(0, 2), slopes: S.meta.slopes, sides: nose.meta.sides };
  for (const k of ["iris", "eyes", "lashes"]) {
    delete meta[k];
    if (eyes.meta[k] !== void 0) meta[k] = eyes.meta[k];
  }
  if (meta.sides === void 0) delete meta.sides;
  let shut = B.shut;
  if (from.eyes) {
    const by = toned(B, eyes);
    shut = Uint8Array.from(eyes.shut, (v, o2) => o2 % 4 === 3 ? v : BACK[Math.min(FINE, Math.round(by[o2 % 4][v] * FINE))]);
  }
  const lips = from.mouth ?? B, bent = /* @__PURE__ */ __name((m2) => m2.corner[1] - m2.at.lips[1], "bent");
  if (B.rims && eyes.rims && lips.rims) meta.mouth = [lips.meta.corner[0] / meta.corner[0], bent(meta) - bent(lips.meta), meta.corner[0]];
  return { meta, pos, nor, uv: S.uv, I: S.I, dark: nose.meta.nostrils === false ? new Uint8Array(S.dark.length) : S.dark, shut, ring: B.ring, ...eyes.lie && { lie: eyes.lie }, ...meta.mouth && { rims: Uint8Array.from([...eyes.rims.subarray(0, 384), ...lips.rims.subarray(384)]), lit: lips.lit.map((v) => lipLight(B, lips, v)) }, ...eyes.sight && { sight: eyes.sight, irises: eyes.irises } };
}, "mixShape");
var bright3 = /* @__PURE__ */ __name((r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b, "bright");
var lighterBy = /* @__PURE__ */ __name((B, H) => Math.max(0, B.meta.tone.reduce((sum, v, c2) => sum + Math.log2(v / H.meta.tone[c2]), 0) / 3), "lighterBy");
var PALE2 = 0.3;
var toned = /* @__PURE__ */ __name((B, H, part = "") => {
  const g = 1 / (1 + 0.35 * lighterBy(B, H)), b = B.meta, h = H.meta, over = part === "nose" && b.nose && h.nose ? Math.log(bright3(...h.nose) / bright3(...h.tone)) : 0, up = over > 0.05 ? Math.min(g, Math.max(0, Math.log(bright3(...b.nose) / bright3(...b.tone)) / over)) : part === "mouth" && b.nose && h.nose ? g * (1 - 0.7 * Math.min(1, lighterBy(B, H) / 0.8)) : g, most = h.scales && part && part !== "eyes" ? Math.min(up, PALE2) : up;
  return b.tone.map((v, c2) => LIN3.map((l) => {
    const q = l / h.tone[c2];
    return v * q ** (q > 1 ? most : g);
  }));
}, "toned");
var WARM = { him: [0.92, 0.62, 0.55] };
var lipsOn = /* @__PURE__ */ __name((B, H) => {
  const much = Math.min(1, lighterBy(B, H) / 0.8);
  return much > 0.05 ? { much, from: bright3(...H.meta.tone), by: B.meta.tone.map((v, c2) => v / H.meta.tone[c2] * (WARM[B.meta.who] ?? [1.12, 0.94, 0.8])[c2]) } : null;
}, "lipsOn");
var lipLight = /* @__PURE__ */ __name((B, H, v) => {
  const on = lipsOn(B, H), g = 1 / (1 + 0.35 * lighterBy(B, H)), L = on && Math.max(0.02, v / on.from), much = on?.much ?? 0;
  return [0.3, 0.59, 0.11].reduce((sum, w, c2) => sum + w * (B.meta.tone[c2] * (v / H.meta.tone[c2]) ** g * (1 - much) + (on ? v * on.by[c2] * (0.4 + 0.13 * Math.min(2, L)) / L * much : 0)), 0);
}, "lipLight");
var FAR_OFF = 9;
var RING = [[-1, 0], [1, 0], [0, -1], [0, 1], [-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]].map(([x, y]) => [Math.round(x * FAR_OFF), Math.round(y * FAR_OFF)]);
var roundIt = /* @__PURE__ */ __name((C, size, x, y, out) => {
  out[0] = out[1] = out[2] = 0;
  for (const [a, b] of RING) {
    const o2 = (Math.min(size - 1, Math.max(0, y + b)) * size + Math.min(size - 1, Math.max(0, x + a))) * 4;
    for (let c2 = 0; c2 < 3; c2++) out[c2] += C[o2 + c2] / RING.length;
  }
  return out;
}, "roundIt");
var standing = /* @__PURE__ */ __name((g, up) => {
  const v = Math.min(1, Math.max(0, 0.5 + 1.6 * (2 * Math.sqrt(g) - 1.1 + 0.7 * Math.max(-1, Math.min(1, up / 0.5)))));
  return v * v * (3 - 2 * v);
}, "standing");
function* mixPictures(size, base, mask, from) {
  const half = size / 2, wide = size, SPOT = [[0, 0], [0, 1], [0, 2], [half, 0]], few = from.map((f) => ({ ...f, dx: SPOT[f.part][0], ch: SPOT[f.part][1], far: 0, lit: 0 })), many = few.length, off = Int32Array.from(few, (f) => f.dx * 4 + f.ch), g = new Float32Array(many), C = base.colour, S = base.slopes, eyes = few[0].part ? 0 : 1, most = half - 1.001, last = half - 1;
  const four = from.some((f) => f.four), scaly = from.some((f) => !f.scales !== !base.scales), even = [0, 0, 0], low = [0, 0, 0], lean = [0, 0, 0], flat = [0, 0, 0], at0 = scaly && base.scales ? C.slice() : C, at1 = S, PLAIN = [LIN3, LIN3, LIN3];
  const first = new Int32Array(half).fill(half), end = new Int32Array(half).fill(-1);
  for (let y = 0; y < half; y++) {
    const o2 = y * wide * 4, any = /* @__PURE__ */ __name((x) => {
      for (let i = 0; i < many; i++) if (mask[o2 + x * 4 + off[i]]) return true;
      return false;
    }, "any");
    let a = 0;
    while (a < half && !any(a)) a++;
    if (a === half) continue;
    let b = last;
    while (!any(b)) b--;
    first[y] = a;
    end[y] = b;
  }
  for (let y = 0; y < size; y++) {
    if (y % 128 === 127) yield;
    const v = Math.max(0, Math.min(most, (y - 0.5) / 2)), y0 = v | 0, fy = v - y0, gy = 1 - fy, row0 = y0 * wide, y1 = Math.min(last, y0 + 1), stop = Math.min(size - 1, Math.max(end[y0], end[y1]) * 2 + 3);
    for (let x = Math.max(0, Math.min(first[y0], first[y1]) * 2 - 3); x <= stop; x++) {
      const u = Math.max(0, Math.min(most, (x - 0.5) / 2)), x0 = u | 0, fx = u - x0, gx = 1 - fx, o0 = (row0 + x0) * 4, o1 = o0 + wide * 4;
      let sum = 0;
      for (let i = 0; i < many; i++) {
        const a = o0 + off[i], b = o1 + off[i], m = mask[a] | mask[a + 4] | mask[b] | mask[b + 4];
        sum += g[i] = m ? ((mask[a] * gx + mask[a + 4] * fx) * gy + (mask[b] * gx + mask[b + 4] * fx) * fy) / 255 : 0;
      }
      if (sum < 2e-3) continue;
      if (sum > 1) {
        for (let i = 0; i < many; i++) g[i] /= sum;
        sum = 1;
      }
      const o2 = (y * size + x) * 4, own = 1 - sum, at = /* @__PURE__ */ __name((ch) => {
        const a = o0 + half * 4 + ch, b = o1 + half * 4 + ch;
        return ((mask[a] * gx + mask[a + 4] * fx) * gy + (mask[b] * gx + mask[b + 4] * fx) * fy) / 255;
      }, "at"), ball = eyes ? at(1) : 0;
      for (let i = 0; i < many; i++) {
        const f = few[i];
        if (f.lips) {
          f.far = f.lips.much * at(2);
          if (f.far) {
            const L = Math.max(0.02, bright3(LIN3[f.colour[o2]], LIN3[f.colour[o2 + 1]], LIN3[f.colour[o2 + 2]]) / f.lips.from);
            f.lit = (0.4 + 0.13 * Math.min(2, L)) / L;
          }
        }
      }
      if (scaly) {
        let G = base.scales ? own : 0;
        for (let i = 0; i < many; i++) if (few[i].scales) G += g[i];
        if (G > 4e-3 && G < 0.996) {
          const its = /* @__PURE__ */ __name((F, by, share, lip) => {
            roundIt(F.colour, size, x, y, even);
            const here = bright3(LIN3[F.colour[o2]], LIN3[F.colour[o2 + 1]], LIN3[F.colour[o2 + 2]]), there = bright3(LIN3[Math.round(even[0])], LIN3[Math.round(even[1])], LIN3[Math.round(even[2])]);
            up += share * Math.log((here + 0.01) / (there + 0.01));
            for (let c2 = 0; c2 < 3; c2++) {
              lean[c2] += share * F.slopes[o2 + c2];
              low[c2] += share * G * (by[c2][Math.round(even[c2])] * (1 - lip) + LIN3[F.colour[o2 + c2]] * lip);
            }
          }, "its");
          let up = 0;
          lean.fill(0);
          low.fill(0);
          flat.fill(0);
          if (own) {
            if (base.scales) {
              const F = { colour: at0, slopes: at1 };
              its(F, PLAIN, own / G, 0);
            } else for (let c2 = 0; c2 < 3; c2++) {
              low[c2] += own * LIN3[C[o2 + c2]];
              flat[c2] += own * S[o2 + c2];
            }
          }
          for (let i = 0; i < many; i++) {
            if (!g[i]) continue;
            const f = few[i];
            if (f.scales) its(f, f.by, g[i] / G, f.part ? 0 : ball);
            else for (let c2 = 0; c2 < 3; c2++) {
              const v2 = f.colour[o2 + c2], by = f.far ? f.by[c2][v2] * (1 - f.far) + LIN3[v2] * f.lips.by[c2] * f.lit * f.far : f.by[c2][v2];
              low[c2] += g[i] * (f.part ? by : by * (1 - ball) + LIN3[v2] * ball);
              flat[c2] += g[i] * f.slopes[o2 + c2];
            }
          }
          const p = standing(G, up), lit = Math.exp(up * p * (0.45 + 0.55 * G));
          for (let c2 = 0; c2 < 3; c2++) {
            C[o2 + c2] = BACK[Math.round(FINE * Math.min(1, low[c2] * lit))];
            S[o2 + c2] = Math.round(flat[c2] / (1 - G) * (1 - p) + lean[c2] * p);
          }
          continue;
        }
      }
      for (let c2 = 0; c2 < 3; c2++) {
        let l = own * LIN3[C[o2 + c2]], s2 = own * S[o2 + c2];
        for (let i = 0; i < many; i++) {
          if (!g[i]) continue;
          const f = few[i], v2 = f.colour[o2 + c2], by = f.far ? f.by[c2][v2] * (1 - f.far) + LIN3[v2] * f.lips.by[c2] * f.lit * f.far : f.by[c2][v2];
          l += g[i] * (f.part ? by : by * (1 - ball) + LIN3[v2] * ball);
          s2 += g[i] * f.slopes[o2 + c2];
        }
        C[o2 + c2] = BACK[l >= 1 ? FINE : Math.round(l * FINE)];
        S[o2 + c2] = Math.round(s2);
      }
      if (four) {
        let s2 = own * S[o2 + 3];
        for (let i = 0; i < many; i++) s2 += g[i] * few[i].slopes[o2 + 3];
        S[o2 + 3] = Math.round(s2);
      }
    }
  }
}
__name(mixPictures, "mixPictures");
var inSkin = /* @__PURE__ */ __name((S, data, scaly, picture, eyes, lips, skin) => ({ ...data, meta: skinMeta(data.meta, scaly), shut: eyes.meta.key === skin ? eyes.shut : dressLids(eyes.shut, eyes.meta.tone, roundEyes(S, picture)), ...data.lit && { lit: lips.meta.key === skin ? lips.lit : dressedLips(lips.lit) } }), "inSkin");
var LIN_BY = [LIN3, LIN3, LIN3];
var OPEN = 6;
var ALIKE = ["mix-c", "mix-n"];
var Mixer = class {
  static {
    __name(this, "Mixer");
  }
  constructor(at, onBytes, alone = false) {
    this.at = at;
    this.onBytes = onBytes;
    this.alone = alone;
    this.kept = /* @__PURE__ */ new Map();
    this.heads = /* @__PURE__ */ new Map();
  }
  // (a head's files go together, once six others were wanted since)
  #wanted(keys) {
    for (const k of keys) {
      this.heads.delete(k);
      this.heads.set(k, true);
    }
    while (this.heads.size > OPEN) {
      const [old] = this.heads.keys();
      this.heads.delete(old);
      for (const name of [...this.kept.keys()]) if (name.startsWith(`${old}.`)) this.kept.delete(name);
    }
  }
  #keep(name, get) {
    if (!this.kept.has(name)) this.kept.set(name, get().catch((e) => {
      this.kept.delete(name);
      throw e;
    }));
    return this.kept.get(name);
  }
  #file(name) {
    return this.#keep(name, async () => {
      const res = await fetch(this.at + name);
      if (!res.ok) throw new Error(`${name}: ${res.status}`);
      const b = await res.blob();
      this.onBytes?.(b.size);
      return b;
    });
  }
  #pack(name) {
    return this.#keep(name, () => openPack(this.at + name, this.onBytes));
  }
  /** Where each part of a face is; the last one asked for stays open, as nearly everybody after them is asked for by the same one. */
  #mask(who) {
    if (this.mask?.who !== who) {
      const points = this.#points(`shared.${who}.parts.webp`);
      this.mask = { who, points };
      points.catch(() => {
        if (this.mask?.points === points) this.mask = null;
      });
    }
    return this.mask.points;
  }
  /** Its points, as they are in the file. */
  async #points(name) {
    const bmp = await createImageBitmap(await this.#file(name), { colorSpaceConversion: "none", premultiplyAlpha: "none" }), { width: w, height: h } = bmp, cv = typeof OffscreenCanvas === "function" ? new OffscreenCanvas(w, h) : Object.assign(document.createElement("canvas"), { width: w, height: h }), cx = cv.getContext("2d", { willReadFrequently: true });
    cx.drawImage(bmp, 0, 0);
    bmp.close();
    return cx.getImageData(0, 0, w, h);
  }
  /** { data, colour, slopes }: the shape as openPack gives one, and two ImageData. `mix` as mixOf gives it. */
  async open(who, key, mix2) {
    const names = [.../* @__PURE__ */ new Set([key, ...FEATURES.map((p) => mix2[p]).filter(Boolean)])], listed = WHOLE_HEADS.find((h) => h.key === key), skin = mix2.skin || (listed?.scaly ? key : ""), scaly = skin && WHOLE_HEADS.find((h) => h.key === skin).scaly, skinPic = skin ? this.#points(`${skin}.skin-${who}.webp`) : null, has = listed?.ears, own = has ? key : "", worn = mix2.ears || own, under = has === "bare" && worn !== own ? own : "";
    this.#wanted([...new Set([...names, worn, under, skin].filter(Boolean))]);
    const pictures = [this.#mask(who), ...names.flatMap((k) => ALIKE.map((n) => this.#points(`${k}.${n}.webp`)))];
    const earsOf = /* @__PURE__ */ __name((k) => [this.#pack(`${k}.ears.bin`), this.#points(`${k}.ears-c.webp`), this.#points(`${k}.ears-n.webp`)], "earsOf"), ears = worn ? Promise.all([this.#pack(`shared.${who}.ears.bin`), ...earsOf(worn), ...under ? earsOf(under) : []]) : null;
    const horns = listed?.horns ? Promise.all([this.#pack(`${key}.horns.bin`), this.#points(`${key}.horns-c.webp`), this.#points(`${key}.horns-n.webp`)]) : null;
    for (const q of [...pictures, ears, horns, skinPic]) q?.catch(() => {
    });
    const [S, ...heads] = await Promise.all([this.#pack(`shared.${who}.bin`), ...names.map((k) => this.#pack(`${k}.mix.bin`).then(async (H2) => {
      if (!("rims" in H2)) Object.assign(H2, { rims: null }, await openRims(this.at, k, this.onBytes));
      return H2;
    }))]), of = /* @__PURE__ */ __name((k) => heads[names.indexOf(k)], "of"), from = Object.fromEntries(FEATURES.filter((p) => mix2[p]).map((p) => [p, of(mix2[p])])), breath = /* @__PURE__ */ __name(() => this.alone ? null : new Promise((r) => setTimeout(r)), "breath");
    let data = mixShape(S, of(key), from), on = null;
    const itsSkin = await skinPic, worn_ = scaly ? { meta: skinMeta(of(key).meta, scaly) } : of(key);
    if (scaly) data = inSkin(S, data, scaly, itsSkin, of(mix2.eyes || key), of(mix2.mouth || key), skin);
    const [H, E, colour, slopes, B, bareC, its_] = await ears ?? [];
    if (E) ({ data, ears: on } = withEars(S, H, data, E, worn === own));
    const [K, ...theirs] = await horns ?? [];
    if (K) data = withHorns(S, data, of(key), K);
    await breath();
    const [mask, ...points] = await Promise.all(pictures), its = /* @__PURE__ */ __name((k) => {
      const i = names.indexOf(k) * 2;
      return { colour: points[i], slopes: points[i + 1] };
    }, "its"), base = its(key);
    const bits = Object.entries(mix2).filter(([p]) => FEATURES.includes(p)).map(([p, k]) => ({ part: FEATURES.indexOf(p), by: scaly ? LIN_BY : toned(of(key), of(k), p), lips: p === "mouth" && !scaly ? lipsOn(of(key), of(k)) : null, scales: scaly ? 0 : of(k).meta.scales, four: Boolean(scaly), colour: its(k).colour.data, slopes: its(k).slopes.data }));
    if (scaly) for (const k of names) {
      await breath();
      dress(its(k), itsSkin, mask, of(k).meta.tone, { same: k === skin, parts: k === key ? null : FEATURES.flatMap((p, i) => mix2[p] === k ? [i] : []) });
    }
    const work = !bits.length ? [][Symbol.iterator]() : mixPictures(base.colour.width, { colour: base.colour.data, slopes: base.slopes.data, scales: scaly ? 0 : of(key).meta.scales }, mask.data, bits);
    let last = performance.now();
    while (!work.next().done) if (!this.alone && performance.now() - last > 24) {
      await breath();
      last = performance.now();
    }
    if (on) {
      await breath();
      earsOn(on, base, { colour, slopes }, worn === key && (!scaly || skin === key) ? LIN_BY : toned(worn_, E), { bare: B ? { E: B, colour: bareC, slopes: its_ } : null, asIs: worn === key && has === "bare" });
    }
    if (K) hornsOn(K, { ...base, scaly }, { colour: theirs[0], slopes: theirs[1] });
    return { data, ...base };
  }
};

// src/SceneMaker/js/people/head-shape.js
var CARRIED = SHAPES.filter((s2) => s2.group === "Face" && !["age", "browThickness"].includes(s2.key)).map((s2) => s2.key);

// src/SceneMaker/js/people/mouth.js
var hold2 = /* @__PURE__ */ __name((v) => Math.min(1, Math.max(0, v)), "hold");
var soft2 = /* @__PURE__ */ __name((a, b, x) => {
  const k = hold2((x - a) / (b - a));
  return k * k * (3 - 2 * k);
}, "soft");
var mix = /* @__PURE__ */ __name((a, b, k) => a + (b - a) * k, "mix");
var KIND = { skin: 0, lip: 1, hollow: 2, upper: 3, lower: 4, tongue: 5, slit: 6 };
var lipLine = /* @__PURE__ */ __name(({ meta, rims }) => {
  const [scale, bow, wide] = meta.mouth ?? [1, 0, 1], row = Array.from({ length: 48 }, (_, i) => rims.subarray((96 + i) * 4, (96 + i) * 4 + 4)), on = row.map((c2, i) => [c2[3], i]).filter(([v]) => v > 0).map(([, i]) => i), a = on[0], b = on.at(-1);
  const mid = row.map((c2) => c2[2] / 255 * 1.4 - 0.7), even = mid.map((_, i) => {
    let s2 = 0, n = 0;
    for (let j = Math.max(a, i - 2); j <= Math.min(b, i + 2); j++) {
      s2 += mid[j];
      n++;
    }
    return n ? s2 / n : mid[Math.min(b, Math.max(a, i))];
  });
  const half = Math.min(23.5 - a, b - 23.5) / 47 * 2.5 / scale * 0.95;
  return { half, y: /* @__PURE__ */ __name((x) => {
    const t = Math.min(46.999, Math.max(0, (x * scale / 2.5 + 0.5) * 47)), i = t | 0;
    return meta.at.lips[1] + bow * x * x / (wide * wide) + mix(even[i], even[i + 1], t - i);
  }, "y") };
}, "lipLine");
var withMouth = /* @__PURE__ */ __name((H) => {
  const { half, y: at } = lipLine(H), P = Array.from(H.pos), N = Array.from(H.nor), U = Array.from(H.uv), D = H.dark ? Array.from(H.dark) : null, first = H.pos.length / 3, lip = H.meta.at.lips, chin = H.meta.at.chin, lobe = H.meta.at.lobe, hinge = [lobe[1] + 0.1, lobe[2] + 0.35];
  const over = /* @__PURE__ */ __name((i) => {
    const v = P[i * 3 + 1] - at(P[i * 3]);
    return Math.abs(v) < 1e-4 ? 1e-4 : v;
  }, "over"), there = /* @__PURE__ */ __name((i) => Math.abs(P[i * 3]) < half + 0.3 && P[i * 3 + 2] > lip[2] - 1.1 && Math.abs(P[i * 3 + 1] - lip[1]) < 0.5, "there");
  const S = 0.04, far = /* @__PURE__ */ new Map(), cell = /* @__PURE__ */ __name((x, y) => Math.floor(x / S) * 4096 + Math.floor(y / S), "cell"), gone = new Uint8Array(first), slit = [];
  for (let i = 0; i < first; i++) {
    const x = P[i * 3], y = P[i * 3 + 1];
    if (P[i * 3 + 2] < lip[2] - 1.8 || Math.abs(x) > half * 1.05 + S || Math.abs(y - at(x)) > 0.7) continue;
    slit.push(i);
    const c2 = cell(x, y);
    far.set(c2, Math.max(far.get(c2) ?? -9, P[i * 3 + 2]));
  }
  const fore = /* @__PURE__ */ __name((x, y) => {
    let z = -9;
    for (let r = S; z < lip[2] - 1.2 && r < S * 5; r += S) for (const a of [-r, 0, r]) for (const b of [-r, 0, r]) z = Math.max(z, far.get(cell(x + a, y + b)) ?? -9);
    return z;
  }, "fore");
  const spans = /* @__PURE__ */ new Map();
  for (let t = 0; t < H.I.length; t++) {
    const a = H.I[t], b = H.I[t % 3 === 2 ? t - 2 : t + 1];
    if (a > b || P[a * 3 + 2] < lip[2] - 1.4 || Math.abs(P[a * 3]) > half) continue;
    const p = over(a), q = over(b);
    if (p > 0 === q > 0) continue;
    const k = p / (p - q), x = Math.floor(mix(P[a * 3], P[b * 3], k) * 25), z = mix(P[a * 3 + 2], P[b * 3 + 2], k), was = spans.get(x) ?? [z, z];
    spans.set(x, [Math.min(was[0], z), Math.max(was[1], z)]);
  }
  const open = [...spans.values()].filter(([a, b]) => b - a > 0.12).length > 3;
  if (open) {
    for (const i of slit) if (P[i * 3 + 2] < fore(P[i * 3], P[i * 3 + 1]) - 0.2) gone[i] = 1;
  }
  const cuts = /* @__PURE__ */ new Map(), I = [], low = /* @__PURE__ */ new Set(), pieces = [], add = /* @__PURE__ */ __name((a, b, k) => {
    const i = P.length / 3;
    for (let c2 = 0; c2 < 3; c2++) P.push(mix(P[a * 3 + c2], P[b * 3 + c2], k));
    for (let c2 = 0; c2 < 3; c2++) N.push(Math.round(mix(N[a * 3 + c2], N[b * 3 + c2], k)));
    for (let c2 = 0; c2 < 2; c2++) U.push(Math.round(mix(U[a * 2 + c2], U[b * 2 + c2], k)));
    D?.push(Math.round(mix(D[a], D[b], k)));
    return i;
  }, "add");
  const cut = /* @__PURE__ */ __name((a, b) => {
    if (a > b) [a, b] = [b, a];
    const key = a * 4194304 + b;
    let c2 = cuts.get(key);
    if (!c2) {
      const p = over(a), q = over(b), k = p / (p - q), up = add(a, b, k), two = Math.abs(P[up * 3]) < half ? add(a, b, k) : up;
      c2 = [up, two];
      if (two !== up) {
        low.add(two);
      }
      cuts.set(key, c2);
    }
    return c2;
  }, "cut");
  const twins = /* @__PURE__ */ new Map(), twin = /* @__PURE__ */ __name((i) => {
    if (!twins.has(i)) twins.set(i, add(i, i, 0));
    return twins.get(i);
  }, "twin");
  for (let t = 0; t < H.I.length; t += 3) {
    const T2 = [H.I[t], H.I[t + 1], H.I[t + 2]];
    if (open && T2.every((i) => gone[i])) {
      I.push(...T2.map(twin));
      continue;
    }
    if (!T2.some(there)) {
      I.push(...T2);
      continue;
    }
    const s2 = T2.map((i) => over(i) > 0), many = s2[0] + s2[1] + s2[2];
    if (many === 0 || many === 3) {
      I.push(...T2);
      continue;
    }
    const k = s2.findIndex((v) => v === (many === 1)), a = T2[k], b = T2[(k + 1) % 3], c2 = T2[(k + 2) % 3], ab = there(a) && there(b), ac = there(a) && there(c2);
    if (!ab && !ac) {
      I.push(...T2);
      continue;
    }
    if (!ab || !ac) {
      const m = cut(a, ab ? b : c2)[0];
      I.push(...ab ? [a, m, c2, m, b, c2] : [a, b, m, m, b, c2]);
      continue;
    }
    const e = cut(a, b), f = cut(a, c2), mine = many === 1 ? 0 : 1, its = 1 - mine;
    if (e[0] !== e[1] || f[0] !== f[1]) pieces.push(mine ? [f, e] : [e, f]);
    I.push(a, e[mine], f[mine], e[its], b, c2, e[its], c2, f[its]);
  }
  const V = [], G = /* @__PURE__ */ __name((x) => Math.abs(x) < half ? (1 - (x / half) ** 2) ** 0.7 : 0, "G");
  const corner = [at(half * 0.98), lip[2] - 0.55], slope = (corner[0] - hinge[0]) / (corner[1] - hinge[1]);
  const goes = /* @__PURE__ */ __name((x, y, z, up) => {
    const line2 = z > corner[1] ? mix(corner[0], at(x), soft2(half * 1.3, half * 0.8, Math.abs(x))) : hinge[0] + slope * (z - hinge[1]), d = y - line2, wide = mix(0.75, 0.5, soft2(half * 1.6, half, Math.abs(x))), W = soft2(wide, -wide, d) * soft2(hinge[1] - 0.5, hinge[1] + 0.6, z), g = up === null ? 0 : G(x), under = soft2(chin[1] - 1.05, chin[1] - 0.15, y + 0.4 * Math.max(0, chin[2] - 0.6 - z) * -1);
    return (up === null ? W : up ? W * (1 - g) : 1 - (1 - W) * (1 - g)) * under;
  }, "goes");
  const near = /* @__PURE__ */ __name((x, y) => Math.exp(-((x / (half * 1.15)) ** 4) - ((y - at(x)) / 0.55) ** 2), "near"), rise = /* @__PURE__ */ __name((x, y, up) => (up ? Math.exp(-((x / (half * 0.75)) ** 2) - (Math.max(0, y - at(x)) / 0.5) ** 2) * (Math.abs(x) < half * 1.4 ? 1 : 0) : 0) * (Math.abs(x) < half ? G(x) : 0), "rise");
  const set = /* @__PURE__ */ __name((i, w, n, kind, r) => {
    V[i * 4] = Math.round(hold2(w) * 255);
    V[i * 4 + 1] = Math.round(hold2(n) * 255);
    V[i * 4 + 2] = kind * 40;
    V[i * 4 + 3] = Math.round(hold2(r) * 255);
  }, "set"), front = /* @__PURE__ */ __name((z) => soft2(lip[2] - 2.2, lip[2] - 1, z), "front");
  for (let i = 0; i < P.length / 3; i++) {
    const [x, y, z] = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], up = Math.abs(x) >= half || z < lip[2] - 1.1 ? null : low.has(i) ? false : i >= first || over(i) > 0;
    set(i, z < hinge[1] - 0.5 ? 0 : goes(x, y, z, up), near(x, y) * front(z), 0, up ? rise(x, y, true) * front(z) : 0);
  }
  for (const i of twins.values()) set(i, 0, 0, KIND.slit, 0);
  if (open) {
    const two = /* @__PURE__ */ __name((up, x, z) => {
      const i = P.length / 3;
      P.push(x, at(x), z);
      N.push(0, 0, 127);
      U.push(0, 0);
      D?.push(0);
      set(i, goes(x, at(x), z, up), near(x, at(x)), KIND.lip, up ? rise(x, at(x), true) : 0);
      return i;
    }, "two");
    pieces.length = 0;
    let was = null;
    for (let j = 0; j <= 40; j++) {
      const x = mix(-half * 1.02, half * 1.02, j / 40), z = fore(x, at(x)) - 0.05, up = two(true, x, z), now = [up, j % 40 ? two(false, x, z) : up];
      if (was) pieces.push([was, now]);
      was = now;
    }
  }
  if (pieces.length < 8) return null;
  const line = [...new Set(pieces.flat())], place = new Map(line.map((c2, j) => [c2, j]));
  const pick = /* @__PURE__ */ __name((x, y) => {
    let best = 9, k = 0;
    for (let i = 0; i < first; i++) {
      if (P[i * 3 + 2] < lip[2] - 0.8) continue;
      const d = (P[i * 3] - x) ** 2 + (P[i * 3 + 1] - y) ** 2;
      if (d < best) {
        best = d;
        k = i;
      }
    }
    return k;
  }, "pick");
  const push = /* @__PURE__ */ __name((p, n, uv, w, r, kind, rz) => {
    const i = P.length / 3;
    P.push(...p);
    N.push(...n.map((v) => Math.round(v * 127)));
    U.push(...uv);
    D?.push(0);
    set(i, w, r, kind, rz);
    return i;
  }, "push");
  const ROWS = [[0, 0, 1], [0.05, 0.035, 1], [0.13, 0.06, 1], [0.17, 0.06, 1], [0.19, 0.26, 2], [0.21, 0.54, 2], [1.3, 0.75, 2], [2.2, 0.3, 2]], rows = [[], []], tint = [0, 1].map((low2) => {
    const k = pick(half * 0.3, at(half * 0.3) + (low2 ? -0.12 : 0.12));
    return [U[k * 2], U[k * 2 + 1]];
  });
  for (const side of [0, 1]) for (const [r, [back2, out, kind]] of ROWS.entries()) rows[side].push(line.map((pair) => {
    const e = pair[side], x = P[e * 3], y = P[e * 3 + 1], z = P[e * 3 + 2], g = mix(Math.sqrt(G(x)), 1, 0.45 * soft2(0.2, 0.45, back2)), dir = side ? -1 : 1, w = V[e * 4] / 255, far2 = soft2(0.17, 0.22, back2), s2 = Math.min(1, back2 / 0.17), X = x * (1 - 0.08 * far2 - 0.5 * soft2(1.2, 2.2, back2)), Y = y + dir * out * g;
    return push([X, Y, Math.min(z - back2 * mix(0.55, 1, Math.max(g, far2)), r > 3 && fore(X, Y) > lip[2] - 1.2 ? fore(X, Y) - 0.07 : 9)], kind === 1 ? [0, -dir * mix(0.1, 0.8, s2), mix(0.98, 0.55, s2)] : [0, 0, 1], tint[side], mix(w, side ? 1 : 0, far2 * g), V[e * 4 + 1] / 255 * (1 - far2 * 0.5), kind, V[e * 4 + 3] / 255 * (1 - far2));
  }));
  const joins = pieces.map((c2) => c2.map((q) => place.get(q)));
  for (const side of [0, 1]) for (let r = 0; r + 1 < ROWS.length; r++) for (const [j, k] of joins) {
    const a = rows[side][r][j], b = rows[side][r][k], c2 = rows[side][r + 1][j], d = rows[side][r + 1][k];
    if (side) I.push(a, b, c2, b, d, c2);
    else I.push(a, c2, b, b, c2, d);
  }
  for (let r = 0; r + 1 < ROWS.length; r++) for (const [j, c0] of line.entries()) {
    if (c0[0] !== c0[1]) continue;
    const a = rows[0][r][j], b = rows[1][r][j], c2 = rows[0][r + 1][j], d = rows[1][r + 1][j];
    if (P[c0[0] * 3] > 0) I.push(a, c2, b, b, c2, d);
    else I.push(a, b, c2, b, d, c2);
  }
  const last = ROWS.length - 1;
  for (const [j, k] of joins) {
    const a = rows[0][last][j], b = rows[0][last][k], c2 = rows[1][last][j], d = rows[1][last][k];
    I.push(a, c2, b, b, c2, d);
  }
  {
    const lipZ = Math.min(...line.filter(([u]) => Math.abs(P[u * 3]) < 0.3).map(([u]) => P[u * 3 + 2])), y = at(0);
    const row = /* @__PURE__ */ __name((kind, wide, deep, z0, y0, dir, widths, w) => {
      const place2 = /* @__PURE__ */ __name((s3) => {
        let a = 0, left = Math.abs(s3);
        while (left > 0 && a < 1.55) {
          const go = Math.hypot(wide * Math.cos(a), deep * Math.sin(a)) * 0.01;
          if (go > left) break;
          left -= go;
          a += 0.01;
        }
        a = Math.min(1.55, a) * Math.sign(s3);
        return [wide * Math.sin(a), z0 - deep * (1 - Math.cos(a)), Math.atan2(Math.sin(a) / wide, Math.cos(a) / deep)];
      }, "place");
      const cols = [];
      let s2 = -widths.reduce((q, v) => q + v, 0);
      for (const v of [...widths.toReversed(), ...widths]) {
        for (const k of [0, 0.12, 0.32, 0.5, 0.68, 0.88, 1]) cols.push([...place2(s2 + v * k), k]);
        s2 += v;
      }
      const UP = [[0.3, -0.16, 0], [0.012, -0.1, 0], [0, -0.05, 0.02], [0.05, -4e-3, 0.12], [0.2, 0.01, 0.4], [0.32, -5e-3, 0.7], [0.46, -0.06, 1]], ids2 = UP.map(([up, out, h], r) => cols.map(([x, z, turn2, k]) => {
        const round2 = (2 * k - 1) ** 4, a = turn2 + (r > 1 ? 0.3 * (2 * k - 1) * Math.abs(2 * k - 1) : 0), o2 = out - 0.012 * round2, lean = r < 2 ? -0.8 : r === 2 ? -0.6 : 0.06;
        return push([x + Math.sin(turn2) * o2, y0 + dir * (up + (r < 4 ? 0.022 * round2 : 0)) - (dir < 0 ? 0.2 * (x / wide) ** 2 : 0), z + Math.cos(turn2) * o2], [Math.sin(a) * 0.97, dir * lean, Math.cos(a) * 0.97].map((q, _, l) => q / Math.hypot(...l)), [Math.round(k * 65535), Math.round(h * 65535)], w, 0, kind, 0);
      }));
      for (let r = 0; r + 1 < UP.length; r++) for (let j = 0; j + 1 < cols.length; j++) {
        const a = ids2[r][j], b = ids2[r][j + 1], c2 = ids2[r + 1][j], d = ids2[r + 1][j + 1];
        if (dir > 0) I.push(a, b, c2, b, d, c2);
        else I.push(a, c2, b, b, c2, d);
      }
    }, "row");
    row(KIND.upper, Math.min(0.8, half * 1.01), 1.2, lipZ - 0.24, y - 0.13, 1, [0.28, 0.22, 0.25, 0.23, 0.22, 0.32], 0);
    row(KIND.lower, Math.min(0.72, half * 0.92), 1.05, lipZ - 0.34, y - 0.24, -1, [0.18, 0.2, 0.23, 0.23, 0.23, 0.32], 1);
    const N3 = 16, M3 = 8, ids = Array.from({ length: M3 + 1 }, (_, r) => Array.from({ length: N3 + 1 }, (_2, j) => {
      const a = j / N3 * 2 * Math.PI, e = r / M3 * Math.PI / 2, n = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
      return push([n[0] * 0.66 * Math.min(1, half / 0.75), y - 0.62 + 0.24 * n[1] - 0.05 * Math.exp(-((n[0] / 0.16) ** 2)) * n[1], lipZ - 1.5 + 0.95 * n[2]], n, [0, 0], 0.94, 0, KIND.tongue, 0);
    }));
    for (let r = 0; r < M3; r++) for (let j = 0; j < N3; j++) I.push(ids[r][j], ids[r][j + 1], ids[r + 1][j], ids[r][j + 1], ids[r + 1][j + 1], ids[r + 1][j]);
  }
  return { ...H, pos: Float32Array.from(P), nor: Int8Array.from(N, (v) => Math.max(-127, Math.min(127, v))), uv: Uint16Array.from(U), I: Uint32Array.from(I), ...D ? { dark: Uint8Array.from(D) } : {}, lips: Uint8Array.from(V), hinge, skinned: first };
}, "withMouth");

// src/SceneMaker/js/people/opened.js
var mouthed = /* @__PURE__ */ __name((data) => {
  const H = data.rims ? withMouth(data) : null;
  return { data: H ?? data, mouth: Boolean(H) };
}, "mouthed");

// src/SceneMaker/js/people/mixing-worker.js
var mixers = /* @__PURE__ */ new Map();
var turn = Promise.resolve();
var bytes = 0;
var make = /* @__PURE__ */ __name(async ({ id, at, who, key, mix: mix2 }) => {
  try {
    let mixer = mixers.get(at);
    if (!mixer) mixers.set(at, mixer = new Mixer(at, (n) => {
      bytes += n;
    }, true));
    bytes = 0;
    const { data, colour, slopes } = await mixer.open(who, key, mix2), pictures = await Promise.all([colour, slopes].map(bitmapOf));
    globalThis.postMessage({ id, made: { ...mouthed(data), colour: pictures[0], slopes: pictures[1] }, bytes }, pictures);
  } catch (e) {
    globalThis.postMessage({ id, error: String(e?.message || e) });
  }
}, "make");
globalThis.onmessage = ({ data }) => {
  turn = turn.then(() => make(data));
};
